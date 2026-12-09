# Campus Canteen: College Canteen Food Ordering System with AI Budget Recommendation

A full MERN stack app (MongoDB, Express, React + Vite, Node). Students order food from the college canteen, track orders live, and get **AI combo suggestions that fit their budget**. Admins manage the menu, orders and sales analytics.

## Features
**Students:** register / login (JWT), forgot and reset password, home page (hero, categories, featured, popular, AI banner), menu with search, category filter, price sort, veg filter and availability, food details page, a cart that works before login and merges after, checkout (pickup or campus delivery, cash/UPI/card), confirmation page, live order tracking (Placed → Accepted → Preparing → Ready → Completed), order history with reorder and cancel, and a profile page (edit details, change password, recent orders).

**AI Budget Recommendation:** a budget slider plus preference (Best Value / Veg / Non-Veg / Healthy / High Protein). It returns the top 5 combo cards with images and adds a whole combo to the cart in one click.

**Admin:** admin login, dashboard (students, orders, revenue, pending orders, 7-day chart), food CRUD with image upload and an availability toggle, order management (accept, reject with a reason, update status, view details), analytics (daily, weekly and monthly sales, most-ordered foods, revenue by category), and a students list.

## How the AI recommendation works
Think of a smart friend at the counter trying every plate you could build with your money:
1. **Filter:** keep only available foods that match the preference.
2. **Shortlist:** rank foods by rating, popularity and preference fit, then keep the best 24.
3. **Search:** a depth-first search tries every combo of up to 5 different items whose total is within budget. Items are sorted by price, so it stops early once a combo goes over (branch and bound).
4. **Score (0–100):** budget usage + number of items + balance (a main plus a drink, snack or dessert) + variety + rating + preference fit (protein grams, low calories, non-veg share).
5. **Diversify:** return the top 5, skipping near-duplicates.

Code: `server/src/services/recommendation.service.js` · Test: `npm run test:reco`

## Folder structure
```
canteen-ai/
├── server/
│   ├── server.js                 # starts the server, graceful shutdown
│   ├── .env.example
│   ├── uploads/                  # uploaded + seeded food images
│   └── src/
│       ├── app.js                # express, helmet, cors, rate limit, routes
│       ├── config/               # env.js, db.js (MongoDB), paths.js
│       ├── models/               # User, Food, Cart, Order
│       ├── controllers/          # auth, food, cart, order, admin, recommendation
│       ├── routes/               # one router per module + index.js
│       ├── services/             # recommendation, cart, order, analytics
│       ├── middleware/           # auth (JWT), validate, upload (multer), error
│       ├── validators/           # express-validator rules
│       ├── utils/                # ApiError, asyncHandler, token, mailer, helpers
│       └── seed/                 # sample menu, users and 60 days of orders
└── client/
    ├── index.html, vite.config.js, tailwind.config.js, vercel.json
    └── src/
        ├── api/                  # axios client + service functions
        ├── context/              # AuthContext, CartContext
        ├── components/           # Navbar, FoodCard, OrderTracker, Modal, ...
        ├── layouts/              # MainLayout, AdminLayout (sidebar)
        ├── pages/                # Home, Menu, FoodDetails, Cart, Checkout, ...
        │   └── admin/            # Dashboard, ManageFoods, ManageOrders, Analytics, Users
        ├── hooks/, utils/
        └── index.css             # Tailwind + component classes
```

## Installation (local)
Requirements: Node.js 18+ and MongoDB (local, or a free MongoDB Atlas cluster).

```bash
# 1. Backend
cd server
npm install
cp .env.example .env        # Windows: copy .env.example .env
#    edit .env → set MONGO_URI and a long JWT_SECRET
npm run seed                # sample menu, admin, demo student, sample orders
npm run dev                 # http://localhost:5000

# 2. Frontend (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173
```

**Demo logins (after seeding)**
- Student: `student@canteen.com` / `Student@123`
- Admin: `admin@canteen.com` / `Admin@123` (at `/admin/login`)

