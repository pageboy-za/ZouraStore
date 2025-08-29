# Zuora Checkout System

A proof-of-concept checkout system for professional qualification courses using Zuora Billing for payment processing and revenue management.

## System Overview

- **Course Catalog** (port 3000): Course discovery and selection
- **Checkout Basket** (port 3001): Basket management and checkout flow
- **Backend API** (port 3002): Payment processing and Zuora integration
- **SQLite Database**: Local data storage for POC

## Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Build shared packages:
```bash
npm run build
```

3. Set up the database:
```bash
npm run db:migrate
```

4. Start all services:
```bash
npm run dev:all
```

### Access the Applications

- **Course Catalog**: http://localhost:3000
- **Basket & Checkout**: http://localhost:3001
- **Backend API**: http://localhost:3002/health

## User Journey

1. **Course Discovery** (localhost:3000)
   - View the Professional Business Analysis Certificate course
   - Select a start date from available sessions
   - Add to basket (redirects to checkout app)

2. **Basket Management** (localhost:3001/basket)
   - Review selected course and session
   - Change session if needed
   - Proceed to checkout

3. **Student Registration** (localhost:3001/checkout)
   - Enter student details (email, name, phone)
   - Review pricing with tax calculation
   - Enter payment information
   - Complete purchase

4. **Confirmation** (localhost:3001/confirmation)
   - View enrollment confirmation
   - See next steps for course access

## API Endpoints

### Course Catalog API
- Course data served from mock JSON file
- Session availability tracked in SQLite

### Backend API (localhost:3002)
- `POST /api/tax/calculate` - Real-time tax calculation
- `POST /api/students/register` - Create student account
- `POST /api/customers/create` - Create Zuora customer (mocked)
- `POST /api/payments/process` - Process payment (mocked)
- `POST /api/enrollments/confirm` - Confirm enrollment

## Database Schema

### Students Table
- student_id (TEXT PRIMARY KEY)
- email (TEXT UNIQUE)
- first_name, last_name (TEXT)
- phone (TEXT)
- created_at (DATETIME)

### Sessions Table
- session_id (TEXT PRIMARY KEY)  
- course_id (TEXT)
- start_date, end_date (DATE)
- max_students, current_enrollments (INTEGER)
- status (TEXT)

### Enrollments Table
- enrollment_id (TEXT PRIMARY KEY)
- student_id, course_id, session_id (TEXT)
- zuora_subscription_id (TEXT)
- status (TEXT: pending/confirmed/cancelled)
- price_paid, tax_amount, total_amount (DECIMAL)
- created_at, updated_at (DATETIME)

## Mock Data

### Course Data
- Single course: "Professional Business Analysis Certificate"
- Price: £2,499
- 4 quarterly sessions with availability tracking

### Tax Calculation
- UK VAT: 20% (default)
- US Sales Tax: 8%
- EU VAT: 21%
- Location-based tax rates (simplified for POC)

### Payment Processing
- 90% success rate simulation
- Mock Zuora subscription and invoice creation
- Session capacity management

## Architecture

### Monorepo Structure
```
apps/
├── course-catalog/          # Next.js course listing app
├── checkout-basket/         # Next.js checkout flow app
└── backend-functions/       # Express.js API server

packages/
├── shared-types/           # TypeScript type definitions
├── database/              # SQLite models and migrations
└── zuora-client/          # Zuora SDK wrapper (future)

data/
├── courses.json           # Mock course data
└── checkout.db           # SQLite database (created on first run)
```

### Technology Stack
- **Frontend**: Next.js 14 with TypeScript
- **Backend**: Express.js with TypeScript
- **Database**: SQLite with custom ORM
- **Payment Processing**: Zuora integration (mocked for POC)
- **Monorepo**: Turborepo for build orchestration

## Development

### Building Individual Apps
```bash
# Build specific app
npm run build --workspace=apps/course-catalog

# Run specific app in dev mode  
npm run dev --workspace=apps/checkout-basket
```

### Database Operations
```bash
# Run migrations
npm run db:migrate

# Reset database (caution: deletes all data)
rm data/checkout.db && npm run db:migrate
```

### Environment Variables

Create `.env` files in each app directory:

```env
# Backend functions
ZUORA_BASE_URL=https://rest.sandbox.zuora.com
ZUORA_CLIENT_ID=your_client_id
ZUORA_CLIENT_SECRET=your_client_secret
DATABASE_URL=../../data/checkout.db
NODE_ENV=development
```

## Testing the Flow

1. Start all services: `npm run dev:all`
2. Go to http://localhost:3000
3. Select a course session and click "Add to Basket"
4. Complete the checkout flow with test data:
   - Email: test@example.com
   - Name: John Doe  
   - Phone: +44 123 456 7890
   - Use any mock payment method
5. View confirmation and enrollment details

## Known Limitations (POC)

- Single hardcoded course
- Mock Zuora integration (no real API calls)
- Simplified tax calculation
- No email sending
- No user authentication
- Local SQLite database only
- Basic error handling

## Next Steps

1. **Zuora Integration**: Replace mocks with real Zuora API calls
2. **Multiple Courses**: Expand catalog with database-driven course data  
3. **User Authentication**: Add login/registration flow
4. **Email Notifications**: Implement confirmation and receipt emails
5. **Production Database**: Migrate to PostgreSQL/RDS
6. **Error Handling**: Comprehensive error scenarios and recovery
7. **Testing**: Unit and integration test suite
8. **Deployment**: AWS Lambda functions and production hosting

## Support

For issues or questions, check the console logs in each application. Database state can be inspected directly in the SQLite file at `data/checkout.db`.