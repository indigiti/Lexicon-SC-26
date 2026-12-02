import fs from 'node:fs';
if(!fs.existsSync('out/index.html'))throw Error('Static export missing');fs.cpSync('php/api','out/api',{recursive:true});
fs.copyFileSync('config/integrations.json','out/api/integration-defaults.json');
