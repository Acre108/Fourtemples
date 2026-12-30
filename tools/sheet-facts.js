// Usage: node tools/sheet-facts.js <id>   Prints everything already fixed about one realm, with a terrain grid.
const L=require('./sheetlib.js'),id=process.argv[2];if(!L.IDS.includes(id))throw Error('ids: '+L.IDS);
const b=L.box(id),a=L.area(id),w=b[2]-b[0],h=b[3]-b[1],st=Math.max(2,Math.ceil(Math.max(w/80,h/60)));
console.log(`# ${L.NAMES[id]} (${id})  area ${Math.round(a).toLocaleString('en-GB')} km2  box x ${b[0]}..${b[2]} y ${b[1]}..${b[3]}`);
console.log('1 unit = 2.5 km. x grows EAST, y grows SOUTH.');
const q=L.K.find(k=>k.id==id);if(q)console.log('State:',q.st,'|',q.sys,'| note:',(q.note||'').replace(/<[^>]*>/g,''));
const n=Math.max(4,Math.min(16,Math.round(Math.sqrt(a)/38)));console.log(`\nTarget counts: towns ${n} (give or take 2), minor rivers ${Math.max(1,Math.round(n/2))}-${Math.max(2,Math.round(n*.8))}, areas ${Math.max(3,Math.round(n*.7))}, marks ${Math.max(4,Math.round(n*.8))}, coast ${id=='hal'?'0':'2-'+Math.max(3,Math.round(n*.5))} (only if there is sea coast or a great lake)`);
console.log('\n## Already fixed on this land (do not repeat or move)');for(const o of L.known(id))console.log(`- ${o.k}: ${o.n} at ${o.p}${o.id?' [port/place id '+o.id+']':''}${o.d?' - '+o.d:''}`);
for(const o of L.LF.labels){const g=[[0,0],[12,0],[-12,0],[0,12],[0,-12],[25,0],[-25,0],[0,25],[0,-25]].some(d=>L.at(L.REALM[id],[o.p[0]+d[0],o.p[1]+d[1]]));if(g)console.log(`- named ${o.k}: ${o.n} at ${o.p} - ${o.d}`)}
console.log('\n## Named world rivers touching it (source to mouth, points inside or near)');const seen={};for(const r of L.RIV){const p=r.l.filter(p=>L.at(L.REALM[id],p)||[[3,0],[-3,0],[0,3],[0,-3]].some(d=>L.at(L.REALM[id],[p[0]+d[0],p[1]+d[1]])));if(p.length)console.log(`- ${r.n}: ${p.filter((_,i)=>i%Math.ceil(p.length/9)==0||i==p.length-1).map(p=>p.map(Math.round).join(',')).join(' > ')}`)}
console.log('\n## Provinces: centre, type, language');for(const p of L.PRV.filter(p=>p[0]==id))console.log(`- ${p[1]} at ${p[3]},${p[4]}: ${p[6]?p[6][6]:'-'}${p[7]?', '+p[7].map(l=>L.LANG[l].name).join(' with minority '):''}`);
const ch='*bh%.w:^A~d!Gsn';console.log('\n## Terrain grid, one character every',st,'units. Legend:',L.G.bn.map((n,i)=>ch[i]+' '+n).join(', '),"| space = water, a digit or capital-free '-' = a neighbour's land, R = named river");
let hd='      ';for(let x=b[0];x<b[2];x+=st*10)hd+=String(Math.round(x)).padEnd(10);console.log(hd);const nb={};
for(let y=b[1];y<=b[3]+st;y+=st){let s=String(Math.round(y)).padStart(5)+' ';for(let x=b[0];x<=b[2]+st;x+=st){const p=[x,y];if(!L.at(L.LAND,p)){s+=' ';continue}const r=L.realmAt(p);if(r!=id){nb[r]=1;s+='-';continue}s+=L.RIV.some(v=>L.lineDist(p,v.l)<st*.55)?'R':ch[L.terrain(p)]}console.log(s.trimEnd())}
console.log('\nNeighbours in the frame:',Object.keys(nb).filter(i=>L.NAMES[i]).map(i=>L.NAMES[i]).join(', '));
