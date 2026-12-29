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
        P.id,
        P.description,
        P.amount,
        P.payment_date,
        C.name AS category_name
      FROM Payments P
      JOIN Categories C ON C.id = P.category_id
      WHERE P.payment_date >= ?
      AND P.payment_date < ?
    `

    const params = getMonthRange(month)

    db.all(sql, params, (error, rows: PaymentDB[]) => {

      if (error) {
        db.close()
        reject(error)

      } else {
        const payments: Payment[] = rows.map(row => ({
          id: row.id,
          description: row.description,
          category: row.category_name,
          amount: row.amount,
          date: new Date(row.payment_date)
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
        P.id,
        P.description,
        P.amount,
        P.payment_date,
        C.name AS category_name
      FROM Payments P
      JOIN Categories C ON C.id = P.category_id
      WHERE P.amount < 0
      AND P.payment_date >= ?
      AND P.payment_date < ?
    `

    const params = getMonthRange(month)

    db.all(sql, params, (error, rows: PaymentDB[]) => {

      if (error) {
        db.close()
        reject(error)

      } else {
        const expenses: Payment[] = rows.map(row => ({
          id: row.id,
          description: row.description,
          category: row.category_name,
          amount: row.amount,
          date: new Date(row.payment_date)
        }))

        db.close()
        resolve(expenses)
      }
    })
  })
}

export function updatePayment(payment: Payment): Promise<void> {
  return new Promise((resolve, reject) => {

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
    // TODO: verify payment_date is not modified due to ui timezone
    // TODO: commit the update

    db.close()
    resolve()
  })
}