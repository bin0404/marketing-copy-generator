import { randomUUID } from 'node:crypto'
import { Store, type Job, type Part } from './database.ts'
import { ensure, generationInput, period, ServiceError, type Gate, type GenerationInput } from './policy.ts'
import { ownedResource } from './resources.ts'

export type ProviderResult = { state: 'pending' | 'completed' | 'failed'; id?: string; outputs?: unknown[]; costMicros?: number; credits?: number; error?: string }
export interface Provider {
  name: string
  enabled(): boolean
  unitBudgetMicros: number
  maxBatch(input: GenerationInput): number
  submit(input: GenerationInput, count: number, references: string[]): Promise<ProviderResult>
  poll(id: string): Promise<ProviderResult>
}
export class ProviderError extends Error {
  code: string
  uncertain: boolean
  constructor(code: string, uncertain = false) { super(code); this.code = code; this.uncertain = uncertain }
}
export interface Assets {
  references(owner: string, ids: string[]): string[]
  retain(owner: string, job: string, slot: string, output: unknown): Promise<unknown>
}
export type EngineConfig = { dailyBudgetMicros: number; userDailyBudgetMicros: number; globalConcurrent: number; requestsPerMinute: number; enabled: boolean }
const terminal = (state: string) => ['completed','partial','failed','canceled'].includes(state)
export class Engine {
  store: Store; providers: Partial<Record<Gate, Provider>>; assets: Assets; config: EngineConfig
  constructor(store: Store, providers: Partial<Record<Gate, Provider>>, assets: Assets, config: EngineConfig) { this.store = store; this.providers = providers; this.assets = assets; this.config = config }
  create(owner: string, key: string, raw: unknown) {
    ensure(/^[\w:-]{8,128}$/.test(key), 400, 'IDEMPOTENCY_REQUIRED', '需要有效的幂等键')
    const input = generationInput(raw)
    const existing = this.store.get<Job>('SELECT * FROM jobs WHERE owner=? AND key=?', owner, key)
    if (existing) return this.store.reserve(owner, key, input)
    if (input.count > 0) {
      const provider = this.providers[input.kind]
      ensure(this.config.enabled && this.store.get('SELECT value FROM settings WHERE key=?', 'emergency-stop')?.value !== 'true', 503, 'GENERATION_DISABLED', '生成服务未启用或已暂停')
      ensure(provider?.enabled(), 503, 'PROVIDER_NOT_CONFIGURED', '供应商未安全配置；未发起真实请求')
    }
    if (input.brandId) {
      const brand = ownedResource(this.store, owner, 'brands', input.brandId)
      ensure(Array.isArray(brand.versions) && brand.versions.some(v => v.id === input.brandRevision), 403, 'INVALID_REFERENCE', '品牌修订不属于当前账户')
    }
    if (input.marketing !== undefined) {
      const state = this.store.state(owner, 'sales').value as { brief?: unknown } | null
      ensure(state?.brief && JSON.stringify(state.brief) === JSON.stringify(input.marketing), 403, 'INVALID_REFERENCE', '营销摘要必须由当前账户明确关联')
    }
    this.assets.references(owner, input.referenceIds ?? []) // Ownership checked before quota reservation.
    const job = this.store.reserve(owner, key, input)
    if (input.count === 0) return this.store.settle(owner, job.id, [], 'completed')
    return job
  }
  view(owner: string, id: string) {
    const j = this.store.job(owner, id)
    return { id: j.id, kind: j.gate, state: j.state, requested: j.count, delivered: j.success, outputs: JSON.parse(j.outputs), error: j.error, periodStart: j.period, resetAt: new Date(j.end).toISOString(), createdAt: j.created }
  }
  cancel(owner: string, id: string) {
    const job = this.store.job(owner, id)
    if (!terminal(job.state)) this.store.settle(owner, id, [], 'canceled')
    // This is cancellation of delivery, not an unsupported promise to cancel provider billing.
    return this.view(owner, id)
  }
  prepare(job: Job, provider: Provider) {
    this.store.transaction(() => {
      if (this.store.all('SELECT id FROM parts WHERE job=?', job.id).length || terminal(this.store.job(job.owner, job.id).state)) return
      const input = JSON.parse(job.input) as GenerationInput, max = provider.maxBatch(input)
      ensure(Number.isSafeInteger(max) && max > 0, 400, 'BATCH', '模型批量参数不合法')
      let ordinal = 0
      for (let left = job.count; left > 0; left -= max) this.store.run("INSERT INTO parts(id,job,ordinal,count,state,updated) VALUES(?,?,?,?,'ready',?)", randomUUID(), job.id, ordinal++, Math.min(left, max), this.store.clock())
      this.store.run("UPDATE jobs SET state='running',updated=? WHERE id=?", this.store.clock(), job.id)
    })
  }
  claim(job: Job, part: Part, provider: Provider) {
    return this.store.transaction(() => {
      if (terminal(this.store.job(job.owner, job.id).state) || this.store.get<Part>('SELECT * FROM parts WHERE id=?', part.id)?.state !== 'ready') return false
      ensure(this.config.enabled && provider.enabled() && this.store.get('SELECT value FROM settings WHERE key=?', 'emergency-stop')?.value !== 'true', 503, 'GENERATION_DISABLED', '生成服务已暂停')
      const budget = provider.unitBudgetMicros * part.count, day = period(this.store.clock(), true).start
      ensure(Number.isSafeInteger(budget) && budget > 0, 503, 'BUDGET_UNCONFIGURED', '供应商预算未配置')
      const total = Number(this.store.get('SELECT COALESCE(SUM(COALESCE(actual,reserved)),0) AS n FROM provider_costs WHERE day=?', day)?.n)
      const own = Number(this.store.get('SELECT COALESCE(SUM(COALESCE(actual,reserved)),0) AS n FROM provider_costs WHERE day=? AND owner=?', day, job.owner)?.n)
      ensure(total + budget <= this.config.dailyBudgetMicros && own + budget <= this.config.userDailyBudgetMicros, 503, 'PROVIDER_BUDGET', '供应商预算上限已达到')
      ensure(Number(this.store.get("SELECT count(*) AS n FROM parts WHERE state IN ('submitting','submitted','unknown','retaining')")?.n) < this.config.globalConcurrent, 429, 'GLOBAL_CONCURRENCY', '服务繁忙，请查询原任务后重试')
      this.store.rate('provider-global', this.config.requestsPerMinute)
      this.store.run("INSERT INTO provider_costs VALUES(?,?,?,?,?,NULL,NULL,'reserved',?)", part.id, job.owner, provider.name, day, budget, this.store.clock())
      this.store.run("UPDATE parts SET state='submitting',budget=?,updated=? WHERE id=?", budget, this.store.clock(), part.id)
      return true
    })
  }
  cost(part: Part, result: ProviderResult) {
    if (result.credits !== undefined) this.store.run('UPDATE provider_costs SET credits=? WHERE part=?', result.credits, part.id)
    if (result.costMicros === undefined) return // Unknown costs stay conservatively reserved, even after cancellation.
    ensure(Number.isSafeInteger(result.costMicros) && result.costMicros >= 0, 502, 'PROVIDER_COST', '供应商费用格式不合法')
    this.store.transaction(() => {
      this.store.run("UPDATE provider_costs SET actual=?,credits=?,status='observed' WHERE part=?", result.costMicros!, result.credits ?? null, part.id)
      this.store.run('UPDATE parts SET actual=? WHERE id=?', result.costMicros!, part.id)
      const budget = this.store.get<Part>('SELECT * FROM parts WHERE id=?', part.id)?.budget ?? 0
      if (result.costMicros! > budget) this.store.run("INSERT INTO settings VALUES('emergency-stop','true') ON CONFLICT(key) DO UPDATE SET value='true'")
    })
  }
  async accept(job: Job, part: Part, result: ProviderResult) {
    this.cost(part, result)
    if (result.id) this.store.run('UPDATE parts SET providerId=? WHERE id=?', result.id, part.id)
    if (result.state === 'pending') {
      ensure(result.id || part.providerId, 502, 'PROVIDER_RESPONSE', '供应商缺少任务标识')
      this.store.run("UPDATE parts SET state='submitted',updated=? WHERE id=?", this.store.clock(), part.id); return
    }
    if (result.state === 'failed') {
      this.store.run("UPDATE parts SET state='failed',error=?,updated=? WHERE id=?", result.error ?? 'PROVIDER_FAILED', this.store.clock(), part.id); return
    }
    const input = JSON.parse(job.input) as GenerationInput
    const outputs = (result.outputs ?? []).map(output => job.gate === 'copy' ? { ...(output as object), platform: input.platforms?.[Math.floor(part.ordinal / (input.versions ?? 1))], versionIndex: part.ordinal % (input.versions ?? 1) } : output)
    ensure(outputs.length <= part.count, 502, 'PROVIDER_RESPONSE', '供应商结果数量超过请求')
    // Persist the supplier result before downloading. A restart resumes retention, not generation.
    this.store.run("UPDATE parts SET state='retaining',result=?,updated=? WHERE id=?", JSON.stringify(outputs), this.store.clock(), part.id)
    await this.retain(job, { ...part, result: JSON.stringify(outputs) })
  }
  async retain(job: Job, part: Part) {
    const raw = JSON.parse(part.result) as unknown[], outputs: unknown[] = []
    let failures = 0
    if (this.store.job(job.owner, job.id).state !== 'canceled') {
      for (let i = 0; i < raw.length; i++) {
        try { outputs.push(job.gate === 'image' ? await this.assets.retain(job.owner, job.id, `${part.id}:${i}`, raw[i]) : raw[i]) } catch { failures++ }
      }
    }
    if (failures) {
      this.store.run('INSERT INTO retention_retry VALUES(?,?,1) ON CONFLICT(part) DO UPDATE SET attempts=attempts+1',part.id,this.store.clock())
      const retry=this.store.get<{first:number;attempts:number}>('SELECT * FROM retention_retry WHERE part=?',part.id)!
      if (retry.attempts < 3 || this.store.clock()-retry.first < 300000) throw new ProviderError('ASSET_RETRY')
      // Retain successful slots; charge users only for accessible owned assets, never temporary URLs.
      this.store.run("UPDATE parts SET error='ASSET_PARTIAL' WHERE id=?",part.id)
    }
    this.store.run("UPDATE parts SET state='completed',result=?,updated=? WHERE id=?", JSON.stringify(outputs), this.store.clock(), part.id)
  }
  async process(owner: string, id: string) {
    this.store.job(owner,id)
    const token=randomUUID(), ttl=600000
    const acquired=this.store.transaction(()=>{
      const lease=this.store.get<{expires:number}>('SELECT expires FROM worker_leases WHERE job=?',id)
      if(lease && lease.expires>this.store.clock()) return false
      this.store.run('INSERT INTO worker_leases VALUES(?,?,?) ON CONFLICT(job) DO UPDATE SET token=excluded.token,expires=excluded.expires',id,token,this.store.clock()+ttl)
      return true
    })
    if(!acquired) return this.view(owner,id)
    const timer=setInterval(()=>this.store.run('UPDATE worker_leases SET expires=? WHERE job=? AND token=?',this.store.clock()+ttl,id,token),30000)
    timer.unref()
    try { return await this.processClaimed(owner,id) } finally { clearInterval(timer);this.store.run('DELETE FROM worker_leases WHERE job=? AND token=?',id,token) }
  }
  private async processClaimed(owner: string, id: string) {
    const job = this.store.job(owner, id), provider = this.providers[job.gate]
    if (!provider || !job.count) return this.view(owner, id)
    if (job.state === 'reserved') this.prepare(job, provider)
    for (const part of this.store.all<Part>('SELECT * FROM parts WHERE job=? ORDER BY ordinal', id)) {
      try {
        if (part.state === 'ready') {
          if (!this.claim(job, part, provider)) continue
          const input = JSON.parse(job.input) as GenerationInput
          if (input.brandId) {
            const brand = ownedResource(this.store, owner, 'brands', input.brandId)
            const version = (brand.versions as Record<string, unknown>[]).find(v => v.id === input.brandRevision)
            ensure(version, 403, 'INVALID_REFERENCE', '品牌修订不存在')
            input.context = { supplied: input.context ?? null, brandRevision: version }
          }
          if (input.kind === 'copy' && input.platforms?.length) {
            const platform = input.platforms[Math.floor(part.ordinal / (input.versions ?? 1))]
            input.context = { supplied: input.context ?? null, batchVersion: part.ordinal % (input.versions ?? 1) + 1 }
            input.platforms = [platform]; input.versions = 1; input.count = 1
          }
          const refs = this.assets.references(owner, input.referenceIds ?? [])
          await this.accept(job, part, await provider.submit(input, part.count, refs))
        } else if (part.state === 'submitted' && part.providerId) {
          await this.accept(job, part, await provider.poll(part.providerId))
        } else if (part.state === 'retaining') await this.retain(job, part)
      } catch (error) {
        const current = this.store.get<Part>('SELECT * FROM parts WHERE id=?', part.id)!
        const code = error instanceof ProviderError || error instanceof ServiceError ? error.code : 'PROVIDER_UNAVAILABLE'
        if (current.state === 'submitting') {
          const uncertain = !(error instanceof ProviderError) || error.uncertain
          this.store.run('UPDATE parts SET state=?,error=?,updated=? WHERE id=?', uncertain ? 'unknown' : 'failed', code, this.store.clock(), part.id)
          if (!uncertain) this.cost(part, { state: 'failed', costMicros: 0 })
        } else if (current.state === 'ready') {
          if (['GLOBAL_CONCURRENCY','RATE_LIMIT'].includes(code)) continue
          this.store.run("UPDATE parts SET state='failed',error=?,updated=? WHERE id=?", code, this.store.clock(), part.id)
        } else {
          // Poll/retention errors can safely retry GET or the saved output; never POST again.
          this.store.run('UPDATE parts SET error=?,updated=? WHERE id=?', code, this.store.clock(), part.id)
        }
      }
    }
    const parts = this.store.all<Part>('SELECT * FROM parts WHERE job=? ORDER BY ordinal', id)
    const current = this.store.job(owner, id)
    if (!terminal(current.state) && parts.length && parts.every(p => ['completed','failed'].includes(p.state))) {
      const outputs = parts.flatMap(p => p.state === 'completed' ? JSON.parse(p.result) as unknown[] : [])
      this.store.settle(owner, id, outputs, outputs.length === job.count ? 'completed' : outputs.length ? 'partial' : 'failed', parts.find(p => p.error)?.error ?? (outputs.length < job.count ? 'INSUFFICIENT_RESULTS' : null))
    } else if (!terminal(current.state) && parts.some(p => p.state === 'unknown')) this.store.run("UPDATE jobs SET state='unknown',error='SUBMISSION_UNKNOWN' WHERE id=?", id)
    return this.view(owner, id)
  }
  async recover() {
    // Only expired in-flight submissions become uncertain. A second process must not steal active work.
    this.store.run("UPDATE parts SET state='unknown',error='RESTART_DURING_SUBMIT' WHERE state='submitting' AND updated<?", this.store.clock() - 180000)
    const jobs = this.store.all<Job>("SELECT DISTINCT j.* FROM jobs j LEFT JOIN parts p ON p.job=j.id WHERE j.state IN ('reserved','running','unknown') OR p.state IN ('submitted','retaining')")
    for (const job of jobs) await this.process(job.owner, job.id)
  }
}
