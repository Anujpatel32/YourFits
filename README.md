# YourFits — Clothing E-Commerce Platform

A premium, full-stack, responsive clothing e-commerce web application. Built with Node.js/Express backend, MySQL database storage, and a React frontend.

---

## Technical Stack Details

- **Frontend**: React via Create React App (CRA), styled using CSS variables, custom styles, and CSS Modules. Exposes an integrated customer shop flow and role-guarded admin panel dashboard.
- **Backend**: Node.js + Express API. Includes Helmet security headers, Express-Rate-Limiter, Morgan logs, and global error handling filters.
- **Authentication**: Stateless secure authentication via JWT access and refresh token exchange pairs.
- **Database**: Relational MySQL. Uses transactions for secure ordering items ledger updates and prepared statements to prevent SQL injection.
- **Payments**: Integrated Mock Payment gateway with high-integrity order confirmation calculations.

---

## Project Structure & Architecture

```
YourFits/
├── server/                          # Node.js + Express backend
│   ├── src/
│   │   ├── config/db.js             # MySQL Pool Connection configuration
│   │   ├── db/                      # DB SQL schema & seeds files
│   │   ├── middleware/              # Auth checks, admins guards, errors filters
│   │   ├── models/                  # Custom DB classes mapping SQL queries
│   │   ├── controllers/             # Business controllers coordinating models
│   │   ├── routes/                  # Express path endpoints mapper
│   │   ├── utils/                   # JWT helpers, passwords encrypt, mock gateway
│   │   └── index.js                 # Entry boot app listener
│   └── package.json
│
├── client/                          # React customer & admin UI
│   ├── public/                      # Static assets & index DOM container
│   ├── src/
│   │   ├── api/axios.js             # Interceptor checking 401s for silent refreshes
│   │   ├── context/                 # AuthContext and CartContext states nodes
│   │   ├── components/              # Headers navs, footers, route guards
│   │   ├── pages/                   # Catalog search, checkouts, profiles, panels
│   │   ├── styles/                  # Color palettes, custom resets, scrollbar
│   │   └── App.js                   # Application routing and setup
│   └── package.json
│
└── README.md                        # Running instructions (This file)
```

---

## Local Setup & Installation

### Prerequisites
1. **Node.js** v18+ and `npm` package manager.
2. **MySQL Database Server** running locally (e.g. via MySQL Workbench, XAMPP, or manual installation).

### Step 1: Configure the MySQL Database
Log in to your MySQL terminal and load the schema and default seed data:

```bash
# 1. Login to MySQL
mysql -u root -p

# 2. Within the MySQL prompt, run the schema creation:
mysql> SOURCE server/src/db/schema.sql;

# 3. Load seed data (creates Men/Women categories, 16 product cards, and 2 default user credentials):
mysql> SOURCE server/src/db/seed.sql;
```

*Note: Alternatively, if you have your MySQL path configured, you can run the npm shorthand command `npm run db:setup` from the `server/` directory.*

### Step 2: Configure Environment Variables
Inside the `server/` folder, a default `.env` and `.env.example` file are supplied. Make sure they match your local database access parameters:
```env
PORT=5000
NODE_ENV=development

# MySQL DB Connection
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=yourfits

# JWT Security Secrets
JWT_SECRET=yourfits-super-secret-jwt-key-change-in-production
JWT_REFRESH_SECRET=yourfits-refresh-secret-key-change-in-production
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
```

### Step 3: Run the Express Backend
Navigate to the `server` directory, install packages, and boot the hot-reloading development server:
```bash
cd server
npm install
npm run dev
```
*The API will boot and connect successfully to MySQL. Express starts listening on port `http://localhost:5000`.*

### Step 4: Run the React Frontend
Open a new terminal window, navigate to the `client` directory, install required packages, and start the local webpack dev server:
```bash
cd client
npm install
npm start
```
*The React UI boots up and opens automatically inside your browser at `http://localhost:3000`.*

---

## Default Testing Accounts (Admin & Customer)

To bypass sign-up, use the pre-configured credentials stored securely within `seed.sql`:

1. **Administrator Profile (Full Access to CRUD tab metrics & statuses updates)**:
   - **Email**: `admin@yourfits.com`
   - **Password**: `Admin@123`

2. **Customer Profile (Browse catalog, test shopping bag, make payments)**:
   - **Email**: `customer@yourfits.com`
   - **Password**: `Customer@123`

---

## Custom Layout Highlights

- **Navy & Gold aesthetic**: Modern dark-mode palette customized for e-commerce.
- **Glassmorphic panels**: High-end blur overlays utilizing pure CSS variables.
- **Dynamic Filter Grid**: Responsive layouts matching standard customer devices.
- **Stateful Silent Refresh**: Interceptor that auto-renews expired user sessions behind the scenes.
- **Transaction Safety**: MySQL database locks supporting inventory deduct during high traffic checkout volumes.
