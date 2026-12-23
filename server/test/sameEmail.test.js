const { test } = require('node:test')
const assert = require('node:assert/strict')
const sameEmail = require('../utils/sameEmail')

test('sameEmail ignores case and spaces', () => {
  assert.equal(sameEmail(' Owner@Example.com ', 'owner@example.com'), true)
})

test('sameEmail rejects other or missing emails', () => {
  assert.equal(sameEmail('other@example.com', 'owner@example.com'), false)
  assert.equal(sameEmail('owner@example.co', 'owner@example.com'), false)
  assert.equal(sameEmail(undefined, 'owner@example.com'), false)
  assert.equal(sameEmail(['owner@example.com'], 'owner@example.com'), false)
})

test('sameEmail never matches when no email is expected', () => {
  assert.equal(sameEmail('', ''), false)
  assert.equal(sameEmail('a@b.c', undefined), false)
})
