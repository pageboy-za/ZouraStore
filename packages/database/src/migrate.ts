import { database } from './connection'
import fs from 'fs'
import path from 'path'

async function runMigrations() {
  try {
    console.log('Running database migrations...')
    
    // Check both dist and src directories for migrations
    let migrationsDir = path.join(__dirname, 'migrations')
    if (!fs.existsSync(migrationsDir)) {
      migrationsDir = path.join(__dirname, '..', 'src', 'migrations')
    }
    
    if (!fs.existsSync(migrationsDir)) {
      throw new Error('Migrations directory not found')
    }
    
    console.log('Using migrations directory:', migrationsDir)
    const migrationFiles = fs.readdirSync(migrationsDir)
      .filter(file => file.endsWith('.sql'))
      .sort()

    for (const file of migrationFiles) {
      console.log(`Running migration: ${file}`)
      const migrationPath = path.join(migrationsDir, file)
      const sql = fs.readFileSync(migrationPath, 'utf8')
      
      // Split by semicolon and run each statement
      const statements = sql.split(';').filter(stmt => stmt.trim())
      
      for (const statement of statements) {
        if (statement.trim()) {
          await database.run(statement.trim())
        }
      }
      
      console.log(`✓ Migration ${file} completed`)
    }
    
    console.log('All migrations completed successfully!')
  } catch (error) {
    console.error('Migration failed:', error)
    process.exit(1)
  } finally {
    await database.close()
  }
}

runMigrations()