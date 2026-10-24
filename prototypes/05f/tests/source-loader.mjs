import fs from 'node:fs';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import ts from '../node_modules/typescript/lib/typescript.js';
export async function resolve(id,context,next){
 if(id==='react')return {url:new URL('./react-store-stub.mjs',import.meta.url).href,shortCircuit:true};
 if(id.startsWith('.')&&context.parentURL){const u=new URL(id,context.parentURL);const p=fileURLToPath(u);if(!path.extname(p)){for(const ext of ['.ts','.tsx']){if(fs.readdirSync(path.dirname(p)).includes(path.basename(p)+ext)){u.pathname+=ext;return {url:u.href,shortCircuit:true};}}}}
 return next(id,context);
}
export async function load(url,context,next){if(/\.tsx?(\?.*)?$/.test(url)){const source=fs.readFileSync(fileURLToPath(url),'utf8');return {format:'module',shortCircuit:true,source:ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,jsx:ts.JsxEmit.ReactJSX}}).outputText};}return next(url,context);}
