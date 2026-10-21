import { api, demoMode } from "./api"
import { useCallback, useEffect, useRef, useState } from "react"
import { charCount, composeCopy, demoBody, demoTitle, isValidLenInput, parseTags } from "./format"
import { createZip } from "./zip"
import { playUiSound, readSoundEnabled, saveSoundEnabled } from "./sound"

export const AUDIENCES = ["25–35 岁都市白领", "大学生与年轻学生", "宝妈与家庭客群", "中高端品质消费者"]
export const GOALS = ["新品推广", "促销转化", "品牌故事", "活动报名"]
export const STYLES = ["温暖治愈", "活泼种草", "专业可信", "高级克制"]
export const IMG_STYLES = ["摄影实拍", "扁平插画", "3D 质感", "手绘水彩"]
export const RATIOS = ["1:1", "3:4", "4:3", "16:9"]

// 演示文案改由 ./format.ts 根据主题生成；严禁作为真实 AI 返回结果。

// 示例配图:程序生成的 SVG,仅用于演示
const PAL = [
  ["#F6D9A8", "#E58F4B", "#8A4B1F", "#FFF4E0"],
  ["#CFE3D4", "#5E9A78", "#23513A", "#F4FBF4"],
  ["#F7C9C0", "#D9604C", "#6B1E16", "#FFF1EC"],
  ["#D5D9F2", "#6A72C8", "#262C73", "#F2F3FF"],
  ["#F3E3A0", "#C9A227", "#5B4608", "#FFFBE6"],
  ["#E5D1C0", "#A66B4B", "#41241A", "#FBF3EC"],
]
export const ratioSize = (r: string): [number, number] =>
  r === "3:4" ? [750, 1000] : r === "4:3" ? [1000, 750] : r === "16:9" ? [1120, 630] : [800, 800]

