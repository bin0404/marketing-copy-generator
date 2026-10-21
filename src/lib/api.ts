export const demoMode = import.meta.env.DEV && import.meta.env.VITE_DEMO_MODE === 'true'
export async function api<T>(path: string, payload?: unknown): Promise<T> {
  const response = await fetch(path, {
    method: payload === undefined ? 'GET' : 'POST', credentials: 'same-origin',
    headers: payload === undefined ? {} : {'Content-Type':'application/json','X-MCG-Request':'1'},
    body: payload === undefined ? undefined : JSON.stringify(payload), signal: AbortSignal.timeout(40000),
  })
  const result = await response.json().catch(() => null)
  if (!response.ok) throw new Error(result?.error?.message ?? '服务暂不可用，请稍后重试。')
  return result as T
}
