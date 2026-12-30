// Routes roads and sea lanes over the terrain and returns a network graph.
const N=500,ST=2; // 2-unit cells (5 km)
module.exports=(land,bio,k,capitals,D,shoals=[],rocks=[],bars=[])=>{
 const ras=mp=>{const g=new Uint8Array(N*N),rs=mp.flat();for(let j=0;j<N;j++){const y=j*ST+1,xs=[];for(const r of rs)for(let i=1;i<r.length;i++){const a=r[i-1],b=r[i];if((a[1]>y)!=(b[1]>y))xs.push(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)for(let x=Math.max(0,Math.ceil((xs[i]-1)/ST));x*ST+1<xs[i+1]&&x<N;x++)g[j*N+x]=1}return g};
 const L=ras(land),B=bio.map(ras),R=Object.entries(k).map(([i,m])=>[i,ras(m)]);const xy=c=>[(c%N)*ST+1,Math.floor(c/N)*ST+1],cell=p=>Math.floor(p[1]/ST)*N+Math.floor(p[0]/ST);
 const P={};for(const[i,n,p]of capitals)P[i]={id:i,name:n,p,k:'cap'};for(const[i,[n,x,y]]of Object.entries(D.places))P[i]={id:i,name:n,p:[x,y],k:'place'};for(const[i,[n,x,y]]of Object.entries(D.ports))P[i]={id:i,name:n,p:[x,y],k:'port'};for(const[i,[n,x,y]]of Object.entries(D.seaPoints))P[i]={id:i,name:n,p:[x,y],k:'sea'};
 // ocean = water connected to the outer sea
 const O=new Uint8Array(N*N),q=[cell([500,20])];O[q[0]]=1;const rad=c=>{const[x,y]=xy(c);return Math.hypot(x-500,y-500)};while(q.length){const c=q.pop();for(const d of[1,-1,N,-N]){const e=c+d;if(e>=0&&e<N*N&&!O[e]&&!L[e]&&rad(e)<489){O[e]=1;q.push(e)}}}
 const near=(p,g,want)=>{let b=-1,m=1e9;for(let c=0;c<N*N;c++)if(g[c]==want){const[x,y]=xy(c),d=(x-p[0])**2+(y-p[1])**2;if(d<m){m=d;b=c}}return b};
 const coastal=new Uint8Array(N*N);for(let c=N;c<N*N-N;c++)if(L[c]&&[1,-1,N,-N].some(d=>O[c+d]))coastal[c]=1;
 for(const a of Object.values(P)){if(a.k=='port'){a.c=near(a.p,coastal,1);a.p=xy(a.c)}else a.c=a.k=='sea'?near(a.p,O,1):near(a.p,L,1);a.o=near(a.p,O,1);a.od=Math.hypot(xy(a.o)[0]-a.p[0],xy(a.o)[1]-a.p[1])}
 const inner=new Uint8Array(N*N);for(let c=N*2;c<N*N-N*2;c++)inner[c]=O[c]&&[1,-1,N,-N,2,-2,2*N,-2*N].every(d=>O[c+d])?1:0;
 const base=[2,1.5,1.15,1.35,1,1.3,1.15,5,9,3,1.7,2.2,12,1.4,1.5,3],lc=new Float32Array(N*N).fill(Infinity),sc=new Float32Array(N*N).fill(Infinity);
 for(let c=0;c<N*N;c++){if(L[c]){let v=1.2;B.forEach((g,i)=>{if(g[c])v=base[i]});lc[c]=v}else if(O[c]){const r=rad(c),[x,y]=xy(c);sc[c]=(inner[c]?1:2.2)*(r>455?3:1)*(((x-88)/78)**2+((y-510)/250)**2<1?1.8:1)}}
 for(const m of shoals){const g=ras(m);for(let c=0;c<N*N;c++)if(g[c])sc[c]*=6}for(let c=0;c<N*N;c++)if(rocks.some(r=>Math.hypot(xy(c)[0]-r[0],xy(c)[1]-r[1])<2.6))sc[c]*=6;
 const deep=sc.slice();for(const m of bars){const g=ras(m);for(let c=0;c<N*N;c++)if(g[c])deep[c]*=60}// only the lane over a bar may cross it
 for(const i of['np','hp','pp','hg','ap','gg','ash']){const p=P[i].p;for(let c=0;c<N*N;c++)if(L[c]){const[x,y]=xy(c),d=Math.hypot(x-p[0],y-p[1]);if(d<(i=='ap'||i=='ash'?20:15))lc[c]=Math.min(lc[c],1.2+d*.06)}}
 const road=new Uint8Array(N*N),lane=new Uint8Array(N*N);
 const find=(s,t,cost,used)=>{const dist=new Float64Array(N*N).fill(Infinity),prev=new Int32Array(N*N).fill(-1),h=[[0,s]];dist[s]=0;const push=e=>{let i=h.push(e)-1;while(i){const p=(i-1)>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}},pop=()=>{const r=h[0],l=h.pop();if(h.length){h[0]=l;let i=0;for(;;){let m=i;for(const c of[2*i+1,2*i+2])if(c<h.length&&h[c][0]<h[m][0])m=c;if(m==i)break;[h[m],h[i]]=[h[i],h[m]];i=m}}return r};
  while(h.length){const[d,c]=pop();if(c==t)break;if(d>dist[c])continue;for(const[e,w]of[[1,1],[-1,1],[N,1],[-N,1],[N+1,1.414],[N-1,1.414],[-N+1,1.414],[-N-1,1.414]]){const n=c+e;if(n<0||n>=N*N||cost[n]==Infinity)continue;if(w>1&&(cost[c+(Math.abs(e)-N)*Math.sign(e)]==Infinity&&cost[c+N*Math.sign(e)]==Infinity))continue;const v=d+w*(cost[n]+(cost[c]==Infinity?1:cost[c]))/2*(used[n]&&used[c]?.78:1);if(v<dist[n]){dist[n]=v;prev[n]=c;push([v,n])}}}
  if(prev[t]<0)return null;const p=[t];while(p[0]!=s)p.unshift(prev[p[0]]);return p};
 // merge every path into one graph per medium, keeping the best class on shared stretches
 const rank={T:1,R:2,H:3,O:1,S:2},G={l:new Map,s:new Map};const link=(g,a,b,t)=>{for(const[x,y]of[[a,b],[b,a]]){if(!g.has(x))g.set(x,new Map);const m=g.get(x);if(!m.has(y)||rank[m.get(y)]<rank[t])m.set(y,t)}};
 const fail=[];
 for(const[a,b,t]of D.land){const p=find(P[a].c,P[b].c,lc,road);if(!p){fail.push(a+'-'+b);continue}p.forEach((c,i)=>{road[c]=1;i&&link(G.l,p[i-1],c,t)})}
 for(const[a,b,t]of D.sea){const p=find(P[a].o,P[b].o,D.ships.bars.some(i=>i==a||i==b)?sc:deep,lane);if(!p){fail.push(a+'~'+b);continue}p.forEach((c,i)=>{lane[c]=1;i&&link(G.s,p[i-1],c,t)})}
 const nodes=[],edges=[],ids={l:new Map,s:new Map};const add=(m,c,o)=>{if(ids[m].has(c))return ids[m].get(c);nodes.push(o);ids[m].set(c,nodes.length-1);return nodes.length-1};
 for(const a of Object.values(P)){if(a.k!='sea'&&G.l.has(a.c))a.n=add('l',a.c,{id:a.id,name:a.name,p:a.p});if(G.s.has(a.o)&&D.sea.some(e=>e[0]==a.id||e[1]==a.id))a.sn=add('s',a.o,{id:a.k=='sea'?a.id:undefined,name:a.k=='sea'?a.name:undefined,p:xy(a.o),sea:1});if(a.n!=null&&a.sn!=null)edges.push({a:a.n,b:a.sn,t:'E',port:a.id})}
 for(const m of['l','s'])for(const[c,n]of G[m])if(n.size!=2)add(m,c,{p:xy(c),sea:m=='s'?1:undefined});
 const simp=(p,e)=>{if(p.length<3)return p;const a=p[0],b=p.at(-1),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;let m=0,k=0;p.forEach((q,i)=>{const d=l<1.01?Math.hypot(q[0]-a[0],q[1]-a[1]):Math.abs((b[0]-a[0])*(a[1]-q[1])-(a[0]-q[0])*(b[1]-a[1]))/l;if(d>m){m=d;k=i}});return m>e?[...simp(p.slice(0,k+1),e).slice(0,-1),...simp(p.slice(k),e)]:[a,b]};
 const smooth=p=>{for(let n=0;n<2;n++)p=p.length<3?p:[p[0],...p.slice(0,-1).flatMap((a,i)=>{const b=p[i+1];return[[a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]]}),p.at(-1)];return p};
 for(const m of['l','s'])for(const[c0,i0]of ids[m])for(const[nx,ty]of G[m].get(c0)||[]){let path=[c0,nx],worst=rank[ty],t=ty;while(!ids[m].has(path.at(-1))){const l=path.at(-1),[n,t2]=[...G[m].get(l)].find(([n])=>n!=path.at(-2));if(rank[t2]<rank[t])t=t2;path.push(n)}
   const i1=ids[m].get(path.at(-1));if(i1<i0||(i1==i0&&path.length<4)||(i1==i0&&path[1]>path.at(-2)))continue;if(i1==i0)continue;
   const pts=smooth(simp([nodes[i0].p,...path.slice(1,-1).map(xy),nodes[i1].p],1.3)),len=pts.reduce((s,p,i)=>i?s+Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]):0,0);
   const hill=path.filter(c=>B[7][c]||B[8][c]).length/path.length,rs=[];for(const c of path)for(const[id,g]of R)if(g[c]&&rs.at(-1)!=id&&!rs.includes(id))rs.push(id);
   edges.push({a:i0,b:i1,t,km:Math.round(len*2.5*(m=='l'?D.terrain.bends:D.terrain.seaBends)),h:+hill.toFixed(2),r:m=='l'?rs:[],clear:m=='l'&&rs.length==1&&rs[0]=='hal'?1:undefined,d:'M'+pts.map(q=>q.map(v=>+v.toFixed(1))+'').join('L')})}
 for(const n of nodes)n.p=n.p.map(v=>+v.toFixed(1));
 const seen={};for(const e of edges){const key=e.t+[e.a,e.b].sort()+(e.d||'');if(seen[key])e.dup=1;seen[key]=1}
 return{nodes,edges:edges.filter(e=>!e.dup),places:Object.fromEntries(Object.values(P).map(a=>[a.id,{name:a.name,p:a.p.map(v=>+v.toFixed(1)),k:a.k,n:a.n??a.sn,far:+a.od.toFixed(1)}])),fail};
};
