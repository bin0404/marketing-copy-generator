/**
 * 07 lists only the confirmed platforms: 淘宝 is shown as 微信公众号 and a bare 微信 as 微信朋友圈.
 * The shared demo content stays untouched because 05 and 06 still render it as is.
 */
const renamed: Record<string, string> = { 淘宝: '微信公众号', 微信: '微信朋友圈' }

export const relabelPlatforms07 = (text: string) => text.replace(/淘宝|微信(?!朋友圈|公众号)/g, (name) => renamed[name])

/** Format notes that follow the renamed platforms; the shared ones describe Taobao and a bare WeChat. */
export const platformSpec07: Partial<Record<string, string>> = { tb: '图文推送 · 800 字', wx: '短文案 · 80 字' }
