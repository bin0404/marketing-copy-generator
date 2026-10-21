/** Pure copy-format utilities. These do not make AI calls. */
export function charCount(text: string): number {
  return Array.from(text).filter((char) => !/\s/u.test(char)).length
}

/** Only ordinary decimal integers from 10 to 300 are accepted, not 1e2/0x10. */
export function isValidLenInput(raw: string): boolean {
  if (!/^\d+$/u.test(raw.trim())) return false
  const n = Number(raw.trim())
  return Number.isSafeInteger(n) && n >= 10 && n <= 300
}

export function parseTags(raw: string): string {
  const seen = new Set<string>()
  const tokens = raw.split(/[\s,，、;；]+/u)
  const formatted: string[] = []
  for (const token of tokens) {
    const t = token.replace(/^#+/u, "").trim()
    if (!t || seen.has(t)) continue
    seen.add(t)
    formatted.push(`#${t}`)
  }
  return formatted.join(" ")
}

export function composeCopy(title: string, body: string, rawTags: string): string {
  return [title.trim(), body.trim(), parseTags(rawTags)].filter(Boolean).join("\n\n")
}

/**
 * An explicitly fake, subject-aware placeholder for prototype interactions.
 * Production text MUST instead come from the secure DeepSeek backend.
 * Does not fabricate discounts, efficacy, location, dates or testimonials.
 */
export function demoBody(topic: string, keywords: string[], min: number, max: number, variation = 0): string {
  if (!Number.isInteger(min) || !Number.isInteger(max) || min < 10 || max > 300 || min > max) {
    throw new RangeError("字数范围必须是 10–300 的整数区间")
  }
  const cleanTopic = topic.trim() || "这个主题"
  const featured = keywords.filter(Boolean).slice(0, 3).join("、")
  const openings = [
    `一起来了解「${cleanTopic}」。`,
    `关于「${cleanTopic}」，有哪些内容值得关注？`,
    `如果你正在关注「${cleanTopic}」，可以从这里开始。`,
  ]
  const parts = [
    openings[((variation % openings.length) + openings.length) % openings.length],
    featured ? `我们从${featured}这些角度整理了相关信息。` : "先从基本信息和实际需求出发。",
    "真实、清晰地表达重点，通常比夸大的承诺更有价值。",
    "了解适用人群与具体使用方式，再结合自己的需求作选择。",
    "有关服务细节、活动时间和效果，请以实际说明为准。",
    "希望这些信息能够帮助你找到更适合自己的方向。",
    "欢迎查看更多详情，并根据真实情况作进一步判断。",
  ]
  const target = Math.max(min, Math.min(max, Math.round((min + max) / 2)))
  let text = ""
  let i = 0
  while (charCount(text) < target) {
    text += parts[i % parts.length]
    i++
  }
  const visible = Array.from(text).filter((c) => !/\s/u.test(c))
  // The prototype targets the exact midpoint. A deliberate sentence ending
  // avoids silently exceeding user bounds after truncation.
  return visible.slice(0, target - 1).join("").replace(/[，、：；！?？。]$/u, "") + "。"
}

export function demoTitle(topic: string, variation = 0): string {
  const t = topic.trim() || "营销主题"
  const options = [`${t}：这些重点值得了解`, `关于${t}，先看这份简要介绍`, `${t}，从实际需求开始了解`]
  return options[((variation % options.length) + options.length) % options.length]
}
