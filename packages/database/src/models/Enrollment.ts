import { database } from '../connection'
import { Enrollment } from '@zuora-checkout/shared-types'
import { v4 as uuidv4 } from 'uuid'

interface EnrollmentCreate {
  studentId: string
  courseId: string
  sessionId: string
  pricePaid: number
  taxAmount: number
  totalAmount: number
  zuoraSubscriptionId?: string
}

export class EnrollmentModel {
  static async create(data: EnrollmentCreate): Promise<Enrollment> {
    const enrollmentId = uuidv4()
    const now = new Date()

    await database.run(
      `INSERT INTO enrollments (
        enrollment_id, student_id, course_id, session_id, 
        zuora_subscription_id, status, price_paid, tax_amount, 
        total_amount, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        enrollmentId, data.studentId, data.courseId, data.sessionId,
        data.zuoraSubscriptionId, 'pending', data.pricePaid, data.taxAmount,
        data.totalAmount, now.toISOString(), now.toISOString()
      ]
    )

    return {
      enrollmentId,
      studentId: data.studentId,
      courseId: data.courseId,
      sessionId: data.sessionId,
      zuoraSubscriptionId: data.zuoraSubscriptionId,
      status: 'pending',
      pricePaid: data.pricePaid,
      taxAmount: data.taxAmount,
      totalAmount: data.totalAmount,
      createdAt: now,
      updatedAt: now
    }
  }

  static async updateStatus(
    enrollmentId: string, 
    status: 'pending' | 'confirmed' | 'cancelled',
    zuoraSubscriptionId?: string
  ): Promise<void> {
    const now = new Date()
    
    if (zuoraSubscriptionId) {
      await database.run(
        `UPDATE enrollments 
         SET status = ?, zuora_subscription_id = ?, updated_at = ? 
         WHERE enrollment_id = ?`,
        [status, zuoraSubscriptionId, now.toISOString(), enrollmentId]
      )
    } else {
      await database.run(
        `UPDATE enrollments 
         SET status = ?, updated_at = ? 
         WHERE enrollment_id = ?`,
        [status, now.toISOString(), enrollmentId]
      )
    }
  }

  static async findById(enrollmentId: string): Promise<Enrollment | undefined> {
    const row = await database.get<any>(
      'SELECT * FROM enrollments WHERE enrollment_id = ?',
      [enrollmentId]
    )

    if (!row) return undefined

    return {
      enrollmentId: row.enrollment_id,
      studentId: row.student_id,
      courseId: row.course_id,
      sessionId: row.session_id,
      zuoraSubscriptionId: row.zuora_subscription_id,
      status: row.status as 'pending' | 'confirmed' | 'cancelled',
      pricePaid: row.price_paid,
      taxAmount: row.tax_amount,
      totalAmount: row.total_amount,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    }
  }

  static async findByStudentId(studentId: string): Promise<Enrollment[]> {
    const rows = await database.all<any>(
      'SELECT * FROM enrollments WHERE student_id = ? ORDER BY created_at DESC',
      [studentId]
    )

    return rows.map(row => ({
      enrollmentId: row.enrollment_id,
      studentId: row.student_id,
      courseId: row.course_id,
      sessionId: row.session_id,
      zuoraSubscriptionId: row.zuora_subscription_id,
      status: row.status as 'pending' | 'confirmed' | 'cancelled',
      pricePaid: row.price_paid,
      taxAmount: row.tax_amount,
      totalAmount: row.total_amount,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    }))
  }
}