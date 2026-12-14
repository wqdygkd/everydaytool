/* eslint-disable test/no-import-node-test -- Node 内置 test runner */
import assert from 'node:assert/strict'
import path from 'node:path'
import test from 'node:test'
import { zipEntryEscapes } from '../backend/utils/zip.ts'

const dest = path.resolve('edt-unzip-root')

test('普通条目留在解压目录内', () => {
  assert.equal(zipEntryEscapes(dest, 'ok.txt'), false)
  assert.equal(zipEntryEscapes(dest, 'dir/file.txt'), false)
})

test('..、绝对路径和盘符会被拒绝', () => {
  assert.equal(zipEntryEscapes(dest, '../etc/passwd'), true)
  assert.equal(zipEntryEscapes(dest, '..\\Windows\\Temp\\x.txt'), true)
  assert.equal(zipEntryEscapes(dest, '/etc/passwd'), true)
  assert.equal(zipEntryEscapes(dest, 'C:/Windows/Temp/x.txt'), true)
})
