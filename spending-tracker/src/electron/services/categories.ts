import sqlite3 from 'sqlite3'

import { DB } from '../db/index.js'

import type { CategoryDB } from '../db/types.js'

/**
 * Returns all categories
 *
 * @returns An array of Category objects
 */
export function getAllCategories(): Promise<Category[]> {
  return new Promise((resolve, reject) => {

    const db = new sqlite3.Database(DB, error => {
      if (error) reject(error)
    })

    const sql = 'SELECT id, name FROM Categories ORDER BY name ASC'

    db.all(sql, (error, rows: CategoryDB[]) => {

      if (error) {
        db.close()
        reject(error)

      } else {
        const categories: Category[] = rows.map(row => ({
          id: row.id,
          name: row.name
        }))

        db.close()
        resolve(categories)
      }
    })
  })
}
