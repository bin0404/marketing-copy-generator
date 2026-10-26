// Author: 李斌. Intentionally unsafe baseline strategy; synthetic data only.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync, backup } from 'node:sqlite'
import { mkdtempSync,copyFileSync,mkdirSync,rmSync,readFileSync,readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Store } from './database.ts'
import { AssetStore } from './assets.ts'
const unsafe=process.env.C07_UNSAFE_REPRO==='true'
test('C07 R01: copying only live main SQLite loses committed WAL rows',{skip:!unsafe},()=>{
 const root=mkdtempSync(join(tmpdir(),'wal-loss-')),db=new DatabaseSync(join(root,'live.db'))
 try{db.exec('PRAGMA journal_mode=WAL;CREATE TABLE counter(n);PRAGMA wal_checkpoint(TRUNCATE);PRAGMA wal_autocheckpoint=0;INSERT INTO counter VALUES(42)');copyFileSync(join(root,'live.db'),join(root,'bad.db'));const bad=new DatabaseSync(join(root,'bad.db'));try{assert.equal(bad.prepare('SELECT count(*) n FROM counter').get()?.n,1)}finally{bad.close()}}finally{db.close();rmSync(root,{recursive:true,force:true})}
})
test('C07 R02: independent asset copy and DB snapshot leave dangling references',{skip:!unsafe},async()=>{
 const root=mkdtempSync(join(tmpdir(),'asset-split-')),s=new Store(join(root,'live.db'));const a=new AssetStore(s,join(root,'assets'));mkdirSync(join(root,'bad-assets'))
 try{for(const n of readdirSync(join(root,'assets')))copyFileSync(join(root,'assets',n),join(root,'bad-assets',n));a.save('synthetic-owner',readFileSync(new URL('./fixtures/mock.png',import.meta.url)));await backup(s.db,join(root,'newer.db'));const db=new DatabaseSync(join(root,'newer.db'));try{for(const r of db.prepare('SELECT digest FROM assets').all())assert.ok(readdirSync(join(root,'bad-assets')).includes(String(r.digest)))}finally{db.close()}}finally{s.close();rmSync(root,{recursive:true,force:true})}
})
