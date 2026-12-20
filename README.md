# Smart Repair — Backend API

A RESTful backend API for a multi-owner electronics repair shop management system, built with **Node.js, Express.js, TypeScript, and MongoDB**.

Smart Repair helps electronics repair businesses manage customers, repair jobs, job status updates, payments, and shop information through a centralized system.

The application follows a **multi-tenant architecture**, allowing multiple shop owners to register independently. Each owner has access only to their own shop data, ensuring proper data isolation and security.

## Features

### Authentication & Shop Management

- Owner registration with shop information.
- Secure login using email and password.
- Password hashing using bcryptjs.
- JWT-based authentication.
- Protected routes using authentication middleware.
- Retrieve authenticated owner and shop information.
- Update shop profile information.

### Multi-Tenant Architecture

- Multiple independent shop owners.
- Each owner manages their own shop.
- Owner-based database query filtering.
- Automatic ownership identification through verified JWT tokens.
- Protection against unauthorized access to other owners' records.

### Customer Management

- Create, retrieve, update, and delete customers.
- Search customers by name, phone, or email.
- Owner-specific customer records.
- MongoDB ObjectId validation.

### Repair Job Management

- Create and manage electronics repair jobs.
- Automatically generated unique job numbers.
- Associate repair jobs with customers.
- Track device information and reported problems.
- Manage estimated costs and discounts.
- Search and filter repair jobs.
- Retrieve detailed repair job information.

### Repair Status Tracking

- Track repair job status changes.
- Supported statuses:
  - Submitted
  - In Process
  - Ready
  - Returned
  - Completed
  - Cancelled
- Automatically maintain repair job status history.
- Retrieve status history for individual repair jobs.

### Payment Management

- Record partial and full payments.
- Support multiple payment methods:
  - Cash
  - Bank Transfer
  - Card
  - Other
- Prevent payments exceeding the outstanding balance.
- Automatically calculate paid and remaining amounts.
- Maintain payment records for individual repair jobs.

### Dashboard & Analytics

- Total registered customers.
- Total open repair jobs.
- Repair jobs grouped by status.
- Today's collected revenue.
- Total collected revenue.
- Total outstanding balance.
- Five most recent repair jobs.
- MongoDB aggregation for dashboard statistics.

### Financial Data Accuracy

- Store monetary values as integer minor units (PKR paisa).
- Avoid floating-point calculation errors.
- Calculate repair job totals and outstanding balances on the server.
- Synchronize payment and repair job totals.

## Tech Stack

| Technology      | Purpose                         |
| --------------- | ------------------------------- |
| Node.js         | JavaScript runtime              |
| Express.js 4    | Backend framework               |
| TypeScript      | Type-safe development           |
| MongoDB         | NoSQL database                  |
| Mongoose 8      | MongoDB object modeling         |
| bcryptjs        | Password hashing                |
| JSON Web Token  | Authentication                  |
| CORS            | Cross-origin resource sharing   |
| dotenv          | Environment variable management |
| tsx             | TypeScript development runtime  |
| Bruno           | API testing                     |
| MongoDB Compass | Database management             |

## Project Structure

```text
smart-repair-backend/
│
├── src/
│   ├── app.ts
│   ├── server.ts
│   ├── index.ts
│   │
│   ├── config/
│   │   └── db.ts
│   │
│   ├── constants/
│   │   └── index.ts
│   │
│   ├── controllers/
│   │   ├── authController.ts
│   │   ├── customerController.ts
│   │   ├── dashboardController.ts
│   │   ├── paymentController.ts
│   │   └── repairJobController.ts
│   │
│   ├── middlewares/
│   │   └── authMiddleware.ts
│   │
│   ├── models/
│   │   ├── Customer.ts
│   │   ├── Payment.ts
│   │   ├── RepairJob.ts
│   │   ├── RepairJobStatusHistory.ts
│   │   ├── ShopInfo.ts
│   │   └── User.ts
│   │
│   ├── routes/
│   │   ├── authRoutes.ts
│   │   ├── customerRoutes.ts
│   │   ├── dashboardRoutes.ts
│   │   └── repairJobRoutes.ts
│   │
│   └── types/
│       ├── appTypes.ts
│       └── express.d.ts
│
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
├── vercel.json
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js 18 or later
- npm
- MongoDB (local installation or MongoDB Atlas)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Zeeshan-Rahmat/smart-repair-backend.git
```

