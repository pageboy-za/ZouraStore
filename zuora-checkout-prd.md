# Zuora Checkout System PRD

## Executive Summary

**Objective:** Build a proof-of-concept checkout system for professional qualification courses using Zuora Billing for payment processing and revenue management.

**Core Value:** Enable students to discover, select, and purchase courses with automated billing, tax calculation, and payment processing through a modern web interface.

**Success Metrics:** 
- Successful payment processing with Zuora integration
- Tax calculations handled automatically
- Course enrollment with session management
- Clean error handling for edge cases

---

## Technical Architecture

### **System Components**
- **Course Catalog Page** (Next.js) - Product discovery and selection
- **Shopping Basket** (Next.js) - Course selection and date picking
- **Checkout Flow** (Next.js) - Payment processing and confirmation
- **Backend Services** (AWS Lambda) - Zuora integration and business logic
- **Data Layer** (SQLite) - Session management and local data storage

### **Technology Stack**
```
Frontend: Next.js 14+ with TypeScript
Backend: AWS Lambda (Node.js with Zuora SDK)
Database: SQLite for local development
Payment Processing: Zuora Billing + Revenue
Repository: Monorepo structure
```

---

## User Journey & Requirements

### **Phase 1: Course Discovery**
**User Story:** As a student, I want to view available courses and select one for purchase.

**Requirements:**
- Display single course with hardcoded details from mock JSON
- Show course title, description, duration, and price
- Display available start dates (quarterly schedule)
- "Add to Basket" functionality

### **Phase 2: Basket Management**
**User Story:** As a student, I want to review my selection and choose my preferred start date.

**Requirements:**
- Display selected course with pricing
- Date selector for available sessions (max 30 students each)
- Session availability counter
- Proceed to checkout button

### **Phase 3: Student Registration**
**User Story:** As a student, I want to provide my details for enrollment.

**Requirements:**
- Capture: email, full name, phone number
- Generate unique student ID
- Basic email validation
- Store in SQLite for POC

### **Phase 4: Checkout & Payment**
**User Story:** As a student, I want to see final pricing with taxes and complete my purchase.

**Requirements:**
- Display course, session date, and student details
- Real-time tax calculation via Zuora
- Payment method selection (cards, Apple/Google Pay, PayPal, Open Banking)
- Final price confirmation
- Purchase button with loading states

### **Phase 5: Order Confirmation**
**User Story:** As a student, I want confirmation of my successful purchase and enrollment.

**Requirements:**
- Success page with enrollment details
- Mock email receipt generation
- Error handling for payment failures or full sessions
- Clear next steps for course access

---

## Zuora Integration Details

### **API Endpoints Required**
```typescript
// Product Catalog
GET /v1/catalog/products - Course pricing and details
GET /v1/rateplancharges - Tax and pricing rules

// Customer Management  
POST /v1/object/account - Create student account
POST /v1/object/contact - Add student contact info

// Order Processing
POST /v1/object/subscription - Create course enrollment
POST /v1/object/invoice - Generate invoice
POST /v1/payment-methods - Store payment method
POST /v1/object/payment - Process payment
```

### **Zuora Data Flow**
1. **Tax Calculation:** Query Zuora for real-time tax based on student location
2. **Account Creation:** Create Zuora account with student details
3. **Subscription Setup:** Create one-time subscription for course
4. **Invoice Generation:** Auto-generate invoice with tax calculations
5. **Payment Processing:** Collect payment through Zuora payment gateway
6. **Enrollment Confirmation:** Confirm successful transaction

---

## Data Models

### **Course Model (Mock JSON)**
```json
{
  "courseId": "PROF-QUAL-001",
  "title": "Professional Business Analysis Certificate",
  "description": "12-week intensive certification program",
  "price": 2499.00,
  "currency": "GBP",
  "sessions": [
    {
      "sessionId": "Q1-2025",
      "startDate": "2025-01-15",
      "endDate": "2025-04-15", 
      "maxStudents": 30,
      "currentEnrollments": 12
    },
    {
      "sessionId": "Q2-2025",
      "startDate": "2025-04-15",
      "endDate": "2025-07-15", 
      "maxStudents": 30,
      "currentEnrollments": 5
    },
    {
      "sessionId": "Q3-2025",
      "startDate": "2025-07-15",
      "endDate": "2025-10-15", 
      "maxStudents": 30,
      "currentEnrollments": 0
    },
    {
      "sessionId": "Q4-2025",
      "startDate": "2025-10-15",
      "endDate": "2026-01-15", 
      "maxStudents": 30,
      "currentEnrollments": 0
    }
  ]
}
```

