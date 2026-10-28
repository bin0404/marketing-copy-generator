// Author: 李斌. C02 test fixture ONLY. Not imported by the server or HTTP routes.
import {randomInt,randomUUID,timingSafeEqual,createHash} from 'node:crypto'
export type ContactChallenge = {owner:string;contact:string;channel:'email'|'sms';purpose:'register'|'recover'}
export interface MockDelivery { readonly mockOnly:true; send(input:ContactChallenge,code:string):void }
export class ContactVerificationMock {
  private entries=new Map<string,{binding:string;digest:Buffer;expires:number;attempts:number}>()
  private last=new Map<string,{at:number;id:string}>()
  private delivery:MockDelivery
  private clock:()=>number
  constructor(delivery:MockDelivery,clock:()=>number=Date.now) {this.delivery=delivery;this.clock=clock}
  private binding(input:ContactChallenge){return JSON.stringify([input.owner,input.channel,input.contact.trim().toLowerCase(),input.purpose])}
  private digest(id:string,code:string){return createHash('sha256').update(id+':'+code).digest()}
  issue(input:ContactChallenge) {
    const binding=this.binding(input),previous=this.last.get(binding),now=this.clock()
    if(previous && now-previous.at<60000)throw new Error('MOCK_RESEND_LIMIT')
    if(previous)this.entries.delete(previous.id)
    const id=randomUUID(),code=String(randomInt(1000000)).padStart(6,'0')
    this.entries.set(id,{binding,digest:this.digest(id,code),expires:now+300000,attempts:0});this.last.set(binding,{at:now,id})
    this.delivery.send(input,code);return {id,mockOnly:true as const}
  }
  verify(id:string,input:ContactChallenge,code:string) {
    const entry=this.entries.get(id)
    if(!entry||entry.binding!==this.binding(input)||entry.expires<=this.clock())return {mockOnly:true as const,accepted:false}
    entry.attempts++
    const accepted=/^\d{6}$/.test(code)&&timingSafeEqual(entry.digest,this.digest(id,code))
    if(accepted||entry.attempts>=5)this.entries.delete(id)
    return {mockOnly:true as const,accepted}
  }
}
