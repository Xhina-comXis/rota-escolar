const crypto=require('node:crypto');
// A service owns assignments; scheduled calls refer to it without copying staff.
function installServices({db,people,fleet,manager,atomic,audit,stamp,fail,text}){
 function get(id){const row=db.prepare('SELECT * FROM school_routes WHERE id=?').get(id);if(!row)return null;const body=JSON.parse(row.body);return body.serviceOnly?{...body,driverName:people.getUser(body.driverId)?.name||'',monitorName:people.getUser(body.monitorId)?.name||'',plate:fleet().find(v=>v.id===body.vehicleId)?.plate||'',id:row.id,version:row.version,active:!!row.active,updatedAt:row.updated_at}:null}
 function list(user){return db.prepare('SELECT id FROM school_routes WHERE active=1').all().map(r=>get(r.id)).filter(r=>r&&(manager(user)||r.assignees.includes(user.id))).sort((a,b)=>a.line.localeCompare(b.line))}
 function save(input,user,id){if(!manager(user))fail('Somente a administração pode organizar as rotas.',403);return atomic(()=>{const old=id?get(id):null;if(id&&!old)fail('Rota não encontrada.',404);if(old&&old.version!==input.version)fail('A rota mudou. Atualize antes de salvar.',409);
  const driverId=text(input.driverId||'',36,'o motorista',false),monitorId=text(input.monitorId||'',36,'a monitora',false),vehicleId=text(input.vehicleId||'',36,'o veículo',false);
  for(const [uid,label]of [[driverId,'motorista'],[monitorId,'monitora']])if(uid&&!people.getUser(uid)?.active)fail('Selecione um '+label+' ativo.');
  if(driverId&&monitorId&&driverId===monitorId)fail('Motorista e monitora devem ser pessoas diferentes.');
  if(driverId&&people.getUser(driverId).role==='employee'&&!/motorista/i.test(people.getUser(driverId).title))fail('Escolha uma conta de motorista.');
  if(monitorId&&people.getUser(monitorId).role==='employee'&&!/monitor/i.test(people.getUser(monitorId).title))fail('Escolha uma conta de monitora.');
  if(vehicleId&&!fleet().some(v=>v.id===vehicleId))fail('Veículo não encontrado.');
  const departureTimes=[...new Set(input.departureTimes||[])].sort();if(!Array.isArray(input.departureTimes)||departureTimes.length>30||departureTimes.some(t=>typeof t!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(t)))fail('Confira os horários da rota.');
  const value={serviceOnly:true,line:text(input.line,80,'o nome da rota'),school:text(input.school,120,'a escola'),driverId,monitorId,vehicleId,departureTimes,assignees:[driverId,monitorId].filter(Boolean),students:[],time:departureTimes[0]||'00:00',direction:'Ida',weekdays:[1,2,3,4,5],demo:false};
  if(!id&&db.prepare('SELECT body FROM school_routes WHERE active=1').all().some(r=>{const b=JSON.parse(r.body);return b.serviceOnly&&b.line.toLocaleLowerCase('pt-BR')===value.line.toLocaleLowerCase('pt-BR')}))fail('Já existe uma rota com esse nome.',409);
  id=old?.id||crypto.randomUUID();db.prepare('INSERT INTO school_routes(id,body,updated_at) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET body=excluded.body,version=school_routes.version+1,updated_at=excluded.updated_at').run(id,JSON.stringify(value),stamp());audit(old?'service-updated':'service-created',user,id,{driverId,monitorId,vehicleId});return get(id);
 })}
 function resolve(r){if(r.serviceOnly)return get(r.id);if(!r.serviceId)return r;const parent=get(r.serviceId);if(!parent)fail('A rota vinculada não foi encontrada.',409);return {...r,line:parent.line,school:parent.school,assignees:parent.assignees,vehicleId:parent.vehicleId,driverId:parent.driverId,monitorId:parent.monitorId,active:r.active&&parent.active,assignmentVersion:parent.version}}
 return {get,list,save,resolve};
}
module.exports={installServices};