### 2. Navigate to the Project Directory

```bash
cd smart-repair-backend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory:

```env
PORT=5000

MONGO_URI=mongodb://localhost:27017/smart-repair-backend

JWT_SECRET=your_long_random_secret_here

FRONT_END_URL=http://localhost:5173
```

Update the environment variables according to your local or production environment.

**Important:** Never commit your `.env` file or expose your JWT secret publicly.

### 5. Run the Development Server

```bash
npm run dev
```

The backend server will start at:

```text
http://localhost:5000
```

### 6. Build for Production

```bash
npm run build
```

### 7. Start the Production Server

```bash
npm start
```

## Available Scripts

| Command         | Description                                    |
| --------------- | ---------------------------------------------- |
| `npm run dev`   | Start development server with automatic reload |
| `npm run build` | Compile TypeScript into JavaScript             |
| `npm start`     | Run the compiled production server             |

## API Documentation

Base URL:

```text
http://localhost:5000
```

All protected endpoints require JWT authentication.

### Authentication Header

```http
Authorization: Bearer <your_jwt_token>
```

### 1. Health Check

| Method | Endpoint | Authentication | Description            |
| ------ | -------- | -------------- | ---------------------- |
| GET    | `/`      | No             | Check API availability |

### 2. Authentication & Shop Management

Base Route: `/api/auth`

| Method | Endpoint             | Authentication | Description                      |
| ------ | -------------------- | -------------- | -------------------------------- |
| POST   | `/api/auth/register` | No             | Register owner and shop          |
| POST   | `/api/auth/login`    | No             | Authenticate owner               |
| GET    | `/api/auth/me`       | Yes            | Get authenticated owner and shop |
| PATCH  | `/api/auth/shop`     | Yes            | Update shop information          |

**Registration Request:**

```json
{
  "username": "Owner Name",
  "email": "owner@example.com",
  "password": "password123",
  "shopName": "TechFix Shop",
  "shopAddress": "Main Bazaar",
  "phone": "03001234567"
}
```

### 3. Customer Management

Base Route: `/api/customers`

| Method | Endpoint             | Authentication | Description               |
| ------ | -------------------- | -------------- | ------------------------- |
| POST   | `/api/customers`     | Yes            | Create customer           |
| GET    | `/api/customers`     | Yes            | Retrieve all customers    |
| GET    | `/api/customers/:id` | Yes            | Retrieve customer details |
| PATCH  | `/api/customers/:id` | Yes            | Update customer           |
| DELETE | `/api/customers/:id` | Yes            | Delete customer           |

**Search Example:**

```http
GET /api/customers?search=Zeeshan
```

### 4. Repair Job Management

Base Route: `/api/repair-jobs`

| Method | Endpoint                              | Authentication | Description                 |
| ------ | ------------------------------------- | -------------- | --------------------------- |
| POST   | `/api/repair-jobs`                    | Yes            | Create repair job           |
| GET    | `/api/repair-jobs`                    | Yes            | Retrieve repair jobs        |
| GET    | `/api/repair-jobs/:id`                | Yes            | Retrieve repair job details |
| PATCH  | `/api/repair-jobs/:id`                | Yes            | Update repair job           |
| PATCH  | `/api/repair-jobs/:id/status`         | Yes            | Update repair status        |
| GET    | `/api/repair-jobs/:id/status-history` | Yes            | Retrieve status history     |

**Create Repair Job Request:**

```json
{
  "customerId": "<customer_object_id>",
  "deviceCategory": "Phone",
  "brand": "Samsung",
  "modelName": "Galaxy A54",
  "reportedProblem": "Cracked screen",
  "estimatedCostMinor": 1200000,
  "discountMinor": 50000
}
```

**Supported Filters:**

```http
GET /api/repair-jobs?status=In Process
GET /api/repair-jobs?search=Samsung
GET /api/repair-jobs?customerId=<customer_object_id>
```

### 5. Payment Management

Base Route: `/api/repair-jobs/:id/payments`

| Method | Endpoint                        | Authentication | Description              |
| ------ | ------------------------------- | -------------- | ------------------------ |
| POST   | `/api/repair-jobs/:id/payments` | Yes            | Record payment           |
| GET    | `/api/repair-jobs/:id/payments` | Yes            | Retrieve payment records |

**Record Payment Request:**

```json
{
  "amountMinor": 500000,
  "method": "Cash",
  "note": "Advance deposit"
}
```

### 6. Dashboard

Base Route: `/api/dashboard`

| Method | Endpoint                 | Authentication | Description                   |
| ------ | ------------------------ | -------------- | ----------------------------- |
| GET    | `/api/dashboard/summary` | Yes            | Retrieve dashboard statistics |

## Financial Calculation System

Smart Repair stores all monetary values as integer minor units (PKR paisa) instead of floating-point numbers.

**Conversion:**

```text
1 PKR = 100 Paisa

