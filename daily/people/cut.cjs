const {removeBackground}=require('@imgly/background-removal-node');const fs=require('fs');
(async()=>{for(const a of process.argv.slice(2)){const [i,o]=a.split(':');const b=await removeBackground('file://'+i,{model:'medium',output:{format:'image/png'}});fs.writeFileSync(o,Buffer.from(await b.arrayBuffer()));console.log(o)}})();
