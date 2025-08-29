import { Request, Response } from 'express'
import { StudentRegistrationRequest } from '@zuora-checkout/shared-types'
import { StudentModel } from '@zuora-checkout/database'

export const registerStudentHandler = async (req: Request, res: Response) => {
  try {
    const { email, firstName, lastName, phone }: StudentRegistrationRequest = req.body

    if (!email || !firstName || !lastName) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'email, firstName, and lastName are required'
      })
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        error: 'Invalid email format',
        message: 'Please provide a valid email address'
      })
    }

    // Check if student already exists
    const existingStudent = await StudentModel.findByEmail(email)
    if (existingStudent) {
      return res.json({
        studentId: existingStudent.studentId,
        success: true,
        message: 'Student already registered'
      })
    }

    // Create new student
    const student = await StudentModel.create({
      email,
      firstName,
      lastName,
      phone
    })

    console.log('Student registered:', student.studentId)
    
    res.json({
      studentId: student.studentId,
      success: true,
      student
    })

  } catch (error) {
    console.error('Student registration error:', error)
    res.status(500).json({
      error: 'Registration failed',
      message: 'Unable to register student at this time'
    })
  }
}