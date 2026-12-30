// HISTORICAL: describes the original map. For the current one use tools/facts.js.
// Derives geography facts and region renders from data/map-raw.json. Scale: 1 map unit = 2.5 km.
const fs=require('fs'),path=require('path');const root=path.join(__dirname,'..');
const {G,PRV,K}=JSON.parse(fs.readFileSync(root+'/data/map-raw.json'));const S=2.5;
const rings=d=>d.split('M').filter(Boolean).map(r=>r.replace('Z','').split('L').map(p=>p.split(',').map(Number)));
const ar=r=>{let s=0;r.forEach((p,i)=>{const q=r[(i+1)%r.length];s+=p[0]*q[1]-q[0]*p[1]});return Math.abs(s/2)};
const inR=(p,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>p[1])!=(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const inP=(p,d)=>rings(d).filter(r=>inR(p,r)).length%2==1;
const NM=Object.fromEntries(K.map(k=>[k.id,k.n]));Object.assign(NM,{iro:'Ironford',fell:'Fell Commune',ash:'Ashpeak',salt:'Saltgate'});
const realm=p=>{for(const k in G.k)if(inP(p,G.k[k]))return NM[k];return inP(p,G.land)?'unclaimed land':'WATER'};
const bio=p=>{let o='-';G.bio.forEach((d,i)=>{if(inP(p,d))o=G.bn[i]});return o};
const L=rings(G.land);const seg=(p,a,b)=>{const t=Math.max(0,Math.min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2||1)));return Math.hypot(p[0]-a[0]-t*(b[0]-a[0]),p[1]-a[1]-t*(b[1]-a[1]))};
const coast=p=>Math.min(...L.map(r=>Math.min(...r.map((a,i)=>seg(p,a,r[(i+1)%r.length])))));
const mtnD=p=>Math.min(...G.mtn.map(m=>Math.hypot(m[0]-p[0],m[1]-p[1])));
let o="# Historical: geography facts of the original map\n\n**Out of date on purpose.** These figures describe the original map (data/map-raw.json), before version 2 moved rivers, capitals, borders and coasts. For current figures see geography-facts.md. Written by tools/analyse.js.\n\n"+'Coordinates: x grows east, y grows SOUTH, centre 500,500. 1 unit = 2.5 km. Compass top = north.\n\n## Realms\n\n| Realm | Area km2 | Detached pieces (km2 @ centre) | Climate mix |\n|---|---|---|---|\n';
for(const k in G.k){const rs=rings(G.k[k]).map(r=>({a:ar(r)*S*S,c:[0,1].map(i=>Math.round(r.reduce((s,p)=>s+p[i],0)/r.length)),r}));const outer=rs.filter(x=>!rs.some(y=>y!==x&&inR(x.r[0],y.r)));
 o+=`| ${NM[k]} | ${Math.round(outer.reduce((s,x)=>s+x.a,0)).toLocaleString('en')} | ${outer.map(x=>Math.round(x.a).toLocaleString('en')+' @ '+x.c).join('; ')} | ${(G.bmix[k]||[]).map(([b,p])=>G.bn[b]+' '+p+'%').join(', ')} |\n`}
const all=L.map(r=>({a:ar(r)*S*S,r}));o+=`\nLargest land outlines (km2, some are lakes/holes): ${all.sort((a,b)=>b.a-a.a).slice(0,8).map(x=>Math.round(x.a).toLocaleString('en')+(all.some(y=>y!==x&&inR(x.r[0],y.r))?' [hole = inland water]':'')+' @ '+[0,1].map(i=>Math.round(x.r.reduce((s,p)=>s+p[i],0)/x.r.length))).join('; ')}\n`;
o+='\n## Inland waters\n\n';for(const x of all)if(all.some(y=>y!==x&&inR(x.r[0],y.r)))o+=`- ${Math.round(x.a).toLocaleString('en')} km2 @ ${[0,1].map(i=>Math.round(x.r.reduce((s,p)=>s+p[i],0)/x.r.length))}\n`;
o+='\n## Rivers\n\nGiven in stored point order; direction of flow is not stored. Distances in km.\n\n';
G.rivers.forEach((d,i)=>{const p=rings(d)[0];let len=0;p.forEach((q,j)=>j&&(len+=Math.hypot(q[0]-p[j-1][0],q[1]-p[j-1][1])));const e=q=>`${q} ${realm(q)}, ${bio(q)}, coast ${Math.round(coast(q)*S)} km, nearest mountain symbol ${Math.round(mtnD(q)*S)} km`;const seq=[];p.forEach(q=>{const b=bio(q)+'/'+realm(q);if(seq.at(-1)!=b)seq.push(b)});
 o+=`### R${i+1} (${Math.round(len*S)} km)\n- Start: ${e(p[0])}\n- End: ${e(p.at(-1))}\n- Passes: ${seq.join(' > ')}\n\n`});
