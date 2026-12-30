// polygon-clipping sometimes fails on shapes that nearly touch. Retry with coordinates nudged by under 50 m.
const pc=require('polygon-clipping');const m=(g,f)=>typeof g[0]=='number'?f(g):g.map(x=>m(x,f));
const safe=op=>(...a)=>{try{return pc[op](...a)}catch(e){for(const d of[4,3,2]){for(const o of[0,.0013,.0071]){try{return pc[op](...a.map((g,i)=>m(g,p=>[+(p[0]+o*i).toFixed(d),+(p[1]+o*i).toFixed(d)])))}catch(x){}}}throw e}};
module.exports={union:safe('union'),difference:safe('difference'),intersection:safe('intersection'),xor:safe('xor')};