export function artSvg(style: string, seed: number, ratio: string) {
  const [w, h] = ratioSize(ratio)
  const [c1, c2, c3, c4] = PAL[seed % PAL.length]
  const s = Math.min(w, h) / 800
  const cx = w / 2
  const cy = h * 0.56
  const rnd = (n: number) => ((Math.sin((seed + 1) * 97 + n * 31) + 1) / 2)
  const cup = (fill: string, stroke = "none") => `
    <g transform="translate(${cx} ${cy}) scale(${s})">
      <ellipse cx="0" cy="250" rx="190" ry="26" fill="#000" opacity=".16"/>
      <path d="M-150 -120 H150 L120 230 Q118 250 98 250 H-98 Q-118 250 -120 230 Z" fill="${fill}" stroke="${stroke}" stroke-width="6"/>
      <rect x="-165" y="-150" width="330" height="44" rx="22" fill="${c3}"/>
      <path d="M-134 -20 H134 L124 60 H-124 Z" fill="${c2}" opacity=".9"/>
      <circle cx="0" cy="20" r="26" fill="${c4}" opacity=".9"/>
      <path d="M-40 -190 q-26 -40 0 -80 M20 -190 q-26 -40 0 -80 M80 -190 q-26 -40 0 -80" stroke="${c3}" stroke-width="8" fill="none" stroke-linecap="round" opacity=".5"/>
    </g>`
  let body = ""
  if (style === "扁平插画") {
    body = `<rect width="${w}" height="${h}" fill="${c1}"/>
      <circle cx="${w * 0.22}" cy="${h * 0.24}" r="${120 * s}" fill="${c2}"/>
      <circle cx="${w * 0.82}" cy="${h * 0.78}" r="${150 * s}" fill="${c4}" opacity=".7"/>
      <rect x="${w * 0.7}" y="${h * 0.12}" width="${90 * s}" height="${90 * s}" fill="${c3}" transform="rotate(${20 + seed * 7} ${w * 0.75} ${h * 0.18})"/>
      ${Array.from({ length: 9 }, (_, i) => `<circle cx="${w * (0.08 + rnd(i) * 0.84)}" cy="${h * (0.1 + rnd(i + 9) * 0.8)}" r="${8 * s}" fill="${c3}" opacity=".6"/>`).join("")}
      ${cup(c4)}`
  } else if (style === "3D 质感") {
    body = `<defs><radialGradient id="b" cx=".3" cy=".25" r="1"><stop offset="0" stop-color="${c4}"/><stop offset=".6" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>
      <radialGradient id="s" cx=".3" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></radialGradient>
      <linearGradient id="u" x1="0" x2="1"><stop offset="0" stop-color="${c4}"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#b)"/>
      <circle cx="${w * 0.2}" cy="${h * 0.25}" r="${70 * s}" fill="url(#s)"/>
      <circle cx="${w * 0.84}" cy="${h * 0.3}" r="${44 * s}" fill="url(#s)"/>
      <circle cx="${w * 0.76}" cy="${h * 0.84}" r="${90 * s}" fill="url(#s)"/>
      ${cup("url(#u)")}`
  } else if (style === "手绘水彩") {
    body = `<defs><filter id="f"><feTurbulence baseFrequency=".02" numOctaves="2" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="40"/><feGaussianBlur stdDeviation="3"/></filter></defs>
      <rect width="${w}" height="${h}" fill="#FBF7EF"/>
      <g filter="url(#f)">
        <circle cx="${w * 0.3}" cy="${h * 0.35}" r="${210 * s}" fill="${c1}" opacity=".85"/>
        <circle cx="${w * 0.66}" cy="${h * 0.5}" r="${190 * s}" fill="${c2}" opacity=".5"/>
        <circle cx="${w * 0.5}" cy="${h * 0.78}" r="${160 * s}" fill="${c3}" opacity=".22"/>
      </g>
      ${cup("#FFFDF8", c3)}`
  } else {
    body = `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
      <filter id="bk"><feGaussianBlur stdDeviation="${18 * s}"/></filter>
      <radialGradient id="v" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></radialGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#g)"/>
      <g filter="url(#bk)">${Array.from({ length: 8 }, (_, i) => `<circle cx="${w * rnd(i)}" cy="${h * rnd(i + 5) * 0.8}" r="${(40 + rnd(i + 2) * 70) * s}" fill="${i % 2 ? c4 : c1}" opacity=".75"/>`).join("")}</g>
      <rect x="0" y="${h * 0.7}" width="${w}" height="${h * 0.3}" fill="${c3}" opacity=".55"/>
      ${cup(c4)}
      <rect width="${w}" height="${h}" fill="url(#v)"/>`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`
}

export const artUrl = (style: string, seed: number, ratio: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(artSvg(style, seed, ratio))}`

function imageBlob(style: string, seed: number, ratio: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const [w, h] = ratioSize(ratio)
    const img = new Image()
    img.onload = () => {
      const cv = document.createElement("canvas")
      cv.width = w
      cv.height = h
      const ctx = cv.getContext("2d")
      if (!ctx) return reject(new Error("浏览器不支持画布导出"))
      try { ctx.drawImage(img, 0, 0, w, h) } catch { return reject(new Error("示例图片绘制失败")) }
      cv.toBlob((b) => b ? resolve(b) : reject(new Error("示例图片导出失败")), "image/png")
    }
    img.onerror = () => reject(new Error("示例图片加载失败"))
    img.src = artUrl(style, seed, ratio)
  })
}

export async function downloadImage(style: string, seed: number, ratio: string, name: string) {
  const blob = await imageBlob(style, seed, ratio)
  saveBlob(blob, name)
}

export async function downloadImageZip(style: string, seed: number, ratio: string, count: number) {
  if (!Number.isInteger(count) || count < 1 || count > 9) throw new Error("无效配图数量")
  const files = await Promise.all(Array.from({ length: count }, async (_, i) => ({
    name: `image-${String(i + 1).padStart(2, "0")}.png`,
    data: new Uint8Array(await (await imageBlob(style, seed * 9 + i, ratio)).arrayBuffer()),
  })))
  const zip = createZip(files)
  // Uint8Array data is accepted by browsers as BlobPart at runtime.
  const buffer = new ArrayBuffer(zip.byteLength)
  new Uint8Array(buffer).set(zip)
  saveBlob(new Blob([buffer], { type: "application/zip" }), "营销配图.zip")
}

