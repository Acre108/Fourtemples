// Street plans: where houses may stand in a settlement, and its lanes. plan(name,{u,v,R,r1,w,d,ang,rnd}) -> {sites:[[u,v,turn]],lanes:[[a,b,halfwidth]],water:[[a,b]]}
const hyp=Math.hypot;
module.exports=(plan,{u,v,R,r1,w,d,ang=0,rnd,tall=.5})=>{const S=[],L=[],Wt=[],c=Math.cos(ang),s=Math.sin(ang),at=(a,b)=>[u+a*c-b*s,v+a*s+b*c],put=(a,b,r=0,out=1)=>{const q=hyp(a,b/.95);if(q<R*out&&q>=r1*.8)S.push([...at(a,b),ang+r,q+rnd()*.5])},lane=(a,b,k=.1)=>L.push([at(...a),at(...b),k]);
 const P={
  rings:(g=.36,r0=r1)=>{for(let r=r0,k=0;r<R;r+=d+g,k++){const m=Math.max(4,Math.floor(6.283*r*.97/(w+.16)));for(let i=0;i<m;i++){const a=i/m*6.283+k*.4;put(r*Math.cos(a),r*Math.sin(a)*.94,a+1.5708,1.05)}}},
  huddle:()=>P.rings(.2),
  green:()=>P.rings(.34,Math.max(r1,R*.52)),
  street:()=>{lane([-R*1.3,0],[R*1.3,0],.13);for(let j=0;j<Math.max(1,Math.round(R*(r1>3?1:.75)/(d+.5)));j++)for(const e of[-1,1])for(let t=-R*1.3;t<=R*1.3;t+=w+.14){const b=e*(.2+d*.62+j*(d+.5))+(e>0?tall*.7:0);S.push([...at(t+(j%2)*.25,b),ang,Math.abs(t)*.6+Math.abs(b)*1.2+rnd()*.4])}},
  grid:()=>{const gs=w*2+.5,rs=(d+.36)*2+.22,n=Math.ceil(R/gs),m=Math.ceil(R/rs);for(let i=-n;i<=n;i++)if(Math.abs(i*gs)<R)lane([i*gs,-R*.9],[i*gs,R*.9]);for(let j=-m;j<=m;j++)if(Math.abs(j*rs)<R)lane([-R*.95,j*rs],[R*.95,j*rs]);for(let i=-n;i<n;i++)for(let j=-m;j<m;j++)for(const e of[-1,1])for(const f of[-1,1]){const a=(i+.5)*gs+e*(w/2+.03),b=(j+.5)*rs+f*(d/2+.17);if(Math.abs(a)<R&&Math.abs(b)<R*.95&&hyp(a,b)>r1*.8)S.push([...at(a,b),ang,hyp(a,b)+rnd()*.4])}},
  rows:()=>{let k=0;for(let b=-R;b<R;b+=d+(k++%2?.62:.26))for(let a=-R;a<R;a+=w+.09)put(a,b)},
  terraces:()=>{lane([0,-R],[0,R*1.1],.17);for(let b=R-.6;b>-R;b-=d+.62){lane([-Math.sqrt(R*R-b*b),b+d*.5+.14],[Math.sqrt(R*R-b*b),b+d*.5+.14],.08);for(let a=.2+w/2;a<R;a+=w+.1)for(const e of[-1,1])put(e*a,b)}},
  avenue:()=>{const X=r1>3;lane([0,-R],[0,R*1.15],.26);if(X)lane([-R,0],[R,0],.26);for(let b=-R+.3,k=0;b<R;b+=d+(k++%2?.66:.3)){if(k%2==0)lane([-R*.9,b-d*.5-.32],[R*.9,b-d*.5-.32]);for(let a=.36+w/2;a<R;a+=w+.1)for(const e of[-1,1])if(!X||Math.abs(b)>d/2+.3)put(e*a,b)}},
  courts:()=>{for(let b=-R;b<R;b+=d+.22)for(let a=-R;a<R;a+=w+.2)if(rnd()>.12)put(a+(rnd()-.5)*.14,b,(Math.floor(rnd()*3)-1)*.12)},
  gardens:()=>{const g=w*2+d+.5,h=d*3+.5;lane([0,-R],[0,R*1.1],.15);for(let i=-3;i<3;i++)for(let j=-3;j<=3;j++){const a=(i+.5)*(g+.35),b=j*h;for(const[x,y]of[[-1,-1],[0,-1],[1,-1],[-1,1],[0,1],[1,1],[-1,0],[1,0]])put(a+x*(w+.06),b+y*(d+.06))}},
  scatter:()=>{for(let i=0;i<R*R*30;i++){const a=rnd()*6.283,r=r1+rnd()*(R-r1);put(r*Math.cos(a),r*Math.sin(a)*.94,Math.round((rnd()-.5)*6)*.2)}},
  // stilt houses wherever the swamp allows, no two in line
  fen:()=>{const A=[];for(let i=0;i<R*R*60;i++){const a=rnd()*6.283,r=r1+Math.sqrt(rnd())*(R-r1),x=r*Math.cos(a),y=r*Math.sin(a)*.94;if(A.some(q=>hyp(q[0]-x,(q[1]-y)*1.15)<w*.9+.64))continue;A.push([x,y]);put(x,y,(rnd()-.5)*1.5)}}};
 if(!P[plan])throw Error('no plan '+plan);P[plan]();S.sort((a,b)=>a[3]-b[3]);return{sites:S,lanes:L,water:Wt}};