### **Student Model (SQLite)**
```sql
CREATE TABLE students (
  student_id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  phone TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### **Enrollment Model (SQLite)**
```sql
CREATE TABLE enrollments (
  enrollment_id TEXT PRIMARY KEY,
  student_id TEXT,
  course_id TEXT,
  session_id TEXT,
  zuora_subscription_id TEXT,
  status TEXT DEFAULT 'pending',
  price_paid DECIMAL(10,2),
  tax_amount DECIMAL(10,2),
  total_amount DECIMAL(10,2),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### **Session Model (SQLite)**
```sql
CREATE TABLE sessions (
  session_id TEXT PRIMARY KEY,
  course_id TEXT,
  start_date DATE,
  end_date DATE,
  max_students INTEGER DEFAULT 30,
  current_enrollments INTEGER DEFAULT 0,
  status TEXT DEFAULT 'open',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## Implementation Phases

### **Phase 1: Foundation (Week 1)**
- Set up Next.js monorepo structure with TypeScript
- Create basic course page with mock data
- Implement basket functionality with session selection
- Set up SQLite database with migrations
- Basic routing between pages

### **Phase 2: Zuora Integration (Week 2)**  
- Configure Zuora SDK and authentication
- Build Lambda functions for Zuora operations
- Implement tax calculation endpoint
- Create customer and account management
- Mock Zuora responses for local development

### **Phase 3: Payment Flow (Week 3)**
- Build checkout page with pricing display
- Integrate payment method selection UI
- Implement order processing workflow  
- Add error handling and validation
- Session capacity management

### **Phase 4: Polish & Testing (Week 4)**
- Add confirmation pages and mock email functionality
- Complete error handling scenarios
- End-to-end testing
- UI/UX improvements and responsive design

---

## File Structure for Implementation

```
zuora-checkout/
├── apps/
│   ├── course-catalog/                    # Next.js course page app
│   │   ├── src/
│   │   │   ├── pages/
│   │   │   │   ├── index.tsx             # Course listing page
│   │   │   │   └── course/[id].tsx       # Individual course page
│   │   │   ├── components/
│   │   │   │   ├── CourseCard.tsx
│   │   │   │   └── AddToBasketButton.tsx
│   │   │   └── utils/
│   │   ├── package.json
│   │   └── next.config.js
│   ├── checkout-basket/                   # Next.js basket & checkout app
│   │   ├── src/
│   │   │   ├── pages/
│   │   │   │   ├── basket.tsx            # Shopping basket
│   │   │   │   ├── checkout.tsx          # Checkout form
│   │   │   │   ├── confirmation.tsx      # Success page
│   │   │   │   └── error.tsx             # Error page
│   │   │   ├── components/
│   │   │   │   ├── BasketItem.tsx
│   │   │   │   ├── SessionSelector.tsx
│   │   │   │   ├── StudentForm.tsx
│   │   │   │   ├── PaymentForm.tsx
│   │   │   │   └── PricingSummary.tsx
│   │   │   └── utils/
│   │   ├── package.json
│   │   └── next.config.js
│   └── backend-functions/                 # AWS Lambda functions
│       ├── src/
│       │   ├── handlers/
│       │   │   ├── calculate-tax.ts
│       │   │   ├── create-customer.ts
│       │   │   ├── process-payment.ts
│       │   │   └── confirm-enrollment.ts
│       │   └── utils/
│       │       └── zuora-client.ts
│       ├── serverless.yml
│       └── package.json
├── packages/
│   ├── shared-types/                      # Shared TypeScript types
│   │   ├── src/
│   │   │   ├── course.types.ts
│   │   │   ├── student.types.ts
│   │   │   ├── payment.types.ts
│   │   │   └── zuora.types.ts
│   │   └── package.json
│   ├── zuora-client/                      # Zuora SDK wrapper
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── billing.ts
│   │   │   ├── payments.ts
│   │   │   └── customers.ts
│   │   └── package.json
│   └── database/                          # SQLite utilities
│       ├── src/
│       │   ├── connection.ts
│       │   ├── migrations/
│       │   │   ├── 001_initial_schema.sql
│       │   │   └── 002_add_sessions.sql
│       │   └── models/
│       │       ├── Student.ts
│       │       ├── Enrollment.ts
│       │       └── Session.ts
│       └── package.json
├── data/
│   └── courses.json                       # Mock course data
├── docs/
│   ├── api-specifications.md              # Zuora API details
│   └── deployment-guide.md
├── package.json                           # Root package.json for monorepo
├── turbo.json                            # Turborepo configuration
└── README.md
```

---

## API Specifications

### **Internal API Endpoints**

#### **GET /api/courses**
Returns available courses with session information
```typescript
Response: {
  courses: Course[]
}
```

#### **POST /api/basket/add**
Adds course to basket
```typescript
Request: {
  courseId: string,
  sessionId: string
}
Response: {
  basketId: string,
  success: boolean
}
```

#### **POST /api/tax/calculate**
Calculates tax for order via Zuora
```typescript
Request: {
  courseId: string,
  sessionId: string,
  studentLocation?: string
}
Response: {
  subtotal: number,
  tax: number,
  total: number
}
```

#### **POST /api/students/register**
Creates student account
```typescript
Request: {
  email: string,
  firstName: string,
  lastName: string,
  phone: string
}
Response: {
  studentId: string,
  success: boolean
}
```

#### **POST /api/payments/process**
Processes payment through Zuora
```typescript
Request: {
  studentId: string,
  courseId: string,
  sessionId: string,
  paymentMethod: PaymentMethod,
  amount: number
}
Response: {
  paymentId: string,
  subscriptionId: string,
  success: boolean,
  invoiceNumber?: string
}
```

### **Zuora Integration Patterns**

#### **Customer Creation Flow**
```typescript
// 1. Create Account
const account = await zuoraClient.createAccount({
  name: `${firstName} ${lastName}`,
  currency: 'GBP',
  billCycleDay: 1,
  status: 'Active'
});

// 2. Create Contact
const contact = await zuoraClient.createContact({
  accountId: account.id,
  firstName,
  lastName,
  workEmail: email,
  workPhone: phone
});
```

#### **Order Processing Flow**
```typescript
// 1. Create Subscription
const subscription = await zuoraClient.createSubscription({
  accountKey: account.accountNumber,
  contractEffectiveDate: new Date().toISOString().split('T')[0],
  serviceActivationDate: sessionStartDate,
  termType: 'TERMED',
  initialTerm: 12,
  autoRenew: false
});

// 2. Generate Invoice
const invoice = await zuoraClient.createInvoice({
  accountId: account.id,
  invoiceDate: new Date().toISOString().split('T')[0],
  targetDate: new Date().toISOString().split('T')[0]
});

// 3. Process Payment
const payment = await zuoraClient.createPayment({
  accountId: account.id,
  invoiceId: invoice.id,
  amount: totalAmount,
  paymentMethodId: paymentMethod.id
});
```

---

## Testing Strategy

### **Unit Tests**
- Zuora API integration functions
- Tax calculation logic
- Student registration validation
- Payment processing workflows
- Database operations

### **Integration Tests**  
- End-to-end purchase flow
- Error scenarios (payment failure, full sessions)
- Session capacity management
- Multi-step checkout process

### **User Acceptance Tests**
- Complete student journey from discovery to enrollment
- Payment method variations
- Mobile responsiveness
- Error message clarity
- Form validation

---

## Error Handling Requirements

### **Payment Failures**
- Display clear error messages for declined cards
- Offer alternative payment methods
- Maintain basket state during errors
- Log failures for support team

### **Session Management**
- Handle session full scenarios gracefully
- Suggest alternative sessions
- Real-time capacity updates
- Prevent overselling

### **Technical Errors**
- Zuora API timeout handling
- Database connection errors
- Network connectivity issues
- Graceful degradation

---

## Security Considerations

### **Data Protection**
- Encrypt sensitive student data
- Secure Zuora API credentials
- HTTPS for all communications
- PCI compliance for payment data

### **Input Validation**
- Sanitize all user inputs
- Validate email formats
- Phone number format checking
- Course/session ID validation

### **Authentication**
- Secure Lambda function endpoints
- API key management for Zuora
- Session management for multi-step checkout
- Rate limiting for API endpoints

---

## Performance Requirements

### **Page Load Times**
- Course page: < 2 seconds
- Basket page: < 1 second
- Checkout page: < 3 seconds
- Payment processing: < 10 seconds

### **API Response Times**
- Tax calculation: < 5 seconds
- Payment processing: < 15 seconds
- Student registration: < 3 seconds
- Session availability: < 2 seconds

### **Scalability**
- Support 100 concurrent users
- Handle 500 daily enrollments
- Database optimization for queries
- Caching for static course data

---

## Deployment & Environment Setup

### **Local Development**
```bash
# Prerequisites
Node.js 18+
SQLite3
AWS CLI (for Lambda testing)
Zuora sandbox account

# Setup
npm install
npm run dev:all
npm run db:migrate
```

### **Environment Variables**
```
ZUORA_BASE_URL=https://rest.sandbox.zuora.com
ZUORA_CLIENT_ID=your_client_id
ZUORA_CLIENT_SECRET=your_client_secret
DATABASE_URL=./data/local.db
AWS_REGION=eu-west-1
NODE_ENV=development
```

### **Production Deployment**
- Deploy Lambda functions via Serverless Framework
- Host Next.js apps on Vercel or similar
- Use RDS for production database
- Configure Zuora production tenant
- Set up monitoring and logging

---

## Future Enhancements

### **Phase 2 Features**
- Waitlist management for full sessions
- Discount codes and promotional pricing
- Multi-currency support
- Advanced student profiles with password authentication
- Email notifications and receipts
- Course prerequisite checking

### **Phase 3 Features**
- Subscription-based courses with recurring billing
- Usage-based pricing models
- Integration with existing student management systems
- Advanced reporting and analytics dashboard
- Mobile app development
- Multi-language support

### **Nice-to-Have Features**
- Social login integration
- Referral programs
- Course reviews and ratings
- Installment payment plans
- Corporate bulk purchasing
- API for third-party integrations

---

## Success Criteria

### **Technical Success**
- 99%+ uptime for payment processing
- Zero data loss during transactions
- All Zuora integrations working correctly
- Responsive design across devices
- Clean error handling and user feedback

### **Business Success**
- Successful course enrollments and payments
- Accurate tax calculations
- Proper revenue recognition in Zuora
- Student satisfaction with checkout experience
- Foundation for future feature development

### **Development Success**
- Clean, maintainable codebase
- Comprehensive documentation
- Automated testing suite
- Easy deployment process
- Scalable architecture for future growth