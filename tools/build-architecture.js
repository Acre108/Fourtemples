// Builds maps/architecture: sample pictures and the page. Usage: node tools/build-architecture.js
const fs=require('fs'),R=require('path').join(__dirname,'..'),{spawn}=require('child_process');
const D=JSON.parse(fs.readFileSync(R+'/data/architecture.json','utf8')),A=JSON.parse(fs.readFileSync(R+'/maps/four-temples-atlas.html','utf8').match(/const T=(\{.*\});/)[1]);
const ids=[...Object.keys(D.kingdoms),...D.mixes.map((m,i)=>m.sample&&'mix'+(i+1)).filter(Boolean)];// four drawing processes at once
for(let i=0;i<4;i++)spawn(process.execPath,[__dirname+'/tiny/samples.js',...ids.filter((_,j)=>j%4==i)],{stdio:'inherit'}).on('close',c=>{if(c)process.exitCode=1});
const k={};for(const[id,{draw,...o}]of Object.entries(D.kingdoms))k[id]={n:A.S[id].n,...o};const m=D.mixes.map(({n,k,text,from,sample},i)=>({n,k,text,from,...(sample&&{f:'mix'+(i+1)})}));
fs.mkdirSync(R+'/maps/architecture',{recursive:true});fs.writeFileSync(R+'/maps/architecture/index.html',fs.readFileSync(__dirname+'/architecture-template.html','utf8').replace('/*DATA*/',()=>'const D='+JSON.stringify({r:D.regions,k,m}).replace(/</g,'\\u003c')+';'));console.log('architecture page built');
