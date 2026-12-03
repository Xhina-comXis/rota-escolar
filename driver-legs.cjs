const crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const isDriver=u=>/motorista/i.test(u.title||'');
function installLegs({db,directory,access,manager,stamp,today,atomic,audit,fail,text}){
 db.exec('CREATE TABLE IF NOT EXISTS driver_legs(id TEXT PRIMARY KEY,actor_id TEXT NOT NULL,request_id TEXT NOT NULL,route_id TEXT NOT NULL,body TEXT NOT NULL,UNIQUE(actor_id,request_id))');
 const all=()=>db.prepare('SELECT * FROM driver_legs ORDER BY rowid DESC').all().map(r=>JSON.parse(r.body));
 const fleet=()=>JSON.parse(fs.readFileSync(path.join(directory,'fleet.json'),'utf8')).data.vehicles;
 function visible(user){return all().filter(l=>manager(user)||l.actorId===user.id)}
 function save(input,user){return atomic(()=>{
  if(input.action==='finish'){
   const row=db.prepare('SELECT body FROM driver_legs WHERE id=?').get(input.id);if(!row)fail('Trecho não encontrado.',404);const leg=JSON.parse(row.body);
   if(leg.actorId!==user.id)fail('Somente quem saiu pode registrar a chegada.',403);
   if(leg.arrivedAt)return leg;
   leg.actualDestination=text(input.actualDestination,200,'o local real de chegada');leg.arrivedAt=stamp();
   db.prepare('UPDATE driver_legs SET body=? WHERE id=?').run(JSON.stringify(leg),leg.id);audit('driver-arrived',user,leg.id,{actualDestination:leg.actualDestination});return leg;
  }
  if(input.action!=='start')fail('Ação inválida.');
  if(!/^[A-Za-z0-9_-]{16,80}$/.test(input.requestId||''))fail('Identificador da saída inválido.');
  const prior=db.prepare('SELECT body FROM driver_legs WHERE actor_id=? AND request_id=?').get(user.id,input.requestId);
  const signature=JSON.stringify([input.routeId,input.vehicleId,input.km,input.origin,input.destination]);
  if(prior){const leg=JSON.parse(prior.body);if(leg.signature!==signature)fail('Tentativa já registrada com outros dados.',409);return leg;}
  const route=access(input.routeId,user);if(!route.active)fail('Viagem arquivada.');
  const vehicle=fleet().find(v=>v.id===input.vehicleId);if(!vehicle)fail('Selecione um veículo da frota.');if(route.vehicleId&&route.vehicleId!==vehicle.id)fail('O veículo mudou. Use a placa vinculada à rota ou peça a troca à administração.',409);
  if(!Number.isSafeInteger(input.km)||input.km<0||input.km>9999999)fail('Informe o km atual do painel.');
  if(all().some(l=>!l.arrivedAt&&(l.actorId===user.id||l.vehicleId===vehicle.id)))fail('Registre a chegada do trecho em aberto antes de sair novamente.',409);
  const last=all().find(l=>l.vehicleId===vehicle.id);if(input.km<Math.max(vehicle.km||0,last?.km||0))fail('O km não pode ser menor que o último registro do veículo.');
  const leg={id:crypto.randomUUID(),actorId:user.id,actorName:user.name,routeId:route.id,routeName:route.line+' · '+route.school,school:route.school,line:route.line,vehicleId:vehicle.id,plate:vehicle.plate,km:input.km,origin:text(input.origin,200,'a origem'),destination:text(input.destination,200,'o destino previsto'),departedAt:stamp(),date:today(),arrivedAt:null,actualDestination:null,signature};
  db.prepare('INSERT INTO driver_legs(id,actor_id,request_id,route_id,body) VALUES(?,?,?,?,?)').run(leg.id,user.id,input.requestId,route.id,JSON.stringify(leg));audit('driver-departed',user,leg.id,{plate:leg.plate});return leg;
 })}
 return {save,view(user,input={}){if((input.plate||input.at)&&!manager(user))fail('Somente quem tem acesso à Frota pode consultar o uso dos veículos.',403);const plate=String(input.plate||'').replace(/[^A-Za-z0-9]/g,'').toUpperCase();if(plate.length>7)fail('Confira a placa.');const at=input.at?Date.parse(input.at):null;if(input.at&&!Number.isFinite(at))fail('Confira a data e hora.');const filtered=visible(user).filter(l=>(!plate||l.plate.replace(/[^A-Za-z0-9]/g,'').toUpperCase().includes(plate))&&(at===null||(Date.parse(l.departedAt)<=at&&(!l.arrivedAt||Date.parse(l.arrivedAt)>=at))));return {total:filtered.length,filters:{plate,at:input.at||''},legs:filtered.slice(0,500).map(({signature,...l})=>l),vehicles:fleet().filter(v=>manager(user)||!db.prepare('SELECT body FROM school_routes WHERE active=1').all().some(r=>JSON.parse(r.body).serviceOnly)||db.prepare('SELECT id FROM school_routes WHERE active=1').all().some(r=>{try{const x=access(r.id,user);return x.vehicleId===v.id}catch{return false}})||visible(user).some(l=>l.vehicleId===v.id)).map(v=>({id:v.id,plate:v.plate,km:v.km})),routes:db.prepare('SELECT id FROM school_routes WHERE active=1').all().flatMap(r=>{try{const v=access(r.id,user);return v.serviceId?[]:[{id:v.id,line:v.line,school:v.school,vehicleId:v.vehicleId||'',driverId:v.driverId||'',monitorId:v.monitorId||'',departureTimes:v.departureTimes||[],plate:v.plate||''}]}catch(e){if(e.status===403)return [];throw e}})}}};
}
module.exports={installLegs,isDriver};
