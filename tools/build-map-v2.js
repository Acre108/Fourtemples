// Builds map version 2 from the untouched original. Run: node tools/build-map-v2.js
// Coordinates: x east, y south, centre 500,500, 1 unit = 2.5 km.
const fs=require('fs'),path=require('path'),pc=require('./clip.js');const root=path.join(__dirname,'..');
const {G,PRV,K}=JSON.parse(fs.readFileSync(root+'/data/map-raw.json'));const S=2.5,C=[500,500];
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
// ---- geometry helpers
const rings=d=>d.split('M').filter(Boolean).map(r=>r.replace('Z','').split('L').map(p=>p.split(',').map(Number)));
const line=d=>rings(d)[0];
const toMP=d=>{const rs=rings(d).filter(r=>r.length>2).map(r=>[[r]]);return pc.xor(...rs)};
const LG=JSON.parse(fs.readFileSync(root+'/data/languages.json'));
const f1=v=>+v.toFixed(1);
const toD=mp=>mp.flatMap(p=>p).map(r=>'M'+r.slice(0,-1).map(q=>f1(q[0])+','+f1(q[1])).join('L')+'Z').join('');
const lineD=p=>'M'+p.map(q=>f1(q[0])+','+f1(q[1])).join('L');
const rA=r=>{let s=0;for(let i=0;i<r.length-1;i++)s+=r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1];return Math.abs(s/2)};
const area=mp=>mp.reduce((s,p)=>s+rA(p[0])-p.slice(1).reduce((a,h)=>a+rA(h),0),0);
const clean=(mp,min=2)=>mp.filter(p=>rA(p[0])>min);
const inR=(p,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>p[1])!=(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const inMP=(p,mp)=>mp.some(q=>inR(p,q[0])&&!q.slice(1).some(h=>inR(p,h)));
const dens=(r,m)=>r.flatMap((a,i)=>{const b=r[i+1];if(!b)return[a];const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/m));return Array.from({length:n},(_,k)=>[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])});
const mapMP=(mp,f,m)=>pc.union(...mp.map(p=>p.map(r=>{const q=dens(r,m).map(f);q[q.length-1]=q[0];return q})).map(p=>[p]));
const buf=(pts,w,j=.25)=>{const P=dens(pts,6),W=P.map(()=>w*(1-j+2*j*rnd()));const g=[];P.forEach((p,i)=>{g.push([[Array.from({length:13},(_,k)=>{const a=k%12*Math.PI/6;return[p[0]+W[i]*Math.cos(a),p[1]+W[i]*Math.sin(a)]})]]);const q=P[i+1];if(q){const L=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[-(q[1]-p[1])/L,(q[0]-p[0])/L],a=W[i],b=W[i+1],A=[p[0]+n[0]*a,p[1]+n[1]*a];g.push([[A,[q[0]+n[0]*b,q[1]+n[1]*b],[q[0]-n[0]*b,q[1]-n[1]*b],[p[0]-n[0]*a,p[1]-n[1]*a],A]])}});return pc.union(...g)};
const poly=p=>[[[...p,p[0]]]];
const wig=(pts,a=2.2)=>dens(pts,9).map((p,i,A)=>i==0||i==A.length-1||pts.some(q=>q[0]==p[0]&&q[1]==p[1])?p:[p[0]+(rnd()-.5)*2*a,p[1]+(rnd()-.5)*2*a]);
// ---- 1. Hallowmere: keep the round heart, push the edge out along spurs and in along river valleys
const hal0=toMP(G.k.hal)[0][0];const deg=p=>Math.atan2(p[1]-500,p[0]-500)*180/Math.PI;
const R0=t=>{let lo=60,hi=200;for(let i=0;i<24;i++){const m=(lo+hi)/2;inR([500+m*Math.cos(t),500+m*Math.sin(t)],hal0)?lo=m:hi=m}return lo};
const RT=Array.from({length:720},(_,i)=>R0((i/2-180)*Math.PI/180));
const VAL=[5,31,65,148,168],SPUR=[-152,-130,-104,-78,-50,-27,18,49,86,107,128,158,-172];
const dA=(a,b)=>{const d=Math.abs(a-b)%360;return Math.min(d,360-d)};
const warp=p=>{const x=p[0]-500,y=p[1]-500,r=Math.hypot(x,y);if(r<40||r>230)return p;const a=deg(p),R=RT[Math.floor((a+180)*2)%720],w=Math.exp(-(((r-R)/24)**2));if(w<.004)return p;let d=0;for(const v of VAL)d-=13*Math.exp(-((dA(a,v)/5)**2));for(const s of SPUR)d+=9*Math.exp(-((dA(a,s)/6)**2));const t=a*Math.PI/180;d+=3.2*Math.sin(17*t+1)+2.4*Math.sin(29*t+4)+1.6*Math.sin(47*t+2)-1;const q=(r+d*w)/r;return[500+x*q,500+y*q]};
const W=d=>mapMP(toMP(d),warp,4);
let land=W(G.land);const k={};for(const i in G.k)k[i]=W(G.k[i]);let bio=G.bio.map(W);
// ---- 2. Coastline changes
const channel=buf([[840,686],[847,696],[852,703],[839,721],[827,738],[818,742],[809,748],[800,753]],3.2,.2);
const strait=buf([[929,560],[938,556],[942,549],[948,542.5],[953,541]],2.4,.1);
land=pc.difference(land,channel,strait);
const head=pc.difference(poly([[316,803],[326,807.2],[334,809.8],[341,813.4],[343,818.3],[340,821.6],[331,820.5],[323,820],[314,826]]),k.vel);
land=pc.union(land,head);
const LF=JSON.parse(fs.readFileSync(root+'/data/landforms.json'));for(const[l,w]of LF.cuts)land=pc.difference(land,buf(l,w,.2));for(const[x,y,a,b,t]of LF.lakes){const q=t*Math.PI/180;land=pc.difference(land,poly(Array.from({length:22},(_,i)=>{const u=i*Math.PI/11,w=1+.13*Math.sin(3*u+x),X=a*w*Math.cos(u),Y=b*w*Math.sin(u);return[x+X*Math.cos(q)-Y*Math.sin(q),y+X*Math.sin(q)+Y*Math.cos(q)]})))}k.salt=pc.union(k.salt,head);
const stripPiece=k.aur.filter(p=>inR([151,735],p[0]));// The strip: Carrick holds the north, Aurenne the middle and south.
const nCut=poly([[60,640],[230,640],[196,703],[181,717],[168,733],[158,741],[149,757],[133,771],[100,810],[60,810]]);
const sCut=poly([[226,771],[218.2,779],[208,791],[195.6,807],[180,830],[180,920],[330,920],[330,800],[260,740]]);
const strip={n:pc.intersection(stripPiece,nCut)};strip.s=pc.difference(pc.intersection(stripPiece,sCut),nCut);strip.m=pc.difference(stripPiece,nCut,sCut);
k.aur=pc.difference(k.aur,nCut.length?strip.n:[]);k.car=pc.union(k.car,strip.n);
for(const i in k)k[i]=clean(pc.intersection(k[i],land),1);
// ---- 3. Terrain and climate painting
const paint=(i,mp,only)=>{mp=pc.intersection(mp,land);if(only!=null)mp=pc.intersection(mp,bio[only]);if(!mp.length)return;bio=bio.map((b,j)=>j==i?pc.union(b,mp):b.length?pc.difference(b,mp):b)};
const HI=7,FOR=3,GR=4,HEATH=2;
const RIV={
 r3v:[[592,506],[606,508],[626,513]],r4v:[[551,604],[548,614],[546,624]],r5v:[[414,554],[404,558],[388,564]],r6v:[[402,508],[391,511],[374,523]],r7v:[[584,553],[598,560],[612,565]]};
