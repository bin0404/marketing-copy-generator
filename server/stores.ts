import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import cloudbase from '@cloudbase/node-sdk'
import { emptyState, parseState, type State, type Store } from './quota.ts'

// Development only. SQLite transactions also serialize separate local processes.
export class SqliteStore implements Store {
  db: DatabaseSync
  constructor(path: string) {
    mkdirSync(dirname(path), {recursive:true, mode:0o700})
    this.db=new DatabaseSync(path)
    this.db.exec('PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS quota (id TEXT PRIMARY KEY, state TEXT NOT NULL)')
  }
  async enabled() {return true}
  async change<T>(key: string, update: (state: State)=>{state: State; value: T}): Promise<T> {
    this.db.exec('BEGIN IMMEDIATE')
    try {
      const row=this.db.prepare('SELECT state FROM quota WHERE id=?').get(key)
      const result=update(row ? parseState(JSON.parse(String(row.state))) : emptyState())
      this.db.prepare('INSERT INTO quota VALUES (?,?) ON CONFLICT(id) DO UPDATE SET state=excluded.state').run(key,JSON.stringify(result.state))
      this.db.exec('COMMIT'); return result.value
    } catch(error) {this.db.exec('ROLLBACK'); throw error}
  }
  close() {this.db.close()}
}

// Use CloudBase's workload identity. Do not embed Tencent access keys in the app.
export class CloudBaseStore implements Store {
  db: ReturnType<ReturnType<typeof cloudbase.init>['database']>
  constructor(env: string) {
    this.db=cloudbase.init({env, timeout:5000}).database()
  }
  async enabled() {
    const result=await this.db.collection('generation_control').doc('global').get()
    return result.data?.[0]?.enabled === true
  }
  async change<T>(key: string, update: (state: State)=>{state: State; value: T}): Promise<T> {
    return this.db.runTransaction(async (transaction: {collection(name: string): {doc(key: string): {get(): Promise<{data: {state: unknown}[]}>; set(data: object): Promise<unknown>}}})=> {
      const doc=transaction.collection('generation_usage').doc(key)
      const result=await doc.get()
      // Pre-created documents are mandatory: missing data never resets paid quotas.
      const state=parseState(result.data?.[0]?.state)
      const next=update(state)
      await doc.set({state:next.state})
      return next.value
    }, 3)
  }
}
