// HISTORICAL: measures the original map (data/map-raw.json), not the current one.
// Independent check of the measurements behind the geography review. 1 unit = 2.5 km.
const fs=require('fs'),path=require('path');const {G,PRV}=JSON.parse(fs.readFileSync(path.join(__dirname,'../data/map-raw.json')));const S=2.5;
const rings=d=>d.split('M').filter(Boolean).map(r=>r.replace('Z','').split('L').map(p=>p.split(',').map(Number)));
const inR=(p,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>p[1])!=(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const inP=(p,rs)=>rs.filter(r=>inR(p,r)).length%2==1;
const seg=(p,a,b)=>{const t=Math.max(0,Math.min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2||1)));return Math.hypot(p[0]-a[0]-t*(b[0]-a[0]),p[1]-a[1]-t*(b[1]-a[1]))};
const pr=(p,r)=>Math.min(...r.map((a,i)=>seg(p,a,r[(i+1)%r.length])));
const rr=(A,B)=>{let m=[1e9];for(const[x,y]of[[A,B],[B,A]])for(const p of x){const d=pr(p,y);if(d<m[0])m=[d,p]}return`${Math.round(m[0]*S)} km near ${m[1]}`};
const L=rings(G.land),near=(x,y)=>L.map(r=>({r,d:Math.hypot(r.reduce((s,p)=>s+p[0],0)/r.length-x,r.reduce((s,p)=>s+p[1],0)/r.length-y)})).sort((a,b)=>a.d-b.d)[0].r;
const aur=rings(G.k.aur),strip=aur.find(r=>inR([151,735],r)),main=aur.find(r=>inR([421,817],r));
console.log('Narrows: Velmont-Aurenne main',rr(rings(G.k.vel)[0],main));console.log('Narrows: Saltgate-Aurenne main',rr(rings(G.k.salt)[0],main));
for(const k of['salt','vel','car'])console.log('strip to',k,rr(strip,rings(G.k[k])[0]));console.log('strip to Aurenne main',rr(strip,main));
const cont=L.find(r=>inR([500,500],r));const mir=rings(G.k.mir).find(r=>inR([895,679],r));console.log('Mirevale main on continental outline?',[[895,679],[867,729],[829,755],[939,611]].map(p=>p+':'+inR(p,cont)).join(' '),'| Qareth centre',inR([715,689],cont),'| Mirevale-Qareth gap',rr(mir,rings(G.k.qar)[0]));
const cap=PRV.find(p=>p[1]=='Qareth');const ocean=L.filter(r=>r===cont)[0];console.log('Qareth capital province to ocean coast',rr(rings(cap[2])[0],cont));
const at=PRV.find(p=>p[0]=='ori'&&inP([810,500],rings(p[2])));console.log('Eastern Temple lies in',at[1]);
for(const k of['ava','iro'])console.log('W temple to',k,Math.round(Math.min(...rings(G.k[k]).map(r=>pr([190,500],r)))*S),'km');
console.log('W temple to R6',Math.round(Math.min(...rings(G.rivers[5]).map(r=>{let m=1e9;for(let i=1;i<r.length;i++)m=Math.min(m,seg([190,500],r[i-1],r[i]));return m}))*S),'km');
const bio=G.bio.map(rings);for(const p of PRV.filter(p=>p[6][6]=='breadbasket')){const r=rings(p[2]);let n=0,h={};for(let x=440;x<770;x+=3)for(let y=150;y<340;y+=3)if(inP([x,y],r)){n++;let o='none';bio.forEach((b,i)=>{if(inP([x,y],b))o=G.bn[i]});h[o]=(h[o]||0)+1}console.log(p[1],Object.entries(h).map(([k,v])=>k+' '+Math.round(v/n*100)+'%').join(', '))}
