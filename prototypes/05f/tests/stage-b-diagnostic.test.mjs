// Author: 李斌. Verify failed diagnostics cannot disclose exception content.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {diagnostic} from './stage-b-diagnostic.mjs'
test('failure reports only allowed fields and relative location',()=>{
 const error={name:'AssertionError',message:'synthetic-secret',stack:'synthetic-secret /private/path/stage-b-e2e.mjs:67:123'}
 const result=diagnostic('B12 approved name','FAIL',error,42.2)
 assert.deepEqual(result,{id:'B12',status:'FAIL',errorType:'AssertionError',location:{file:'tests/stage-b-e2e.mjs',line:67,column:123},elapsedMs:42})
 assert.ok(!JSON.stringify(result).includes('synthetic-secret'))
})
test('unknown errors and paths cannot leak arbitrary values',()=>{
 const result=diagnostic('synthetic-secret','FAIL',{name:'synthetic-secret',stack:'synthetic-secret'},0)
 assert.deepEqual(result,{id:'UNKNOWN',status:'FAIL',errorType:'OtherError',location:null,elapsedMs:0})
})
