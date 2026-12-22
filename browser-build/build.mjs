import {build} from 'esbuild';
import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
await copyFile('browser-build/index.html','dist/index.html');
await build({entryPoints:['browser-build/index.tsx'],bundle:true,platform:'browser',jsx:'automatic',minify:true,define:{'process.env.NODE_ENV':'"production"'},outfile:'dist/app.js'});
