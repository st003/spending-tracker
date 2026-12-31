import log from 'electron-log/main.js'
import sqlite3 from 'sqlite3'

import { DB } from '../db/index.js'

import type { PaymentDB } from '../db/types.js'

/**
 * Takes an ISO 8601 string formatted as YYYY-MM and returns an array with two
 * ISO date strings. The first being the first day of the month, and second being the first
 * day of the following month. Example:
 *
 * '2025-05' => ['2025-05-01', '2025-06-01']
 *
 * @param isoYYYYMM An ISO 8601 formatted date string containing only year and month. YYYY-MM
 * @returns An array with two ISO Date strings
 */
function getMonthRange(isoYYYYMM: string): string[] {

  const currentMonth = new Date(isoYYYYMM)
  const thisMonth = currentMonth.toISOString().slice(0, 10)

  let nextMonth: string
  if (currentMonth.getUTCMonth() == 11) {
    currentMonth.setUTCFullYear(currentMonth.getUTCFullYear() + 1)
    currentMonth.setUTCMonth(0)
    nextMonth = currentMonth.toISOString().slice(0, 10)
  } else {
    currentMonth.setUTCMonth(currentMonth.getUTCMonth() + 1)
    nextMonth = currentMonth.toISOString().slice(0, 10)
  }

  return [thisMonth, nextMonth]
}

type PaymentCategoryDB = PaymentDB & {
  category_name: string
}

/**
 * Returns the all payments for a given month
 *
 * @param month An ISO 8601 date string formatted as YYYY-MM
 * @returns An array of Expense objects
 */
export function getPaymentsForMonth(month: string): Promise<Payment[]> {
  return new Promise((resolve, reject) => {

    const db = new sqlite3.Database(DB, error => {
      if (error) reject(error)
    })

    const sql = `
      SELECT
        p.id,
        p.payment_date,
        p.amount,
        p.description,
        p.category_id,
        c.name AS category_name
      FROM Payments p
      JOIN Categories c ON c.id = p.category_id
      WHERE p.payment_date >= ?
      AND p.payment_date < ?
    `

    const params = getMonthRange(month)

    db.all(sql, params, (error, rows: PaymentCategoryDB[]) => {

      if (error) {
        db.close()
        reject(error)

      } else {
        const payments: Payment[] = rows.map(row => ({
          id: row.id,
          date: new Date(row.payment_date),
          amount: row.amount,
          description: row.description,
          category: {
            id: row.category_id,
            name: row.category_name,
          }
        }))

        db.close()
        resolve(payments)
      }
    })
  })
}

/**
 * Returns the all payments for a given month who's amount is negative
 *
 * @param month An ISO 8601 date string formatted as YYYY-MM
 * @returns An array of Expense objects
 */
export function getExpensesForMonth(month: string): Promise<Payment[]> {
  return new Promise((resolve, reject) => {

    const db = new sqlite3.Database(DB, error => {
      if (error) reject(error)
    })

    const sql = `
      SELECT
        p.id,
        p.payment_date,
        p.amount,
        P.description,
        p.category_id,
        c.name AS category_name
      FROM Payments p
      JOIN Categories c ON c.id = p.category_id
      WHERE p.amount < 0
      AND p.payment_date >= ?
      AND p.payment_date < ?
    `

    const params = getMonthRange(month)

    db.all(sql, params, (error, rows: PaymentCategoryDB[]) => {

      if (error) {
        db.close()
        reject(error)

      } else {
        const expenses: Payment[] = rows.map(row => ({
          id: row.id,
          date: new Date(row.payment_date),
          amount: row.amount,
          description: row.description,
          category: {
            id: row.category_id,
            name: row.category_name
          }
        }))

        db.close()
        resolve(expenses)
      }
    })
  })
}

/**
 * Retrieves a single Payment by the id
 *
 * @param id The id of the desired Payment
 */
export function getPayment(id: number): Promise<Payment> {
  return new Promise((resolve, reject) => {

    const db = new sqlite3.Database(DB, error => {
      if (error) reject(error)
    })

    const sql = `
      SELECT
        p.id,
        p.payment_date,
        p.amount,
        P.description,
        p.category_id,
        c.name AS category_name
      FROM Payments p
      JOIN Categories c ON c.id = p.category_id
      WHERE p.payment_id = ?
    `

    const params = [id]

    db.get(sql, params, (error, row: PaymentCategoryDB) => {
      db.close()

      if (error) {
        reject(error)

      } else if (!row) {
        reject(new Error(`Payment with id ${id} could not be found`))

      } else {
        const payment: Payment = {
          id: row.id,
          date: new Date(row.payment_date),
          amount: row.amount,
          description: row.description,
          category: {
            id: row.category_id,
            name: row.category_name
          }
        }
        resolve(payment)
      }
    })
  })
}

type DeepPartial<T> = T extends object
  ? { [P in keyof T]?: DeepPartial<T[P]> }
  : T;

type PaymentDiff = DeepPartial<Payment>
type CategoryDiff = Partial<Category>

/**
 * Compares two Payments and returns an object containing the fields which are different
 * in the second object.
 *
 * @param a An instance of a Payment
 * @param b A second instance of a Payment
 * @returns A parial Payment object containing only the fields which are different in the second object
 */
export function getPaymentDiff(a: Payment, b: Payment): PaymentDiff {
  const diff: PaymentDiff = {}

  // warning! smooth-brained code incoming. I tried getting this to be dynamic but dates and nested
  // objects proved to be a challenge. If the Payment object get's more complicated or I want to diff
  // other objects I will revisit. But for now, this is simple and type-safe.
  if (a.id !== b.id)                         diff.id          = b.id
  if (a.date.getTime() !== b.date.getTime()) diff.date        = b.date
  if (a.amount !== b.amount)                 diff.amount      = b.amount
  if (a.description !== b.description)       diff.description = b.description

  const category: CategoryDiff = {}
  if (a.category.id !== b.category.id)       category.id      = b.category.id
  if (a.category.name !== b.category.name)   category.name    = b.category.name

  if (category.id || category.name) diff.category = category

  return diff
}

/**
 * Updates the given Payment in the database with the values provided
 *
 * @param p An instance of a Payment
 */
export function updatePayment(p: Payment): Promise<void> {
  return new Promise(async (resolve, reject) => {

    let before: Payment
    try {
      before = await getPayment(p.id)
    } catch (error) {
      reject(error)
    }

    const db = new sqlite3.Database(DB, error => {
      if (error) reject(error)
    })

    const sql = `
      UPDATE Payments SET
        payment_date = ?,
        amount = ?,
        description = ?,
        category_id = ?
      WHERE payment_id = ?
    `

    // TODO: verify payment_date is not modified by to ui timezone
    const params = [p.date, p.amount, p.description, p.category.id, p.id]

    db.run(sql, params, (error) => {
      db.close()
      if (error) {
        reject(error)

      } else {
        // log changes for auditing
        const diff = getPaymentDiff(before, p)
        let log: string = '\n\n'
        for (const key of Object.keys(diff)) {
          const typedKey = key as keyof Payment
          log += `${typedKey} changed from ${before[typedKey]} to ${p[typedKey]} for Payment with id: ${p.id}'n`
        }
        log += '\n'

        resolve()
      }
    })
  })
}
