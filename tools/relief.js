// Turns the elevation model into two small pictures: height bands with watershed lines, and shading alone.
const zlib=require('zlib');
const CRC=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0}),crc=b=>{let c=~0;for(const x of b)c=CRC[(c^x)&255]^(c>>>8);return~c>>>0};
const chunk=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),o=Buffer.alloc(d.length+12);o.writeUInt32BE(d.length,0);b.copy(o,4);o.writeUInt32BE(crc(b),d.length+8);return o};
const png=(N,px,pal)=>{const h=Buffer.alloc(13);h.writeUInt32BE(N,0);h.writeUInt32BE(N,4);h[8]=8;h[9]=3;const raw=Buffer.alloc(N*(N+1));for(let y=0;y<N;y++)Buffer.from(px.buffer,y*N,N).copy(raw,y*(N+1)+1);return'data:image/png;base64,'+Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',h),chunk('PLTE',Buffer.from(pal.flatMap(p=>p.slice(0,3)))),chunk('tRNS',Buffer.from(pal.map(p=>p[3]??255))),chunk('IDAT',zlib.deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]).toString('base64')};
const BANDS=[[0,'#5f8f73','Low coast and fen'],[4,'#86a970','Lowland'],[9,'#aebd72','Rolling country'],[15,'#cdc47c','High plain'],[22,'#d2ab66','Foothills'],[30,'#bb8a55','Hill country'],[40,'#9c6c4c','Highland'],[52,'#87665c','High mountain'],[66,'#b3a7a3','Above the snowline'],[82,'#f2f3f1','The summit']];
const SH=12;
module.exports=M=>{const{N,H,L,root,riv,body}=M,NN=N*N,rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 // carry land heights a little way out to sea, so the picture reaches the drawn shoreline
 const Z=Float32Array.from(H),on=Uint8Array.from(L.LAND);for(let k=0;k<4;k++){const add=[];for(let c=N;c<NN-N;c++)if(!on[c])for(const d of[1,-1,N,-N])if(on[c+d]){add.push([c,Z[c+d]]);break}for(const[c,z]of add){Z[c]=z;on[c]=1}}
 const sm=new Float32Array(NN);for(let c=N+1;c<NN-N-1;c++)sm[c]=(4*Z[c]+2*(Z[c-1]+Z[c+1]+Z[c-N]+Z[c+N])+Z[c-N-1]+Z[c-N+1]+Z[c+N-1]+Z[c+N+1])/16;
 const sh=new Uint8Array(NN);for(let c=N+1;c<NN-N-1;c++){const gx=(sm[c+1]-sm[c-1])*.2,gy=(sm[c+N]-sm[c-N])*.2,l=Math.hypot(gx,gy,1),v=(gx*.5+gy*.5+.707)/l;sh[c]=Math.max(0,Math.min(SH-1,Math.round((v-.707)*8.5+SH*.5)))}
 // main river basins; every coast without a main river counts as one
 let B=Int16Array.from(root,(r,c)=>r>=1000||r>=0&&riv[r].main?r:-2);const near=[];for(const r of[2,4])for(let a=0;a<8;a++)near.push(Math.round(r*Math.sin(a*.7854))*N+Math.round(r*Math.cos(a*.7854)));
 // smooth the lines where flat ground leaves them ragged
 for(let k=0;k<4;k++){const o=Int16Array.from(B);for(let c=5*N;c<NN-5*N;c++){if(!L.LAND[c])continue;let same=0,n=0,alt=B[c],m=0,x=0;for(const d of near)if(L.LAND[c+d]){n++;if(B[c+d]==B[c])same++;else if(!m||B[c+d]==alt){alt=B[c+d];m++}else m--}if(same*2<n){for(const d of near)if(L.LAND[c+d]&&B[c+d]==alt)x++;if(x>same)o[c]=alt}}B=o}
 const big=c=>B[c];
 const tint=new Uint8Array(NN),lines=BANDS.length*SH;for(let c=N;c<NN-N;c++){if(!on[c]){tint[c]=lines+1;continue}let b=0;while(b<BANDS.length-1&&sm[c]>=BANDS[b+1][0])b++;tint[c]=b*SH+sh[c];if(L.LAND[c]&&(L.LAND[c+1]&&big(c)!=big(c+1)||L.LAND[c+N]&&big(c)!=big(c+N)))tint[c]=lines}
 for(let c=0;c<N;c++)tint[c]=tint[NN-1-c]=lines+1;
 const pal=BANDS.flatMap(([,h])=>Array.from({length:SH},(_,s)=>{const f=(s-SH/2)/(SH/2);return rgb(h).map(v=>Math.round(f<0?v*(1+f*.55):v+(255-v)*f*.4))}));pal.push([104,40,120],[0,0,0,0]);
 const shade=Uint8Array.from(sh,(v,c)=>on[c]?v:SH/2),sp=Array.from({length:SH},(_,s)=>{const f=(s-SH/2)/(SH/2);return f<0?[8,18,20,Math.round(-f*150)]:[255,250,232,Math.round(f*105)]});
 const prov=d=>{let n=0,s=0,m=0;const g=L.rings(d);const xs=g.flat().map(p=>p[0]),ys=g.flat().map(p=>p[1]);const inn=p=>{let c=false;for(const r of g)for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>p[1])!=(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};for(let y=Math.min(...ys);y<Math.max(...ys);y+=3)for(let x=Math.min(...xs);x<Math.max(...xs);x+=3)if(inn([x,y])){const h=H[M.cell([x,y])];n++;s+=h;m=Math.max(m,h)}let b=0;while(b<BANDS.length-1&&s/n>=BANDS[b+1][0])b++;return n?`Mostly ${BANDS[b][2].toLowerCase().replace('the summit','summit')}. Average height ${Math.round(s/n)}, highest ${Math.round(m)}, where the sea is 0 and the Fifth Temple 100.`:'Low islands.'};
 return{tint:png(N,tint,pal),shade:png(N,shade,sp),BANDS,prov}};
module.exports.BANDS=BANDS;module.exports.png=png;
