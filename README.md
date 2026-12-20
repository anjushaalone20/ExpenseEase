# ExpenseEase - Personal Expense Tracker

ExpenseEase is a full-stack personal finance web application built with the MERN stack (MongoDB, Express, React, Node.js). It lets users record income and expenses, set monthly budgets, and understand their spending through an interactive dashboard and analytics charts.

**The problem it solves:** many people do not know where their money goes each month. Notes and spreadsheets are easy to forget and hard to analyse. ExpenseEase gives one secure place to record transactions, compare them against a budget and see trends.

## 1. Features and functionality

### Authentication and security
- User registration, login and logout
- Passwords hashed with bcrypt; sessions handled with JWT
- Protected routes on both frontend and backend
- Every user can only access their own financial data

### Dashboard
- Total income, total expenses, current balance and this month's savings
- Recent transactions
- Expense distribution chart and income vs expense chart

### Transaction management
- Add, view, edit and delete income and expense transactions
- Each transaction has a title, amount, type, category, date, description and payment method
- Search by title or description; filter by type, category and date range
- Default expense categories: Food, Shopping, Transportation, Education, Healthcare, Entertainment, Rent, Bills, Travel, Other

### Budget management
- Monthly total budget and category-wise spending limits
- Progress bars, remaining budget, and warnings when spending reaches 80% or exceeds the budget

### Analytics
- Monthly expense chart, income vs expense comparison
- Category-wise expense distribution and monthly savings trend
- Transaction summary (counts, averages, largest expense)

### Profile
- View and update name and email, change password, log out

### Quality
- Input validation on frontend and backend, centralised error handling with correct HTTP status codes
- Toast notifications, loading states, empty states, confirmation dialog before deleting
- Responsive layout that works on mobile

## 2. Technologies used

| Layer | Technology |
|---|---|
| Frontend | React 18 (Vite), React Router DOM, Axios, Recharts, react-hot-toast, plain CSS |
| Backend | Node.js, Express.js, express-validator, morgan, cors |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| Tools | VS Code, Git, nodemon, PowerShell |

## 3. Application architecture

The client and server are two separate projects that communicate only through a JSON REST API.

```text
React SPA (Vite, port 5173)
        |  HTTP/JSON, JWT in the Authorization header (Axios)
        v
Express REST API (Node.js, port 5000)
        |  Mongoose ODM
        v
MongoDB Atlas (users, transactions, budgets)
```

**Request flow on the server:** `cors` -> JSON parser -> router -> auth middleware -> validation -> controller -> error handler

### Folder structure

```text
expenseease/
  client/
    src/
      components/   Navbar, Sidebar, StatCard, TransactionTable, TransactionForm,
                    BudgetProgressBar, Charts, ConfirmDialog, Loading, route guards
      pages/        Landing, Register, Login, Dashboard, Transactions, AddTransaction,
                    EditTransaction, Budget, Analytics, Profile
      context/      AuthContext (login state)
      services/     api.js (Axios setup, token handling)
      hooks/        useDebounce
      utils/        formatting helpers and constants
  server/
    config/         db.js (MongoDB connection)
    controllers/    business logic
    middleware/     auth, validation, error handling
    models/         User, Transaction, Budget
    routes/         endpoints and validation rules
    utils/          helpers and aggregation queries
    server.js
    test-api.ps1    automated API test script
  screenshots/      app screenshots used in README
  LICENSE
  README.md
  .gitignore
```

### Database schema

| Collection | Fields |
|---|---|
| Users | `name`, `email` (unique), `password` (hashed), `createdAt` |
| Transactions | `userId`, `title`, `amount` (> 0), `type`, `category`, `date`, `description`, `paymentMethod`, `createdAt`, `updatedAt` |
| Budgets | `userId`, `month`, `year`, `totalBudget`, `categoryBudgets` `[{category, limit}]`, `createdAt`, `updatedAt` |

**Indexes:** `{userId, date}` and `{userId, type, category}` on transactions; a unique index on `{userId, year, month}` on budgets.

### API endpoints

