// Shared by the map builder and the partial painter: halving pictures, matching colours, and reading and writing packs.
const fs=require('fs'),zlib=require('zlib'),X=require('./kit.js'),{PAL}=X;
const save=(f,...a)=>new Promise((ok,no)=>X.png(...a,8,(e,b)=>e?no(e):fs.writeFile(f,b,e=>e?no(e):ok())));
const half=(a,W,H,ch,avg)=>{const o=new Uint8Array((W>>1)*(H>>1)*ch);for(let y=0;y<H>>1;y++)for(let x=0;x<W>>1;x++){const i=(y*2*W+x*2)*ch,j=(y*(W>>1)+x)*ch;for(let c=0;c<ch;c++)o[j+c]=avg?(a[i+c]+a[i+ch+c]+a[i+W*ch+c]+a[i+W*ch+ch+c]+2)>>2:a[i+c]}return o};
// trees only need to know which pixels sway, and only at full size
const still=d=>{for(let i=0;i<d.length;i+=3)if(d[i]==60)d[i+1]=0;return d};
let near;const nearest=()=>{near=new Uint8Array(32768);for(let i=0;i<32768;i++){const r=(i>>10)*8+4,g=(i>>5&31)*8+4,b=(i&31)*8+4;let m=1e9;for(let k=0;k<255;k++){const q=PAL[k],d=(q[0]-r)**2*2+(q[1]-g)**2*4+(q[2]-b)**2*3;if(d<m){m=d;near[i]=k}}}},index=(rgb,n)=>{near||nearest();const o=new Uint8Array(n);for(let i=0;i<n;i++)o[i]=near[(rgb[i*3]>>3)<<10|(rgb[i*3+1]>>3)<<5|rgb[i*3+2]>>3];return o};
// reads back a PNG that save() wrote: one byte a pixel with a palette, or three without
const load=f=>{const b=fs.readFileSync(f),d=[];let i=8,w,h,ch;while(i<b.length){const n=b.readUInt32BE(i),t=b.toString('latin1',i+4,i+8),x=b.subarray(i+8,i+8+n);if(t=='IHDR'){w=x.readUInt32BE(0);h=x.readUInt32BE(4);ch=x[9]==3?1:3}if(t=='IDAT')d.push(x);i+=12+n}const r=zlib.inflateSync(Buffer.concat(d)),s=w*ch,o=new Uint8Array(s*h);for(let y=0;y<h;y++){const ft=r[y*(s+1)],p=y*(s+1)+1,q=y*s;if(!ft){o.set(r.subarray(p,p+s),q);continue}for(let x=0;x<s;x++){const a=x>=ch?o[q+x-ch]:0,u=y?o[q-s+x]:0,c=y&&x>=ch?o[q-s+x-ch]:0,k=a+u-c,A=Math.abs(k-a),B=Math.abs(k-u),C=Math.abs(k-c);o[q+x]=r[p+x]+[0,a,u,(a+u)>>1,A<=B&&A<=C?a:B<=C?u:c][ft]}}return o};
module.exports={save,half,still,index,load};