o+='## Temples and marked places\n\n';for(const[t,p]of Object.entries(G.temples))o+=`- ${t.toUpperCase()} temple ${p}: ${realm(p)}, ${bio(p)}\n`;for(const[t,p]of Object.entries({...G.seas,...G.march}))o+=`- ${t} ${p}: ${realm(p)}\n`;
o+='\n## Provinces\n\n| Province | Centre | Climate at centre | Type | Coast km |\n|---|---|---|---|---|\n';for(const p of PRV)if(p[0]!='isle')o+=`| ${p[1]}${p[5]?' (capital)':''} | ${p[3]},${p[4]} | ${bio([p[3],p[4]])} | ${p[6][6]} | ${Math.round(coast([p[3],p[4]])*S)} |\n`;
fs.writeFileSync(root+'/data/geography-facts-original-map.md',o);
const BC=['#e8eef0','#3f6b55','#8c8a6a','#4f8a4a','#a9b55a','#2f7a60','#c4a05a','#8a8580','#d8d6d0','#78a89a'];
const R={world:[0,0,1000,1000],north:[80,40,780,400],west:[40,330,400,400],east:[600,280,380,560],south:[80,560,760,400],centre:[320,330,360,360]};
fs.mkdirSync(root+'/data/renders',{recursive:true});
for(const[n,b]of Object.entries(R)){const f=b[2]/1000,W=1500,H=Math.round(W*b[3]/b[2]);const T=(x,y,s,t,c='#111',w='600')=>`<text x="${x}" y="${y}" font-size="${s*f}" font-weight="${w}" text-anchor="middle" fill="${c}" stroke="#fff" stroke-width="${3*f}" paint-order="stroke">${t}</text>`;
 let v=`<rect x="0" y="0" width="1000" height="1000" fill="#5b93a8"/><path d="${G.land}" fill="#b8b8a8" fill-rule="evenodd"/><clipPath id="lc"><path d="${G.land}" clip-rule="evenodd"/></clipPath><g clip-path="url(#lc)">`+G.bio.map((d,i)=>`<path d="${d}" fill="${BC[i]}" fill-rule="evenodd"/>`).join('')+'</g>';
 v+=PRV.map(p=>`<path d="${p[2]}" fill="none" stroke="#333" stroke-width="${.8*f}" stroke-dasharray="${3*f}" clip-path="url(#lc)"/>`).join('')+Object.values(G.k).map(d=>`<path d="${d}" fill="none" stroke="#a01030" stroke-width="${2.6*f}"/>`).join('');
 v+=G.mtn.map(m=>`<path d="M${m[0]-6*m[2]},${m[1]+4}L${m[0]},${m[1]-7*m[2]}L${m[0]+6*m[2]},${m[1]+4}Z" fill="#4a4040" stroke="#fff" stroke-width=".5"/>`).join('')+G.rivers.map((d,i)=>{const p=rings(d)[0][3];return`<path d="${d}" fill="none" stroke="#0040ff" stroke-width="${4*f}"/>`+T(p[0]+8*f,p[1]-6*f,15,'R'+(i+1),'#0030c0')}).join('');
 v+=Object.entries(G.lab).map(([k,p])=>T(p[0],p[1],n=='world'?17:24,NM[k],'#900028','800')).join('')+Object.entries(G.temples).map(([t,p])=>`<circle cx="${p[0]}" cy="${p[1]}" r="${9*f}" fill="#ffe14a" stroke="#000" stroke-width="${2*f}"/>`).join('')+Object.entries(G.seas).map(([t,p])=>T(p[0],p[1],16,t,'#003848')).join('');
 if(n!='world')v+=PRV.filter(p=>p[0]!='isle').map(p=>T(p[3],p[4]+16*f,13,p[1]+' ['+p[6][6]+']')).join('');
 fs.writeFileSync(root+`/data/renders/${n}.html`,`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${b.join(' ')}" font-family="Segoe UI">${v}</svg>`);console.log(n,W,H)}