for(const[n,p]of Object.entries(RIV))paint(n=='r5v'||n=='r6v'?FOR:GR,buf(p,4.2,.3));
const porRidge=[[470,611],[462,619],[453,628],[445,636],[438.5,643]];paint(HI,buf(porRidge,4,.3));
const ashRidge=[[671,298],[690,316],[705,335],[716,352],[727,368],[741,384],[752,402]];paint(HI,buf(ashRidge,11,.25));paint(HI,buf([[727,368],[712,378],[700,387]],8,.3));
const safHills=[[745,352],[768,343],[790,331],[808,317],[826,311]];paint(HI,buf(safHills,5,.3));
const garHills=[[204,502],[214,498],[226,497],[236,503]];paint(HI,buf(garHills,6.5,.3));
paint(HI,buf([[612,441],[621,436],[632,430]],5,.3));paint(HI,buf([[318,803],[328,811],[338,816]],5,.1));
paint(HEATH,pc.intersection(poly([[596,140],[630,146],[665,136],[700,120],[700,180],[596,180]]),k.fell));
paint(GR,pc.intersection(poly([[466,222],[486,212],[520,214],[550,220],[585,216],[620,224],[655,232],[690,236],[725,246],[748,264],[742,292],[748,318],[722,328],[690,312],[660,290],[620,280],[560,262],[466,250]]),k.ava),HEATH);
paint(FOR,buf([[352,432],[350,455],[351,480],[356,505]],6,.35),GR);
const nz=(x,y)=>[1.5*Math.sin(x/5.1+y/8.3)+1.2*Math.sin(y/3.7-x/9.1+2),1.5*Math.sin(y/5.3-x/7.9+1)+1.2*Math.sin(x/3.9+y/9.7+3)];
const rough=mp=>mp.length?clean(mapMP(mp,p=>{const r=Math.hypot(p[0]-500,p[1]-500);if(r<72)return p;const n=nz(...p);return[p[0]+n[0],p[1]+n[1]]},3.5),3):mp;
for(const i in LF.terrain){bio[+i]=[];G.bn[+i]=LF.terrain[i]}
for(const[i,l,w,only]of LF.paint)paint(i,w?buf(l,w,.3):poly(l),only);
// snowline and salt marsh; the random sequence is put back afterwards, so nothing else on the map shifts
{const keep=seed,arc=([a,b,r,s])=>{const q=[],n=24;for(let i=0;i<=n;i++){const t=(a+(b-a)*i/n)*Math.PI/180;q.push([500+(s-3*Math.abs(i-n/2)/n*2+2*Math.sin(i*1.7))*Math.cos(t),500+(s-3*Math.abs(i-n/2)/n*2+2*Math.sin(i*1.7))*Math.sin(t)])}for(let i=n;i>=0;i--){const t=(a+(b-a)*i/n)*Math.PI/180;q.push([500+r*Math.cos(t),500+r*Math.sin(t)])}return poly(q)};paint(8,arc(LF.snowline.west),7);paint(7,arc(LF.snowline.east),8);
 const w=LF.saltmarsh.width,fen=bio[9],near=p=>[0,1,2,3,4,5,6,7].some(a=>inMP([p[0]+2.5*Math.cos(a*.7854),p[1]+2.5*Math.sin(a*.7854)],fen)),runs=[];for(const pg of land)for(const r of pg){if(rA(r)<700&&!r.some(near))continue;let run=[];for(const p of dens(r,4)){if(near(p)&&!LF.saltmarsh.fresh.some(f=>Math.hypot(p[0]-f[0],p[1]-f[1])<f[2]))run.push(p);else{if(run.length>1)runs.push(run);run=[]}}if(run.length>1)runs.push(run)}
 for(const r of runs)paint(15,buf(r,w,.3),9);seed=keep}
for(const v of LF.volcanoes)if(v.size&&!inMP(v.p,land))throw Error('volcano at sea '+v.n);
bio=bio.map(rough);const hills=clean(pc.union(bio[7],bio[8]),6);
// ---- 4. Rivers (all listed source to mouth unless noted)
const o=G.rivers.map(line);const r1=[...o[0]].reverse(),r2=[...o[1]].reverse().slice(1,-1);
const rivers=[
 [...r1,...wig([[466,364],[484,361],[500,358],[518,359],[535.8,361.2]]).slice(1)],
 [...r2,...wig([[535.8,361.2],[560,364],[590,386],[620,396],[640,402],[660,408],[672,411]]).slice(1)],
 [...wig([[588,505],[606,508],[624.3,513.1]]),...o[2].slice(1)],
 wig([[664,477],[663.6,479],[655,489],[643.8,503],[638,513],[640,519.5]],1),
 [...wig([[553,602],[550,609],[546.8,615.9]]),...o[3].slice(1)],
 [...wig([[417,553],[404,558],[391.7,562.5]]),...o[4].slice(1,-2),[195,708]],
 [...wig([[405,507],[392,511],[380.7,512.5]]),...o[5].slice(1)],
 [...wig([[581,552],[598,560],[615,566],[640,577],[658.9,584.5]]),...o[6].slice(1),...wig([[762.4,645.4],[785,655],[812,668],[831,680],[843,691]]).slice(1)],
 [[274,374],...o[7].slice(1)],
 wig([[320,393],[300,406],[282,416],[260,425],[241,432],[232,455],[226,481],[200,486],[174,490]]),
 wig([[327,575],[336.8,581.7]],1),
 wig([[447,252],[450,235],[444,215],[443,194]]),wig([[440,167],[432,145],[436,125],[429.5,104]]),wig([[429,95],[430,84],[428.8,75]],1),
 wig([[640,281],[655,268],[680,262],[710,255],[740,250],[770,238],[800,229],[807,227]]),
 wig([[345,281],[320,284],[290,293],[256,297],[210,290],[168,285],[162,285]]),
 wig([[641,766],[630,774],[617,785],[604.6,792.7]],1),wig([[485,611],[482,640],[482,670]]),wig([[742,399],[735,408],[726,417.5]],1)];
// the Tarsin keeps a strip of country green all the way through the scrub
{const keep=seed;paint(GR,clean(buf(rivers[7].filter(p=>p[0]>655&&p[0]<815).filter((p,i,a)=>!i||Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1])>.5),4.2,.3),3),6);seed=keep}
// Close small gaps: a river that starts or ends within 3 units of a lake or the sea is carried just into the water.
{const edge=p=>{let b=[1e9];for(const r of land.flat())for(let i=1;i<r.length;i++){const a=r[i-1],c=r[i],x=c[0]-a[0],y=c[1]-a[1],n=x*x+y*y,t=n?Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/n)):0,q=[a[0]+x*t,a[1]+y*t],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<b[0])b=[d,q]}return b};
const into=p=>{if(!inMP(p,land))return null;const[d,q]=edge(p);if(d>3)return null;const u=d||1;return d<.01?null:[q[0]+(q[0]-p[0])/u*.5,q[1]+(q[1]-p[1])/u*.5]};
for(const r of rivers){const a=into(r[0]);if(a)r.unshift(a);const z=into(r.at(-1));if(z)r.push(z)}}
// ---- 5. Mountain symbols: ridges, not scatter
let mtn=G.mtn.filter(m=>Math.hypot(m[0]-500,m[1]-500)>138||0).map(m=>[...warp(m),m[2]]);
for(const a of SPUR){let t=a+(rnd()-.5)*6;const R=RT[Math.floor((a+180)*2)%720];for(let r=44+rnd()*10;r<R-2;r+=13.5){t+=(rnd()-.5)*5;const q=t*Math.PI/180,p=[500+r*Math.cos(q),500+r*Math.sin(q)];if(!mtn.some(m=>Math.hypot(m[0]-p[0],m[1]-p[1])<10))mtn.push([...p,1.55-r/190])}}
const along=(pts,step,s)=>{const d=dens(pts,step);d.forEach((p,i)=>i<d.length-0&&!mtn.some(m=>Math.hypot(m[0]-p[0],m[1]-p[1])<8)&&mtn.push([p[0],p[1],s*(.9+rnd()*.25)]))};
along(porRidge,10,.75);along(ashRidge,13,1.05);along([[727,368],[712,378],[700,387]],12,.9);along(garHills,11,.6);along(safHills,15,.55);along([[322,808],[334,815]],9,.6);
mtn=mtn.map(m=>[f1(m[0]),f1(m[1]),+m[2].toFixed(2)]).sort((a,b)=>a[1]-b[1]);
// ---- 6. Provinces, capitals and the contested strip
const P=n=>PRV.find(p=>p[1]==n);
PRV.splice(PRV.findIndex(p=>p[0]=='car'),0,['car','Carrick Far Southwest','',0,0,0,[0,0,0,6,0,5,'forest']]);
const STRIP={'Carrick Far Southwest':strip.n,'Aurenne Northwest':strip.m,'Aurenne West':strip.s};
const cap=(from,to,main,old)=>{const a=P(from),b=P(to);a[5]=0;a[6][4]-=3;a[6][5]-=3;b[5]=1;b[6][4]+=3;b[6][5]+=3;a[1]=old;b[1]=main};
cap('Qareth','Qareth Southeast','Qareth','Qareth Central');cap('Oriel','Oriel Northeast','Oriel','Oriel Central');cap('Avastria','Avastria East','Avastria','Avastria Northeast');cap('Garrow','Garrow Southwest','Garrow','Garrow Central');cap('Aurenne','Aurenne East','Aurenne','Aurenne Central');
const realms=pc.union(...Object.values(k));const free=pc.difference(land,realms);
for(const p of PRV){if(STRIP[p[1]]){const m=STRIP[p[1]],r=m.map(q=>q[0]).sort((a,b)=>rA(b)-rA(a))[0];p[2]=toD(m);let A=0,x=0,y=0;for(let i=1;i<r.length;i++){const c=r[i-1][0]*r[i][1]-r[i][0]*r[i-1][1];A+=c;x+=(r[i-1][0]+r[i][0])*c;y+=(r[i-1][1]+r[i][1])*c}p[3]=f1(x/3/A);p[4]=f1(y/3/A);continue}const own=p[0]=='isle'?free:k[p[0]];let m=clean(pc.intersection(W(p[2]),own),1);p[2]=toD(m);const w=warp([p[3],p[4]]);p[3]=f1(w[0]);p[4]=f1(w[1])}
for(const p of PRV)if(p[0]!='isle'){p[7]=LG.provinces[p[1]];if(!p[7]||p[7].some(l=>!LG.languages[l]))throw Error('no language: '+p[1])}
for(const n in LG.provinces)if(!PRV.some(p=>p[1]==n))throw Error('unknown province: '+n);
K.find(q=>q.id=='car').note+=' Holds the northern end of the contested strip.';K.find(q=>q.id=='aur').note+=' Holds the middle and south of the contested strip, and claims the rest.';
// ---- 7. Derived tables
const bioAt=p=>{for(let i=bio.length-1;i>=0;i--)if(inMP(p,bio[i]))return i;return-1},tbl=p=>{const x=p[0]-500,y=p[1]-500;if(Math.hypot(x,y)<150)return'Centre';return Math.abs(y)>Math.abs(x)?(y<0?'North':'South'):(x>0?'East':'West')};
const mix=(o,n,min)=>Object.entries(o).map(([a,b])=>[a,Math.round(b/n*100)]).filter(a=>a[1]>=min).sort((a,b)=>b[1]-a[1]);
G.bmix={};G.tmix={};G.box={};for(const i in k){const q=k[i].flatMap(p=>p[0]),b=[Math.min(...q.map(p=>p[0])),Math.min(...q.map(p=>p[1])),Math.max(...q.map(p=>p[0])),Math.max(...q.map(p=>p[1]))];G.box[i]=b.map(f1);const B={},T={};let n=0;for(let x=b[0]+1;x<b[2];x+=3)for(let y=b[1]+1;y<b[3];y+=3)if(inMP([x,y],k[i])){n++;const c=bioAt([x,y]);if(c>=0)B[c]=(B[c]||0)+1;const t=tbl([x,y]);T[t]=(T[t]||0)+1}G.bmix[i]=mix(B,n,8).map(a=>[+a[0],a[1]]);G.tmix[i]=mix(T,n,5)}
G.land=toD(land);{const b=[[664,838],[683,838],[683,856],[664,856]],m=pc.difference(pc.intersection(land,poly(b)),...Object.values(k)),ar=r=>Math.abs(r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2);m.sort((a,b)=>ar(b[0])-ar(a[0]));G.noman=toD([m[0]])}// the strip on the Emberneck that neither side holds
G.k=Object.fromEntries(Object.entries(k).map(([a,b])=>[a,toD(b)]));G.bio=bio.map(toD);G.hills=toD(hills);G.fens=toD(pc.union(bio[9],bio[15]));G.rivers=rivers.map(lineD);G.mtn=mtn;
const CN=JSON.parse(fs.readFileSync(root+'/data/coasts.json'));G.names=[...LF.labels,...[...CN.shoals,...CN.currents,...CN.shores,...CN.places].filter(c=>c.n).map(c=>({n:c.n,c:1,k:'sea',p:c.p,d:c.d}))];G.rn=LF.rivers;G.volc=LF.volcanoes;G.seas={...G.seas,'The Outer Cold':[172,852]};delete G.seas['The Narrows'];// labelled at the toll strait, in landforms.json
const CAPS={hal:G.temples.f,ava:G.temples.n,gar:G.temples.w,aur:G.temples.s,ori:G.temples.e,// ruling 70: each great temple, and the High Church, has its realm's capital around it
 qar:[757,762],por:[427,652]};
