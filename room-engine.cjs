'use strict';
// Trusted service only. Actor comes from verified account, never the request.
const P=require('./engine.js');
const player=p=>{if(!p?.id||!String(p.name??'').trim())throw Error('Conta inválida.');return {id:String(p.id),name:String(p.name).trim().slice(0,32)}};
function create(host,code){if(!/^[A-F0-9]{10}$/.test(code))throw Error('Código inválido.');const p=player(host);return {code,hostId:p.id,players:[p],phase:'lobby',revision:0,state:null,replay:null,settleUntil:0}}
function member(r,id){let i=r.players.findIndex(p=>p.id===id);if(i<0)throw Error('Sem acesso.');return i}
function join(r,p){p=player(p);if(r.players.some(x=>x.id===p.id))return r;if(r.phase!=='lobby'||r.players.length>=2)throw Error('Sala indisponível.');return {...r,players:[...r.players,p],revision:r.revision+1}}
function view(r,id,now=Date.now()){let side=member(r,id);return {...r,side,host:id===r.hostId,serverNow:now}}
function apply(r,id,op,p={},now=Date.now()){const i=member(r,id),host=id===r.hostId;if(op==='leave')return null;if(!Number.isInteger(p.revision)||p.revision!==r.revision)throw Error('Estado desatualizado.');let n={...r,revision:r.revision+1};
if(op==='start'||op==='restart'){if(!host||r.players.length!==2||(op==='start'?r.phase!=='lobby':r.state?.phase!=='end')||now<r.settleUntil)throw Error('Operação inválida.');return {...n,phase:'match',state:P.start(),replay:null,settleUntil:0}}
if(r.phase!=='match'||r.state.phase!=='play'||r.settleUntil>now)throw Error('Aguarda o fim da tacada.');if(op==='resign')return {...n,state:{...r.state,phase:'end',winner:1-i,reason:'Desistência'},replay:null};
if(i!==r.state.turn)throw Error('Não é a tua vez.');
if(op==='place'){return {...n,state:P.place(r.state,p.x,p.y),replay:null}}
if(op==='shoot'){if(typeof p.angle!=='number'||typeof p.power!=='number')throw Error('Tacada inválida.');const req={angle:p.angle,power:p.power,pocket:p.pocket},f=P.shoot(r.state,req),duration=Math.ceil(f.steps/240*1000/1.35);return {...n,state:f.state,replay:{before:r.state,req,shotNo:f.state.shotNo,startedAt:now,duration},settleUntil:now+duration+550}}
throw Error('Operação inválida.')}
module.exports={create,join,view,apply};

