// Repaints only the chunks of the pixel map that need it, then brings the province, war and faith views up to date. See tools/tiny/chunks.js for what a chunk is.
// Usage: node tools/tiny/redraw.js [list] [what ...]
//   (nothing)            every chunk whose data changed since it was last painted
//   realm gar aur        every chunk those countries reach
//   place Porthaven ...  the chunks those places show in
//   chunk 8,10 ...       these chunks
//   base                 paints nothing and records the map as up to date; for use after a full build
//   list                 first word: only says which chunks it would paint
// When the drawing code has changed the data cannot tell where that shows, so say what to paint. Three other chunks are then drawn and compared, as a check that nothing else changed. tools/tiny/build.js still paints everything, and is needed after a change to the coast, the heights or the sea lanes.
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process'),ROOT=path.join(__dirname,'../..'),OUT=process.env.TINY_OUT||ROOT+'/maps/tiny',STORE=path.join(ROOT,'maps/tiny-chunks.json');
(async()=>{let a=process.argv.slice(2);const list=a[0]=='list';if(list)a=a.slice(1);const t0=Date.now(),net=require('./net.js')(),TMP=path.join(fs.mkdtempSync(os.tmpdir()+'/tiny-'),'net.json');fs.writeFileSync(TMP,JSON.stringify(net));process.env.TINY_NET=TMP;const clean=()=>fs.rmSync(path.dirname(TMP),{recursive:true,force:true});process.on('exit',clean);
 const C=require('./chunks.js'),D=JSON.parse(fs.readFileSync(OUT+'/scene.json','utf8')),now=C.prints(D,net),was=fs.existsSync(STORE)?JSON.parse(fs.readFileSync(STORE,'utf8')):null,have=new Set(C.all(D)),put=()=>fs.writeFileSync(STORE,JSON.stringify(now));
 if(a[0]=='base'){put();console.log(`${have.size} chunks recorded as up to date`);return}
 if(was&&was.world!=now.world)throw Error('the coast, heights, climate or sea lanes changed: run node tools/tiny/build.js, then node tools/tiny/redraw.js base');
 // new words for a place need no painting; a pass that two countries describe keeps the first, as in scene.js
 const words=new Map(Object.values(C.atlas().S).flatMap(o=>o.items.map(i=>[i.n+'|'+i.p,i.d])).reverse()),reword=()=>{const E=JSON.parse(fs.readFileSync(OUT+'/scene.json','utf8'));let n=0;for(const p of E.places){const d=words.get(p.n+'|'+p.p);if(d&&d!=p.d){p.d=d;n++}}if(n){E.v=Date.now().toString(36);fs.writeFileSync(OUT+'/scene.json',JSON.stringify(E));console.log(n+' places have new words')}};
 // the page, the words and the province, war and faith views need no painting either
 const views=()=>{reword();for(const f of['provinces','war','faith','ways'])execFileSync(process.execPath,[`${__dirname}/${f}.js`],{stdio:'ignore'});};
 const stale=was?[...have].filter(k=>was.fp[k]!=now.fp[k]):[],code=!was||was.code!=now.code,asked=new Set();
 if(a[0]=='realm'){const L=require('../sheetlib.js'),{toUV,toPx}=require('./kit.js');for(const id of a.slice(1)){let n=0;for(const p of L.PRV)if(p[0]==id)for(const r of L.rings(p[2])){const px=r.map(q=>toPx(...toUV(q),0)),x=px.map(q=>q[0]),y=px.map(q=>q[1]);n++;for(let v=Math.min(...y);v<=Math.max(...y)+512;v+=512)for(let u=Math.min(...x);u<=Math.max(...x)+512;u+=512){let o=false;for(let i=0,j=px.length-1;i<px.length;j=i++){const a=px[i],b=px[j];if((a[1]>v)!=(b[1]>v)&&u<(b[0]-a[0])*(v-a[1])/(b[1]-a[1])+a[0])o=!o}if(o)asked.add((u>>11)+','+(v>>11))}for(const[u,v]of px)asked.add((u>>11)+','+(v>>11))}if(!n)throw Error('no country '+id);for(const i of C.atlas().S[id].items)if(i.g!='rivers'&&i.g!='areas')for(const k of C.reach(...toPx(...toUV(i.p),0)))asked.add(k)}}
 else if(a[0]=='place')for(const n of a.slice(1)){const p=D.places.filter(p=>p.n==n);if(!p.length)throw Error('no place '+n);for(const q of p)for(let y=q.y-560;y<=q.y+460;y+=170)for(let x=q.x-560;x<=q.x+560;x+=160)asked.add((x>>11)+','+(y>>11))}
 else if(a[0]=='chunk')a.slice(1).forEach(k=>asked.add(k));else if(a.length)throw Error('do not know '+a[0]);
 if(code&&!asked.size)throw Error((was?'the drawing code has changed':'no record of the last painting')+': say what to paint (realm, place or chunk), run a full build, or record the map as it is with base');
 const want=[...new Set([...stale,...asked])].filter(k=>have.has(k)).sort();console.log(`${want.length} of ${have.size} chunks to paint: ${stale.length} with new data, ${want.length-stale.length} more asked for\n${want.join(' ')}`);if(list||!want.length){if(!list){views();put()}return}
 const free=os.freemem()/1e9,n=Math.max(1,Math.min(+process.env.TINY_WORKERS||2,Math.floor(free/1.5))),paint=require('./paint.js');let leak=[];
 // the check: three chunks with places in them, away from the ones to paint
 if(code){const{load}=require('./packs.js'),busy=[...have].filter(k=>!want.includes(k)&&D.places.some(p=>(p.x>>11)+','+(p.y>>11)==k&&p.built)).sort(()=>Math.random()-.5).slice(0,3);await paint.each(busy.map(k=>C.tilesOf(D,k)),n,o=>{for(const[l,i,j,c]of o.tiles)if(!l){const q=load(`${OUT}/t/0-${i>>1}-${j>>1}.png`),x=(i&1)*1024,y=(j&1)*1024;let d=0;for(let r=0;r<1024;r++)for(let s=0;s<1024;s++)if(q[(y+r)*2048+x+s]!=c[r*1024+s])d++;if(d)leak.push(`${i>>1},${j>>1} (${d} pixels)`)}});console.log(leak.length?'WARNING: the code change also shows outside the painted area, in '+leak.join(', ')+'. Paint more, or everything.':'checked '+busy.join(' ')+': nothing changed there')}
 const changed=await paint(['tiles',...want.flatMap(k=>C.tilesOf(D,k)).map(([i,j])=>[i,j,i,j].join())],n);
 views();
 if(!leak.length)put();console.log(`changed: ${changed.map(f=>'t/'+f).join(' ')}\n${((Date.now()-t0)/1000).toFixed(0)} s in all`)})().catch(e=>{console.error(e.message);process.exit(1)});
