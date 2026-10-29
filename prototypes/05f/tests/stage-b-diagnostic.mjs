// Author: 李斌. Allowlisted diagnostics only; never copy exception messages or payloads.
export function diagnostic(name, status, error, elapsedMs) {
 const id = /^B\d{2}(?=\s)/.exec(name)?.[0] ?? 'UNKNOWN'
 const type = error?.name === 'AssertionError' ? 'AssertionError' : error?.name === 'TimeoutError' ? 'TimeoutError' : error ? 'OtherError' : null
 const location = /stage-b-e2e\.mjs:(\d+):(\d+)/.exec(String(error?.stack ?? ''))
 return {id, status, errorType:type, location:location ? {file:'tests/stage-b-e2e.mjs', line:Number(location[1]), column:Number(location[2])} : null, elapsedMs:Math.max(0,Math.round(elapsedMs))}
}
