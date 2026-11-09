import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

test('published capture entry exposes the browser recording and WAV helpers', async () => {
  const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
  assert.equal(manifest.exports['./capture'], './lib/capture.js')
  const capture = await import('../lib/capture.js')
  for (const name of ['Recording', 'RecordingError', 'encodeWave', 'audioBase64']) assert.equal(typeof capture[name], 'function')
  assert.equal(capture.encodeWave(new Float32Array(1)).byteLength, 46)
})
