// Author: 李斌. Test-only real account boundary fixture after auth UI is hidden.
// Calls only the disposable loopback Mock server. No product bridge or public test route.
import assert from 'node:assert/strict'
export async function retainedAuthFixture(page,kind,contact) {
  assert.equal(new URL(page.url()).hostname,'127.0.0.1')
  await page.evaluate(async ({kind,contact})=>{
    const session=await (await fetch('/api/05f/session')).json()
    const res=await fetch('/api/05f/auth/'+kind,{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':session.csrf,'X-05F-Owner':session.user.id},body:JSON.stringify(contact?{contact,password:'mock-password-123'}:{})})
    if(!res.ok)throw Error('Fixture auth failed: '+res.status)
    await fetch('/api/05f/session')
  },{kind,contact})
  // Existing focus handler must detect changed owner and clear drafts/late responses.
  const hydrated=page.waitForResponse(r=>r.url().endsWith('/api/05f/session')&&r.request().method()==='GET')
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
  await hydrated
  await page.waitForTimeout(200)
}
