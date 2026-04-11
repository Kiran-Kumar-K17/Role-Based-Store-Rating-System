# Store Rating System

A full-stack web application where users can submit and manage ratings for registered stores. Built with role-based access control supporting three distinct user roles.

---

## Roles

| Role                     | Capabilities                                                                         |
| ------------------------ | ------------------------------------------------------------------------------------ |
| **System Administrator** | Manage users & stores, view dashboard stats, search/filter/sort all records          |
| **Normal User**          | Browse & search stores, submit/edit ratings (1–5), view personal and overall ratings |
| **Store Owner**          | View ratings received, see store average rating                                      |

---

## Tech Stack

**Backend** — Node.js, Express.js, PostgreSQL, Prisma ORM, JWT, bcryptjs, Zod  
**Frontend** — React.js (Vite), React Router v6, Axios, Custom CSS  
**Dev Tools** — Docker, Postman

---

## Prerequisites

- Node.js v16+
- npm
- Docker & Docker Compose
- Git

---

## Setup

### 1. Clone

```bash
git clone https://github.com/Kiran-Kumar-K17/Role-Based-Store-Rating-System.git
cd store-rating-system
```

### 2. Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
DATABASE_URL="postgresql://postgres:postgres123@localhost:5432/store_rating?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-this"
JWT_EXPIRE="7d"
PORT=5000
BCRYPT_ROUNDS=10
NODE_ENV=development
```

```bash
docker compose up -d                          # Start PostgreSQL
npx prisma migrate dev --name init            # Run migrations
npx prisma generate                           # Generate Prisma client
node prisma/seed.js                           # Seed database
npm run dev                                   # Start server → http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev                                   # → http://localhost:5173
```

---

## Database Schema

**User** — `id`, `name` (20–60 chars), `email` (unique), `password` (hashed), `address` (max 400 chars), `role` (ADMIN | USER | STORE_OWNER)

**Store** — `id`, `name`, `email`, `address`, `ownerId` → User, `createdBy` → User

**Rating** — `id`, `rating` (1–5), `userId` → User, `storeId` → Store _(unique per user+store)_

---

## API Reference

### Auth — `/api/auth`

| Method | Endpoint           | Description       | Access        |
| ------ | ------------------ | ----------------- | ------------- |
| POST   | `/register`        | Register new user | Public        |
| POST   | `/login`           | Login             | Public        |
| PUT    | `/update-password` | Change password   | Authenticated |
| GET    | `/me`              | Get current user  | Authenticated |

### Stores — `/api/stores`

| Method | Endpoint | Description     | Access        |
| ------ | -------- | --------------- | ------------- |
| GET    | `/`      | List all stores | Authenticated |
| GET    | `/:id`   | Get store by ID | Authenticated |
| POST   | `/`      | Create store    | Admin         |

### Ratings — `/api/ratings`

| Method | Endpoint                     | Description               | Access              |
| ------ | ---------------------------- | ------------------------- | ------------------- |
| POST   | `/stores/:storeId`           | Submit rating             | Authenticated       |
| PUT    | `/stores/:storeId`           | Update rating             | Authenticated       |
| GET    | `/stores/:storeId/my-rating` | Get own rating            | Authenticated       |
| GET    | `/stores/:storeId/ratings`   | Get all ratings for store | Store Owner / Admin |

### Admin — `/api/admin`

| Method | Endpoint           | Description     | Access |
| ------ | ------------------ | --------------- | ------ |
| GET    | `/dashboard/stats` | Dashboard stats | Admin  |
| GET    | `/users`           | List all users  | Admin  |
| GET    | `/users/:id`       | Get user by ID  | Admin  |
| POST   | `/users`           | Create user     | Admin  |
| GET    | `/stores`          | List all stores | Admin  |
| POST   | `/stores`          | Create store    | Admin  |

---

## Validation Rules

| Field    | Rule                                                 |
| -------- | ---------------------------------------------------- |
| Name     | 20–60 characters                                     |
| Address  | Max 400 characters                                   |
| Password | 8–16 chars, min 1 uppercase, min 1 special character |
| Email    | Standard email format                                |
| Rating   | Integer between 1 and 5                              |

---

## Test Credentials

| Role        | Email             | Password  |
| ----------- | ----------------- | --------- |
| Admin       | admin@example.com | Admin@123 |
| Store Owner | owner@example.com | Owner@123 |
| Normal User | user@example.com  | User@123  |

---

## Project Structure

```
store-rating-system/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── storeController.js
│   │   │   ├── ratingController.js
│   │   │   └── adminController.js
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js
│   │   │   ├── roleMiddleware.js
│   │   │   └── validationMiddleware.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── storeRoutes.js
│   │   │   ├── ratingRoutes.js
│   │   │   └── adminRoutes.js
│   │   ├── utils/
│   │   │   ├── validationSchemas.js
│   │   │   ├── jwtUtils.js
│   │   │   └── passwordUtils.js
│   │   └── app.js
│   ├── .env
│   ├── docker-compose.yml
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Layout/
    │   │   │   ├── Navbar.jsx
    │   │   │   ├── Navbar.css
    │   │   │   └── Layout.jsx
    │   │   ├── Auth/
    │   │   │   ├── Login.jsx
    │   │   │   ├── Login.css
    │   │   │   ├── Register.jsx
    │   │   │   └── Register.css
    │   │   ├── Admin/
    │   │   │   ├── AdminDashboard.jsx
    │   │   │   ├── AdminDashboard.css
    │   │   │   ├── UserList.jsx
    │   │   │   ├── StoreList.jsx
    │   │   │   └── CreateUser.jsx
    │   │   ├── User/
    │   │   │   ├── UserDashboard.jsx
    │   │   │   ├── UserDashboard.css
    │   │   │   ├── StoreCard.jsx
    │   │   │   ├── StoreCard.css
    │   │   │   ├── RatingModal.jsx
    │   │   │   └── RatingModal.css
    │   │   ├── StoreOwner/
    │   │   │   ├── OwnerDashboard.jsx
    │   │   │   ├── OwnerDashboard.css
    │   │   │   ├── RatingsList.jsx
    │   │   │   └── RatingsList.css
    │   │   └── Common/
    │   │       ├── LoadingSpinner.jsx
    │   │       ├── LoadingSpinner.css
    │   │       └── PrivateRoute.jsx
    │   ├── services/
    │   │   └── api.js
    │   ├── contexts/
    │   │   └── AuthContext.jsx
    │   ├── App.jsx
    │   ├── App.css
    │   ├── index.css
    │   └── main.jsx
    ├── package.json
    └── index.html
```

---

## Troubleshooting

**DB connection error**

```bash
docker ps                        # Check container status
docker compose down && docker compose up -d
docker logs store-rating-db
```

**Prisma errors**

```bash
npx prisma generate
npx prisma migrate reset
npx prisma migrate dev --name init
```


---

