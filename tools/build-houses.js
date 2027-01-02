// Builds maps/four-temples-houses.html from data/houses.json. Major seats come from the castles in data/sheets.
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8');
const D=JSON.parse(rd('data/houses.json')),seat={},FF=JSON.parse(rd('data/faith.json')),FA=FF.branches;
for(const f of fs.readdirSync(path.join(R,'data/sheets')).filter(x=>x.endsWith('.json')))for(const t of Object.values(JSON.parse(rd('data/sheets/'+f)).towns||{}))if(t.seat)seat[t.fam.replace(/^the (.*) family$/,'House $1')]=[t.n,f.replace('.json','')];
for(const h of D.houses)if(seat[h.n])h.seat=seat[h.n];
const out=rd('tools/houses-template.html').replace('/*DATA*/',()=>'const D='+JSON.stringify({h:D.houses,m:D.marriages,p:D.people,f:FA,fa:{sides:FF.sides,tenets:FF.tenets,history:FF.history}}).replace(/</g,'\\u003c')+';');
fs.writeFileSync(path.join(R,'maps/four-temples-houses.html'),out);console.log('houses page',Math.round(out.length/1024)+' KB,',Object.keys(seat).length,'major seats');