function saveBlob(blob: Blob, name: string) {
  const a = document.createElement("a")
  a.href = URL.createObjectURL(blob)
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 10000)
}

type Busy = null | "all" | "title" | "body" | "images" | "expand" | "shrink"

export function useCopyGen() {
  const [topic, setTopic] = useState("山间茶事 · 秋季限定桂花乌龙拿铁上市")
  const [keywords, setKeywords] = useState(["桂花", "乌龙拿铁", "秋季限定", "暖心"])
  const [kwInput, setKwInput] = useState("")
  const [minLen, setMinLen] = useState("120")
  const [maxLen, setMaxLen] = useState("200")
  const [tagsRaw, setTagsRaw] = useState("桂花拿铁 秋日限定 打工人续命")
  const [audience, setAudience] = useState(AUDIENCES[0])
  const [goal, setGoal] = useState(GOALS[0])
  const [style, setStyle] = useState(STYLES[0])
  const [notes, setNotes] = useState("突出手作与低糖,门店地址放评论区,避免使用“最”“第一”等绝对化用语。")
  const [imgCount, setImgCount] = useState(4)
  const [imgStyle, setImgStyle] = useState(IMG_STYLES[0])
  const [ratio, setRatio] = useState("3:4")
  const [seed, setSeed] = useState(0)
  const [imgSeed, setImgSeed] = useState(0)
  const [title, setTitle] = useState(demoMode ? demoTitle("山间茶事 · 秋季限定桂花乌龙拿铁上市") : "")
  const [body, setBody] = useState(demoMode ? demoBody("山间茶事 · 秋季限定桂花乌龙拿铁上市", ["桂花", "乌龙拿铁", "秋季限定", "暖心"], 120, 200, 0) : "")
  const [busy, setBusy] = useState<Busy>(null)
  const [error, setError] = useState<string | null>(null)
  const [failedAction, setFailedAction] = useState<Busy>(null)
  const [attempted, setAttempted] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [soundEnabled, setSoundEnabled] = useState(readSoundEnabled)
  const soundEnabledRef = useRef(soundEnabled)
  soundEnabledRef.current = soundEnabled
  const toggleSound = () => {
    const next = !soundEnabledRef.current
    soundEnabledRef.current = next
    setSoundEnabled(next)
    saveSoundEnabled(next)
    if (next) playUiSound("start", true)
  }
  const [preview, setPreview] = useState<number | null>(null)
  const failNext = useRef(false)
  const jobTimer = useRef<number | undefined>(undefined)
  const busyRef = useRef(false)
  const toastTimer = useRef<number | undefined>(undefined)

  const tagsOut = parseTags(tagsRaw)
  const fullText = composeCopy(title, body, tagsRaw)
  const bodyLen = charCount(body)
  // Comparing these fields detects when displayed generated content no longer
  // corresponds to the current briefing; tags are applied live, so excluded.
  const inputSignature = JSON.stringify([topic, keywords, minLen, maxLen, audience, goal, style, notes])
  const [resultSignature, setResultSignature] = useState(inputSignature)
  const contentStale = resultSignature !== inputSignature

  const nMin = Number(minLen)
  const nMax = Number(maxLen)
  const okNum = (v: string, n: number) => isValidLenInput(v) && Number(v) === n
  const errors = {
    topic: attempted && !topic.trim() ? "请先输入营销主题" : null,
    min: !okNum(minLen, nMin) ? "请输入 10–300 的整数" : null,
    max: !okNum(maxLen, nMax) ? "请输入 10–300 的整数" : null,
    range: okNum(minLen, nMin) && okNum(maxLen, nMax) && nMin > nMax ? "最少字数不能大于最多字数" : null,
  }
  const lenValid = !errors.min && !errors.max && !errors.range
  const inRange = lenValid && bodyLen >= nMin && bodyLen <= nMax

  const flash = useCallback((m: string, isError = false) => {
    if (isError) playUiSound("error", soundEnabledRef.current)
    setToast(m)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 1900)
  }, [])
  const reportError = (message: string) => {
    setError(message)
    playUiSound("error", soundEnabledRef.current)
  }
  useEffect(() => () => { window.clearTimeout(toastTimer.current); window.clearTimeout(jobTimer.current) }, [])

  const validate = (needLen: boolean) => {
    setAttempted(true)
    setFailedAction(null)
    if (!topic.trim()) return reportError("请先输入营销主题,再开始生成。"), false
    if (needLen && !lenValid) return reportError(`字数设置有误:${errors.range ?? "请将最少、最多字数设置为 10–300 之间的整数"}。`), false
    setError(null)
    return true
  }

  const run = (kind: Exclude<Busy, null>, fn: () => void, ms = 1100) => {
    if (busyRef.current) return // Guard even if an interaction bypasses disabled UI.
    playUiSound("start", soundEnabledRef.current)
    busyRef.current = true
    setError(null)
    setFailedAction(null)
    setBusy(kind)
    if (!demoMode) {
      const signature = inputSignature
      const request = kind === "images"
        ? api<{images: string[]}>("/api/images/generate", {topic, title, body, count: imgCount, style: imgStyle, ratio})
        : api<{title: string; body: string}>("/api/copy/generate", {
          action: kind, topic, keywords, audience, goal, style, notes,
          minLen: nMin, maxLen: nMax, tags: tagsOut ? tagsOut.split(" ") : [], title, body,
        })
      void request.then(result => {
        if ("title" in result) {
          if (kind === "all" || kind === "title") setTitle(result.title)
          if (kind !== "title") setBody(result.body)
          if (kind === "all") setResultSignature(signature)
          flash("AI 文案已生成，请核对事实后使用。")
        }
      }).catch((error: unknown) => {
        reportError(error instanceof Error ? error.message : "生成失败，请稍后重试。")
        setFailedAction(kind)
      }).finally(() => {
        busyRef.current = false
        setBusy(null)
      })
      return
    }
    jobTimer.current = window.setTimeout(() => {
      try {
        if (failNext.current) {
          failNext.current = false
          reportError("生成失败：模拟网络超时（原型演示），请重试刚才的操作。")
          setFailedAction(kind)
        } else {
          fn()
        }
      } catch {
        reportError("生成操作未完成，请重试刚才的操作。")
        setFailedAction(kind)
      } finally {
        busyRef.current = false
        setBusy(null)
      }
    }, ms)
  }

  const genAll = () => {
    if (!validate(true)) return
    const s = seed + 1
    const requestSignature = inputSignature
    setSeed(s)
    run("all", () => {
      setTitle(demoTitle(topic, s))
      setBody(demoBody(topic, keywords, nMin, nMax, s))
      if (imgCount > 0) setImgSeed((x) => x + 1)
      setResultSignature(requestSignature)
      flash("文案与配图已生成（演示内容）")
    }, 1500)
  }
  const regenTitle = () => {
    if (!validate(false)) return
    const s = seed + 1
    setSeed(s)
    run("title", () => { setTitle(demoTitle(topic, s)); flash("标题已重新生成") }, 800)
  }
  const regenBody = () => {
    if (!validate(true)) return
    const s = seed + 1
    setSeed(s)
    run("body", () => { setBody(demoBody(topic, keywords, nMin, nMax, s)); flash("正文已重新生成") }, 1000)
  }
  const expand = () => {
    if (!validate(true)) return
    run("expand", () => {
      const next = "想了解更多细节，可以查看真实介绍并结合自己的需求选择。"
      const remaining = nMax - charCount(body)
      if (remaining < 10) return flash("已接近最多字数,无法继续扩写")
      const tail = Array.from(next).slice(0, Math.min(remaining, charCount(next)))
      if (tail.length > 0) tail[tail.length - 1] = "。"
      setBody(body.trimEnd() + tail.join(""))
      flash("已扩写(演示内容)")
    }, 400)
  }
  const shrink = () => {
    if (!validate(true)) return
    run("shrink", () => {
      const len = charCount(body)
      if (len <= nMin) return flash("已达到最少字数,无法继续精简")
      const target = Math.max(nMin, len - 20)
      const chars = Array.from(body).filter((c) => !/\s/u.test(c)).slice(0, target)
      if (chars.length) chars[chars.length - 1] = "。"
      setBody(chars.join(""))
      flash("已精简(演示内容)")
    }, 400)
  }
  const regenImages = () => {
    if (!imgCount) return flash("配图数量为 0,不会发起图片请求")
    if (!body.trim()) return flash("请先填写或生成正文")
    if (!validate(false)) return
    run("images", () => {
      setImgSeed((x) => x + 1)
      flash("配图已重新生成")
    }, 1300)
  }
  const addKeyword = () => {
    const k = kwInput.trim()
    if (!k) return
    if (keywords.includes(k)) return flash("关键词已存在")
    if (keywords.length >= 10) return flash("最多添加 10 个关键词")
    setKeywords([...keywords, k])
    setKwInput("")
  }
  const removeKeyword = (i: number) => setKeywords(keywords.filter((_, j) => j !== i))

  const copy = async (text: string, label: string): Promise<boolean> => {
    if (!text.trim()) { flash("没有可复制的内容"); return false }
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement("textarea")
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      const succeeded = document.execCommand("copy")
      ta.remove()
      if (!succeeded) { flash("复制失败,请手动选择文本复制", true); return false }
    }
    flash(`${label}已复制`)
    return true
  }
  const downloadTxt = () => {
    if (!fullText) return flash("没有可下载的文案")
    saveBlob(new Blob(["\uFEFF", fullText], { type: "text/plain;charset=utf-8" }), "营销文案.txt")
    flash("TXT 已开始下载")
  }
  const download = async (i: number) => {
    if (!demoMode) return flash("当前没有已生成的 AI 配图")
    if (i < 0 || i >= imgCount) return flash("所选图片不存在")
    try {
      const stamp = new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 17)
      await downloadImage(imgStyle, imgSeed * 9 + i, ratio, `配图-${i + 1}-${stamp}.png`)
      flash(`配图 ${i + 1} 已开始下载`)
    } catch { flash("示例配图下载失败,请重试", true) }
  }
  const downloadAll = async () => {
    if (!demoMode) return flash("当前没有已生成的 AI 配图")
    if (!imgCount) return flash("没有可下载的配图")
    try {
      flash("正在准备 ZIP 压缩包…")
      await downloadImageZip(imgStyle, imgSeed, ratio, imgCount)
      flash(`${imgCount} 张图片已打包为 ZIP`)
    } catch { flash("批量下载失败,请稍后重试", true) }
  }
  const retryLast = () => {
    if (busyRef.current) return
    // Retry only the failed operation, not a full regeneration by default.
    switch (failedAction) {
      case "all": genAll(); break
      case "title": regenTitle(); break
      case "body": regenBody(); break
      case "expand": expand(); break
      case "shrink": shrink(); break
      case "images": regenImages(); break
    }
  }
  const simulateError = () => {
    failNext.current = true
    flash("已设置:下一次生成将模拟失败")
  }

  return {
    demoMode, topic, setTopic, keywords, kwInput, setKwInput, addKeyword, removeKeyword,
    minLen, setMinLen, maxLen, setMaxLen, tagsRaw, setTagsRaw, tagsOut,
    audience, setAudience, goal, setGoal, style, setStyle, notes, setNotes,
    imgCount, setImgCount, imgStyle, setImgStyle, ratio, setRatio, imgSeed,
    title, setTitle, body, setBody, bodyLen, fullText, contentStale,
    busy, error, setError, failedAction, retryLast, toast, errors, lenValid, inRange, nMin, nMax,
    soundEnabled, toggleSound,
    preview, setPreview,
    genAll, regenTitle, regenBody, expand, shrink, regenImages,
    copy, downloadTxt, download, downloadAll, simulateError, flash,
  }
}
export type CG = ReturnType<typeof useCopyGen>