const caps=K.map(q=>{const p=PRV.find(p=>p[0]==q.id&&p[5]);return[q.id,q.n,CAPS[q.id]||[p[3],p[4]]]});
const RD=JSON.parse(fs.readFileSync(root+'/data/routes.json')),plan=require('./journey.js');const CO=JSON.parse(fs.readFileSync(root+'/data/coasts.json'));
const cha=(p,n=2)=>{for(let k=0;k<n;k++)p=p.flatMap((a,i)=>{const b=p[(i+1)%p.length];return[[a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]]});return p};
const shoal=CO.shoals.map(s=>poly(cha(s.poly)));
const NET={...require('./routes.js')(land,bio,k,caps,RD,shoal.filter((_,i)=>!CO.shoals[i].chan&&!CO.shoals[i].pass),Object.values(RD.hazards).flatMap(z=>z.rocks),shoal.filter((_,i)=>CO.shoals[i].pass)),ships:RD.ships,speeds:RD.speeds,terrain:RD.terrain,tolls:RD.tolls,hazards:RD.hazards,notes:RD.notes};
// ---- 7b. Coasts: shoals with their channels cut out, cliffs, currents and winter ice
{const cha2=p=>{for(let n=0;n<2;n++)p=[p[0],...p.slice(0,-1).flatMap((a,i)=>{const b=p[i+1];return[[a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]]}),p.at(-1)];return p};const lanes=NET.edges.filter(e=>'SO'.includes(e.t)&&e.d).map(e=>line(e.d)),LRG=land.flat();
 const run=(a,b)=>{const at=p=>{let m={d:1e9};LRG.forEach((r,n)=>{for(let i=1;i<r.length;i++){const u=r[i-1],v=r[i],x=v[0]-u[0],y=v[1]-u[1],l=x*x+y*y,t=l?Math.max(0,Math.min(1,((p[0]-u[0])*x+(p[1]-u[1])*y)/l)):0,q=[u[0]+x*t,u[1]+y*t],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<m.d)m={d,q,n,i}}});return m},s=at(a),e=at(b);if(s.n!=e.n)throw Error('shore ends on two coasts '+a);const r=LRG[s.n].slice(0,-1),n=r.length,go=(s,e)=>{const o=[s.q];for(let i=s.i%n;i!=e.i%n;i=(i+1)%n)o.push(r[i]);o.push(e.q);return o},len=l=>l.reduce((t,p,i)=>i?t+Math.hypot(p[0]-l[i-1][0],p[1]-l[i-1][1]):0,0),f=go(s,e),g=go(e,s).reverse();return len(f)<len(g)?f:g};
 const lim=t=>{const L=CO.ice.limit,i=L.findIndex(p=>p[0]>=t)||1,a=L[i-1],b=L[i];const u=(t-a[0])/(b[0]-a[0]),w=u*u*(3-2*u);return a[1]+(b[1]-a[1])*w+2.2*Math.sin(t/57.3*23)+1.4*Math.sin(t/57.3*41+1)};
 const ring=f=>Array.from({length:361},(_,i)=>{const t=(i-180)*Math.PI/180;const r=f(i-180);return[500+r*Math.cos(t),500+r*Math.sin(t)]});
 G.coast={shoals:shoal.map((m,i)=>{const c=CO.shoals[i].chan;if(c){const near=lanes.filter(l=>l.some(p=>inMP(p,m))||dens(l,2).some(p=>inMP(p,m)));for(const l of near){const q=dens(l,2).filter(p=>Math.min(...CO.shoals[i].poly.map(z=>Math.hypot(z[0]-p[0],z[1]-p[1])))<45);for(let j=1;j<q.length;j++)if(Math.hypot(q[j][0]-q[j-1][0],q[j][1]-q[j-1][1])<2.1)m=pc.difference(m,buf([q[j-1],q[j]],c,0))}}for(const a of CO.approaches)if(a.line.some(p=>inMP(p,m)))for(let j=1;j<a.line.length;j++)m=pc.difference(m,buf([a.line[j-1],a.line[j]],a.w,0));return toD(m)}),
  cliffs:CO.cliffs.map(c=>lineD(run(c.from,c.to))),rocky:CO.rocky.map(c=>lineD(run(c.from,c.to))),band:CO.depths.coastal,gate:CO.gate,
  flats:CO.flats.map(c=>{const l=run(c.from,c.to);let m=[];for(let i=1;i<l.length;i++)m=m.length?pc.union(m,buf([l[i-1],l[i]],c.w,0)):buf([l[i-1],l[i]],c.w,0);m=pc.difference(m,land);for(const q of lanes.map(l=>dens(l,1)))for(let j=1;j<q.length;j++)if(l.some(p=>Math.hypot(p[0]-q[j][0],p[1]-q[j][1])<6))m=pc.difference(m,buf([q[j-1],q[j]],c.chan,0));return toD(m)}),
  mouths:CO.mouths.map(m=>{const r=rivers[LF.rivers.lastIndexOf(m.river)],o={arms:(m.arms||[]).map(a=>lineD(cha2(a)))};if(!r)throw Error('no river '+m.river);if(m.funnel){const[len,w]=m.funnel,q0=dens(r,1).reverse(),p=q0.slice(Math.max(0,q0.findIndex(a=>inMP(a,land))-2)),L=[],R=[];let t=0;for(let i=0;i<p.length&&t<len;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],h=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=1-t/len,q=.25+(w-.25)*u*u;L.push([p[i][0]-(b[1]-a[1])/h*q,p[i][1]+(b[0]-a[0])/h*q]);R.unshift([p[i][0]+(b[1]-a[1])/h*q,p[i][1]-(b[0]-a[0])/h*q]);if(p[i+1])t+=Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1])}o.water=toD(pc.intersection(poly([...L,...R]),land))}return o}),shores:CO.shores.map(c=>lineD(run(c.from,c.to))),currents:CO.currents.map(c=>[c.cold?1:0,lineD(c.line)]),
  ice:lineD(ring(()=>491.5))+'Z'+lineD(ring(lim))+'Z',iceLine:lineD(ring(lim))+'Z'};}
