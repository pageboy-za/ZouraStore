import { database } from '../connection'
import { Student, StudentRegistrationRequest } from '@zuora-checkout/shared-types'
import { v4 as uuidv4 } from 'uuid'

export class StudentModel {
  static async create(data: StudentRegistrationRequest): Promise<Student> {
    const studentId = uuidv4()
    const now = new Date()

    await database.run(
      `INSERT INTO students (student_id, email, first_name, last_name, phone, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [studentId, data.email, data.firstName, data.lastName, data.phone, now.toISOString()]
    )

    return {
      studentId,
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone,
      createdAt: now
    }
  }

  static async findByEmail(email: string): Promise<Student | undefined> {
    const row = await database.get<any>(
      'SELECT * FROM students WHERE email = ?',
      [email]
    )

    if (!row) return undefined

    return {
      studentId: row.student_id,
      email: row.email,
      firstName: row.first_name,
      lastName: row.last_name,
      phone: row.phone,
      createdAt: new Date(row.created_at)
    }
  }

  static async findById(studentId: string): Promise<Student | undefined> {
    const row = await database.get<any>(
      'SELECT * FROM students WHERE student_id = ?',
      [studentId]
    )

    if (!row) return undefined

    return {
      studentId: row.student_id,
      email: row.email,
      firstName: row.first_name,
      lastName: row.last_name,
      phone: row.phone,
      createdAt: new Date(row.created_at)
    }
  }
}