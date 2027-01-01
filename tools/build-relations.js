// Builds maps/four-temples-relations.html from data/relations.json.
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),D=JSON.parse(fs.readFileSync(path.join(R,'data/relations.json'),'utf8'));
const safe=o=>JSON.stringify(o).replace(/</g,'\\u003c'),{pairs,...rest}=D;
fs.writeFileSync(path.join(R,'maps/four-temples-relations.html'),fs.readFileSync(path.join(__dirname,'relations-template.html'),'utf8').replace('/*DATA*/',()=>'const D='+safe(rest)+',PAIRS='+safe(pairs)+';'));console.log('relations page,',pairs.length,'pairs');
