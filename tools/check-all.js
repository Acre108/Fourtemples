// Runs every check at the same time and prints one line for each. Usage: node tools/check-all.js
const{spawn}=require('child_process'),path=require('path');let bad=0;
const run=(f,...a)=>new Promise(r=>{let o='';const p=spawn(process.execPath,[path.join(__dirname,f),...a]);for(const s of[p.stdout,p.stderr])s.on('data',d=>o+=d);p.on('close',c=>{if(c)bad++;const l=o.trim().split('\n');console.log((c?'FAIL ':'ok   ')+f+': '+(c?'\n'+l.slice(-20).join('\n'):f=='check-sheet.js'?l.filter(x=>/: OK/.test(x)).length+' sheets OK':l.at(-1)));r()})});
Promise.all([run('check-geography.js'),run('check-elevation.js'),run('check-climate.js'),run('check-economy.js'),run('check-sheet.js','all'),run('check-settlements.js'),run('facts.js','--check')]).then(()=>process.exitCode=bad?1:0);
