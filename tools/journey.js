// Journey planner. Used by the build checks and copied into the page unchanged.
const planJourney=(NET,from,to,o)=>{const{mode='wagon',winter=false,by='any',via=[]}=o||{},SP=NET.speeds[mode],T=NET.terrain;
 if(via.length){const stops=[from,...via,to],legs=stops.slice(1).map((b,i)=>planJourney(NET,stops[i],b,{mode,winter,by}));if(legs.some(l=>!l))return null;return{days:legs.reduce((s,l)=>s+l.days,0),km:legs.reduce((s,l)=>s+l.km,0),seaKm:legs.reduce((s,l)=>s+l.seaKm,0),edges:legs.flatMap(l=>l.edges),nodes:legs.flatMap(l=>l.nodes)}}
 const s=NET.places[from].n,t=NET.places[to].n,adj=NET.adj||(NET.adj=NET.nodes.map(()=>[]),NET.edges.forEach((e,i)=>{NET.adj[e.a].push([e.b,i]);NET.adj[e.b].push([e.a,i])}),NET.adj);
 const cost=(e,u)=>{const sea=e.t=='S'||e.t=='O';if(e.t=='E')return by=='land'?Infinity:NET.nodes[u].sea?0:SP.embark;if(sea)return by=='land'||(winter&&e.t=='O')?Infinity:e.km/SP[e.t]*(winter?T.winterSea:1);if(by=='sea')return e.km/SP[e.t]*50;return e.km/SP[e.t]*(1+T.hillSlowdown*e.h)*(winter?T.winterLand+T.winterHills*(e.clear?0:e.h):1)};
 const d=NET.nodes.map(()=>Infinity),pv=[],done=[];d[s]=0;for(;;){let u=-1;d.forEach((v,i)=>{if(!done[i]&&v<Infinity&&(u<0||v<d[u]))u=i});if(u<0||u==t)break;done[u]=1;for(const[v,i]of adj[u]){const c=d[u]+cost(NET.edges[i],u);if(c<d[v]){d[v]=c;pv[v]=[u,i]}}}
 if(d[t]==Infinity)return null;const edges=[],nodes=[t];for(let u=t;u!=s;u=pv[u][0]){edges.unshift(pv[u][1]);nodes.unshift(pv[u][0])}
 const km=edges.reduce((a,i)=>a+(NET.edges[i].km||0),0),seaKm=edges.reduce((a,i)=>a+('SO'.includes(NET.edges[i].t)?NET.edges[i].km:0),0);return{days:d[t],km,seaKm,edges,nodes}};
if(typeof module!='undefined')module.exports=planJourney;
