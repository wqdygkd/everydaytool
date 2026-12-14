/* eslint-disable test/no-import-node-test -- Node 内置 test runner */
import assert from 'node:assert/strict'
import path from 'node:path'
import { test } from 'node:test'
import { isInsideDir, safeName } from '../backend/engine/pipeline.ts'

test('反斜杠和 .. 不会留在文件名里', () => {
  const name = safeName('..\\..\\Windows\\Temp\\x.txt')
  assert.equal(name.includes('\\'), false)
  assert.equal(name.includes('/'), false)
  assert.equal(safeName('..'), '_..')
  assert.equal(safeName('a/b'), 'a_b')
})

test('兄弟目录不会被当成子目录', () => {
  const base = path.resolve('edt-download-root')
  assert.equal(isInsideDir(base, path.join(base, 'file.txt')), true)
  assert.equal(isInsideDir(base, `${base}-extra`), false)
  assert.equal(isInsideDir(base, path.resolve(base, '..', 'outside')), false)
  assert.equal(isInsideDir(base, path.join(base, safeName('..\\..\\Windows\\Temp\\x.txt'))), true)
})
