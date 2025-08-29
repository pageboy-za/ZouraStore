export interface Student {
  studentId: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  createdAt: Date;
}

export interface StudentRegistrationRequest {
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
}

export interface Enrollment {
  enrollmentId: string;
  studentId: string;
  courseId: string;
  sessionId: string;
  zuoraSubscriptionId?: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  pricePaid: number;
  taxAmount: number;
  totalAmount: number;
  createdAt: Date;
  updatedAt: Date;
}