// deep water: the named passages, and every channel cut through a shoal
{const D=t=>t.split('Z').filter(Boolean).map(r=>[r.slice(1).split('L').map(p=>p.split(',').map(Number))]),off=shoal.reduce((a,m,i)=>CO.shoals[i].chan?a:pc.union(a,m),[]);G.coast.deep=toD(pc.difference(pc.union(...CO.depths.deep.map(d=>poly(cha(d.poly))),...shoal.flatMap((m,i)=>CO.shoals[i].chan&&G.coast.shoals[i]?[pc.difference(m,...D(G.coast.shoals[i]))]:[])),land,off))}
const rocks=Object.values(RD.hazards).flatMap(z=>z.rocks);for(const p of rocks)if(inMP(p,land))throw Error('rock on land '+p);
if(NET.fail.length)throw Error('unroutable: '+NET.fail);
NET.trade=RD.trade.map(t=>{const j=plan(NET,t.path[0],t.path.at(-1),{mode:'wagon',by:t.by,via:t.path.slice(1,-1)});if(!j)throw Error('no trade path '+t.name);const toll=[...new Set(j.nodes.map(n=>RD.tolls[NET.nodes[n].id]).filter(Boolean))].join(', ');return{...t,toll,days:Math.round(j.days),km:Math.round(j.km),e:[...new Set(j.edges)]}});delete NET.adj;
{const t=JSON.stringify({scaleKmPerUnit:S,G,PRV,K,capitals:caps,languages:LG.languages,routes:NET}),o=root+'/data/map-v2.json';if(!fs.existsSync(o)||fs.readFileSync(o,'utf8')!=t){fs.writeFileSync(o,t);console.log('map-v2.json changed')}}
// harbour names come from the country sheets
const SH={};for(const f of fs.readdirSync(root+'/data/sheets').filter(f=>f.endsWith('.json'))){try{const s=JSON.parse(fs.readFileSync(root+'/data/sheets/'+f));SH[s.id]=s}catch(e){}}
for(const s of Object.values(SH))for(const[i,o]of Object.entries(s.ports||{}))if(NET.places[i]){NET.places[i].name=o.n;NET.places[i].d=o.d}
const ATLAS=LF.atlas||'';
const EM=require('./elevation.js')(),RL=require('./relief.js')(EM),CM=require('./climate.js')(EM),RP=require('./climateart.js')(EM,CM),CK=JSON.parse(fs.readFileSync(root+'/data/climate.json','utf8'));
// ---- 8. Page
let h=fs.readFileSync(root+'/sources/world-map-original.html','utf8');
const sub=(a,b)=>{const n=h.split(a).length-1;if(n!==1)throw Error(n+' matches: '+a.slice(0,80));h=h.replace(a,()=>b)};
const cut=(a,b,t)=>{const i=h.indexOf(a),j=h.indexOf(b,i);if(i<0||j<0)throw Error('cut '+a);h=h.slice(0,i)+t+h.slice(j)};
cut('const G=','let K=','const G='+JSON.stringify(G)+';\nlet PRV='+JSON.stringify(PRV)+';\n');
cut('const SS=','const FORCED=','const SS={},ROSTER=[];');sub("SOUTH=FORCED||location.hash=='#south'",'SOUTH=false');
h=h.replaceAll('Four Temples world map','Four Temples world map, version 2').replaceAll("'ft-map3'","'ft-map-v2'");
sub("w:'ava',f:'hal'","w:'gar',f:'hal'");
sub('<pattern id="occ"','<pattern id="con" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4.5" height="9" fill="#cf3f5c"/></pattern><radialGradient id="cold"><stop offset=".8" stop-color="#cfe4e6" stop-opacity="0"/><stop offset="1" stop-color="#cfe4e6" stop-opacity=".42"/></radialGradient><radialGradient id="cur"><stop offset="0" stop-color="#cfe4e6" stop-opacity=".24"/><stop offset="1" stop-color="#cfe4e6" stop-opacity="0"/></radialGradient><pattern id="occ"');
sub('<circle cx="500" cy="500" r="492" fill="none" stroke="#9fc1c4"','<circle cx="500" cy="500" r="492" fill="url(#cold)"/><ellipse cx="88" cy="510" rx="78" ry="250" fill="url(#cur)"/><circle cx="500" cy="500" r="492" fill="none" stroke="#9fc1c4"');
sub('<g id="bio" pointer-events="none">','<g id="bio" pointer-events="none" clip-path="url(#lc)">');
sub('fill="${BC[i]}" fill-rule="evenodd"/>`).join','fill="${BC[i]}" stroke="${BC[i]}" stroke-width="5" stroke-linejoin="round" fill-rule="evenodd"/>`).join');
sub('<g id="prv">','<g id="mts" pointer-events="none">${G.mtn.map(([x,y,s])=>`<path d="M${x-6*s},${y+4*s}L${x},${y-6*s}L${x+6*s},${y+4*s}Z" fill="#4b5052"/><path d="M${x-6*s},${y+4*s}L${x},${y-6*s}L${x-1*s},${y+4*s}Z" fill="#cfd2cc"/>`).join(\'\')}</g><g id="prv" clip-path="url(#lc)">');
sub("$('#bio').style.display=view","$('#mts').style.display=lay.terrain?'':'none';$('#bio').style.display=view");
sub('${NPCR.map(([id,c,h])','<g id="npc">${NPCR.map(([id,c,h])');sub("pointer-events=\"none\"/>`:''}`).join('')}","pointer-events=\"none\"/>`:''}`).join('')}</g>");sub("$('#wed').style.display","$('#npc').style.opacity=view=='clim'?0:1;$('#wed').style.display");

sub("Unclaimed islands: poor land with a little fishing.","Unclaimed. A cold current off the Ice Wall brings ice, fog and storms, and few captains risk the crossing. Poor land with a little fishing.");
const extra={'The contested strip':{p:[163,737],k:'dis',s:'Held by Carrick and Aurenne',d:'Carrick holds the north and Aurenne the middle and south. Each claims the whole strip. This is the line between them.'},
 'Cinder Ford':{p:[243.3,360.8],k:'site',s:'Battlefield, last summer',d:'Where the coalition broke and the last Mage King died, on the upper Iron river.'},
 'The Northern Pass':{p:[508,250],k:'pass',s:'Pass through the northern range',d:'The main road between Avastria and Kessmark.'},
 'The Holt Pass':{p:[348,294],k:'pass',s:'Pass through the northern range',d:'The lesser western crossing, from Avastria into Holt of Varn.'},
 'The Pilgrim Pass':{p:[441,578],k:'pass',s:'Pass into the Custodians’ mountains',d:'The road from Porthaven up to Hallowmere, held by the Warden of the Pass.'},
 'The Harbour Gate':{p:[434,647],k:'pass',s:'Gap in the Porthaven ridge',d:'The one level way between Porthaven and Calderon, at the harbour end of the ridge.'},
 'The Ashpeak Pass':{p:[716,352],k:'pass',s:'Pass through the Ashpeak range',d:'The crossing between Dareth and Veyr. Ashpeak sells passage to everybody.'},
 'The Garrow Gap':{p:[355,407],k:'pass',s:'Pass between Holt and Garrow',d:'The way through the spur north-east of Garrow, and its weak flank if Holt falls.'}};
