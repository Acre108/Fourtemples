// Checks data/houses.json: ages, parents, marriages, close kin, player seats and matches. Usage: node tools/check-houses.js [--list]
const fs=require('fs'),path=require('path');const D=JSON.parse(fs.readFileSync(path.join(__dirname,'../data/houses.json'),'utf8'));
const FA=new Map(JSON.parse(fs.readFileSync(path.join(__dirname,'../data/faith.json'),'utf8')).branches.map(b=>[b.id,b]));const bad=[],info=[],B=new Map(),hs=new Map(D.houses.map(h=>[h.id,h]));
const REALM='holt kess dun saf ori qar mir bra aur cal vel por car gar hal ava iro fell ash salt'.split(' ');
// Player seats each noble house holds, from the role sheet.
const SEATS={amaranth:3,ashby:3,aurel:4,brannagh:2,brisk:3,carrick:3,corvane:3,dellacourt:4,ferrant:3,garrow:4,hale:5,harrow:4,kestrel:4,lisle:6,mallory:3,marlowe:4,morrow:5,ostrel:3,pell:3,quillon:4,ravel:5,revel:3,sable:4,solenne:3,tarsis:5,thorne:3,vance:5,varn:3,ystrad:4};
for(const p of D.people){if(B.has(p.id))bad.push('twice: '+p.id);B.set(p.id,p);p.h=p.id.split('.')[0]}
const sp=new Map();for(const[a,b]of D.marriages){for(const x of[a,b])if(!B.has(x)){bad.push(`marriage names nobody: ${x}`)}if(!B.has(a)||!B.has(b))continue;for(const[x,y]of[[a,b],[b,a]])sp.set(x,[...(sp.get(x)||[]),y]);
 const A=B.get(a),C=B.get(b);if(A.s==C.s)info.push(`same-sex marriage: ${a}, ${b}`);if(Math.abs(A.b-C.b)>15)bad.push(`age gap ${a} ${b}`);if(Math.min(A.b,C.b)-Math.max(A.d||0,C.d||0)<18)bad.push(`married too young: ${a} ${b}`)}
const anc=(i,n=2,o=new Set())=>{if(n)for(const q of B.get(i)?.par||[]){o.add(q);anc(q,n-1,o)}return o};
const kin=(a,b)=>{const x=anc(a);return[...anc(b)].filter(q=>x.has(q))};
for(const p of D.people){if(!hs.has(p.h))bad.push('no house: '+p.id);if(p.at&&!REALM.includes(p.at))bad.push(`realm? ${p.id} ${p.at}`);if(p.d>=p.b)bad.push('died before birth: '+p.id);
 if(p.from&&!sp.has(p.id))bad.push('married in, but to nobody: '+p.id);if(p.note&&(p.note.length>170||/—/.test(p.note)))bad.push(`note ${p.note.length}: ${p.id}`);
 if(p.par){for(const q of p.par){const o=B.get(q);if(!o){bad.push(`parent? ${p.id} ${q}`);continue}const g=o.b-p.b;if(g<18||g>(o.s=='f'?46:62))bad.push(`parent's age ${g}: ${p.id} of ${q}`);if((o.d||0)>p.b+(o.s=='m'?0.7:0))bad.push(`born after ${q} died: ${p.id}`)}
  if(p.par.length==2&&!(sp.get(p.par[0])||[]).includes(p.par[1]))bad.push('parents not married: '+p.id)}
 if(p.seat&&(p.d||p.b<18))bad.push('seat held by the dead or a child: '+p.id)}
for(const[a,b]of D.marriages)if(B.has(a)&&B.has(b)&&kin(a,b).length)bad.push(`close kin married: ${a}, ${b}`);
for(const p of D.people)if(p.vows){if(!FA.has(p.vows))bad.push('unknown branch of the faith: '+p.id);else if(!p.d&&!FA.get(p.vows).free&&(sp.get(p.id)||[]).some(q=>!B.get(q).d))bad.push('vowed not to marry, but married: '+p.id)}
const by=(f)=>{const m={};for(const p of D.people){const k=f(p);if(k)(m[k]??=[]).push(p.id)}return m};
for(const[k,v]of Object.entries(by(p=>p.seat&&p.seat.join(' '))))if(v.length>1&&!/^(gar Marshal|saf Marshal|dun Marshal|car Marshal|holt Marshal|car Vassal|mir Marshal)/.test(k))bad.push(`seat filled ${v.length} times: ${k} ${v}`);
for(const[k,n]of Object.entries(SEATS)){const c=D.people.filter(p=>p.h==k&&p.seat).length;if(c!=n)bad.push(`${k}: ${c} seats, the role sheet has ${n}`)}
for(const h of D.houses){if(!h.unplayed&&!SEATS[h.id])bad.push('unknown house '+h.id);const g=D.people.filter(p=>p.h==h.id);const deep=g.some(p=>(p.seat||p.role)&&[...anc(p.id,1)].some(q=>B.get(q).par||B.get(q).from===undefined&&B.get(q).par));if(!deep)bad.push('no seat in '+h.id+' reaches two generations back')}
const free=p=>!p.d&&p.b>=18&&!(p.vows&&!FA.get(p.vows)?.free)&&!p.seat&&!p.role&&!(sp.get(p.id)||[]).some(q=>!B.get(q).d);
const F=D.people.filter(free);for(const h of D.houses){const n=F.filter(p=>p.h==h.id).length;if(n<3)bad.push(`${h.id}: only ${n} matches`)}
const soon=D.people.filter(p=>!p.d&&p.b>=16&&p.b<18).length;
const live=by(p=>!p.d&&p.n);for(const[k,v]of Object.entries(live))if(v.length>1)info.push('same first name, both living: '+v.join(', '));
if(process.argv.includes('--list')){console.log(info.join('\n'));for(const h of D.houses)console.log(h.id.padEnd(11),D.people.filter(p=>p.h==h.id).length,'people,',F.filter(p=>p.h==h.id).length,'free to marry')}
if(bad.length){console.log(bad.join('\n'));process.exit(1)}
console.log(`houses: ${D.people.length} people in ${D.houses.length} families, ${D.people.filter(p=>!p.d).length} living, ${D.people.filter(p=>p.seat).length} player seats, ${F.length} unplayed and free to marry, ${soon} more come of age during the game`);
