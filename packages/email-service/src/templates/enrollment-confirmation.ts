import { EmailTemplate, EmailData } from '../providers/email-provider'
import Handlebars from 'handlebars'

const enrollmentConfirmationHtml = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Enrollment Confirmation</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #2c5aa0; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
        .success-icon { font-size: 48px; color: #28a745; text-align: center; margin-bottom: 20px; }
        .course-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #2c5aa0; }
        .payment-summary { background: #e8f4fd; padding: 15px; border-radius: 8px; margin: 20px 0; }
        .next-steps { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .next-steps ul { padding-left: 20px; }
        .next-steps li { margin-bottom: 8px; }
        .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 14px; }
        .button { display: inline-block; background: #2c5aa0; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 10px 0; }
        .reference { font-family: monospace; background: #f0f0f0; padding: 4px 8px; border-radius: 4px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>🎉 Enrollment Confirmed!</h1>
        <p>Welcome to {{course.title}}</p>
    </div>
    
    <div class="content">
        <div class="success-icon">✓</div>
        
        <h2>Hi {{student.firstName}},</h2>
        <p>Congratulations! Your enrollment has been successfully confirmed. We're excited to have you join us on this learning journey.</p>
        
        <div class="course-details">
            <h3>📚 Course Details</h3>
            <p><strong>Course:</strong> {{course.title}}</p>
            <p><strong>Duration:</strong> {{course.description}}</p>
            {{#if sessionDetails}}
            <p><strong>Start Date:</strong> {{formatDate sessionDetails.startDate}}</p>
            <p><strong>End Date:</strong> {{formatDate sessionDetails.endDate}}</p>
            <p><strong>Session ID:</strong> <span class="reference">{{sessionDetails.sessionId}}</span></p>
            {{/if}}
        </div>

        {{#if paymentDetails}}
        <div class="payment-summary">
            <h3>💳 Payment Summary</h3>
            <p><strong>Amount Paid:</strong> £{{paymentDetails.amount}}</p>
            <p><strong>Payment ID:</strong> <span class="reference">{{paymentDetails.paymentId}}</span></p>
            <p><strong>Invoice Number:</strong> <span class="reference">{{paymentDetails.invoiceNumber}}</span></p>
        </div>
        {{/if}}

        <div class="next-steps">
            <h3>📋 What's Next?</h3>
            <ul>
                <li><strong>Course Materials:</strong> You'll receive access details 7 days before the start date</li>
                <li><strong>Instructor Contact:</strong> Your course instructor will email you with joining instructions</li>
                <li><strong>Pre-Course Preparation:</strong> Look out for any pre-reading materials</li>
                <li><strong>Technical Setup:</strong> Ensure you have a reliable internet connection and quiet study space</li>
                <li><strong>Questions?</strong> Contact our support team anytime</li>
            </ul>
        </div>

        <div style="text-align: center; margin: 30px 0;">
            <a href="mailto:support@example.com" class="button">Contact Support</a>
        </div>

        {{#if enrollment}}
        <div style="margin-top: 30px; padding: 15px; background: #fff; border-radius: 8px; font-size: 14px; color: #666;">
            <p><strong>Enrollment Reference:</strong> <span class="reference">{{enrollment.enrollmentId}}</span></p>
            <p><strong>Enrollment Date:</strong> {{formatDate enrollment.createdAt}}</p>
        </div>
        {{/if}}
    </div>

    <div class="footer">
        <p>Thank you for choosing our professional development programs!</p>
        <p>If you have any questions, please don't hesitate to contact us at <a href="mailto:support@example.com">support@example.com</a></p>
        <p>&copy; 2025 Professional Courses. All rights reserved.</p>
    </div>
</body>
</html>
`

const enrollmentConfirmationText = `
ENROLLMENT CONFIRMED!

Hi {{student.firstName}},

Congratulations! Your enrollment has been successfully confirmed for {{course.title}}.

COURSE DETAILS:
- Course: {{course.title}}
- Description: {{course.description}}
{{#if sessionDetails}}
- Start Date: {{formatDate sessionDetails.startDate}}
- End Date: {{formatDate sessionDetails.endDate}}
- Session ID: {{sessionDetails.sessionId}}
{{/if}}

{{#if paymentDetails}}
PAYMENT SUMMARY:
- Amount Paid: £{{paymentDetails.amount}}
- Payment ID: {{paymentDetails.paymentId}}
- Invoice Number: {{paymentDetails.invoiceNumber}}
{{/if}}

WHAT'S NEXT:
1. Course materials will be available 7 days before the start date
2. Your instructor will email you with joining instructions
3. Look out for any pre-reading materials
4. Ensure you have reliable internet and a quiet study space
5. Contact support@example.com if you have any questions

{{#if enrollment}}
Enrollment Reference: {{enrollment.enrollmentId}}
Enrollment Date: {{formatDate enrollment.createdAt}}
{{/if}}

Thank you for choosing our professional development programs!

Support: support@example.com
© 2025 Professional Courses. All rights reserved.
`

// Register Handlebars helpers
Handlebars.registerHelper('formatDate', function(dateString: string) {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-GB', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
})

export function createEnrollmentConfirmationEmail(data: EmailData): EmailTemplate {
  const htmlTemplate = Handlebars.compile(enrollmentConfirmationHtml)
  const textTemplate = Handlebars.compile(enrollmentConfirmationText)
  
  return {
    subject: `Enrollment Confirmed: ${data.course?.title || 'Your Course'}`,
    html: htmlTemplate(data),
    text: textTemplate(data)
  }
}