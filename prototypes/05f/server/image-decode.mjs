// Author: 李斌. Isolated local decode, no file/network output. Original bytes stay untouched.
import sharp from 'sharp'
import { readFileSync } from 'node:fs'
sharp.cache(false); sharp.concurrency(1)
try {
 const bytes=readFileSync(0), image=sharp(bytes,{failOn:'warning',limitInputPixels:36_000_000,sequentialRead:true,pages:1})
 const meta=await image.metadata()
 if(!['png','jpeg'].includes(meta.format)||!meta.width||!meta.height||meta.width<=14||meta.height<=14||meta.width*meta.height>36_000_000||meta.width/meta.height<1/3||meta.width/meta.height>3||(meta.pages??1)!==1)throw Error('FORMAT')
 const {data,info}=await image.timeout({seconds:3}).raw({depth:'uchar'}).toBuffer({resolveWithObject:true})
 if(info.width!==meta.width||info.height!==meta.height||data.length!==info.width*info.height*info.channels||data.length>144_000_000)throw Error('PIXELS')
 process.stdout.write(JSON.stringify({width:info.width,height:info.height,mime:meta.format==='png'?'image/png':'image/jpeg'}))
} catch { process.exitCode=1 }
