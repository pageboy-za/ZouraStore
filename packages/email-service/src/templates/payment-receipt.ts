import { EmailTemplate, EmailData } from '../providers/email-provider'
import Handlebars from 'handlebars'

const paymentReceiptHtml = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Payment Receipt</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #28a745; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
        .receipt-icon { font-size: 48px; color: #28a745; text-align: center; margin-bottom: 20px; }
        .receipt-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .amount { font-size: 24px; font-weight: bold; color: #28a745; text-align: center; margin: 20px 0; }
        .breakdown { background: #e8f4fd; padding: 15px; border-radius: 8px; margin: 20px 0; }
        .breakdown table { width: 100%; border-collapse: collapse; }
        .breakdown td { padding: 8px 0; border-bottom: 1px solid #ddd; }
        .breakdown .total { font-weight: bold; font-size: 18px; border-top: 2px solid #2c5aa0; padding-top: 12px; }
        .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 14px; }
        .reference { font-family: monospace; background: #f0f0f0; padding: 4px 8px; border-radius: 4px; }
        .button { display: inline-block; background: #2c5aa0; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 10px 0; }
    </style>
</head>
<body>
    <div class="header">
        <h1>💳 Payment Receipt</h1>
        <p>Transaction Confirmation</p>
    </div>
    
    <div class="content">
        <div class="receipt-icon">🧾</div>
        
        <h2>Hi {{student.firstName}},</h2>
        <p>Thank you for your payment! Your transaction has been processed successfully.</p>
        
        <div class="amount">
            £{{paymentDetails.amount}}
        </div>

        <div class="receipt-details">
            <h3>📋 Transaction Details</h3>
            <table style="width: 100%; border-collapse: collapse;">
                <tr>
                    <td><strong>Payment ID:</strong></td>
                    <td><span class="reference">{{paymentDetails.paymentId}}</span></td>
                </tr>
                <tr>
                    <td><strong>Invoice Number:</strong></td>
                    <td><span class="reference">{{paymentDetails.invoiceNumber}}</span></td>
                </tr>
                <tr>
                    <td><strong>Transaction Date:</strong></td>
                    <td>{{formatDateTime "now"}}</td>
                </tr>
                <tr>
                    <td><strong>Payment Method:</strong></td>
                    <td>Credit Card</td>
                </tr>
                <tr>
                    <td><strong>Currency:</strong></td>
                    <td>{{paymentDetails.currency}}</td>
                </tr>
            </table>
        </div>

        <div class="breakdown">
            <h3>💰 Payment Breakdown</h3>
            <table>
                <tr>
                    <td>Course Fee:</td>
                    <td style="text-align: right;">£2,499.00</td>
                </tr>
                <tr>
                    <td>Tax (20%):</td>
                    <td style="text-align: right;">£499.80</td>
                </tr>
                <tr class="total">
                    <td>Total Paid:</td>
                    <td style="text-align: right;">£{{paymentDetails.amount}}</td>
                </tr>
            </table>
        </div>

        {{#if course}}
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #28a745;">
            <h3>📚 Course Information</h3>
            <p><strong>Course:</strong> {{course.title}}</p>
            {{#if sessionDetails}}
            <p><strong>Session:</strong> {{sessionDetails.sessionId}}</p>
            <p><strong>Start Date:</strong> {{formatDate sessionDetails.startDate}}</p>
            {{/if}}
        </div>
        {{/if}}

        <div style="background: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ffc107;">
            <h4>📄 Important Notes:</h4>
            <ul style="margin: 10px 0; padding-left: 20px;">
                <li>Keep this receipt for your records</li>
                <li>You will receive a separate enrollment confirmation email</li>
                <li>Contact support if you have any questions about this transaction</li>
                <li>Refund requests must be made within 14 days of purchase</li>
            </ul>
        </div>

        <div style="text-align: center; margin: 30px 0;">
            <a href="mailto:support@example.com?subject=Payment Receipt {{paymentDetails.paymentId}}" class="button">Contact Support</a>
        </div>
    </div>

    <div class="footer">
        <p>This is an automated receipt. Please do not reply to this email.</p>
        <p>For support inquiries, contact us at <a href="mailto:support@example.com">support@example.com</a></p>
        <p>&copy; 2025 Professional Courses. All rights reserved.</p>
    </div>
</body>
</html>
`

const paymentReceiptText = `
PAYMENT RECEIPT

Hi {{student.firstName}},

Thank you for your payment! Your transaction has been processed successfully.

AMOUNT PAID: £{{paymentDetails.amount}}

TRANSACTION DETAILS:
- Payment ID: {{paymentDetails.paymentId}}
- Invoice Number: {{paymentDetails.invoiceNumber}}
- Transaction Date: {{formatDateTime "now"}}
- Payment Method: Credit Card
- Currency: {{paymentDetails.currency}}

PAYMENT BREAKDOWN:
- Course Fee: £2,499.00
- Tax (20%): £499.80
- Total Paid: £{{paymentDetails.amount}}

{{#if course}}
COURSE INFORMATION:
- Course: {{course.title}}
{{#if sessionDetails}}
- Session: {{sessionDetails.sessionId}}
- Start Date: {{formatDate sessionDetails.startDate}}
{{/if}}
{{/if}}

IMPORTANT NOTES:
• Keep this receipt for your records
• You will receive a separate enrollment confirmation email
• Contact support if you have any questions about this transaction
• Refund requests must be made within 14 days of purchase

This is an automated receipt. Please do not reply to this email.
For support: support@example.com

© 2025 Professional Courses. All rights reserved.
`

// Register additional Handlebars helpers
Handlebars.registerHelper('formatDateTime', function(input: string) {
  const date = input === 'now' ? new Date() : new Date(input)
  return date.toLocaleString('en-GB', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
})

export function createPaymentReceiptEmail(data: EmailData): EmailTemplate {
  const htmlTemplate = Handlebars.compile(paymentReceiptHtml)
  const textTemplate = Handlebars.compile(paymentReceiptText)
  
  return {
    subject: `Payment Receipt - £${data.paymentDetails?.amount || '0'} (${data.paymentDetails?.invoiceNumber || 'N/A'})`,
    html: htmlTemplate(data),
    text: textTemplate(data)
  }
}