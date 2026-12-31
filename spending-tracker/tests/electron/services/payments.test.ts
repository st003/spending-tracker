import { expect, test } from 'vitest'

import { getPaymentDiff } from '../../../src/electron/services/payments.ts'

test('getPaymentDiff - single field success', () => {

  const before = {
    id: 1,
    date: new Date('2026-01-01 00:00:00'),
    amount: 50,
    description: 'test',
    category: {
      id: 1,
      name: 'Category 1'
    }
  }

  const after = {
    id: 1,
    date: new Date('2026-01-01 00:00:00'),
    amount: 100,
    description: 'test',
    category: {
      id: 1,
      name: 'Category 1'
    }
  }

  expect(getPaymentDiff(before, after)).toStrictEqual({ amount: 100 })
})

test('getPaymentDiff - all fields success', () => {

  const before = {
    id: 1,
    date: new Date('2026-01-01 00:00:00'),
    amount: 50,
    description: 'test 1',
    category: {
      id: 1,
      name: 'Category 1'
    }
  }

  const after = {
    id: 2,
    date: new Date('2027-02-02 01:01:01'),
    amount: 100,
    description: 'test 2',
    category: {
      id: 2,
      name: 'Category 2'
    }
  }

  expect(getPaymentDiff(before, after)).toStrictEqual(after)
})