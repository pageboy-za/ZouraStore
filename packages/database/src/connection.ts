import sqlite3 from 'sqlite3'
import path from 'path'
import fs from 'fs'

const DATABASE_PATH = process.env.DATABASE_URL || path.join(process.cwd(), '../../data/checkout.db')

export class Database {
  private db: sqlite3.Database | null = null

  async connect(): Promise<sqlite3.Database> {
    if (this.db) {
      return this.db
    }

    // Ensure the data directory exists
    const dbDir = path.dirname(DATABASE_PATH)
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true })
    }

    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(DATABASE_PATH, (err) => {
        if (err) {
          console.error('Error opening database:', err)
          reject(err)
        } else {
          console.log('Connected to SQLite database:', DATABASE_PATH)
          resolve(this.db!)
        }
      })
    })
  }

  async close(): Promise<void> {
    if (!this.db) return

    return new Promise((resolve, reject) => {
      this.db!.close((err) => {
        if (err) {
          console.error('Error closing database:', err)
          reject(err)
        } else {
          console.log('Database connection closed.')
          this.db = null
          resolve()
        }
      })
    })
  }

  async run(sql: string, params: any[] = []): Promise<sqlite3.RunResult> {
    const db = await this.connect()
    
    return new Promise((resolve, reject) => {
      db.run(sql, params, function(err) {
        if (err) {
          console.error('Error executing SQL:', err)
          reject(err)
        } else {
          resolve(this)
        }
      })
    })
  }

  async get<T>(sql: string, params: any[] = []): Promise<T | undefined> {
    const db = await this.connect()
    
    return new Promise((resolve, reject) => {
      db.get(sql, params, (err, row) => {
        if (err) {
          console.error('Error executing SQL:', err)
          reject(err)
        } else {
          resolve(row as T)
        }
      })
    })
  }

  async all<T>(sql: string, params: any[] = []): Promise<T[]> {
    const db = await this.connect()
    
    return new Promise((resolve, reject) => {
      db.all(sql, params, (err, rows) => {
        if (err) {
          console.error('Error executing SQL:', err)
          reject(err)
        } else {
          resolve(rows as T[])
        }
      })
    })
  }
}

export const database = new Database()