## Environment variables
**server/.env**
| Key | Example | Notes |
|---|---|---|
| NODE_ENV | development | `production` when deployed |
| PORT | 5000 | |
| MONGO_URI | mongodb://127.0.0.1:27017/canteen_ai | or your Atlas URI |
| JWT_SECRET | long random string | required |
| JWT_EXPIRES_IN | 7d | |
| CLIENT_URL | http://localhost:5173 | comma-separated list for CORS; the first one is used in reset links |
| APP_TIMEZONE | Asia/Kolkata | used for analytics grouping |
| ADMIN_EMAIL / ADMIN_PASSWORD | admin@canteen.com / Admin@123 | used by the seed script |
| SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM | | optional; without them the reset link is printed in the console and shown on screen in development |

**client/.env**
| Key | Notes |
|---|---|
| VITE_API_URL | leave empty locally (Vite proxies `/api` and `/uploads`). In production, set your API URL, e.g. `https://canteen-api.onrender.com` |

Generate a JWT secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

## API reference (base `/api`)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | /auth/register | public | Register a student |
| POST | /auth/login | public | Login (`role: "admin"` for admin login) |
| POST | /auth/forgot-password | public | Send a reset link |
| POST | /auth/reset-password/:token | public | Set a new password |
| GET | /auth/me | user | Current user |
| PUT | /auth/profile | user | Edit profile |
| PUT | /auth/change-password | user | Change password |
| GET | /foods?search=&category=&sort=&veg=&available= | public | List foods |
| GET | /foods/home | public | Featured + popular |
| GET | /foods/categories | public | Categories with counts |
| GET | /foods/:id | public | Food details + related |
| POST / PUT / DELETE | /foods, /foods/:id | admin | Create / update / delete (multipart, field `image`) |
| PATCH | /foods/:id/availability | admin | Toggle availability |
| GET / POST / DELETE | /cart | user | Get / add / clear cart |
| POST | /cart/bulk | user | Add many items (combos, reorder) |
| PATCH / DELETE | /cart/:foodId | user | Set quantity / remove |
| POST | /orders | user | Place an order from the cart |
| GET | /orders/my?status=active\|past | user | My orders |
| GET | /orders/:id | user | Order details |
| PATCH | /orders/:id/cancel | user | Cancel (only while "Placed") |
| POST | /orders/:id/reorder | user | Copy items to the cart |
| GET | /admin/stats | admin | Dashboard metrics |
| GET | /admin/analytics?range=daily\|weekly\|monthly | admin | Sales, top foods, categories |
| GET | /admin/orders?status=&search=&page= | admin | All orders |
| GET | /admin/orders/:id | admin | Order details |
| PATCH | /admin/orders/:id/status | admin | `{ status, reason? }` |
| GET | /admin/users | admin | Students with order totals |
| GET | /recommendations?budget=100&preference=veg | public | Top 5 combos |

Responses look like `{ success, message, ...data }`. Errors look like `{ success: false, message, details? }` with the right HTTP status.

## Deployment guide
**1. Database: MongoDB Atlas (free)**
Create a cluster, add a database user, and allow network access (`0.0.0.0/0` for Render). Copy the connection string into `MONGO_URI` and add a database name, e.g. `/canteen_ai`.

**2. Backend: Render (or Railway)**
- New Web Service → connect the repo → Root directory `server`
- Build: `npm install` · Start: `npm start`
- Env vars: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL=https://your-app.vercel.app`, `APP_TIMEZONE=Asia/Kolkata`, plus SMTP if needed
- Seed once from your own machine, using the Atlas URI in your local .env: `npm run seed -- --force`
- Note: Render's free disk is temporary, so uploaded images disappear on redeploy. For production, either paste image URLs in the food form or move uploads to Cloudinary/S3 (`middleware/upload.js` is the only place to change).

**3. Frontend: Vercel (or Netlify)**
- Import the repo → Root directory `client` → Framework: Vite
- Env var `VITE_API_URL=https://your-api.onrender.com`
- `vercel.json` / `public/_redirects` already handle page refreshes on client-side routes.

**Single-server option:** run `npm run build` in `client`, then start the server with `NODE_ENV=production SERVE_CLIENT=true`. Express serves `client/dist`. Set `CLIENT_URL` to that same URL.

## Production notes
Passwords are hashed with bcrypt (12 rounds). Reset tokens are stored hashed and expire in 15 minutes. Other safeguards: helmet headers, CORS allow-list, rate limits on auth and the API, input validation on every write route, prices always read from the database (never trusted from the client), and a central error handler.

Possible next steps: online payments (Razorpay), real-time status via Socket.IO, and Cloudinary image storage.
