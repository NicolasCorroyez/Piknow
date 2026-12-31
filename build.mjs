// Prépare les pages de la télé et des téléphones dans dist/
import {build} from 'esbuild';
import {cpSync,mkdirSync,rmSync,copyFileSync} from 'node:fs';
rmSync('dist',{recursive:true,force:true});mkdirSync('dist/img',{recursive:true});
await build({entryPoints:{tv:'client/tv/tv.js',phone:'client/phone/phone.js'},bundle:true,minify:true,format:'esm',charset:'utf8',target:['es2022','safari16'],outdir:'dist',logLevel:'warning'});
for(const f of ['tv/tv.html','tv/tv.css','phone/phone.html','phone/phone.css'])copyFileSync('client/'+f,'dist/'+f.split('/')[1]);
cpSync('client/img','dist/img',{recursive:true});
cpSync('client/sons','dist/sons',{recursive:true});
copyFileSync('node_modules/@fontsource/titan-one/files/titan-one-latin-400-normal.woff2','dist/titan.woff2');
copyFileSync('node_modules/@fontsource/baloo-2/files/baloo-2-latin-700-normal.woff2','dist/baloo.woff2');
