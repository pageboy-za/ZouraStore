import { database } from '../connection'

interface SessionRow {
  session_id: string
  course_id: string
  start_date: string
  end_date: string
  max_students: number
  current_enrollments: number
  status: string
  created_at: string
}

export class SessionModel {
  static async findBySessionId(sessionId: string): Promise<SessionRow | undefined> {
    return await database.get<SessionRow>(
      'SELECT * FROM sessions WHERE session_id = ?',
      [sessionId]
    )
  }

  static async findByCourseId(courseId: string): Promise<SessionRow[]> {
    return await database.all<SessionRow>(
      'SELECT * FROM sessions WHERE course_id = ? ORDER BY start_date',
      [courseId]
    )
  }

  static async incrementEnrollment(sessionId: string): Promise<void> {
    await database.run(
      `UPDATE sessions 
       SET current_enrollments = current_enrollments + 1,
           status = CASE 
             WHEN current_enrollments + 1 >= max_students THEN 'full'
             ELSE status
           END
       WHERE session_id = ?`,
      [sessionId]
    )
  }

  static async decrementEnrollment(sessionId: string): Promise<void> {
    await database.run(
      `UPDATE sessions 
       SET current_enrollments = CASE
             WHEN current_enrollments > 0 THEN current_enrollments - 1
             ELSE 0
           END,
           status = CASE 
             WHEN current_enrollments - 1 < max_students THEN 'open'
             ELSE status
           END
       WHERE session_id = ?`,
      [sessionId]
    )
  }

  static async getAvailability(sessionId: string): Promise<number> {
    const session = await this.findBySessionId(sessionId)
    if (!session) return 0
    return Math.max(0, session.max_students - session.current_enrollments)
  }
}