import { zipSync } from 'fflate'
self.onmessage = (event:MessageEvent<{files:{path:string;bytes:Uint8Array}[]}>) => {
 try {
  const files:Record<string,Uint8Array>=Object.create(null)
  for(const f of event.data.files) files[f.path]=f.bytes
  const zip=zipSync(files,{level:0})
  self.postMessage({zip})
 } catch {self.postMessage({error:'zip'})}
}
