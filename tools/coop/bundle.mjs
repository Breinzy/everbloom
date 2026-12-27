// node bundle.mjs <where to put vendor.js>
import {build} from 'esbuild';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const r = await build({entryPoints: [path.join(here, 'vendor.mjs')], outfile: path.resolve(process.argv[2]), bundle: true, minify: true, format: 'iife', target: ['safari16'], legalComments: 'inline', metafile: true, logLevel: 'warning'});
console.log('supabase-js:', Math.round(Object.values(r.metafile.outputs)[0].bytes / 1024), 'KB');
