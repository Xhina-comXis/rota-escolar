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
  const vehicle=fleet().find(v=>v.id===input.vehicleId);if(!vehicle)fail('Selecione um veículo da frota.');
  if(!Number.isSafeInteger(input.km)||input.km<0||input.km>9999999)fail('Informe o km atual do painel.');
  if(all().some(l=>!l.arrivedAt&&(l.actorId===user.id||l.vehicleId===vehicle.id)))fail('Registre a chegada do trecho em aberto antes de sair novamente.',409);
  const last=all().find(l=>l.vehicleId===vehicle.id);if(input.km<Math.max(vehicle.km||0,last?.km||0))fail('O km não pode ser menor que o último registro do veículo.');
  const leg={id:crypto.randomUUID(),actorId:user.id,actorName:user.name,routeId:route.id,routeName:route.line+' · '+route.school,vehicleId:vehicle.id,plate:vehicle.plate,km:input.km,origin:text(input.origin,200,'a origem'),destination:text(input.destination,200,'o destino previsto'),departedAt:stamp(),date:today(),arrivedAt:null,actualDestination:null,signature};
  db.prepare('INSERT INTO driver_legs(id,actor_id,request_id,route_id,body) VALUES(?,?,?,?,?)').run(leg.id,user.id,input.requestId,route.id,JSON.stringify(leg));audit('driver-departed',user,leg.id,{plate:leg.plate});return leg;
 })}
 return {save,view(user){return {legs:visible(user).slice(0,500).map(({signature,...l})=>l),vehicles:fleet().map(v=>({id:v.id,plate:v.plate,km:v.km})),routes:db.prepare('SELECT id FROM school_routes WHERE active=1').all().flatMap(r=>{try{const v=access(r.id,user);return [{id:v.id,line:v.line,school:v.school}]}catch(e){if(e.status===403)return [];throw e}})}}};
}
module.exports={installLegs,isDriver};
