const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{createAttendanceStore}=require('../attendance.cjs');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nova-legs-')),admin={id:'admin',role:'admin',name:'Admin'},driver={id:'driver',role:'employee',title:'Motorista',name:'Motorista fictício'},other={id:'other',role:'employee',name:'Outro'},people={getUser:id=>({id,active:true}),listUsers:()=>[admin,driver,other]};let now=new Date('2026-11-30T10:00:00Z'),s=createAttendanceStore(dir,{people,now:()=>now});
try{
fs.writeFileSync(path.join(dir,'fleet.json'),JSON.stringify({revision:1,data:{vehicles:[{id:'car',plate:'ABC1D23',km:100}]}}));
const route=s.saveRoute({line:'Linha',school:'Escola',time:'07:00',direction:'Ida',students:[],weekdays:[1],assignees:['driver']},admin);
const input={action:'start',requestId:'teste-identificador-001',routeId:route.id,vehicleId:'car',km:110,origin:'Garagem',destination:'Escola'};
assert.throws(()=>s.legs.save(input,other),e=>e.status===403);assert.throws(()=>s.start(route.id,driver),e=>e.status===403);
assert.throws(()=>s.legs.save({...input,km:99},driver));assert.throws(()=>s.legs.save({...input,vehicleId:'inexistente'},driver));
const first=s.legs.save(input,driver);assert.equal(s.legs.save(input,driver).id,first.id);assert.throws(()=>s.legs.save({...input,origin:'Outro'},driver),e=>e.status===409);
assert.throws(()=>s.legs.save({...input,requestId:'teste-identificador-002'},driver),e=>e.status===409);
assert.throws(()=>s.legs.save({action:'finish',id:first.id,actualDestination:'Escola'},other),e=>e.status===403);
now=new Date('2026-11-30T11:00:00Z');const arrived=s.legs.save({action:'finish',id:first.id,actualDestination:'Outra escola'},driver);assert.equal(arrived.destination,'Escola');assert.equal(arrived.actualDestination,'Outra escola');assert.equal(arrived.arrivedAt,now.toISOString());assert.equal(s.legs.save({action:'finish',id:first.id,actualDestination:'Não sobrescrever'},driver).actualDestination,'Outra escola');
const back=s.legs.save({...input,requestId:'teste-identificador-003',km:120,origin:'Outra escola',destination:'Garagem'},driver);assert.notEqual(back.id,first.id);assert.equal(s.legs.view(other).legs.length,0);assert.equal(s.legs.view(admin).legs.length,2);
s.close();s=createAttendanceStore(dir,{people,now:()=>now});assert.equal(s.legs.view(driver).legs.length,2);assert.equal(s.legs.view(driver).legs[0].arrivedAt,null);
console.log('OK Trechos: autorização, km, veículo, reenvio, exclusão de percurso simultâneo, chegada real, retorno e persistência.');
}finally{s.close();fs.rmSync(dir,{recursive:true,force:true})}
