// Author: 李斌. SQLite is the local durable adapter; no cloud resources are provisioned.
import { ABUSE, consume, pair } from './abuse.ts'
import { DatabaseSync } from 'node:sqlite'
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto'
import { mkdirSync, chmodSync } from 'node:fs'
import { dirname } from 'node:path'
import { ensure, hash, canonical, PLANS, period, POLICY_VERSION, object, text, type Tier, type Gate, type GenerationInput } from './policy.ts'

export type User = { id: string; contact: string | null; nickname: string; tier: Tier; expires: number | null; profile: string; created: number }
export type Session = { token: string; csrf: string; user: User }
export type Job = { id: string; owner: string; key: string; digest: string; input: string; gate: Gate; count: number; period: number; end: number; state: string; success: number; outputs: string; error: string | null; created: number; updated: number }
export type Part = { id: string; job: string; ordinal: number; count: number; state: string; providerId: string | null; result: string; error: string | null; budget: number; actual: number | null; updated: number }
export type StateRow = { rev: number; value: unknown }
type Row = Record<string, unknown>
export class Store {
  db: DatabaseSync
  clock: () => number
  constructor(path: string, clock = Date.now) {
    if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true, mode: 0o700 })
    this.db = new DatabaseSync(path); this.clock = clock
    // Install the bounded lock wait before WAL/schema initialization (concurrent openers).
    this.db.exec('PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;')
    if (path !== ':memory:') chmodSync(path, 0o600)
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,contact TEXT UNIQUE,nickname TEXT NOT NULL,password TEXT,tier TEXT NOT NULL,expires INTEGER,profile TEXT NOT NULL,created INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS guest_sources(owner TEXT PRIMARY KEY REFERENCES users(id),source TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY,owner TEXT NOT NULL REFERENCES users(id),csrf TEXT NOT NULL,expires INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS states(owner TEXT NOT NULL REFERENCES users(id),kind TEXT NOT NULL,rev INTEGER NOT NULL,body TEXT NOT NULL,PRIMARY KEY(owner,kind));
      CREATE TABLE IF NOT EXISTS state_history(owner TEXT NOT NULL,kind TEXT NOT NULL,rev INTEGER NOT NULL,body TEXT NOT NULL,created INTEGER NOT NULL,PRIMARY KEY(owner,kind,rev));
      CREATE TABLE IF NOT EXISTS operations(owner TEXT NOT NULL,key TEXT NOT NULL,digest TEXT NOT NULL,result TEXT NOT NULL,PRIMARY KEY(owner,key));
      CREATE TABLE IF NOT EXISTS quotas(owner TEXT NOT NULL,gate TEXT NOT NULL,start INTEGER NOT NULL,end INTEGER NOT NULL,used INTEGER NOT NULL DEFAULT 0,reserved INTEGER NOT NULL DEFAULT 0,CHECK(used>=0 AND reserved>=0),PRIMARY KEY(owner,gate,start));
      CREATE TABLE IF NOT EXISTS jobs(id TEXT PRIMARY KEY,owner TEXT NOT NULL,key TEXT NOT NULL,digest TEXT NOT NULL,input TEXT NOT NULL,gate TEXT NOT NULL,count INTEGER NOT NULL,period INTEGER NOT NULL,end INTEGER NOT NULL,state TEXT NOT NULL,success INTEGER NOT NULL DEFAULT 0,outputs TEXT NOT NULL DEFAULT '[]',error TEXT,created INTEGER NOT NULL,updated INTEGER NOT NULL,UNIQUE(owner,key));
      CREATE TABLE IF NOT EXISTS usage_ledger(job TEXT PRIMARY KEY,owner TEXT NOT NULL,gate TEXT NOT NULL,start INTEGER NOT NULL,success INTEGER NOT NULL,released INTEGER NOT NULL,policy TEXT NOT NULL,created INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS parts(id TEXT PRIMARY KEY,job TEXT NOT NULL REFERENCES jobs(id),ordinal INTEGER NOT NULL,count INTEGER NOT NULL,state TEXT NOT NULL,providerId TEXT,result TEXT NOT NULL DEFAULT '[]',error TEXT,budget INTEGER NOT NULL DEFAULT 0,actual INTEGER,updated INTEGER NOT NULL,UNIQUE(job,ordinal));
      CREATE TABLE IF NOT EXISTS provider_costs(part TEXT PRIMARY KEY,owner TEXT NOT NULL,provider TEXT NOT NULL,day INTEGER NOT NULL,reserved INTEGER NOT NULL,actual INTEGER,credits REAL,status TEXT NOT NULL,created INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS provider_cost_details(part TEXT PRIMARY KEY REFERENCES provider_costs(part),price TEXT NOT NULL,requestDigest TEXT NOT NULL,usage TEXT,reason TEXT);
      CREATE TABLE IF NOT EXISTS provider_cost_events(id INTEGER PRIMARY KEY,part TEXT NOT NULL REFERENCES provider_costs(part),actual INTEGER NOT NULL,evidence TEXT NOT NULL,created INTEGER NOT NULL,UNIQUE(part,evidence));
      CREATE TABLE IF NOT EXISTS limits(key TEXT NOT NULL,period INTEGER NOT NULL,count INTEGER NOT NULL,PRIMARY KEY(key,period));
      CREATE TABLE IF NOT EXISTS worker_leases(job TEXT PRIMARY KEY,token TEXT NOT NULL,expires INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS retention_retry(part TEXT PRIMARY KEY,first INTEGER NOT NULL,attempts INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS assets(id TEXT PRIMARY KEY,owner TEXT NOT NULL,job TEXT,slot TEXT UNIQUE,mime TEXT NOT NULL,bytes INTEGER NOT NULL,digest TEXT NOT NULL,path TEXT NOT NULL,created INTEGER NOT NULL);
    `)
  }
  close() { this.db.close() }
  get<T = Row>(sql: string, ...values: (string | number | null)[]): T | undefined { return this.db.prepare(sql).get(...values) as T | undefined }
  all<T = Row>(sql: string, ...values: (string | number | null)[]): T[] { return this.db.prepare(sql).all(...values) as T[] }
  run(sql: string, ...values: (string | number | null)[]) { return this.db.prepare(sql).run(...values) }
  transaction<T>(fn: () => T): T {
    this.db.exec('BEGIN IMMEDIATE')
    try { const result = fn(); this.db.exec('COMMIT'); return result } catch (error) { this.db.exec('ROLLBACK'); throw error }
  }
  rate(key: string, limit: number, ms = 60_000) {
    const window=Math.floor(this.clock()/ms)
    const row=this.get('INSERT INTO limits VALUES(?,?,1) ON CONFLICT(key,period) DO UPDATE SET count=count+1 WHERE count<? RETURNING count',key,window,limit)
    ensure(row,429,'RATE_LIMIT','请求过于频繁，请稍后再试')
  }
  user(id: string): User {
    const u = this.get<User>('SELECT id,contact,nickname,tier,expires,profile,created FROM users WHERE id=?', id)
    ensure(u, 401, 'SESSION_EXPIRED', '请重新登录')
    if (u.expires !== null && u.expires <= this.clock() && u.tier !== 'guest') return { ...u, tier: 'free' }
    return u
  }
  session(owner: string): Session {
    const token = randomBytes(32).toString('base64url'), csrf = randomBytes(24).toString('base64url')
    this.run('INSERT INTO sessions VALUES(?,?,?,?)', hash(token), owner, csrf, this.clock() + 7 * 86400_000)
    return { token, csrf, user: this.user(owner) }
  }
  authenticate(token: string): Session | null {
    if (!token || token.length > 100) return null
    const s = this.get<{ owner: string; csrf: string; expires: number }>('SELECT * FROM sessions WHERE hash=?', hash(token))
    return s && s.expires > this.clock() ? { token, csrf: s.csrf, user: this.user(s.owner) } : null
  }
  logout(token: string) { this.run('DELETE FROM sessions WHERE hash=?', hash(token)) }
  guest(ip: string) {
    return this.transaction(() => {
      pair(this,'guest-minute',ip,ABUSE.guestMinute)
      pair(this,'guest-day',ip,ABUSE.guestDay,1,86400_000,true,'ANONYMOUS_ISSUANCE_LIMIT')
      const id = randomUUID(); this.run('INSERT INTO users VALUES(?,?,?,NULL,?,NULL,?,?)', id, null, '访客', 'guest', '{}', this.clock())
      this.run('INSERT INTO guest_sources VALUES(?,?)',id,hash(ip))
      return this.session(id)
    })
  }
  register(contact: string, password: string, nickname: string, ip: string) {
    contact = contact.trim().toLowerCase(); nickname = nickname.trim()
    ensure(/^(?:[^\s@]+@[^\s@]+\.[^\s@]+|1\d{10})$/.test(contact) && contact.length <= 200 && nickname.length >= 2 && nickname.length <= 32, 400, 'INVALID_ACCOUNT', '账号或昵称不合法')
    ensure(password.length >= 8 && password.length <= 128, 400, 'PASSWORD_LENGTH', '密码需要 8–128 位')
    this.transaction(()=>pair(this,'register',ip,ABUSE.registerHour,1,3600_000))
    const salt = randomBytes(16).toString('hex'), encoded = `${salt}:${scryptSync(password, salt, 64).toString('hex')}`
    return this.transaction(() => {
      ensure(!this.get('SELECT id FROM users WHERE contact=?', contact), 409, 'ACCOUNT_EXISTS', '账号不可注册，请尝试登录')
      const id = randomUUID(); this.run('INSERT INTO users VALUES(?,?,?,?,?,NULL,?,?)', id, contact, nickname, encoded, 'free', '{}', this.clock())
      return this.session(id)
    })
  }
  login(contact: string, password: string, ip: string) {
    contact=contact.trim().toLowerCase()
    this.transaction(()=>{pair(this,'login',ip,ABUSE.loginMinute);this.rate(`login-contact:${hash(contact)}`,10)})
    ensure(password.length <= 128, 400, 'INVALID_ACCOUNT', '账号或密码不正确')
    const u = this.get<{ id: string; password: string }>('SELECT id,password FROM users WHERE contact=?', contact.trim().toLowerCase())
    const [salt, expected] = (u?.password ?? `${'0'.repeat(32)}:${'0'.repeat(128)}`).split(':')
    const actual = scryptSync(password, salt, 64)
    ensure(u && timingSafeEqual(actual, Buffer.from(expected, 'hex')), 401, 'INVALID_ACCOUNT', '账号或密码不正确')
    return this.session(u.id)
  }
  profile(owner: string, input: unknown) {
    ensure(object(input), 400, 'INVALID_PROFILE', '资料不合法')
    const profile = Object.fromEntries(['nickname','role','brand','bio'].map(k => [k, text(input[k] ?? '', k === 'bio' ? 2000 : 100)]))
    ensure(profile.nickname.trim().length >= 2, 400, 'INVALID_PROFILE', '昵称至少两字')
    this.run('UPDATE users SET nickname=?,profile=? WHERE id=?', profile.nickname, JSON.stringify(profile), owner)
  }
  // Trusted local administration only. Deliberately not exposed as an HTTP upgrade endpoint.
  grant(owner: string, tier: Exclude<Tier, 'guest'>, expires: number | null = null) {
    ensure(tier in PLANS && tier !== ('guest' as string), 400, 'TIER', '会员档位不合法')
    this.run('UPDATE users SET tier=?,expires=? WHERE id=? AND tier<>?', tier, expires, owner, 'guest')
  }
  state(owner: string, kind: string): StateRow {
    const row = this.get<{ rev: number; body: string }>('SELECT rev,body FROM states WHERE owner=? AND kind=?', owner, kind)
    return row ? { rev: row.rev, value: JSON.parse(row.body) } : { rev: 0, value: null }
  }
  saveState(owner: string, kind: string, rev: number, value: unknown, key: string, validate: (previous: unknown, next: unknown, user: User) => unknown): StateRow {
    return this.transaction(() => {
      const user = this.user(owner); ensure(user.tier !== 'guest', 403, 'LOGIN_REQUIRED', '访客草稿仅保存在本地')
      const digest = hash(canonical({ kind, value, rev }))
      const old = this.get<{ digest: string; result: string }>('SELECT digest,result FROM operations WHERE owner=? AND key=?', owner, key)
      if (old) { ensure(old.digest === digest, 409, 'IDEMPOTENCY_CONFLICT', '幂等键已用于其他请求'); return JSON.parse(old.result) as StateRow }
      const previous = this.state(owner, kind); ensure(previous.rev === rev, 409, 'REVISION_CONFLICT', '数据已被其他设备修改，请刷新后重试')
      const normalized = validate(previous.value, value, user), body = JSON.stringify(normalized)
      const result = { rev: rev + 1, value: normalized }
      this.run('INSERT INTO states VALUES(?,?,?,?) ON CONFLICT(owner,kind) DO UPDATE SET rev=excluded.rev,body=excluded.body', owner, kind, result.rev, body)
      this.run('INSERT INTO state_history VALUES(?,?,?,?,?)', owner, kind, result.rev, body, this.clock())
      this.run('INSERT INTO operations VALUES(?,?,?,?)', owner, key, digest, JSON.stringify(result))
      return result
    })
  }
  entitlement(owner: string) {
    const user = this.user(owner), plan = PLANS[user.tier], p = period(this.clock(), user.tier === 'guest')
    const gates = Object.fromEntries((['copy','image','solution'] as Gate[]).map(gate => {
      const q = this.get<{ used: number; reserved: number }>('SELECT used,reserved FROM quotas WHERE owner=? AND gate=? AND start=?', owner, gate, p.start)
      const used = q?.used ?? 0, reserved = q?.reserved ?? 0
      return [gate, { limit: plan[gate], used, reserved, remaining: Math.max(0, plan[gate] - used - reserved), resetAt: p.resetAt, periodStart: p.start, daily: user.tier === 'guest' }]
    }))
    return { user: { id: user.id, tier: user.tier, nickname: user.nickname, contact: user.contact, profile: JSON.parse(user.profile), since: user.created, expiresAt: user.expires }, gates, plan, plans: PLANS, policyVersion: POLICY_VERSION, timezone: 'Asia/Shanghai', paymentEnabled: false }
  }
  reserve(owner: string, key: string, input: GenerationInput, source?: string): Job {
    return this.transaction(() => {
      const digest = hash(canonical(input)), old = this.get<Job>('SELECT * FROM jobs WHERE owner=? AND key=?', owner, key)
      if (old) { ensure(old.digest === digest, 409, 'IDEMPOTENCY_CONFLICT', '幂等键不能更换生成内容'); return old }
      const user = this.user(owner), p = period(this.clock(), user.tier === 'guest'), limit = PLANS[user.tier][input.kind]
      ensure(limit > 0 || input.count === 0, 403, 'PLAN_REQUIRED', '当前账户无此功能权益')
      this.rate(`job:${owner}`, 15)
      ensure(Number(this.get("SELECT count(*) AS n FROM jobs WHERE owner=? AND state IN ('reserved','running','unknown')", owner)?.n) < 2, 429, 'CONCURRENCY_LIMIT', '已有生成任务正在处理中')
      this.run('INSERT OR IGNORE INTO quotas VALUES(?,?,?,?,0,0)', owner, input.kind, p.start, p.end)
      const q = this.get<{ used: number; reserved: number }>('SELECT used,reserved FROM quotas WHERE owner=? AND gate=? AND start=?', owner, input.kind, p.start)!
      ensure(input.count === 0 || q.used + q.reserved + input.count <= limit, 409, 'QUOTA_EXHAUSTED', '额度不足，请减少生成数量或等待重置')
      if(user.tier==='guest' && input.count>0) {
        const original=this.get<{source:string}>('SELECT source FROM guest_sources WHERE owner=?',owner)?.source
        // A legacy guest without a binding shares a conservative migration bucket.
        const sources=new Set([original??'legacy-unbound',...(source?[hash(source)]:[])])
        for(const binding of sources)consume(this,`anonymous-units:${binding}`,ABUSE.anonymousUnitsDay[0],input.count,86400_000,true,'ANONYMOUS_SOURCE_LIMIT')
        consume(this,'anonymous-units:global',ABUSE.anonymousUnitsDay[1],input.count,86400_000,true,'ANONYMOUS_GLOBAL_LIMIT')
      }
      const id = randomUUID(), now = this.clock()
      this.run("INSERT INTO jobs(id,owner,key,digest,input,gate,count,period,end,state,created,updated) VALUES(?,?,?,?,?,?,?,?,?,'reserved',?,?)", id, owner, key, digest, JSON.stringify(input), input.kind, input.count, p.start, p.end, now, now)
      this.run('UPDATE quotas SET reserved=reserved+? WHERE owner=? AND gate=? AND start=?', input.count, owner, input.kind, p.start)
      return this.job(owner, id)
    })
  }
  job(owner: string, id: string): Job { const row = this.get<Job>('SELECT * FROM jobs WHERE owner=? AND id=?', owner, id); ensure(row, 404, 'NOT_FOUND', '任务不存在'); return row }
  settle(owner: string, id: string, outputs: unknown[], state: 'completed' | 'partial' | 'failed' | 'canceled', error: string | null = null) {
    return this.transaction(() => {
      const job = this.job(owner, id)
      if (this.get('SELECT job FROM usage_ledger WHERE job=?', id)) return job
      ensure(outputs.length <= job.count && (state !== 'canceled' || !outputs.length), 500, 'SETTLEMENT', '结算数量不合法')
      this.run('UPDATE quotas SET reserved=reserved-?,used=used+? WHERE owner=? AND gate=? AND start=?', job.count, outputs.length, owner, job.gate, job.period)
      this.run('INSERT INTO usage_ledger VALUES(?,?,?,?,?,?,?,?)', id, owner, job.gate, job.period, outputs.length, job.count - outputs.length, POLICY_VERSION, this.clock())
      this.run('UPDATE jobs SET state=?,success=?,outputs=?,error=?,updated=? WHERE id=?', state, outputs.length, JSON.stringify(outputs), error, this.clock(), id)
      return this.job(owner, id)
    })
  }
}
