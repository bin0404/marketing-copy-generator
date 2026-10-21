export function configuration(env: NodeJS.ProcessEnv = process.env) {
  const production=env.NODE_ENV==='production'
  const integer=(name: string, fallback: number, max: number) => {
    const raw=env[name] ?? String(fallback)
    if (!/^\d+$/.test(raw) || Number(raw)<1 || Number(raw)>max) throw new Error(`Invalid ${name}`)
    return Number(raw)
  }
  const origin=env.APP_ORIGIN ?? 'http://localhost:5173'
  const url=new URL(origin)
  if (url.origin!==origin || (production && url.protocol!=='https:') || !['http:','https:'].includes(url.protocol)) throw new Error('Invalid APP_ORIGIN')
  const accessToken=env.ADMIN_ACCESS_TOKEN ?? ''
  if (accessToken && (accessToken.length<32 || accessToken.length>256)) throw new Error('ADMIN_ACCESS_TOKEN must contain 32–256 characters')
  if (production && !accessToken) throw new Error('Private access token required in production')
  if (production && !env.CLOUDBASE_ENV_ID) throw new Error('Persistent CloudBase quota database required in production')
  return {
    production, origin, accessToken, port:integer('PORT',3001,65535),
    enabled:env.AI_GENERATION_ENABLED==='true', modelVerified:env.DEEPSEEK_MODEL_VERIFIED==='true',
    apiKey:env.DEEPSEEK_API_KEY ?? '', cloudbaseEnv:env.CLOUDBASE_ENV_ID ?? '',
    quotaPath:env.QUOTA_DB_PATH ?? '.data/quota.sqlite',
    daily:integer('DAILY_COPY_LIMIT',20,10000), rpm:integer('COPY_RPM',5,100), concurrency:integer('COPY_CONCURRENCY',1,5),
  }
}
export type Config = ReturnType<typeof configuration>
