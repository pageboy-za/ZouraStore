"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StudentModel = void 0;
const connection_1 = require("../connection");
const uuid_1 = require("uuid");
class StudentModel {
    static async create(data) {
        const studentId = (0, uuid_1.v4)();
        const now = new Date();
        await connection_1.database.run(`INSERT INTO students (student_id, email, first_name, last_name, phone, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`, [studentId, data.email, data.firstName, data.lastName, data.phone, now.toISOString()]);
        return {
            studentId,
            email: data.email,
            firstName: data.firstName,
            lastName: data.lastName,
            phone: data.phone,
            createdAt: now
        };
    }
    static async findByEmail(email) {
        const row = await connection_1.database.get('SELECT * FROM students WHERE email = ?', [email]);
        if (!row)
            return undefined;
        return {
            studentId: row.student_id,
            email: row.email,
            firstName: row.first_name,
            lastName: row.last_name,
            phone: row.phone,
            createdAt: new Date(row.created_at)
        };
    }
    static async findById(studentId) {
        const row = await connection_1.database.get('SELECT * FROM students WHERE student_id = ?', [studentId]);
        if (!row)
            return undefined;
        return {
            studentId: row.student_id,
            email: row.email,
            firstName: row.first_name,
            lastName: row.last_name,
            phone: row.phone,
            createdAt: new Date(row.created_at)
        };
    }
}
exports.StudentModel = StudentModel;
