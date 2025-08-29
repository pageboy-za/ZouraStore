import nodemailer from 'nodemailer'
import { Student, Course, Enrollment } from '@zuora-checkout/shared-types'

export interface EmailConfig {
  provider: 'smtp' | 'sendgrid' | 'console' // console for development
  smtp?: {
    host: string
    port: number
    secure: boolean
    auth: {
      user: string
      pass: string
    }
  }
  sendgrid?: {
    apiKey: string
  }
  from: {
    name: string
    email: string
  }
}

export interface EmailTemplate {
  subject: string
  html: string
  text?: string
}

export interface EmailData {
  student: Student
  course?: Course
  enrollment?: Enrollment
  paymentDetails?: {
    amount: number
    currency: string
    invoiceNumber: string
    paymentId: string
  }
  sessionDetails?: {
    startDate: string
    endDate: string
    sessionId: string
  }
}

export abstract class EmailProvider {
  constructor(protected config: EmailConfig) {}

  abstract sendEmail(
    to: string,
    subject: string,
    html: string,
    text?: string
  ): Promise<{ success: boolean; messageId?: string; error?: string }>

  async sendTemplatedEmail(
    to: string,
    template: EmailTemplate,
    data: EmailData
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    return this.sendEmail(to, template.subject, template.html, template.text)
  }
}

export class SMTPProvider extends EmailProvider {
  private transporter: nodemailer.Transporter

  constructor(config: EmailConfig) {
    super(config)
    
    if (!config.smtp) {
      throw new Error('SMTP configuration is required for SMTP provider')
    }

    this.transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.secure,
      auth: config.smtp.auth
    })
  }

  async sendEmail(
    to: string,
    subject: string,
    html: string,
    text?: string
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      const result = await this.transporter.sendMail({
        from: `"${this.config.from.name}" <${this.config.from.email}>`,
        to,
        subject,
        html,
        text
      })

      return {
        success: true,
        messageId: result.messageId
      }
    } catch (error: any) {
      console.error('SMTP email sending failed:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }
}

export class ConsoleProvider extends EmailProvider {
  async sendEmail(
    to: string,
    subject: string,
    html: string,
    text?: string
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    const messageId = `console-${Date.now()}`
    
    console.log('\n=== EMAIL SENT (Console Mode) ===')
    console.log(`From: ${this.config.from.name} <${this.config.from.email}>`)
    console.log(`To: ${to}`)
    console.log(`Subject: ${subject}`)
    console.log('--- HTML Content ---')
    console.log(html)
    if (text) {
      console.log('--- Text Content ---')
      console.log(text)
    }
    console.log('=== END EMAIL ===\n')

    return {
      success: true,
      messageId
    }
  }
}

export function createEmailProvider(config: EmailConfig): EmailProvider {
  switch (config.provider) {
    case 'smtp':
      return new SMTPProvider(config)
    case 'console':
      return new ConsoleProvider(config)
    default:
      throw new Error(`Unsupported email provider: ${config.provider}`)
  }
}