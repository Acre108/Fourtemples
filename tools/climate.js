// Rain and growing season, worked out from the elevation model: a west wind that loses its water as it climbs, and warmth that falls with height and distance north.
// Rain is relative (100 = the average over all land). Season is months without frost.
module.exports=M=>{const{N,H,L,body}=M,NN=N*N,hyp=Math.hypot;
 const blur=(g,r,n=2)=>{let a=Float32Array.from(g);for(let k=0;k<n;k++)for(const[st,ln]of[[1,N],[N,1]]){const b=new Float32Array(NN);for(let i=0;i<N;i++){let s=0;for(let j=-r;j<N;j++){if(j+r<N)s+=a[i*ln+(j+r)*st];if(j-r-1>=0)s-=a[i*ln+(j-r-1)*st];if(j>=0)b[i*ln+j*st]=s/(2*r+1)}}a=b}return a};
 const S=blur(H,4),wide=blur(H,24),lv=new Float32Array(N),P=new Float32Array(NN);let m=new Float32Array(N).fill(.6),o=new Float32Array(N);
 for(let x=1;x<N-1;x++){for(let y=1;y<N-1;y++){const c=y*N+x;if(body[c]>=0){const r=hyp(x-500,y-500);lv[y]=0;m[y]+=(1-m[y])*(r>492?.004:body[c]>0?.02:.022)}else{/* air gives up water only when lifted above the height it last reached; high ground also combs a little from passing cloud */const up=S[c]>=lv[y]?Math.min(.9,S[c+1]-S[c-1]):Math.min(0,S[c+1]-S[c-1]);lv[y]=Math.max(S[c],lv[y]-.12);const comb=.0014*Math.max(0,S[c]-wide[c])+/* the wind often backs south-west, so slopes that face south are wetted too */.008*Math.max(0,Math.min(.9,S[c-N]-S[c+N]));const p=m[y]*Math.max(.0011,.0042+(up>0?.017*up:.006*up)+comb);P[c]=p;m[y]+=.0009*(1-m[y])-p}}for(let y=1;y<N-1;y++)o[y]=.7*m[y]+.15*(m[y-1]+m[y+1]);[m,o]=[o,m]}
 const R=blur(P,4);let s=0,n=0;for(let c=0;c<NN;c++)if(L.LAND[c]){s+=R[c];n++}const W=blur(L.LAND,3,1);for(let c=0;c<NN;c++)R[c]=L.LAND[c]?R[c]/(s/n)*100/Math.max(.55,W[c]):0;
 const inland=blur(L.LAND,30),fire=new Float32Array(NN);for(let c=0;c<NN;c++)if(L.LAND[c]&&L.at(L.LAND,[c%N,c/N|0])&&L.terrain([c%N,c/N|0])==11)fire[c]=1;const F2=blur(fire,16);
 const F=new Float32Array(NN);for(let c=0;c<NN;c++)if(L.LAND[c]){const y=c/N|0,x=c%N;F[c]=3+8.1*Math.max(0,Math.min(1,(y-90)/760))+.9*Math.max(0,(inland[c]-.8)/.2)*(y<420?1:0)-.09*H[c]+3*Math.min(.6,F2[c])}
 // snow that lasts all year needs cold, and lies lower where more of it falls
 const snow=c=>L.LAND[c]&&F[c]<.9+1.1*Math.min(1.6,R[c]/100);
 return{R,F,snow}};
if(require.main===module){const M=require('./elevation.js')(),C=module.exports(M),L=M.L,A={};for(let c=0;c<C.R.length;c++)if(L.LAND[c]){const t=L.terrain([c%1000,c/1000|0]);const a=A[t]||=[0,0,0,0];a[0]++;a[1]+=C.R[c];a[2]+=C.F[c];a[3]+=C.snow(c)?1:0}
 for(const t in A)console.log(L.G.bn[t].padEnd(18),'rain',(A[t][1]/A[t][0]).toFixed(0).padStart(4),'season',(A[t][2]/A[t][0]).toFixed(1),'lasting snow',(A[t][3]/A[t][0]*100).toFixed(0)+'%');
 for(let y=80;y<940;y+=40){let r=String(y).padStart(3)+' ';for(let x=60;x<960;x+=28){const c=y*1000+x;r+=L.LAND[c]?String(Math.round(C.R[c])).padStart(4):'   .'}console.log(r)}
 console.log('season',[['grain belt',[620,250]],['north coast',[520,92]],['Fell',[633,116]],['Velmont',[320,700]],['Aurenne',[430,815]],['Holt',[395,335]],['Kessmark',[510,310]],['Garrow',[243,473]],['Qareth',[757,762]],['Mirevale',[895,679]]].map(([n,p])=>n+' '+C.F[M.cell(p)].toFixed(1))+'');
 for(const[n,d]of[['W',-1],['E',1]]){let k=0;while(k<140&&C.snow(M.cell([500+d*k,488])))k++;console.log('snowline',n,k,'height',M.H[M.cell([500+d*k,488])].toFixed(0))}}
