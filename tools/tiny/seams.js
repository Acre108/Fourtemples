// Draws pairs of neighbouring tiles separately and counts pixels that differ where they overlap. Usage: node tools/tiny/seams.js tx ty [r|d]
const scene=require('./scene.js'),[tx,ty,way='r']=process.argv.slice(2),a=scene({tx:+tx,ty:+ty,nx:1,ny:1}).F,r=way=='r',b=scene({tx:+tx+(r?1:0),ty:+ty+(r?0:1),nx:1,ny:1}).F;let n=0,bad=0,xs=[1e9,-1e9,1e9,-1e9];
const X=(+tx+1)*1024,Y=(+ty+1)*1024;for(let i=-24;i<24;i++)for(let j=0;j<1024;j++){const x=r?X+i:+tx*1024+j,y=r?+ty*1024+j:Y+i,p=(y-ty*1024+384)*a.w+x-tx*1024+512,q=(y-(+ty+(r?0:1))*1024+384)*b.w+x-(+tx+(r?1:0))*1024+512;n++;if(a.c[p]!=b.c[q]){bad++;xs=[Math.min(xs[0],x),Math.max(xs[1],x),Math.min(xs[2],y),Math.max(xs[3],y)]}}
console.log(`${tx},${ty} ${way}: ${bad} of ${n} differ (${(bad/n*100).toFixed(2)}%)`+(bad?' between '+xs:''));