All routes except register, login and health need `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Current user |
| PUT | `/api/auth/profile` | Update name and email |
| PUT | `/api/auth/password` | Change password |
| POST | `/api/transactions` | Add transaction |
| GET | `/api/transactions` | List (`search`, `type`, `category`, `startDate`, `endDate`) |
| GET | `/api/transactions/:id` | Get one |
| PUT | `/api/transactions/:id` | Update |
| DELETE | `/api/transactions/:id` | Delete |
| GET | `/api/dashboard/stats` | Dashboard data |
| POST / GET | `/api/budgets` | Create / list budgets with usage |
| PUT / DELETE | `/api/budgets/:id` | Update / delete budget |
| GET | `/api/analytics/monthly` | Monthly series and summary |
| GET | `/api/analytics/categories` | Expense by category |

## 4. Setup and installation

### Requirements
- Node.js 18 or newer
- A MongoDB database (a free MongoDB Atlas cluster works well)
- Git (optional)

### Install dependencies

```powershell
git clone https://github.com/anjushaalone20/ExpenseEase.git
cd ExpenseEase
cd server
npm install
cd ..\client
npm install
```

### Configure environment variables

Create `server/.env` (see `server/.env.example`):

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/expenseease?retryWrites=true&w=majority
JWT_SECRET=<a long random string>
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Generate a secret with:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### MongoDB Atlas notes
- Create a database user and use a password with letters and numbers only.
- In Network Access, allow your IP address (or `0.0.0.0/0` for development only).
- Put `/expenseease` (the database name) before the `?` in the connection string.

### Troubleshooting
- `querySrv ECONNREFUSED`: your DNS blocks SRV lookups. Add `dns.setServers(["8.8.8.8", "1.1.1.1"])` at the top of `server/config/db.js`.
- `SSL alert number 80`: your IP is not in the Atlas Network Access list.
- Changes to `.env` are not picked up automatically; type `rs` in the nodemon terminal to restart.

## 5. Running the application

Open two terminals.

### Terminal 1 - backend

```powershell
cd server
npm run dev
```

Expected output: `Server running on port 5000` and `MongoDB connected: ...`

### Terminal 2 - frontend

```powershell
cd client
npm run dev
```

Open http://localhost:5173, create an account and start adding transactions.

### Run the API tests (optional)

With the backend running:

```powershell
cd server
powershell -ExecutionPolicy Bypass -File .\test-api.ps1
```

The script checks registration, login, protected routes, CRUD, search and filters, validation, budget calculations, dashboard and analytics totals, and that one user cannot access another user's data.

## 6. Screenshots

| Page | Screenshot |
|---|---|
| Register | ![Register](screenshots/01-register.png) |
| Login | ![Login](screenshots/02-login.png) |
| Dashboard overview | ![Dashboard overview](screenshots/03-dashboard-overview.png) |
| Dashboard – recent transactions | ![Dashboard recent transactions](screenshots/04-dashboard-recent-transactions.png) |
| Add transaction | ![Add transaction](screenshots/05-add-transaction.png) |
| Add transaction entry | ![Add transaction entry](screenshots/06-add-transaction-entry.jpg) |
| Budget management | ![Budget](screenshots/07-budget.png) |
| Analytics overview | ![Analytics overview](screenshots/08-analytics-overview.png) |
| Analytics – category breakdown | ![Analytics category breakdown](screenshots/09-analytics-breakdown.png) |

## 7. AI development experience (Code0)

_Complete this section yourself with what you actually did. Write only things that really happened and that you can explain. Delete these instruction lines when finished._

### Overview
Describe in 3 to 5 sentences how you used Code0 in VS Code during this project: what you asked it for, how you reviewed its output, and what you had to change or fix yourself.

> Starting point (edit to match reality): "I used Code0 in VS Code to help plan and generate parts of the project. I did not accept output blindly: I ran the code, tested it against my own MongoDB database, and fixed the problems that appeared, such as database connection errors."

### What I verified independently
List the checks you personally did, for example:
- Ran the backend and frontend locally and confirmed the app works end to end
- Confirmed in MongoDB Atlas (Browse Collections) that users and transactions are really stored, and that passwords are stored hashed
- Ran `test-api.ps1` and recorded the results below
- Tested that a second user cannot see the first user's data

### Limitations of AI assistance I noticed
Write one or two honest points, for example errors you had to debug or places where the first output did not work.

## 8. Specific tasks where I used Code0

_Pick 3 to 5 tasks that you really did with Code0. Copy the block for each one and fill it in. The draft ideas below are only suggestions based on what this project involved; keep one only if it matches what you did._

### Task 1: (name, e.g. "Planning the architecture and creating the project structure")
- **What I asked / the task:**
- **How Code0 helped:**
- **What I checked or changed myself:**
- **Outcome:**

### Task 2: (e.g. "Building the Express REST APIs and authentication")
- **What I asked / the task:**
- **How Code0 helped:**
- **What I checked or changed myself:**
- **Outcome:**

### Task 3: (e.g. "Creating React components and the dashboard UI")
- **What I asked / the task:**
- **How Code0 helped:**
- **What I checked or changed myself:**
- **Outcome:**

### Task 4: (e.g. "Debugging the MongoDB Atlas connection errors")
- **What I asked / the task:**
- **How Code0 helped:**
- **What I checked or changed myself:** (for example: changed the DNS servers in `db.js`, and allowed my IP in Atlas Network Access)
- **Outcome:**

### Task 5 (optional): (e.g. "Testing and documentation")
- **What I asked / the task:**
- **How Code0 helped:**
- **What I checked or changed myself:**
- **Outcome:**

## Testing results

_Fill this in from your own runs._

| # | Workflow | Result | Notes |
|---|---|---|---|
| 1 | Register and login | | |
| 2 | Add income | | |
| 3 | Add expense | | |
| 4 | Edit transaction | | |
| 5 | Delete transaction | | |
| 6 | Search and filter | | |
| 7 | Set monthly budget | | |
| 8 | Budget calculations | | |
| 9 | Dashboard statistics | | |
| 10 | Analytics | | |
| 11 | Protected routes | | |
| 12 | Users cannot access each other's data | | |

**`test-api.ps1` output:** _paste your real output here._

## Known limitations
- No password reset or email verification
- No pagination on the transactions list
- Currency is fixed to INR
- JWT is stored in `localStorage` (simple, but an `httpOnly` cookie is safer for production)
- No rate limiting on login
- No automated frontend tests

## Future enhancements
Recurring transactions, CSV export, receipt uploads, multi-currency support, pagination, email-based password reset, dark mode.

## License
This project is licensed under the [MIT License](LICENSE).
