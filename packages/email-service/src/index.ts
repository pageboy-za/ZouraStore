export { EmailProvider, EmailConfig, EmailTemplate, EmailData } from './providers/email-provider'
export { createEmailProvider, SMTPProvider, ConsoleProvider } from './providers/email-provider'
export { createEnrollmentConfirmationEmail } from './templates/enrollment-confirmation'
export { createPaymentReceiptEmail } from './templates/payment-receipt'