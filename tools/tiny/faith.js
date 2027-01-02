// Writes maps/tiny/faith.json for the faith view: each province's believers, the church that leads and the one that comes second. Usage: node tools/tiny/faith.js (after provinces.js)
const fs=require('fs'),R=require('path').join(__dirname,'../..'),rd=f=>JSON.parse(fs.readFileSync(R+'/'+f,'utf8')),W={capital:10,town:4,port:4,village:1,castle:1};
module.exports=()=>{const F=rd('data/faith.json'),P=rd('maps/tiny/provinces.json'),S=rd('maps/tiny/scene.json').places.filter(p=>W[p.k]&&p.id!='isle');
 const inn=(p,x,y)=>{let o=false;for(const r of p.r)for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])o=!o}return o};
 // people are counted by the towns drawn on the map: a capital is 10, a town or port 4, a village or castle 1
 const sum=F.sides.map(()=>0),tot={};let all=0;const prov={};for(const p of P.prov){const s=F.local[p.n]||F.people[p.k];let w=0;for(const q of S)if(inn(p,q.x,q.y))w+=W[q.k];s.forEach((v,i)=>{sum[i]+=v*w/100;(tot[p.k]??=F.sides.map(()=>0))[i]+=v*w/100});all+=w;
  const o=s.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]),none=(p.by||p.k)=='ava';prov[p.n]=none?{s,l:-1,m:o[0][1]}:{s,l:o[0][1],...(o[1][0]>=30?{m:o[1][1]}:{})}}
 const world=sum.map(v=>v/all*100);return{none:'#7b8592',sides:F.sides.map(({id,n,call,c,d,size})=>({id,n,call,c,d,size})),world:world.map(v=>+v.toFixed(1)),realms:Object.fromEntries(Object.entries(F.realms).map(([k,r])=>{const t=tot[k],a=t.reduce((x,y)=>x+y,0);return[k,{st:r.st,d:r.d,s:t.map(v=>Math.round(v/a*100))}]})),prov}};
if(require.main===module){const o=module.exports();fs.writeFileSync(R+'/maps/tiny/faith.json',JSON.stringify(o));console.log(o.sides.map((s,i)=>s.call+' '+o.world[i]).join(', '))}
