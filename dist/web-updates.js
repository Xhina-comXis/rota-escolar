'use strict';
/* Signed web releases belong to each installation, never to the account. */
(function(){
 if(!window.NovaAndroid||typeof window.NovaAndroid.webUpdateState!=='function')return;
 const bridge=window.NovaAndroid;
 const badge=document.getElementById('app-version');if(badge){badge.dataset.webUpdate='check';badge.setAttribute('role','button');badge.setAttribute('tabindex','0');badge.setAttribute('aria-label','Versão e atualizações');badge.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();check(true)}})}
 let broken=false,confirmed=false,stableAt=0,latest=null,busy=false,checking=false,dismissed=false,lastMessage='';
 window.addEventListener('error',e=>{if(e.error||e.target?.tagName==='SCRIPT')broken=true},true);
 window.novaCanApplyWebUpdate=function(){try{
  if(document.getElementById('modal')?.open||document.activeElement?.matches('input,select,textarea'))return false;
  if(typeof pendingChanges!=='undefined'&&pendingChanges||typeof equipmentDirty!=='undefined'&&equipmentDirty)return false;
  if(typeof mobile!=='undefined'&&(mobile.busy||mobile.flushing||mobile.record?.queue?.length||mobile.record?.fleetQueue?.length))return false;
  if(typeof naSchool!=='undefined'&&(naSchool.busy||naSchool.trip?.status==='progress'||naSchool.data?.trips?.some(t=>t.status==='progress')))return false;
  if(typeof driverData!=='undefined'&&driverData?.legs?.some(l=>l.actorId===novaCurrentUser()?.id&&!l.arrivedAt))return false;
  return true;
 }catch{return false}};
 function state(){try{return JSON.parse(bridge.webUpdateState())}catch{return {unavailable:true}}}
 function decision(s,l){if(!l?.release)return 'unknown';if(s.activeRelease===l.release)return 'current';if(Number(l.minNative)>Number(s.nativeVersion)||typeof bridge.stageWebUpdate!=='function')return 'apk';return 'web'}
 window.novaUpdateDecision=decision;
 function escape(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
 function dialog(){let d=document.getElementById('web-update-dialog');if(d)return d;d=document.createElement('dialog');d.id='web-update-dialog';d.className='web-update-dialog';d.addEventListener('cancel',e=>{if(busy)e.preventDefault();else dismissed=true});document.body.appendChild(d);return d}
 function draw(open=false){const d=dialog(),s=state(),kind=decision(s,latest),current=s.activeVersion||s.version||s.nativeName||'instalada';
  d.innerHTML='<h2>Atualizações do aplicativo</h2><p>Versão neste aparelho: <strong>'+escape(current)+'</strong></p>'+(kind==='current'?'<p>Seu aplicativo está atualizado.</p>':latest?'<p>Versão disponível: <strong>'+escape(latest.version||'nova')+'</strong></p>':'')+'<p role="status" aria-live="polite">'+escape(lastMessage||(checking?'Procurando atualização…':kind==='unknown'?'Conecte-se à internet para conferir.':'Você pode continuar trabalhando e atualizar depois.'))+'</p>'+(kind==='apk'?'<p>Esta versão também melhora a base Android. Instale por cima da atual, sem desinstalar.</p><a class="button" href="/nova-alianca.apk">Baixar atualização</a>':kind==='web'?'<button class="primary" data-update="apply" '+(busy?'disabled':'')+'>'+(busy?'Preparando atualização…':'Atualizar agora')+'</button>':'')+'<div class="web-update-actions"><button data-update="check" '+(busy||checking?'disabled':'')+'>Verificar novamente</button><button data-update="later" '+(busy?'disabled':'')+'>'+(kind==='current'?'Fechar':'Depois')+'</button></div>'+(s.lastError?'<details><summary>Detalhes para suporte</summary><p>'+escape(s.lastError)+'</p></details>':'');
  if(open&&!d.open)d.showModal();
 }
 function message(m){lastMessage=m;draw()}
 async function check(manual=false){if(checking||busy)return;if(manual){dismissed=false;lastMessage='';draw(true)}if(navigator.onLine===false){message('Sem internet. Rotas, chamada e registros offline continuam disponíveis.');return}checking=true;draw();try{
  bridge.checkWebUpdates();
  const response=await fetch('/api/app/release',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(12000)});if(!response.ok)throw Error('HTTP '+response.status);const value=await response.json();if(!/^[a-f0-9]{64}$/.test(value.release)||!Number.isInteger(value.bytes)||value.bytes<1||value.bytes>4194304)throw Error('Resposta de atualização inválida');latest=value;lastMessage='';
 }catch(e){lastMessage='Não foi possível conferir agora. Você pode continuar usando o app e tentar novamente. '+(manual?'('+e.message+')':'')}finally{checking=false;draw();if(!dismissed&&latest&&decision(state(),latest)!=='current'&&window.novaCanApplyWebUpdate())draw(true)}}
 async function apply(){if(busy||!latest)return;busy=true;message('Baixando atualização. Seus registros continuam guardados.');try{
  let s=state();if(!(s.downloadReady&&s.pendingRelease===latest.release)){
   const r=await fetch('/api/app/bundle',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(45000)});if(!r.ok)throw Error('HTTP '+r.status);const bytes=new Uint8Array(await r.arrayBuffer());if(bytes.length!==latest.bytes||bytes.length>4194304)throw Error('Download incompleto');
   const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));if(Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('')!==latest.sha256)throw Error('Download não confere. Tente novamente');
   let binary='';for(let i=0;i<bytes.length;i+=16384)binary+=String.fromCharCode(...bytes.subarray(i,i+16384));const accepted=JSON.parse(bridge.stageWebUpdate(btoa(binary)));if(!accepted.ok)throw Error(accepted.message||'Não foi possível guardar a atualização');if(accepted.nativeRequired){busy=false;draw();return}
  }
  if(!window.novaCanApplyWebUpdate()||state().canApply===false){busy=false;message('Atualização baixada. Conclua o trecho ou chamada, salve as alterações e sincronize os registros antes de aplicar.');return}
  const result=JSON.parse(bridge.applyWebUpdate());if(!result.accepted)throw Error(result.message||'A atualização está aguardando seus registros');message('Abrindo a versão atualizada…');
 }catch(e){busy=false;message('A atualização não foi aplicada. Seus registros continuam guardados. '+e.message)}
 }
 window.novaUpdateApplyBlocked=()=>{busy=false;message('Atualização baixada. Termine e salve o que está fazendo antes de aplicar.')};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-update],[data-web-update]');if(!b)return;const a=b.dataset.update||b.dataset.webUpdate;if(a==='later'){dismissed=true;dialog().close()}else if(a==='apply')apply();else if(a==='check')check(true)});
 function health(){const s=state(),app=document.getElementById('app');if(!confirmed&&!broken&&app?.querySelector('button,input')){if(!stableAt)stableAt=Date.now();if(Date.now()-stableAt>=2000&&s.activeRelease){bridge.confirmWebUpdate(s.activeRelease);confirmed=true}}setTimeout(health,confirmed?60000:1500)}
 function enter(){dismissed=false;check()}
 setTimeout(health,1500);setTimeout(enter,3500);
 window.addEventListener('nova-app-resume',enter);window.addEventListener('online',enter);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')enter()});
 setInterval(()=>{if(document.visibilityState==='visible')check()},60000);
})();
