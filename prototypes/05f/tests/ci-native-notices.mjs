// Author: 李斌. Preserve upstream authorship and notices; this is not a license grant.
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {dirname,resolve,join} from 'node:path'
import {createHash} from 'node:crypto'
import sharp from 'sharp'
const require=createRequire(import.meta.url),out=resolve(process.env.EVIDENCE_DIR??'evidence/native');mkdirSync(out,{recursive:true})
const sharpRoot=dirname(dirname(require.resolve('sharp'))),nativeRequire=createRequire(join(sharpRoot,'package.json'))
const nativeName=`@img/sharp-libvips-${process.platform}-${process.arch}`,pkgPath=nativeRequire.resolve(nativeName+'/package'),nativeRoot=dirname(pkgPath),pkg=JSON.parse(readFileSync(pkgPath,'utf8'))
const notices=[['sharp-LICENSE.txt',join(sharpRoot,'LICENSE')],['libvips-THIRD-PARTY-NOTICES.txt',join(nativeRoot,'README.md')],['playwright-LICENSE.txt',require.resolve('playwright/package.json').replace('package.json','LICENSE')],['playwright-THIRD-PARTY-NOTICES.txt',require.resolve('playwright/package.json').replace('package.json','ThirdPartyNotices.txt')]]
const files=[];for(const [name,path] of notices){copyFileSync(path,join(out,name));files.push({name,sha256:createHash('sha256').update(readFileSync(path)).digest('hex')})}
writeFileSync(join(out,'native-inventory.json'),JSON.stringify({author:'李斌',platform:process.platform,arch:process.arch,node:process.versions.node,versions:sharp.versions,nativePackage:{name:pkg.name,version:pkg.version,license:pkg.license,repository:pkg.repository},notices:files,scope:'npm audit covers package advisories; bundled native libraries require upstream review, not proof of no native CVEs.'},null,2))
console.log(JSON.stringify({platform:process.platform,arch:process.arch,sharp:sharp.versions.sharp,vips:sharp.versions.vips,nativePackage:pkg.name,version:pkg.version}))
