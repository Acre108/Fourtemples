// Cross-country geography check. Usage: node tools/check-geography.js [--quiet]
// Measures to line segments and shorelines, first in the source data, then in the lines the atlas actually draws. Gaps are in km.
const fs=require('fs'),L=require('./sheetlib.js'),S=2.5,TOL=.5,out=[];const say=(w,n,want,q,d)=>out.push(`${w}: ${n}: ${want}, near ${q.map(v=>v.toFixed(0))}, gap ${(d*S).toFixed(1)} km`);
const sheets=Object.fromEntries(L.IDS.map(i=>[i,JSON.parse(fs.readFileSync(L.root+'/data/sheets/'+i+'.json','utf8'))]));
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
// rivers: main = [{n,l}], loc = [{n,l,id}], marks = [{n,k,p,id}], roads = [line], shore/onLand come from the source coast
function check(w,main,loc,marks,roads,tol){const all=[...main,...loc];
 const wet=p=>!L.onLand(p)||L.shore(p).d<=tol;
 main.forEach(r=>{const a=r.l[0],z=r.l.at(-1),s=L.shore(a);if(L.onLand(a)&&s.d>tol&&s.d<4)say(w,r.n+' source','should leave its lake',s.q,s.d);
  if(!wet(z)){const j=all.filter(o=>o!=r).map(o=>({n:o.n,...L.proj(z,o.l)})).sort((x,y)=>x.d-y.d)[0],t=L.shore(z);if(j.d>tol)say(w,r.n+' mouth',j.d<t.d?'should join '+j.n:'should reach the water',t.d<j.d?t.q:j.q,Math.min(t.d,j.d))}});
 for(const r of loc){const z=r.l.at(-1),o=all.filter(o=>o!=r&&(!o.id||o.id==r.id)),j=o.map(x=>({n:x.n,...L.proj(z,x.l)})).sort((x,y)=>x.d-y.d)[0],t=L.shore(z);
  if(!wet(z)&&j.d>tol)say(w,r.id+' '+r.n+' mouth',j.d<t.d?'should join '+j.n:'should reach the water',t.d<j.d?t.q:j.q,Math.min(t.d,j.d));
  for(const x of o)for(const c of L.crossings(r.l,x.l)){const past=dist(c.q,r.l[c.i])+L.len(r.l.slice(c.i));if(past>tol&&dist(c.q,x.l.at(-1))>tol&&dist(c.q,x.l[0])>tol&&dist(c.q,r.l[0])>tol)say(w,r.id+' '+r.n,'crosses '+x.n+' and carries on',c.q,past)}}
 for(const m of marks){if(!['bridge','waterfall'].includes(m.k))continue;const j=all.map(o=>({o,...L.proj(m.p,o.l)})).sort((x,y)=>x.d-y.d)[0];if(j.d>tol){say(w,m.id+' '+m.n,'should sit on '+j.o.n,j.q,j.d);continue}
  if(m.k=='bridge'&&roads){const sd=new Set;for(const l of roads(m.id)){const q=L.proj(m.p,l);if(q.d>1)continue;for(let i=1;i<l.length;i++){const n=Math.ceil(dist(l[i-1],l[i])*4)||1;for(let k=0;k<=n;k++){const p=[l[i-1][0]+(l[i][0]-l[i-1][0])*k/n,l[i-1][1]+(l[i][1]-l[i-1][1])*k/n],e=dist(p,m.p);if(e>.8&&e<3.5){const v=L.proj(p,j.o.l);if(v.d>.3)sd.add(v.side)}}}}if(sd.size<2)say(w,m.id+' '+m.n,'needs a road on each bank',m.p,0)}}}
