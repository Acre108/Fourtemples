// The pixel map in chunks. A chunk is one 2048 px square of the finished picture: two by two tiles, and one pair of files at full size.
// Each chunk has a fingerprint of everything in the data that can show in it: places and their styles, churches, roads, rivers and bridges. When the data changes, only chunks with a new fingerprint need painting.
const fs=require('fs'),path=require('path'),{createHash}=require('crypto'),{toUV,toPx,S,K,OX,OY}=require('./kit.js'),ROOT=path.join(__dirname,'../..'),rd=f=>fs.existsSync(ROOT+'/'+f)?fs.readFileSync(ROOT+'/'+f,'utf8'):'',md=s=>createHash('md5').update(s).digest('hex').slice(0,12);
const CODE=['kit','arch','churches','temples','plans','scene','packs','net'].map(f=>'tools/tiny/'+f+'.js').concat('tools/elevation.js','tools/climate.js','tools/sheetlib.js');
// how far outside a chunk something can stand and still show in it; things on high ground are drawn further up than they stand
const plain=f=>{const o=JSON.parse(rd(f));delete o.note;return JSON.stringify(o)}; // the wording of a note changes nothing in the picture
const SIDE=620,UP=480,DOWN=980,P=2048;
const tilesOf=(D,k)=>{const[a,b]=k.split(',').map(Number),isle=new Set((D.isles||[]).map(String)),o=[];for(let j=b*2;j<b*2+2;j++)for(let i=a*2;i<a*2+2;i++)if(D.mask[j-D.at[1]]?.[i-D.at[0]]=='1'||isle.has(i+','+j))o.push([i,j]);return o};
const all=D=>{const s=new Set((D.isles||[]).map(([i,j])=>(i>>1)+','+(j>>1)));D.mask.forEach((r,y)=>[...r].forEach((c,x)=>c=='1'&&s.add(((x+D.at[0])>>1)+','+((y+D.at[1])>>1))));return[...s]};
// the chunks that a point on the ground can show in
const reach=(x,y)=>{const o=[];for(let b=Math.floor((y-DOWN)/P);b<=Math.floor((y+UP)/P);b++)for(let a=Math.floor((x-SIDE)/P);a<=Math.floor((x+SIDE)/P);a++)o.push(a+','+b);return o};
const atlas=()=>JSON.parse(rd('maps/four-temples-atlas.html').match(/const T=(\{.*\});/)[1]);
// net: what net.js returns, already worked out
const prints=(D,net)=>{const A=atlas(),AR=JSON.parse(rd('data/architecture.json')),L=require('../sheetlib.js'),parts=new Map(all(D).map(k=>[k,[]])),put=(ks,s)=>{for(const k of new Set(ks))parts.get(k)?.push(s)},at=p=>toPx(...toUV(p),0);
 const inside=(rs,[x,y])=>{let o=false;for(const r of rs)for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])o=!o}return o},PR=L.PRV.map(p=>[p[1],L.rings(p[2])]),prov=p=>PR.find(q=>inside(q[1],p))?.[0],CH=require('./churches.js').plan(A,prov);
 const style=Object.fromEntries(Object.keys(AR.kingdoms).map(k=>[k,md(JSON.stringify([AR.kingdoms[k].draw,AR.kingdoms[k].city]))]));
 for(const[id,o]of Object.entries(A.S))for(const i of o.items){if(i.g=='rivers')continue;const mix=AR.mixes.filter(m=>m.from.includes(i.n)||m.provinces?.includes(prov(i.p)));put(reach(...at(i.p)),JSON.stringify(['place',id,i.n,i.k,i.g,i.p,style[id]||(id=='isle'&&style.fell+style.car),mix.map(m=>[m.k.map(k=>style[k]),m.share,m.temple]),CH.get(i.n+'|'+i.p)||0]))}
 const line=(t,l,w)=>{const by=new Map();l.forEach(([u,v])=>{for(const k of reach((u+OX)*S,(v+OY)*S*K))(by.get(k)||by.set(k,[]).get(k)).push(u.toFixed(2)+','+v.toFixed(2))});for(const[k,q]of by)parts.get(k)?.push(t+w+':'+q.join(' '))};
 for(const r of net.rivers)line('river'+(r.main?1:0),r.l,r.w||'');for(const r of net.roads)line('road'+r.t,r.l,r.w);line('pilgrim',net.pilgrim,'');for(const b of net.bridges)put(reach((b.u+OX)*S,(b.v+OY)*S*K),'bridge'+JSON.stringify([b.u.toFixed(2),b.v.toFixed(2),b.an.toFixed(2),b.w.toFixed(2),b.wd,b.st,b.n]));
 return{world:md(JSON.stringify([A.land,A.bio,A.lanes])+rd('data/coasts.json')+rd('data/outer-isles.json')+plain('data/elevation.json')+plain('data/climate.json')),code:md(CODE.map(rd).join('\n')),fp:Object.fromEntries([...parts].map(([k,l])=>[k,md(l.sort().join('\n'))]))}};
module.exports={prints,all,tilesOf,reach,atlas};
