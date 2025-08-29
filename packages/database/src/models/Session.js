"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionModel = void 0;
const connection_1 = require("../connection");
class SessionModel {
    static async findBySessionId(sessionId) {
        return await connection_1.database.get('SELECT * FROM sessions WHERE session_id = ?', [sessionId]);
    }
    static async findByCourseId(courseId) {
        return await connection_1.database.all('SELECT * FROM sessions WHERE course_id = ? ORDER BY start_date', [courseId]);
    }
    static async incrementEnrollment(sessionId) {
        await connection_1.database.run(`UPDATE sessions 
       SET current_enrollments = current_enrollments + 1,
           status = CASE 
             WHEN current_enrollments + 1 >= max_students THEN 'full'
             ELSE status
           END
       WHERE session_id = ?`, [sessionId]);
    }
    static async decrementEnrollment(sessionId) {
        await connection_1.database.run(`UPDATE sessions 
       SET current_enrollments = CASE
             WHEN current_enrollments > 0 THEN current_enrollments - 1
             ELSE 0
           END,
           status = CASE 
             WHEN current_enrollments - 1 < max_students THEN 'open'
             ELSE status
           END
       WHERE session_id = ?`, [sessionId]);
    }
    static async getAvailability(sessionId) {
        const session = await this.findBySessionId(sessionId);
        if (!session)
            return 0;
        return Math.max(0, session.max_students - session.current_enrollments);
    }
}
exports.SessionModel = SessionModel;
