// Author: 李斌. Default dry-run. Local operator only; never an HTTP endpoint.
import { makeBackup,restoreBackup,verifyBackup } from './backup.ts'
import { unlockStale,check } from './offline.ts'
async function main(){const [command,...args]=process.argv.slice(2),values=new Map<string,string>(),flags=new Set<string>();for(let i=0;i<args.length;i++){const k=args[i];check(['--source','--target','--source-sha','--manifest-sha256','--max-bytes','--execute','--dry-run','--confirm-stopped','--rebind-asset-root'].includes(k)&&!values.has(k)&&!flags.has(k),'UNKNOWN_OR_DUPLICATE_ARGUMENT');if(['--execute','--dry-run','--confirm-stopped','--rebind-asset-root'].includes(k))flags.add(k);else{check(!!args[i+1]&&!args[i+1].startsWith('--'),'MISSING_VALUE');values.set(k,args[++i])}}
 check(!(flags.has('--execute')&&flags.has('--dry-run')),'CONFLICTING_MODE');const source=values.get('--source')??'',target=values.get('--target')??'',sha=values.get('--source-sha')??'',pin=values.get('--manifest-sha256')??'',options={execute:flags.has('--execute'),confirmStopped:flags.has('--confirm-stopped'),rebindAssetRoot:flags.has('--rebind-asset-root'),...(values.has('--max-bytes')?{maxBytes:Number(values.get('--max-bytes'))}:{})}
 const result=command==='backup'?await makeBackup(source,target,sha,options):command==='restore'?restoreBackup(source,target,pin,sha,options):command==='verify'?{verified:true,sourceSha:verifyBackup(source,pin,sha,options.maxBytes).sourceSha}:command==='unlock-stale'?unlockStale(source,options.execute,options.confirmStopped):(()=>{throw Error('COMMAND_BACKUP_VERIFY_RESTORE_UNLOCK_STALE')})()
 console.log(JSON.stringify({author:'李斌',...result},null,2))
}
main().catch(e=>{console.error(JSON.stringify({error:e instanceof Error?e.message:'BACKUP_FAILED'}));process.exitCode=1})
