import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'

/** @param {string} p */
const source = (p) => readFileSync(new URL(`../${p}`, import.meta.url),'utf8')

test('approved Design D only, no Figma design switcher', () => {
  assert.match(source('src/App.tsx'),/DesignD/)
  assert.doesNotMatch(source('src/App.tsx'),/DesignA|DesignB|DesignC/)
  assert.ok(!existsSync(new URL('../src/designs/DesignA.tsx',import.meta.url)))
})

test('no direct keys or unexpected public third-party assets', () => {
  const css = source('src/index.css')
  const app = source('src/lib/copyGen.ts')
  assert.doesNotMatch(css,/fonts\.googleapis\.com|fonts\.gstatic\.com/)
  assert.doesNotMatch(app,/sk-[a-z0-9]{15,}/i)
  assert.doesNotMatch(app,/(dangerouslySetInnerHTML|\beval\s*\()/)
})


test('revised prototype displays a stale-result hint and locks edits while generation runs (static guard)', () => {
  const d = source('src/designs/DesignD.tsx')
  const gen = source('src/lib/copyGen.ts')
  assert.match(d, /readOnly=\{bodyBusy\}/)
  assert.match(d, /readOnly=\{c\.busy === "title"/)
  assert.match(d, /c\.contentStale/)
  assert.match(gen, /retryLast/)
  assert.match(d, /c\.retryLast/)
})

test('narrow viewports use single-column layout and preview has keyboard handling (static guard)', () => {
  const d = source('src/designs/DesignD.tsx')
  const ui = source('src/lib/ui.tsx')
  assert.match(d, /const desktop = width >= 1280/)
  assert.match(d, /gridTemplateColumns: desktop/)
  assert.match(ui, /aria-modal="true"/)
  assert.match(ui, /event\.key === "Escape"/)
  assert.match(ui, /event\.key === "ArrowLeft"/)
})
