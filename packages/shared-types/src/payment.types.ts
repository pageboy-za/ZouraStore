export interface PaymentMethod {
  id: string;
  type: 'card' | 'paypal' | 'apple_pay' | 'google_pay' | 'open_banking';
  last4?: string;
  brand?: string;
  expiryMonth?: number;
  expiryYear?: number;
}

export interface TaxCalculationRequest {
  courseId: string;
  sessionId: string;
  studentLocation?: string;
}

export interface TaxCalculationResponse {
  subtotal: number;
  tax: number;
  total: number;
  taxRate: number;
}

export interface PaymentRequest {
  studentId: string;
  courseId: string;
  sessionId: string;
  paymentMethod: PaymentMethod;
  amount: number;
}

export interface PaymentResponse {
  paymentId: string;
  subscriptionId?: string;
  success: boolean;
  invoiceNumber?: string;
  error?: string;
}