Rs. 150.50 = 15050 Paisa
Rs. 5,000  = 500000 Paisa
```

**Example:**

```text
Estimated Cost:  Rs. 12,000
Discount:        Rs.    500
Total Cost:      Rs. 11,500
Paid Amount:     Rs.  5,000
Outstanding:     Rs.  6,500
```

All financial calculations are performed on the backend to maintain data consistency and prevent clients from manipulating payment totals.

## Security & Data Isolation

The application follows several security and data-integrity practices:

- Passwords are hashed using bcryptjs.
- Password fields use `select: false` in the User schema.
- Protected routes require valid JWT authentication.
- Owner identity is extracted from the verified JWT.
- Database queries are scoped using `ownerId`.
- Ownership is verified when associating customers and repair jobs.
- Payment and repair job operations validate ownership.
- Invalid MongoDB ObjectIds are handled with appropriate validation.
- Financial calculations are performed on the server.
- Environment variables are used for sensitive configuration.

**Multi-Tenant Data Isolation Example:**

```typescript
const customers = await Customer.find({
  ownerId: req.userId,
});
```

This ensures that an authenticated shop owner retrieves only their own customer records.

## Deployment

The project supports deployment on Vercel.

### Deployment Architecture

The application separates Express configuration from server startup:

| File               | Responsibility                                       |
| ------------------ | ---------------------------------------------------- |
| `src/app.ts`       | Express application configuration and route mounting |
| `src/server.ts`    | Local server startup and database connection         |
| `src/index.ts`     | Vercel serverless entry point                        |
| `src/config/db.ts` | MongoDB connection management                        |

### Vercel Environment Variables

Configure the following variables in your Vercel project:

```env
MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_production_jwt_secret

FRONT_END_URL=your_frontend_deployment_url
```

Also configure `PORT` if required by your deployment environment.

The Vercel entry point exports the Express application without calling `app.listen()`.

## Current Limitations

The following improvements have not yet been implemented:

- Centralized error-handling and not-found middleware.
- Pagination for list endpoints.
- HTTP-only cookie-based authentication.
- Authentication rate limiting.
- Inventory and spare-parts management.
- Supplier management.
- Expense management.
- Date-filtered financial reports.

## Future Roadmap

Planned improvements include:

- Inventory and spare-parts tracking.
- Supplier management.
- Expense tracking.
- Advanced reporting and analytics.
- Date-based revenue reports.
- Pagination and improved filtering.
- Authentication security enhancements.
- Improved API error handling.
- Automated backend testing.

## License

This project is licensed under the MIT License.

---

**Developed by Zeeshan Ullah**

GitHub: [Zeeshan-Rahmat](https://github.com/Zeeshan-Rahmat)
