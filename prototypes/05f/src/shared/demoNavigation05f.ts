// Author: 李斌. Allow-list local return paths; never accept a URL or credential in return state.
const routes=['#/fusion','#/fusion/studio','#/fusion/analytics','#/fusion/brand','#/fusion/library','#/fusion/plans','#/fusion/account','#/fusion/account/plan','#/fusion/account/prefs','#/fusion/account/help']
export const demoReturn05F=(value:string|null)=>value&&routes.includes(value)?value:'#/fusion/account'
export const demoLoginHref05F=(from:string)=>'#/fusion/login?return='+encodeURIComponent(demoReturn05F(from))
