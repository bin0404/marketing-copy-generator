import test from "node:test"
import assert from "node:assert/strict"
import { soundPattern, storedSoundEnabled, readSoundEnabled, saveSoundEnabled, playUiSound } from "../src/lib/sound.ts"

test("sound defaults on and can be muted persistently", () => {
  assert.equal(storedSoundEnabled(null), true)
  assert.equal(storedSoundEnabled("on"), true)
  assert.equal(storedSoundEnabled("off"), false)
})
test("start and error sounds have distinct short quiet patterns", () => {
  const start = soundPattern("start")
  const error = soundPattern("error")
  assert.notDeepEqual(start, error)
  for (const tone of [...start, ...error]) {
    assert.ok(tone.hz > 200 && tone.hz < 1000)
    assert.ok(tone.at >= 0 && tone.at <= 0.25)
    assert.ok(tone.seconds > 0 && tone.seconds < 0.3)
  }
})
test("sound APIs safely do nothing outside browser or when disabled", () => {
  assert.equal(readSoundEnabled(), true)
  assert.doesNotThrow(() => saveSoundEnabled(false))
  assert.doesNotThrow(() => playUiSound("start", false))
  assert.doesNotThrow(() => playUiSound("error", true))
})