for(const[i,n,p]of caps)extra['Capital of '+n]={p,k:'cap',s:'Capital',d:({qar:'The harbour city, on the bay facing the southern channels.',ori:'Built around the Eastern Temple.',por:'On its small Sunken Sea harbour, beside the gate.'})[i]||'The seat of government.'};
const RDJ=JSON.parse(fs.readFileSync(root+'/data/routes.json','utf8'));
// minor harbours appear only as an end of the chosen journey (rulings 56 and 57)
for(const p of Object.values(NET.places))if(p.k=='port')extra[p.name]={p:p.p,k:'port',minor:RDJ.majorHarbours.includes(Object.keys(NET.places).find(i=>NET.places[i]==p))?0:1,s:'Harbour',d:p.d||'Its own name and description are on the country’s atlas sheet.'};
for(const v of LF.volcanoes)extra[v.n]={p:v.p,k:'volc',s:'Volcano',d:v.d};
sub("const NPCK=","Object.assign(CITY,"+JSON.stringify(extra)+");\nconst NPCK=");
sub(`<rect x="-5.5" y="-5.5" width="11" height="11" transform="rotate(45)" fill="#f3f5e9" stroke="#06191b" stroke-width="2"/></g>\`;const w`,`\${GL[CITY[t].k||'city']}</g>\`;if(CITY[t].k=='cap'||(CITY[t].k&&z<1.6&&!end))continue;const w`);
sub("'#78a89a'];","'#78a89a','#e6c98c','#5e4444','#c9eef7','#f7f1e2','#7f8f4c','#b9a98c'];");
sub('const TABLES=',`const GL={city:'<rect x="-5.5" y="-5.5" width="11" height="11" transform="rotate(45)" fill="#f3f5e9" stroke="#06191b" stroke-width="2"/>',cap:'<path d="M0,-8L2.2,-2.8L7.8,-2.5L3.5,1.1L4.9,6.6L0,3.5L-4.9,6.6L-3.5,1.1L-7.8,-2.5L-2.2,-2.8Z" fill="#f4e27a" stroke="#06191b" stroke-width="1.8" stroke-linejoin="round"/>',pass:'<path d="M-6,-6Q0,0 -6,6M6,-6Q0,0 6,6" fill="none" stroke="#06191b" stroke-width="5" stroke-linecap="round"/><path d="M-6,-6Q0,0 -6,6M6,-6Q0,0 6,6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',port:'<circle r="4.6" fill="#7fd0dc" stroke="#06191b" stroke-width="2"/>',dis:'<circle r="6.5" fill="#f3f5e9" stroke="#06191b" stroke-width="2"/><path d="M0,-3.6V.8M0,3V3.4" stroke="#b3203f" stroke-width="2.4" stroke-linecap="round"/>',volc:'<path d="M-8,6L-2.4,-4.5H2.4L8,6Z" fill="#7a3d35" stroke="#06191b" stroke-width="1.8" stroke-linejoin="round"/><path d="M-2.4,-4.5H2.4L1,-1L-.6,-2.6Z" fill="#ff8a4a"/>',site:'<path d="M-6,-6L6,6M6,-6L-6,6" stroke="#06191b" stroke-width="6" stroke-linecap="round"/><path d="M-6,-6L6,6M6,-6L-6,6" stroke="#ff9d7a" stroke-width="2.8" stroke-linecap="round"/>'};
const TABLES=`);
sub("City</li><li><i style=\"background:repeating-linear-gradient(-45deg",["cap","pass","site","dis","port","volc"].map((g,i)=>(i?'':'City</li>')+`<li><svg width="18" height="18" viewBox="-9 -9 18 18">\${GL.${g}}</svg>${['Capital','Pass','Battlefield','Disputed line','Major harbour (zoom in)','Volcano'][i]}</li>`).join('')+`<li><i style="background:repeating-linear-gradient(-45deg`);
sub("$('#o').innerHTML=out}","{const km=[500,250,100,50,25].find(n=>n/2.5*k<=190)||25,w=km/2.5*k,Y=Hh-16;out+=`<g pointer-events=\"none\"><path d=\"M14,${Y-5}V${Y}H${14+w}V${Y-5}\" fill=\"none\" stroke=\"#06191b\" stroke-width=\"5\"/><path d=\"M14,${Y-5}V${Y}H${14+w}V${Y-5}\" fill=\"none\" stroke=\"#f3f5e9\" stroke-width=\"2\"/><text class=\"t\" x=\"14\" y=\"${Y-10}\" font-size=\"13\">${km} km</text></g>`}\n $('#o').innerHTML=out}");
cut('<ul class="notes">','</section>',`<ul class="notes">
<li>One map unit is 2.5 km. The land is about 2,200 km from north to south.</li>
<li>Hallowmere’s round heart is deliberate. The High Church shaped it. Its outer edge follows spurs and river valleys.</li>
<li>The outer sea is cold, stormy and thick with ice. Every realm can keep ships, but most fight on land and few sail far out. That is why the western isles belong to nobody.</li>
<li>The strip west of Saltgate is contested. Carrick holds the north, and Aurenne the middle and south.</li>
<li>The middle of the Emberneck, between the customs huts of Aurenne and Qareth, is no man’s land. Other hairline gaps between borders are only the drawing: the nearest realm holds them.</li>
<li>Each of the four temples, and the High Church, has its realm’s capital around it. Qareth’s capital stands on its harbour.</li>
<li>Most kingdom and house names outside Avastria are still working names.</li>
<li>The map tables are four equal wedges around a round Centre table. Kingdoms keep their own borders, so some reach onto two tables.</li>
<li>The Fell Commune, Ashpeak and Saltgate are placeholder names for unplayed realms. Ironford is occupied, and a facilitator runs it.</li>
<li>The four cardinal temples sit exactly on the compass points, each the same distance from the High Church.</li>
<li>Heights are relative: the sea is 0 and the High Church 100. They come from a model that makes every river run downhill, and no figure is in metres.</li>
<li>The ring around the world is the Ice Wall. Nobody at the table knows what lies past it.</li></ul>`);
sub("Absorbs Ashford\\'s lands.'","Absorbs Ashford\\'s lands. Holds the northern end of the contested strip.'");sub("the end of the proper order of the world.'","the end of the proper order of the world. Holds the middle and south of the contested strip, and claims the rest.'");
// shoals, cliffs, currents and ice, drawn under the land; cliffs on top of it
const COAST=require('./coastart.js');
sub('stroke-dasharray="6 5" class="nss" opacity=".7"/>','stroke-dasharray="6 5" class="nss" opacity=".7"/><g id="cst" pointer-events="none">'+COAST.under(G.coast,G.land)+'</g>');
// roads, lanes, trade and the journey planner
const js=fs.readFileSync(root+'/tools/journey.js','utf8').split('if(typeof module')[0];
sub("const VIEWS={","const NET="+JSON.stringify(NET)+";\n"+js+"const VIEWS={");
sub('</g>\n<path d="${G.land}" fill="none"',`</g>
${COAST.noman(G.noman)}<g id="mth" pointer-events="none">${COAST.mouths(G.coast.mouths)}</g>
<g id="lan" fill="none" stroke="#a9e3ea" stroke-width="1.4" pointer-events="none">\${NET.edges.filter(e=>'SO'.includes(e.t)).map(e=>\`<path d="\${e.d}" class="nss" stroke-dasharray="\${e.t=='O'?'1 5':'6 4'}" stroke-linecap="round"/>\`).join('')}</g>
<g id="rmi" fill="none" stroke-linejoin="round" stroke-linecap="round" pointer-events="none">\${[['#2a1708',2.2],['#ffe9b8',0]].map(([c,w])=>NET.edges.filter(e=>'RT'.includes(e.t)).map(e=>\`<path d="\${e.d}" class="nss" stroke="\${c}" stroke-width="\${({H:2.4,R:1.2,T:1})[e.t]+w}"\${e.t=='T'&&!w?' stroke-dasharray="3 4"':''}/>\`).join('')).join('')}</g>
<g id="rod" fill="none" stroke-linejoin="round" stroke-linecap="round" pointer-events="none">\${[['#2a1708',2.2],['#ffe9b8',0]].map(([c,w])=>NET.edges.filter(e=>e.t=='H').map(e=>\`<path d="\${e.d}" class="nss" stroke="\${c}" stroke-width="\${({H:2.4,R:1.2,T:1})[e.t]+w}"\${e.t=='T'&&!w?' stroke-dasharray="3 4"':''}/>\`).join('')).join('')}</g>
<g id="trf" fill="none" stroke="#ff9a3d" stroke-opacity=".9" stroke-linecap="round" stroke-linejoin="round" pointer-events="none">\${NET.edges.map((e,i)=>[e,NET.trade.filter(t=>t.e.includes(i)).length]).filter(a=>a[1]&&a[0].d).map(([e,n])=>\`<path d="\${e.d}" class="nss" stroke-width="\${1.5+1.9*n}"/>\`).join('')}</g>
<g id="rks" fill="#c3cbbd" stroke="#06191b" stroke-width=".35" stroke-linejoin="round" pointer-events="none">${rocks.map(([x,y],i)=>{const r=i%2?1.15:1.5;return'<path d="M'+[[-r,r*.6],[-r*.5,-r*.5],[r*.1,-r],[r*.6,-r*.2],[r,r*.6]].map(q=>[f1(x+q[0]),f1(y+q[1])]).join('L')+'Z"/>'}).join('')}</g>
<g id="clf" pointer-events="none">${COAST.over(G.coast,rings(G.land))}</g>
<path id="jy0" class="nss" fill="none" stroke="#06191b" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" pointer-events="none"/><path id="jy" class="nss" fill="none" stroke="#f4e27a" stroke-width="4.2" stroke-linejoin="round" stroke-linecap="round" pointer-events="none"/>
<path d="\${G.land}" fill="none"`);
sub("if(s.lay)lay={...lay,...s.lay}","if(s.lay){if(!('minor'in s.lay))s.lay.prov=0;lay={...lay,...s.lay}}");
sub("seas:1,prov:1}","seas:1,prov:0,roads:1,minor:0,lanes:1,trade:0,coast:0}");sub("['rivers','Rivers'],","['rivers','Rivers'],['roads','High roads'],['minor','Minor roads'],['lanes','Sea lanes'],['trade','Trade traffic'],['coast','Shoals and ice'],");
sub("$('#riv').style.display=","for(const[g,l]of[['rod','roads'],['rmi','minor'],['lan','lanes'],['trf','trade'],['cst','coast'],['clf','coast'],['mth','rivers']])$('#'+g).style.display=lay[l]?'':'none';$('#key').classList.toggle('nc',!lay.coast);$('#riv').style.display=");
sub("for(const[ty,t,a]of mk){if(ty=='c'){","for(const[ty,t,a]of mk){if(ty=='c'){const end=CITY[t].k=='port'&&['#jfrom','#jto'].some(i=>$(i)&&$(i).value&&(NET.places[$(i).value]||{}).name==t);if(CITY[t].k=='port'&&!end&&(CITY[t].minor||z<1.6))continue;");
sub("${a[1]+5}\">${t}</text>`}}","${a[1]+5}\">${t}</text>`}}for(const l of G.names){if(l.c&&!lay.coast)continue;if(z<1.5&&!l.w)continue;if(G.seas[l.n])continue;const a=P(l.p),w=wid(l.n,13),b=[a[0]-w/2,a[1]-9,a[0]+w/2,a[1]+9];if(inn(a)&&!hit(b,0)){box.push(b);out+=`<text class=\"s\" ${l.k=='water'||l.k=='sea'?'':'style=\"fill:#fbf3d4\"'} text-anchor=\"middle\" font-size=\"13\" x=\"${a[0]}\" y=\"${a[1]+5}\">${l.n}</text>`}}if(z>1.5){const dn={};G.rivers.forEach((d,i)=>{const n=G.rn[i];if(dn[n])return;const q=d.slice(1).split('L').map(p=>p.split(',').map(Number));for(const t of[.5,.35,.65]){const a=P(q[Math.floor(q.length*t)]),w=wid(n,12.5),b=[a[0]-w/2,a[1]-9,a[0]+w/2,a[1]+9];if(inn(a)&&!hit(b,0)){dn[n]=1;box.push(b);out+=`<text class=\"s\" style=\"fill:#b5ecf4\" text-anchor=\"middle\" font-size=\"12.5\" x=\"${a[0]}\" y=\"${a[1]+5}\">${n}</text>`;break}}})}");
sub('<div id="key"></div>','<form id="plan" aria-label="Journey planner"><label>From<select id="jfrom"></select></label><label>To<select id="jto"></select></label><label>Travelling as<select id="jmode"><option value="wagon">Merchant wagons</option><option value="courier">Courier</option></select></label><label>Ship<select id="jship"><option value="small">Small, shallow ship</option><option value="medium" selected>Ordinary ship</option><option value="large">Large, deep ship</option></select></label><label>Season<select id="jseason"><option value="">Spring to autumn</option><option value="w">Winter</option></select></label><label>Route<select id="jby"><option value="any">Fastest, land or sea</option><option value="ship">By ship</option><option value="land">Land only</option></select></label><button type="button" id="jclear">Clear</button><output id="jout" aria-live="polite">Choose two places to see the route and how long it takes.</output></form><div id="key"></div>');
sub('</style><script>',"#key.nc .ck{display:none}#plan{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:end;padding:10px max(3vw,16px) 12px;background:var(--deep);border-top:1px solid var(--line)}#plan label{display:grid;gap:3px;font-size:14px;color:var(--soft);flex:0 1 190px}#plan select{font:inherit;font-size:16px;height:44px;width:100%;color:var(--ink);background:var(--sea);border:1px solid var(--line);border-radius:6px;padding:0 8px}#plan output{flex:1 1 100%;font-size:15.5px;line-height:1.45}#plan output b{color:var(--hot)}.trd{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));gap:16px 36px;margin-top:20px!important}.trd li{border-top:1px solid var(--line);padding-top:8px;font-size:15px}.trd p{color:var(--soft)}.trd small{font-size:14px;color:var(--soft)}.trd .link{font-weight:600;font-size:16px}@media(max-width:560px){#plan label{flex:1 1 calc(50% - 6px)}}</style><script>");
sub("and toggle temples, rivers, highlands, fens and the Avastrian marches.","climate or language, and toggle temples, rivers, roads, sea lanes and trade traffic. Includes a journey planner with travel times and a list of trade routes.");sub("political system or mage rulers, climate or","political system, mage rulers, climate or");
sub("const fromHash=","const RNAME=id=>NPCK[id]||(by[id]||{}).n||id,ot=(t,o)=>'<optgroup label=\"'+t+'\">'+o.sort((a,b)=>a[1].localeCompare(b[1])).map(([i,n])=>'<option value=\"'+i+'\">'+esc(n)+'</option>').join('')+'</optgroup>',PL=Object.entries(NET.places).filter(a=>a[1].k!='sea'),OPT='<option value=\"\">Choose a place</option>'+ot('Capitals',PL.filter(a=>a[1].k=='cap').map(([i,a])=>[i,a.name]))+ot('Other places',PL.filter(a=>a[1].k=='place').map(([i,a])=>[i,a.name]))+ot('Harbours',PL.filter(a=>a[1].k=='port').map(([i,a])=>[i,a.name]));\n$('#jfrom').innerHTML=$('#jto').innerHTML=OPT;\nconst showPath=es=>{const d=es.map(i=>NET.edges[i].d||'').join('');for(const i of['#jy','#jy0'])$(i).setAttribute('d',d);const q=(d.match(/-?[\\d.]+,-?[\\d.]+/g)||[]).map(a=>a.split(',').map(Number));if(q.length){const X=q.map(a=>a[0]),Y=q.map(a=>a[1]);fit([Math.min(...X)-25,Math.min(...Y)-25,Math.max(...X)+25,Math.max(...Y)+25],.9)}};\nconst tell=(j,winter)=>{const n=Math.max(1,Math.round(j.days)),s=j.days/NET.terrain.seasonDays,rs=[...new Set(j.edges.flatMap(i=>NET.edges[i].r||[]))].map(RNAME),pt=j.edges.map(i=>NET.edges[i].port).filter(Boolean).map(p=>NET.places[p].name),tl=[...new Set(j.nodes.map(i=>NET.tolls[NET.nodes[i].id]).filter(Boolean))];return'<b>'+n+(n==1?' day':' days')+'</b>, about '+(s<=1?Math.round(s*100)+'% of':s.toFixed(1)+' times')+' a season. '+Math.round(j.km).toLocaleString('en-GB')+' km'+(j.seaKm?', of which '+Math.round(j.seaKm).toLocaleString('en-GB')+' km by sea':'')+'.'+(rs.length?' By land through '+esc(rs.join(', '))+'.':'')+(pt.length?' Ships: '+esc(pt.join(' to '))+'.':'')+(tl.length?' Passes the gates of '+esc(tl.join(', '))+'.':'')+(j.seaKm?[...new Set(j.nodes.map(i=>NET.notes[NET.nodes[i].id]).filter(Boolean))].map(t=>' '+esc(t)).join(''):'')};\nconst go2=()=>{const a=$('#jfrom').value,b=$('#jto').value,w=!!$('#jseason').value;if(!a||!b||a==b){$('#jout').textContent=a&&a==b?'Choose two different places.':'Choose two places to see the route and how long it takes.';for(const i of['#jy','#jy0'])$(i).removeAttribute('d');return}const by=$('#jby').value,o={mode:$('#jmode').value,winter:w,ship:$('#jship').value},why=by=='land'?null:noShip(NET,a,b,o),none=why&&why!='no sea lane joins them'?'<b>No sea route'+(w?' in winter':'')+'</b> for '+{small:'a small, shallow',medium:'an ordinary',large:'a large, deep'}[o.ship]+' ship: '+why+'. ':why&&by=='ship'?'<b>No sea route</b>: '+why+'. ':'',j=by=='ship'?planShip(NET,a,b,o)||planJourney(NET,a,b,{...o,by:'land'}):planJourney(NET,a,b,{...o,by});if(!j){$('#jout').innerHTML=none?none+'There is no way by land either.':by=='land'?'There is no way there by land.':'There is no way there in this season.';for(const i of['#jy','#jy0'])$(i).removeAttribute('d');return}$('#jout').innerHTML=none+(none?(j.seaKm?'Partly by sea instead: ':'By land instead: '):'')+tell(j,w);showPath(j.edges)};\nfor(const i of['jfrom','jto','jmode','jship','jseason','jby'])$('#'+i).addEventListener('change',go2);$('#plan').addEventListener('submit',e=>e.preventDefault());$('#jclear').onclick=()=>{$('#jfrom').value=$('#jto').value='';go2();k=k0;go()};\ndocument.querySelectorAll('[data-tr]').forEach(b=>b.addEventListener('click',()=>{const t=NET.trade[+b.dataset.tr];$('#jfrom').value=$('#jto').value='';$('#jout').innerHTML='<b>'+esc(t.name)+'</b>, '+t.days+' days by '+(t.by=='sea'?'ship':'wagon')+', '+t.km.toLocaleString('en-GB')+' km. '+esc(t.who);showPath(t.e);top()}));\nconst fromHash=");
sub('<section class="band"><h2>Where the map is provisional</h2>','<section class="band"><h2>Trade routes</h2><p>Select a route to trace it on the map. Turn on Trade traffic to see where they pile up. Times are for merchants outside winter.</p><ul class="trd">'+NET.trade.map((t,i)=>`<li><button class="link" data-tr="${i}">${t.name}</button><p>${t.who}</p><small><b>${t.cargo}.</b><br>${t.season}.<br>Waiting: ${t.wait[0].toLowerCase()+t.wait.slice(1)}.<br>${t.toll?'Tolls: '+t.toll+'.<br>':''}${t.days} days on the way, ${t.km.toLocaleString('en-GB')} km</small></li>`).join('')+'</ul></section><section class="band"><h2>Where the map is provisional</h2>');
sub('<li>Most kingdom and house names','<li>Travel times assume open gates and no war in the way.</li><li>Outer sea lanes close in winter.</li><li>Most kingdom and house names');
sub("<li><i style=\"background:#3a5753\"></i>Unclaimed islands</li></ul>`;",COAST.key+"<li><i style=\"background:repeating-linear-gradient(45deg,#f3f5e9 0 2px,#5c5f58 2px 5px)\"></i>No man's land</li><li><i style=\"height:4px;background:#ffe9b8\"></i>High road</li><li><i style=\"height:2px;background:#ffe9b8\"></i>Road</li><li><i style=\"height:2px;background:repeating-linear-gradient(90deg,#ffe9b8 0 3px,transparent 3px 6px)\"></i>Track</li><li><i style=\"height:2px;background:repeating-linear-gradient(90deg,#a9e3ea 0 5px,transparent 5px 8px)\"></i>Sea lane</li><li><i style=\"height:2px;background:repeating-linear-gradient(90deg,#a9e3ea 0 2px,transparent 2px 5px)\"></i>Outer lane, closed in winter</li><li><svg width=\"18\" height=\"18\" viewBox=\"-9 -9 18 18\"><path d=\"M-7,4L-3,-4L1,-7L4,-1L7,4Z\" fill=\"#c3cbbd\" stroke=\"#06191b\"/></svg>Rocky approach</li><li><i style=\"background:#3a5753\"></i>Unclaimed isles</li></ul>`;");
sub('<g id="ter" pointer-events="none">','<g id="ter" pointer-events="none"><g clip-path="url(#lc)"><path d="${G.bio[12]}" fill="#d8f4fa" fill-opacity=".85" fill-rule="evenodd"/><path d="${G.bio[10]}" fill="url(#dun)" fill-rule="evenodd"/><path d="${G.bio[11]}" fill="url(#lav)" fill-rule="evenodd"/><path d="${G.bio[13]}" fill="#fbf6e8" fill-opacity=".8" fill-rule="evenodd"/></g>');
sub('<pattern id="occ"','<pattern id="dun" width="9" height="6" patternUnits="userSpaceOnUse"><path d="M0,4Q2.2,1 4.5,4T9,4" fill="none" stroke="#7a4d10" stroke-width=".9" stroke-opacity=".75"/></pattern><pattern id="lav" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#2a1414" fill-opacity=".42"/><path d="M1,5L3,2L5,5Z" fill="#ff8a4a" fill-opacity=".8"/></pattern><pattern id="occ"');
if(ATLAS)sub('const TABLES=','const ATL='+JSON.stringify(Object.keys(SH))+';\nconst TABLES=');
sub(".s{fill:",".s{paint-order:stroke;stroke:#06191bcc;stroke-width:3px;stroke-linejoin:round;fill:");
// language view
const pats=[...new Set(PRV.filter(p=>p[7]&&p[7][1]).map(p=>p[7].join('-')))].map(q=>{const[a,b]=q.split('-');return`<pattern id="lg-${q}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="${LG.languages[a].colour}"/><rect width="2.8" height="9" fill="${LG.languages[b].colour}"/></pattern>`}).join('');
sub('<pattern id="occ"',pats+'<pattern id="occ"');
sub(" res:{n:'Resources'"," elev:{n:'Elevation',c:()=>'transparent'},\n res:{n:'Resources'");
sub(" elev:{n:'Elevation'"," rain:{n:'Rainfall',c:()=>'transparent'},\n elev:{n:'Elevation'");
sub(" mage:{n:'Mage rulers'"," lang:{n:'Languages',c:()=>'#2f4442'},\n mage:{n:'Mage rulers'");
sub("const VIEWS={","const LG="+JSON.stringify(LG.languages)+",LTX=p=>p&&p[7]?`Mostly ${LG[p[7][0]].name}${p[7][1]?', with '+LG[p[7][1]].name+' as the minority language':''}.`:'No settled language.';\nconst VIEWS={");
sub("e.style.fill=view=='res'?","e.style.fill=view=='lang'?(l=>!l?'':l[1]?`url(#lg-${l.join('-')})`:LG[l[0]].colour)(PRV[+e.dataset.pv][7]):view=='res'?");
sub("lay.prov||view=='res'?'':'none';","lay.prov||view=='res'||view=='lang'?'':'none';$('#kb').style.display=view=='lang'?'':'none';");
sub('<g id="riv"','<g id="kb" fill="none" stroke-linejoin="round" pointer-events="none">${Object.values(G.k).map(d=>`<path d="${d}" class="nss" stroke="#06191b" stroke-width="3.6"/>`).join(\'\')}${Object.values(G.k).map(d=>`<path d="${d}" class="nss" stroke="#fff" stroke-width="1.3"/>`).join(\'\')}</g><g id="riv"');
sub('const RTXT=r=>','const CLT='+JSON.stringify(PRV.map(p=>RP.prov(p[2])))+';\nconst RTXT=r=>');
sub('const RTXT=r=>','const ELT='+JSON.stringify(PRV.map(p=>RL.prov(p[2])))+';\nconst RTXT=r=>');
sub("const RTXT=r=>","const RTXT=r=>view=='res'?RTX0(r)+' '+FTX[PRV.findIndex(p=>p[6]===r)]:view=='rain'||view=='clim'?CLT[PRV.findIndex(p=>p[6]===r)]:view=='elev'?ELT[PRV.findIndex(p=>p[6]===r)]:view=='lang'?LTX(PRV.find(p=>p[6]===r)):");
sub(" else if(view=='table')h+="," else if(view=='lang')h+=`<ul>${Object.values(LG).map(l=>`<li title=\"${esc(l.about)}\"><i style=\"background:${l.colour}\"></i><b>${l.name}</b></li>`).join('')}<li>Stripes show a minority language. White lines are kingdom borders.</li></ul>`;\n else if(view=='table')h+=");
// elevation view, and soft shading under the other views while Terrain is on
sub('<g id="ter" pointer-events="none">','<g id="elv" clip-path="url(#lc)" pointer-events="none"><image href="'+RL.tint+'" width="1000" height="1000"/></g><g id="rai" clip-path="url(#lc)" pointer-events="none"><image href="'+RP.pic+'" width="1000" height="1000"/></g><g id="shd" clip-path="url(#lc)" pointer-events="none"><image href="'+RL.shade+'" width="1000" height="1000"/></g><g id="ter" pointer-events="none">');
sub("$('#ter').style.display=lay.terrain&&view!='clim'?'':'none';","$('#ter').style.display=lay.terrain&&view!='clim'&&view!='elev'&&view!='rain'?'':'none';$('#elv').style.display=view=='elev'?'':'none';$('#rai').style.display=view=='rain'?'':'none';$('#shd').style.display=lay.terrain&&view!='elev'&&view!='res'?'':'none';");
sub("$('#mts').style.display=lay.terrain?'':'none';","$('#mts').style.display=lay.terrain&&view!='elev'?'':'none';");
sub(" else if(view=='table')h+="," else if(view=='elev')h+='<ul>"+RL.BANDS.map(([,c,n])=>'<li><i style="background:'+c+'"></i><b>'+n+'</b></li>').join('')+"<li><i style=\"height:4px;background:#a35fb8\"></i>Watershed</li><li>Heights are relative, not in metres.</li></ul>';\n else if(view=='table')h+=");
sub(" else if(view=='table')h+="," else if(view=='rain')h+='<ul>"+RP.BANDS.map(([,c,n])=>'<li><i style="background:'+c+'"></i><b>'+n+'</b></li>').join('')+"<li><i style=\"height:4px;background:#fff\"></i>Edge of lasting snow</li><li>Rain comes on the west wind.</li></ul>';\n else if(view=='table')h+=");
{const EC=JSON.parse(fs.readFileSync(root+'/data/economy.json','utf8')),FD=require('./food.js')(EM,CM),nf=v=>v.toLocaleString('en-GB'),trip=o=>{const go=winter=>plan(NET,o.a,o.b,{mode:'wagon',by:o.by,via:o.via||[],winter,ship:o.ship}),a=go(false),b=go(true);if(!a)throw Error('no way '+o.t);const s=b&&b.days<500&&b.days<a.days*3;return o.t+': '+Math.round(a.days)+' days'+(s?', '+Math.round(b.days)+' in winter':', closed in winter')};
 sub('const RTXT=r=>',"const RTX0=r=>`Food ${FY(r)} a year (${r[0]} spring, ${r[1]} summer, ${r[2]} autumn, ${r[3]} winter). Iron ${r[4]}, wood ${r[5]}.`,FTX="+JSON.stringify(FD.map(p=>(p.farm>=1?'About '+nf(Math.round(p.farm)*1000)+' sq km could be ploughed.':'Almost nothing can be ploughed.')+(EC.provinces[p.n]?' '+EC.provinces[p.n]:'')))+";\nconst RTXT=r=>");
 const nm=Object.fromEntries([...Object.entries({ava:'Avastria',holt:'Holt of Varn',kess:'Kessmark',dun:'Dunmere',saf:'Saffrane',ori:'Oriel',qar:'Qareth',bra:'Brannoch',aur:'Aurenne',cal:'Calderon',vel:'Velmont',por:'Porthaven',car:'Carrick',gar:'Garrow',hal:'Hallowmere',mir:'Mirevale'}),['iro','Ironford'],['salt','Saltgate'],['ash','Ashpeak'],['fell','The Fell Commune']]),td='padding:8px 12px 8px 0;vertical-align:top;border-top:1px solid #ffffff22',num=td+';text-align:right;font-variant-numeric:tabular-nums',th='padding:8px 12px 8px 0;font-weight:600;color:var(--ink)';
 const rows=Object.entries(EC.realms).map(([id,[s,d]])=>{const y=[0,0,0,0];PRV.filter(p=>p[0]==id).forEach(p=>y.forEach((_,i)=>y[i]+=p[6][i]));return{n:nm[id],s,d,y,t:y.reduce((a,b)=>a+b)}}).sort((a,b)=>b.t-a.t);
 sub('<section class="band"><h2>Trade routes</h2>','<section class="band"><h2>Who feeds whom</h2><p>Most realms grow about the same amount of food in a year. What makes a country buy is the season when it has none. Choose Resources above the map to see each province.</p><div style="overflow-x:auto;max-width:1240px;margin:14px auto 20px"><table style="width:100%;min-width:720px;border-collapse:collapse;font-size:15px"><thead><tr>'+['Realm','Spring','Summer','Autumn','Winter','Year','','Why'].map((t,i)=>'<th style="'+th+';text-align:'+(i>0&&i<6?'right':'left')+'">'+(t||'Food trade')+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr><td style="'+td+';color:var(--ink);font-weight:600">'+r.n+'</td>'+[...r.y,r.t].map(v=>'<td style="'+num+(v?'':';color:#e8a26a')+'">'+(v||'none')+'</td>').join('')+'<td style="'+td+'">'+({buys:'Buys',sells:'Sells',level:'About even'})[r.s]+'</td><td style="'+td+'">'+r.d+'</td></tr>').join('')+'</tbody></table></div><ul class="notes"><li><b style="color:var(--ink)">'+EC.blessing.n+'.</b> '+EC.blessing.d+'</li></ul></section><section class="band"><h2>Who depends on whom</h2><p>Times are for merchant wagons and ships.</p><ul class="notes">'+EC.depends.map(o=>'<li><b style="color:var(--ink)">'+o.n+'. '+o.v+'.</b> '+o.d+'<br><small>'+[o.main,...o.alt].map(trip).join('<br>')+'</small></li>').join('')+'</ul></section><section class="band"><h2>Trade routes</h2>');
 delete NET.adj}
// a capital that shares its point with a temple is drawn beside the temple symbol
sub("for(const[t,o]of Object.entries(CITY)){const a=P(o.p);","for(const[t,o]of Object.entries(CITY)){const a=P(o.p);if(o.k=='cap'&&Object.values(G.temples).some(q=>q[0]==o.p[0]&&q[1]==o.p[1]))a[0]-=R+9;");
sub("<h3>Ruling house</h3>","<h3>Languages</h3><ul>${PRV.filter(p=>p[0]==id).sort((a,b)=>b[5]-a[5]).map(p=>`<li>${esc(p[1])}<small>${LTX(p)}</small></li>`).join('')}</ul><h3>Ruling house</h3>");
if(ATLAS)sub("<h3>Languages</h3><ul>${PRV.filter","${ATL.includes(id)?`<p><a href=\""+ATLAS+"#${id}\">Open the country sheet</a></p>`:''}<h3>Languages</h3><ul>${PRV.filter");
if(ATLAS){const m=h.match(/<a [^>]*>Southern playtest map[^<]*<\/a>/);if(!m)throw Error("no playtest link");sub(m[0],m[0]+' <a href="'+ATLAS+'" target="_blank" rel="noopener" style="align-self:center;margin-left:12px">Country atlas ↗</a>')}
sub('<section class="band"><h2>Where the map is provisional</h2>','<section class="band"><h2>Who controls the water</h2><p>Turn on Shoals and ice above the map to see the banks, cliffs, currents and winter ice described here.</p><ul class="notes">'+CN.water.map(([a,b])=>`<li><b style="color:var(--ink)">${a}.</b> ${b}</li>`).join('')+'</ul><h3 style="margin-top:28px">How the coasts differ</h3><ul class="notes">'+CN.character.map(([a,b])=>`<li><b style="color:var(--ink)">${a}.</b> ${b}</li>`).join('')+'</ul><h3 style="margin-top:28px">Where the great rivers meet the sea</h3><ul class="notes">'+CN.mouths.map(m=>`<li><b style="color:var(--ink)">${m.river}: ${m.kind.toLowerCase()}.</b> ${m.d}</li>`).join('')+'</ul></section><section class="band"><h2>Where the map is provisional</h2>');
sub('<section class="band"><h2>Where the map is provisional</h2>','<section class="band"><h2>Where languages cross borders</h2><p>Languages mostly follow the states, but people moved and borders moved faster. Choose Languages above the map to see them.</p><ul class="notes">'+LG.tensions.map(([a,b])=>`<li><b style="color:var(--ink)">${a}.</b> ${b}</li>`).join('')+'</ul></section><section class="band"><h2>Where the map is provisional</h2>');
sub('<section class="band"><h2>Who controls the water</h2>','<section class="band"><h2>Why the land looks the way it does</h2><p>Choose Rainfall or Climate above the map to see this, and point at a province for its rain and frost-free months.</p>'+RP.profile(CK.profile)+'<ul class="notes">'+CK.boundaries.map(([a,b])=>`<li><b style="color:var(--ink)">${a}.</b> ${b}</li>`).join('')+'</ul></section><section class="band"><h2>Who controls the water</h2>');
if(/[^\x00-\x7f]*undefined/.test(pats))throw Error('pattern');
if(!h.includes("claude:search"))h=h.replace("</title>",()=>"</title>\n<meta name=\"claude:search\" content=\"Interactive fantasy world map of the Four Temples: kingdoms, states, temples, climate, resources, languages, roads and sea lanes. Switch layers, zoom, open a kingdom panel, or pick two places to see the route and travel time. A round world on a dark sea.\">");
sub('<h2>Where the map is provisional</h2>','<h2>Notes on the map</h2>');
// the church on the summit is no temple (ruling 78)
for(const[a,b]of[["f:{n:'Fifth Temple',d:'Dormant, in the Custodians’ mountains. Hallowmere keeps it and the Conclave sits beside it.'","f:{n:'The High Church',d:'At the summit of the world. Five times, long ago, the wrath of the gods went out from it. A few scholars suspect more than wrath, and wonder if it still works.'"],["T.five?'The central temple':","T.five?'Seat of the faith':"]])sub(a,b);
h=h.replace(/It keeps the dormant Fifth Temple/g,'It keeps the High Church').replace(/The central temple state in/g,'The church state in').replace(/keepers of the dormant Fifth Temple/g,'keepers of the High Church');if(/Fifth Temple|central temple/.test(h))throw Error('the High Church is still called a temple: '+h.match(/.{60}(Fifth Temple|central temple).{40}/)[0]);
fs.writeFileSync(root+'/maps/four-temples-map-v2.html',h);
h=h.replace('</body>',()=>fs.readFileSync(root+'/tools/keep-fields.html','utf8').trim()+'</body>');fs.writeFileSync(root+'/maps/four-temples-map-v2.html',h);
// ---- 9. Checks
const seg=(p,a,b)=>{const t=Math.max(0,Math.min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2||1)));return Math.hypot(p[0]-a[0]-t*(b[0]-a[0]),p[1]-a[1]-t*(b[1]-a[1]))};
const pr=(p,r)=>{let m=1e9;for(let i=1;i<r.length;i++)m=Math.min(m,seg(p,r[i-1],r[i]));return m},gap=(A,B)=>Math.min(...A.map(p=>pr(p,B)),...B.map(p=>pr(p,A)));
const big=(i,x)=>k[i].map(p=>p[0]).sort((a,b)=>rA(b)-rA(a))[0],main=k.aur.map(p=>p[0]).find(r=>inR([421,817],r));
const isl=p=>land.findIndex(q=>inMP(p,[q]));
console.log('Narrows at headland km',(gap(big('salt'),main)*S).toFixed(1),'| headland touches Velmont only by land');
console.log('landmass ids: Hallowmere',isl([500,500]),'Mirevale',isl([895,679]),'Mirevale SW',isl([829,755]),'Mirevale NE',isl([950,570]),'Qareth FarNE',isl([907,615]));
const lr=land.flatMap(p=>p);rivers.forEach((r,i)=>{const e=r.at(-1),c=Math.min(...lr.map(x=>pr(e,x))),j=Math.min(...rivers.map((q,n)=>n==i?1e9:pr(e,q)));console.log('river',i+1,'mouth',e.map(f1)+'','water',(c*S).toFixed(0)+'km','joins',(j*S).toFixed(0)+'km',c*S>6&&j*S>6&&inMP(e,land)?'<<< DEAD END':'')});
for(const i in k)console.log(i.padEnd(5),Math.round(area(k[i])*S*S).toLocaleString('en').padStart(9),'km2 pieces',k[i].length,JSON.stringify(G.bmix[i].map(([b,p])=>G.bn[b]+' '+p)));
for(const[i,n,p]of caps)if(!inMP(p,k[i]))console.log('CAPITAL OUTSIDE',n,p);
for(const n in STRIP){const p=P(n);console.log('strip:',n,Math.round(area(STRIP[n])*S*S),'km2 centre',p[3],p[4],'table',tbl([p[3],p[4]]))}
for(const p of PRV)if(!p[2]||!inMP([p[3],p[4]],p[0]=='isle'?free:k[p[0]]))console.log('province centre outside own realm:',p[1]);

console.log('network: nodes',NET.nodes.length,'edges',NET.edges.length,'far ports',Object.values(NET.places).filter(p=>p.k=='port'&&p.far>4).map(p=>p.name+' '+p.far).join()||'none');
for(const[a,b]of [['wm','gar'],['ava','gar'],['iro','gar'],['gar','saf'],['gar','ori'],['car','gar'],['vel','cal'],['por','hal'],['saf','qar'],['aur','bra'],['holt','kess'],['ava','mir'],['aur','car']]){const r=['army','wagon','courier'].map(m=>{const j=plan(NET,a,b,{mode:m});return m+' '+j.days.toFixed(0)+'d'});const j=plan(NET,a,b),l=plan(NET,a,b,{by:'land'}),w=plan(NET,a,b,{winter:true});console.log((a+'-'+b).padEnd(9),j.km+'km sea '+j.seaKm,r.join(', '),'| army land',l?l.days.toFixed(0)+'d '+l.km+'km '+[...new Set(l.edges.flatMap(i=>NET.edges[i].r||[]))]:'none','| winter',w?w.days.toFixed(0)+'d':'closed')}
