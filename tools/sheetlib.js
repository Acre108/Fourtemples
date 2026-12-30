// Shared helpers for the country sheets: terrain lookup, distances, local road routing.
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const M=JSON.parse(fs.readFileSync(root+'/data/map-v2.json')),{G,PRV,K,capitals,routes:NET}=M,LF=JSON.parse(fs.readFileSync(root+'/data/landforms.json')),RD=JSON.parse(fs.readFileSync(root+'/data/routes.json'));
const rings=d=>d.split('M').filter(Boolean).map(r=>r.replace('Z','').split('L').map(p=>p.split(',').map(Number)));
const ISLE=PRV.filter(p=>p[0]=='isle').map(p=>p[2]).join('');
const NAMES={...Object.fromEntries(K.map(q=>[q.id,q.n])),iro:'Ironford',salt:'Saltgate',ash:'Ashpeak',fell:'The Fell Commune',isle:'The unclaimed isles'};
const PATH={...G.k,isle:ISLE};const IDS=['aur','bra','cal','vel','por','car','gar','iro','salt','hal','holt','kess','ava','fell','dun','ash','saf','ori','qar','mir','isle'];
const N=1000,ras=d=>{const g=new Uint8Array(N*N),rs=rings(d);for(let j=0;j<N;j++){const y=j+.5,xs=[];for(const r of rs)for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];if((a[1]>y)!=(b[1]>y))xs.push(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)for(let x=Math.max(0,Math.ceil(xs[i]-.5));x+.5<xs[i+1]&&x<N;x++)g[j*N+x]=1}return g};
const at=(g,p)=>{const x=Math.floor(p[0]),y=Math.floor(p[1]);return x>=0&&y>=0&&x<N&&y<N&&g[y*N+x]};
const LAND=ras(G.land),BIO=G.bio.map(ras),REALM=Object.fromEntries(IDS.map(i=>[i,ras(PATH[i])]));
const terrain=p=>{if(!at(LAND,p))return-1;for(let i=BIO.length-1;i>=0;i--)if(at(BIO[i],p))return i;return 4},tname=p=>{const t=terrain(p);return t<0?'water':G.bn[t]};
const realmAt=p=>IDS.find(i=>at(REALM[i],p));
const segD=(p,a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],l=x*x+y*y,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/l)):0;return Math.hypot(p[0]-a[0]-x*t,p[1]-a[1]-y*t)};
const lineDist=(p,l)=>{let m=1e9;for(let i=1;i<l.length;i++)m=Math.min(m,segD(p,l[i-1],l[i]));return m};
const RIV=G.rivers.map((d,i)=>({n:G.rn[i],l:rings(d)[0]}));
const coast=p=>{for(let r=0;r<200;r++)for(let a=0;a<Math.max(1,r*7);a++){const t=a/Math.max(1,r*7)*6.283;if(!at(LAND,[p[0]+r*Math.cos(t),p[1]+r*Math.sin(t)]))return r}return 200};
const nearest=(p,ok)=>{for(let r=0;r<80;r++)for(let a=0;a<Math.max(1,r*7);a++){const t=a/Math.max(1,r*7)*6.283,q=[Math.round(p[0]+r*Math.cos(t)),Math.round(p[1]+r*Math.sin(t))];if(ok(q))return q}return null};
const box=id=>{const q=rings(PATH[id]).flat();return[Math.min(...q.map(p=>p[0])),Math.min(...q.map(p=>p[1])),Math.max(...q.map(p=>p[0])),Math.max(...q.map(p=>p[1]))]};
const area=id=>REALM[id].reduce((a,b)=>a+b,0)*6.25;
const COST=[2,1.5,1.15,1.35,1,1.3,1.15,4,8,2.4,1.7,1.8,12,1.4,1.4];
const known=id=>{const o=[];const inR=p=>realmAt(p)==id;for(const[i,n,p]of capitals)if(i==id)o.push({n,k:'capital',p});for(const[i,a]of Object.entries(NET.places)){if(a.k=='port'&&(inR(a.p)||at(REALM[id],[a.p[0]+1.5,a.p[1]])||[[-2,0],[2,0],[0,2],[0,-2]].some(d=>inR([a.p[0]+d[0],a.p[1]+d[1]]))))o.push({n:a.name,k:'port',p:a.p,id:i});if(a.k=='place'&&(at(REALM[id],a.p)||['np','hp','pp','hg','ap','gg'].includes(i)&&[[-2,0],[2,0],[0,2],[0,-2],[-3,0],[0,-3],[0,3],[3,0]].some(d=>inR([a.p[0]+d[0],a.p[1]+d[1]]))))o.push({n:a.name,k:i.length==2&&'npwtst'.includes(i)&&['nt','wt','st'].includes(i)?'temple':['iro','salt','ash','fell'].includes(i)?'capital':['wm','em'].includes(i)?'camp':i=='cf'?'battlefield':'pass',p:a.p,id:i})}for(const[n,p]of[['Eastern Temple',[810,500]],['Fifth Temple',[500,500]]])if(inR(p))o.push({n,k:'temple',p});for(const v of LF.volcanoes)if(inR(v.p)||(v.n=='The Kettle'&&id=='aur'))o.push({n:v.n,k:'volcano',p:v.p,d:v.d});return o};
// local roads on a 1-unit grid
const roadSeg=(a,b,used,home)=>{const m=40,x0=Math.max(0,Math.floor(Math.min(a[0],b[0])-m)),y0=Math.max(0,Math.floor(Math.min(a[1],b[1])-m)),x1=Math.min(N-1,Math.ceil(Math.max(a[0],b[0])+m)),y1=Math.min(N-1,Math.ceil(Math.max(a[1],b[1])+m)),W=x1-x0+1,H=y1-y0+1;
 const near=p=>{let best=null,d=1e9;for(let r=0;r<8&&!best;r++)for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const q=[Math.floor(p[0])+x,Math.floor(p[1])+y];if(at(LAND,q)&&Math.hypot(x,y)<d){d=Math.hypot(x,y);best=q}}return best&&(best[1]-y0)*W+best[0]-x0};
 const s=near(a),t=near(b);if(s==null||t==null)return null;const D=new Float64Array(W*H).fill(Infinity),P=new Int32Array(W*H).fill(-1),h=[[0,s]];D[s]=0;const push=e=>{let i=h.push(e)-1;while(i){const p=(i-1)>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}},pop=()=>{const r=h[0],l=h.pop();if(h.length){h[0]=l;let i=0;for(;;){let m=i;for(const c of[2*i+1,2*i+2])if(c<h.length&&h[c][0]<h[m][0])m=c;if(m==i)break;[h[m],h[i]]=[h[i],h[m]];i=m}}return r};
 while(h.length){const[d,c]=pop();if(c==t)break;if(d>D[c])continue;const x=c%W,y=(c-x)/W;for(const[i,j,w]of[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]]){const X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H)continue;const q=[X+x0,Y+y0];if(!at(LAND,q))continue;const n=Y*W+X,g=q[1]*N+q[0],v=d+w*COST[terrain(q)]*(used[g]?.55:1)*(home&&!REALM[home][g]?3.5:1)*(1+.25*Math.sin(q[0]*.7+q[1]*.33)*Math.sin(q[1]*.6-q[0]*.21));if(v<D[n]){D[n]=v;P[n]=c;push([v,n])}}}
 if(D[t]==Infinity)return null;const o=[];for(let c=t;c>=0;c=P[c]){const x=c%W;o.unshift([x+x0+.5,(c-x)/W+y0+.5])}for(const q of o)used[Math.floor(q[1])*N+Math.floor(q[0])]=1;return o};
module.exports={root,M,G,PRV,K,capitals,NET,LF,RD,LANG:M.languages,rings,NAMES,PATH,IDS,LAND,REALM,at,terrain,tname,realmAt,lineDist,RIV,coast,box,area,known,roadSeg,N,nearest};