const marks=L.IDS.flatMap(id=>sheets[id].marks.map(m=>({...m,id})));
check('source',L.RIV,L.IDS.flatMap(id=>sheets[id].rivers.map(r=>({n:r.n,l:r.pts,id}))),marks,null,TOL);
// what the atlas draws, with its small display wobble (up to about 0.8 units, 2 km) left in
const h=fs.readFileSync(L.root+'/maps/four-temples-atlas.html','utf8'),i=h.indexOf('const T='),T=JSON.parse(h.slice(i+8,h.indexOf('\n',i)).replace(/;\s*$/,''));const ln=d=>L.rings(d)[0];
check('atlas',T.riv.map((d,i)=>({n:T.rn[i],l:ln(d)})),L.IDS.flatMap(id=>T.S[id].items.filter(x=>x.path).map(x=>({n:x.n,l:ln(x.path),id}))),L.IDS.flatMap(id=>T.S[id].items.filter(x=>x.g=='marks').map(m=>({...m,id}))),id=>[...T.roads.map(r=>ln(r[1])),...T.S[id].roads.map(ln)],.9);
// fixed places
const cap=Object.fromEntries(L.capitals.map(c=>[c[0],c[2]])),T5=L.G.temples;if(dist(cap.ori,T5.e))say('places','Oriel','the city stands at the Eastern Temple',T5.e,dist(cap.ori,T5.e));
const nar=(L.G.names.find(l=>l.n=='The Narrows')||{}).p||L.G.seas['The Narrows'],toll=L.NET.places.nar.p;if(dist(nar,toll)>5)say('places','The Narrows label','should mark the toll strait',toll,dist(nar,toll));
for(const i of['salt','aur'])if(!T.S[i].items.some(x=>x.n=='The Narrows'))out.push('places: The Narrows is missing from sheet '+i);
const cf=L.proj(L.NET.places.cf.p,L.RIV.find(r=>r.n=='Iron river').l);if(cf.d>TOL)say('places','Cinder Ford','should sit on the Iron river',cf.q,cf.d);
for(const id of L.IDS)for(const t of[...sheets[id].towns,...sheets[id].marks])if(/ford$/i.test(t.n)&&!/[Kk]eep/.test(t.n)){const d=[...L.RIV.map(r=>r.l),...sheets[id].rivers.map(r=>r.pts)].map(l=>L.proj(t.p,l)).sort((a,b)=>a.d-b.d)[0];if(d.d>3)say('places',id+' '+t.n,'is named for a ford but has no river',d.q,d.d)}
// coasts: lanes stay on water, off shoals and rocks, and out of winter ice unless they close for it; harbours reach the ocean
{const CO=JSON.parse(fs.readFileSync(L.root+'/data/coasts.json','utf8')),C=L.G.coast,inD=(p,d)=>{let c=false;for(const r of L.rings(d))for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>p[1])!=(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c},walk=l=>l.flatMap((a,i)=>{const b=l[i+1];if(!b)return[a];const n=Math.ceil(dist(a,b)*3)||1;return Array.from({length:n},(_,k)=>[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])});
 const worst=(what,bad)=>{if(bad.length)say('coast',what[0],what[1],bad[0],bad.length/3)};const E=L.NET.edges.filter(e=>'SO'.includes(e.t)&&e.d),nm=e=>'lane '+[e.a,e.b].map(i=>L.NET.nodes[i].id||L.NET.nodes[i].p).join(' to ');
 const rocks=Object.values(L.RD.hazards).flatMap(h=>h.rocks);
 for(const e of E){const p=walk(ln(e.d));worst([nm(e),'runs over land'],p.filter(q=>L.onLand(q)&&L.shore(q).d>.3));CO.shoals.forEach((s,i)=>{if(!s.pass)worst([nm(e),'runs over shoal '+(s.n||i)],p.filter(q=>!L.onLand(q)&&inD(q,C.shoals[i])))});worst([nm(e),'passes over rocks'],p.filter(q=>rocks.some(r=>dist(q,r)<1.5)));if(e.t=='S')worst([nm(e),'is open all year but lies in winter ice'],p.filter(q=>inD(q,C.ice)))}
 if(!E.some(e=>e.t=='O'&&walk(ln(e.d)).some(q=>inD(q,C.ice))))out.push('coast: no outer lane meets the winter ice');
 for(const c of CO.currents)worst(['current '+(c.n||c.line[0]),'runs over land'],walk(c.line).filter(L.onLand));
 // the Narrows: the lane must pass close under Saltgate's fort, and the bar must close Qareth's bay
 const fort=sheets.salt.towns.find(t=>t.n=='Compline').p,nr=Math.min(...E.map(e=>L.lineDist(fort,ln(e.d))));if(nr>4.5)out.push('coast: ships pass '+(nr*S).toFixed(0)+' km from Compline');
 {const bar=CO.shoals.findIndex(s=>s.pass=='bar');const deep=(x,y)=>{const p=[x+.5,y+.5];return Math.hypot(x-500,y-500)<489&&!L.onLand(p)&&!inD(p,C.shoals[bar])};const reach=(from,to,stop)=>{const st=[from],seen=new Set([from+'']);while(st.length){const[x,y]=st.pop();if(Math.hypot(x-to[0],y-to[1])<2)return true;for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=[x+i,y+j],k=q+'';if(seen.has(k)||q[0]<730||q[0]>900||q[1]<640||q[1]>830)continue;seen.add(k);if(stop(q)||!deep(...q))continue;st.push(q)}}return false};
  if(reach([774,785],[790,815],q=>q[1]<750))out.push('coast: a deep ship can enter the Bay of Qareth round the end of the Zarrine Bar');}
 const adj={};for(const e of L.NET.edges)if('SOE'.includes(e.t)){(adj[e.a]||=[]).push(e.b);(adj[e.b]||=[]).push(e.a)}const seen=new Set([L.NET.places.nar.n]),st=[...seen];while(st.length)for(const n of adj[st.pop()]||[])if(!seen.has(n)){seen.add(n);st.push(n)}for(const[i,a]of Object.entries(L.NET.places))if(a.k=='port'&&!seen.has(a.n))out.push('coast: harbour '+a.name+' has no way to the sea lanes');
 for(const n of CO.anchorages)if(!L.IDS.some(i=>T.S[i].items.some(x=>x.n==n&&x.anc)))out.push('coast: anchorage not on any sheet: '+n);
 const used={};for(const i of L.IDS)for(const g of['towns','marks','coast','areas','rivers'])for(const a of sheets[i][g])used[a.n]=i;for(const a of['shoals','currents','shores','places'])for(const c of CO[a])if(c.n&&used[c.n])out.push('coast: name used twice: '+c.n);
 for(const[n,t]of[['The Tithe Sands','aur'],['The Zarrine Bar','qar'],['The Withy Marks','mir']])if(!T.S[t].items.some(x=>x.n==n))out.push('coast: '+n+' is missing from sheet '+t)}
const w=fs.readFileSync(L.root+'/maps/four-temples-map-v2.html','utf8');for(const s of['Proposed location.','Ford’s position is proposed'])if(w.includes(s))out.push('text: world map still says "'+s+'"');
if(L.NET.trade.length!=L.RD.trade.length||L.NET.trade.some(t=>!t.e.length))out.push('trade: an itinerary no longer resolves');
if(!process.argv.includes('--quiet'))out.forEach(o=>console.log(o));console.log(out.length?out.length+' geography problem(s)':'Geography OK: '+L.NET.trade.length+' trade itineraries resolve');process.exitCode=out.length?1:0;
