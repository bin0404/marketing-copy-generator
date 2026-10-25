// Author: 李斌. Presentation only; keep the delivered provider payload unchanged.
type CopyOutput05F = { platform: string; title: string; paragraphs: string[]; tags?: string[] }

export function resultPresentation05F(output: CopyOutput05F) {
  const platform = output.platform.replace(/\s/g, '').toLowerCase()
  const mergeTitle = platform === 'b站' || platform === 'bilibili'
  const hideTitle = mergeTitle || platform === '微博' || platform === '知乎'
  const title = hideTitle ? undefined : output.title
  const body = [...(mergeTitle && output.title ? [output.title] : []), ...output.paragraphs].join('\n\n')
  const tags = mergeTitle ? [] : (output.tags ?? [])
  const fullText = [title, body, tags.join(' ')].filter(text => text !== undefined && text !== '').join('\n\n')
  return { title, body, tags, fullText }
}
