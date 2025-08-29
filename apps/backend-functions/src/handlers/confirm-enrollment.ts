import { Request, Response } from 'express'
import { EnrollmentModel, StudentModel } from '@zuora-checkout/database'

export const confirmEnrollmentHandler = async (req: Request, res: Response) => {
  try {
    const { enrollmentId } = req.body

    if (!enrollmentId) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'enrollmentId is required'
      })
    }

    // Get enrollment details
    const enrollment = await EnrollmentModel.findById(enrollmentId)
    if (!enrollment) {
      return res.status(404).json({
        error: 'Enrollment not found',
        message: 'No enrollment found with the provided ID'
      })
    }

    // Get student details
    const student = await StudentModel.findById(enrollment.studentId)
    if (!student) {
      return res.status(404).json({
        error: 'Student not found',
        message: 'No student found for this enrollment'
      })
    }

    // In production, this would:
    // 1. Send confirmation email
    // 2. Create course access credentials
    // 3. Update any learning management system
    // 4. Generate receipt
    
    console.log(`Enrollment confirmed for student ${student.email}`)

    res.json({
      success: true,
      enrollment,
      student,
      message: 'Enrollment confirmed successfully',
      nextSteps: [
        'You will receive a confirmation email within 5 minutes',
        'Course materials will be available 7 days before the start date',
        'Look out for an email from your course instructor with joining instructions'
      ]
    })

  } catch (error) {
    console.error('Enrollment confirmation error:', error)
    res.status(500).json({
      error: 'Enrollment confirmation failed',
      message: 'Unable to confirm enrollment at this time'
    })
  }
}