// Checks the towns, villages and castles of every sheet marked "filled", and that only cities and major harbours reach the world map. See SETTLEMENT-PLAN.md.
const fs=require('fs'),L=require('./sheetlib.js'),M=require('./elevation.js')(),C=require('./climate.js')(M),J=f=>JSON.parse(fs.readFileSync(L.root+'/data/'+f,'utf8'));
const F=J('families.json'),RD=J('routes.json'),TARGET={"aur":[4,17,5],"bra":[3,14,3],"cal":[3,14,3],"vel":[2,15,5],"por":[3,14,3],"car":[4,17,4],"gar":[4,18,5],"iro":[0,2,1],"salt":[1,3,1],"hal":[0,10,3],"holt":[1,12,4],"kess":[1,12,3],"ava":[6,39,8],"fell":[2,6,1],"dun":[2,16,5],"ash":[0,2,1],"saf":[3,14,4],"ori":[1,13,5],"qar":[3,20,7],"mir":[5,16,2]};
const out=[],h=fs.readFileSync(L.root+'/maps/four-temples-map-v2.html','utf8'),city=JSON.parse(h.match(/Object\.assign\(CITY,(\{.*?\})\);\n/)[1]);// distance to the nearest lake (body 0 is the salt Sunken Sea, -1 is land or ocean)
const lake=p=>{let b=99;for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++)if(M.body[M.cell([p[0]+x,p[1]+y])]>0)b=Math.min(b,Math.hypot(x,y));return b};
let done=0,places=0;const seats={};
for(const id of L.IDS){const s=J('sheets/'+id+'.json'),say=t=>out.push(id+': '+t);places+=s.towns.length;
 // nothing below a city on the world map
 for(const t of s.towns)if(city[t.n])say(t.n+' is on the world map');for(const[i,o]of Object.entries(s.ports||{})){const c=city[o.n];if(!c)say('harbour '+o.n+' is missing from the journey planner');else if(!c.minor!=RD.majorHarbours.includes(i))say(o.n+' is wrongly marked major or minor')}
 for(const t of s.towns){if((t.fam||t.seat)&&t.k!='castle')say(t.n+': only a castle can have a family');if(t.seat&&!t.fam)say(t.n+': a major seat needs a family');if(t.fam){const f=F.families.find(f=>f.n==t.fam);if(!f)say(t.n+': unknown family '+t.fam);else if(t.seat){if(f.realm!=id)say(t.fam+' has its major seat in the wrong realm');(seats[t.fam]||=[]).push(t.n)}}}
 if(!s.filled)continue;done++;const kn=L.known(id),riv=[...L.RIV.map(r=>r.l),...s.rivers.map(r=>r.pts)],springs=s.marks.filter(m=>m.k=='spring').map(m=>m.p),linked=new Set(s.roads.flat());
 const main=L.NET.edges.filter(e=>'HRT'.includes(e.t)&&e.d).map(e=>L.rings(e.d)[0]);
 for(const t of s.towns){const c=M.cell(t.p),d=Math.min(...riv.map(l=>L.lineDist(t.p,l)),...springs.map(q=>Math.hypot(q[0]-t.p[0],q[1]-t.p[1])),lake(t.p)),wet=C.R[c]>=48;
  if(d>4&&!wet&&!/\b(wells?|springs?|cisterns?|ponds?|snow|streams?|channels?)\b/i.test(t.d))say(t.n+': no fresh water within 10 km, too little rain for wells ('+C.R[c].toFixed(0)+'), and no reason given');
  if(['village','town'].includes(t.k)&&[8,12].includes(L.terrain(t.p)))say(t.n+': on '+L.tname(t.p));
  if(['town','castle'].includes(t.k)&&!linked.has(t.n)&&Math.min(...main.map(l=>L.lineDist(t.p,l)))>1.5)say(t.n+': no road');
  if(t.k=='castle'&&Math.min(...[...s.towns.filter(o=>o!=t&&o.k!='castle'),...kn].map(o=>Math.hypot(o.p[0]-t.p[0],o.p[1]-t.p[1])))>20)say(t.n+': no town or village within 50 km')}
 const n=k=>s.towns.filter(t=>t.k==k).length,[,v,c]=TARGET[id]||[];if(TARGET[id]){if(n('castle')<c)say('castles '+n('castle')+', planned '+c);if(n('village')<v)say('villages '+n('village')+', planned at least '+v)}
 for(const f of F.families.filter(f=>f.realm==id))if((seats[f.n]||[]).length!=1)say(f.n+' needs exactly one major seat, has '+(seats[f.n]||[]).length);
 const inside=(p,d)=>L.rings(d).reduce((o,r)=>{for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>p[1])!=(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])o=!o}return o},false);
 for(const p of L.PRV.filter(p=>p[0]==id&&F.castleProvinces.includes(p[1])))if(!s.towns.some(t=>t.k=='castle'&&inside(t.p,p[2])))say('province '+p[1]+' had a castle in the playtest and has none here')}
out.forEach(o=>console.log(o));console.log(out.length?out.length+' settlement problem(s)':'Settlements OK: '+places+' places, '+done+' of 20 kingdoms filled, '+Object.keys(seats).length+' of '+F.families.length+' families seated');process.exitCode=out.length?1:0;
