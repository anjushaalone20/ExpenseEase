# ExpenseEase - Personal Expense Tracker

A full-stack MERN application for recording income and expenses, setting monthly budgets and visualising spending habits.

## Problem statement
Many people do not know where their money goes each month. Notes and spreadsheets are easy to forget and hard to analyse. ExpenseEase gives one secure place to record transactions, compare them against a budget and see trends in charts.

## Objectives
- Let users securely register, log in and keep their financial data private.
- Record, edit, search, filter and delete income and expense transactions.
- Let users set a monthly budget and category limits, and warn them when they overspend.
- Show dashboards and analytics built from real data stored in MongoDB.

## Features
- **Authentication:** register, login, logout, bcrypt-hashed passwords, JWT, protected routes, validation.
- **Dashboard:** total income, total expenses, balance, monthly savings, recent transactions, expense distribution chart, income vs expense chart.
- **Transactions:** full CRUD, search, filter by type, category and date range.
- **Budgets:** monthly budget, category limits, progress bars, remaining budget, over-budget warnings.
- **Analytics:** monthly expenses, income vs expense, category distribution, savings trend, transaction summary.
- **Profile:** update name and email, change password, logout.
- **Quality:** centralised error handling, correct HTTP status codes, invalid-ID handling, per-user data isolation, toasts, loading and empty states, responsive layout.

## Technology stack
| Layer | Technology |
|---|---|
| Frontend | React 18 (Vite), React Router DOM, Axios, Recharts, react-hot-toast, plain CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose |
| Auth | JWT, bcryptjs |

Notes: the frontend uses **Vite** (Create React App is deprecated), so entry files are `main.jsx` and `App.jsx`. Passwords use **bcryptjs**, which is pure JavaScript and installs easily on Windows.

## Folder structure
```
expenseease/
  client/
    src/
      components/   Navbar, Sidebar, StatCard, TransactionTable, TransactionForm,
                    BudgetProgressBar, Charts, ConfirmDialog, Loading, Layout, route guards
      pages/        Landing, Register, Login, Dashboard, Transactions, AddTransaction,
                    EditTransaction, Budget, Analytics, Profile
      context/      AuthContext (login state)
      services/     api.js (Axios + token handling)
      hooks/        useDebounce
      utils/        formatting helpers and constants
      App.jsx  main.jsx  index.css
  server/
    config/         db.js (MongoDB connection)
    controllers/    business logic for each feature
    middleware/     authMiddleware, validate, errorMiddleware
    models/         User, Transaction, Budget
    routes/         URL definitions and validation rules
    utils/          helpers, constants, aggregation queries
    server.js  test-api.ps1  .env
  README.md  .gitignore
```

## Database schema
**Users:** name, email (unique), password (hashed), createdAt
**Transactions:** userId, title, amount (> 0), type (income/expense), category, date, description, paymentMethod, createdAt, updatedAt. Indexes: `{userId, date}` and `{userId, type, category}`.
**Budgets:** userId, month, year, totalBudget, categoryBudgets [{category, limit}], createdAt, updatedAt. Unique index on `{userId, year, month}`.

## API endpoints
All routes except register, login and health need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Log in |
| GET | /api/auth/me | Current user |
| PUT | /api/auth/profile | Update name / email |
| PUT | /api/auth/password | Change password |
| POST | /api/transactions | Add transaction |
| GET | /api/transactions | List (query: search, type, category, startDate, endDate) |
| GET | /api/transactions/:id | One transaction |
| PUT | /api/transactions/:id | Update |
| DELETE | /api/transactions/:id | Delete |
| GET | /api/dashboard/stats | Dashboard data |
| POST | /api/budgets | Create budget |
| GET | /api/budgets | List budgets with usage (query: month, year) |
| PUT | /api/budgets/:id | Update budget |
| DELETE | /api/budgets/:id | Delete budget |
| GET | /api/analytics/monthly | Monthly series and summary |
| GET | /api/analytics/categories | Expense by category (query: month, year) |

## Installation
Requirements: Node.js 18+, and MongoDB (local or Atlas).

```powershell
cd expenseease\server
npm install
cd ..\client
npm install
```

## Environment variables
`server/.env`
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/expenseease
JWT_SECRET=<long random string>
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```
`client/.env`
```
VITE_API_URL=http://localhost:5000/api
```

## Running
Terminal 1 (backend): `cd server; npm run dev`
Terminal 2 (frontend): `cd client; npm run dev`
Open http://localhost:5173

## Testing
Automated API checks: with the backend running, execute `server\test-api.ps1`. It covers registration, login, protected routes, CRUD, search and filters, validation, budget calculations, dashboard and analytics numbers, and cross-user isolation.

Manual UI checklist and results (fill in after you run them):

| # | Workflow | Result | Notes |
|---|---|---|---|
| 1 | Register and login | | |
| 2 | Add income | | |
| 3 | Add expense | | |
| 4 | Edit transaction | | |
| 5 | Delete transaction | | |
| 6 | Search and filter | | |
| 7 | Set monthly budget | | |
| 8 | Verify budget calculations | | |
| 9 | Dashboard statistics | | |
| 10 | Analytics | | |
| 11 | Protected routes | | |
| 12 | Two users cannot see each other's data | | |

`test-api.ps1` output: _paste your real output here._

## Code0 usage documentation
_Complete this section yourself, using only what you actually did. Use this template for each of 3-5 activities._

**Activity 1: (name)**
- Task performed:
- How Code0 helped:
- What I independently verified:
- Final outcome:

## Screenshots

### 1. Register
![Register](screenshots/01-register.png)

### 2. Login
![Login](screenshots/02-login.png)

### 3. Dashboard Overview
![Dashboard Overview](screenshots/03-dashboard-overview.png)

### 4. Dashboard – Recent Transactions
![Dashboard Recent Transactions](screenshots/04-dashboard-recent-transactions.png)

### 5. Add Transaction
![Add Transaction](screenshots/05-add-transaction.png)

### 6. Add Transaction Entry
![Add Transaction Entry](screenshots/06-add-transaction-entry.jpg)

### 7. Budget
![Budget](screenshots/07-budget.png)

### 8. Analytics Overview
![Analytics Overview](screenshots/08-analytics-overview.png)

### 9. Analytics – Category Breakdown
![Analytics Category Breakdown](screenshots/09-analytics-breakdown.png)

## Known limitations
- No password reset or email verification.
- No pagination on the transactions list.
- Currency is fixed to INR.
- JWT is stored in localStorage (simple, but not the most secure option for production).
- No automated frontend tests.

## Future enhancements
Recurring transactions, CSV export, receipt uploads, multi-currency, pagination, password reset by email, dark mode.
