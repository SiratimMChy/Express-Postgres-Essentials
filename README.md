# Express-Postgres-Essentials

A backend project built with Express 5, TypeScript, and PostgreSQL (using raw parameterized queries with `pg`). It covers modular architecture, user and profile management, JWT login with refresh tokens, role-based route protection, and request logging.

## Tech Stack

- **Node.js & TypeScript** (`strict: true`, ES Modules)
- **Express 5** (`route -> controller -> service` pattern)
- **PostgreSQL** via `pg` (`Pool` with parameterized queries)
- **Auth & Security:** `bcryptjs`, `jsonwebtoken`, `cors`
- **Dev Tools:** `tsx`, `dotenv`

## Roles and Permissions

| Role | What they can access |
| :--- | :--- |
| `admin` | Get all users, get a single user, update a user |
| `agent` | Get all users, get a single user |
| `user` *(default)* | Get a single user, update a user |

Public routes (no token needed): `GET /`, `POST /api/v1/auth/login`, `POST /api/v1/users`, `DELETE /api/v1/users/:id`, and `POST /api/v1/profiles`.

## Database Tables

Tables are created automatically when the server starts via `initDB()` in `src/db/index.ts`.

### `users`

| Column | Type / Constraint | Notes |
| :--- | :--- | :--- |
| `id` | `SERIAL PRIMARY KEY` | Auto-increment ID |
| `name` | `VARCHAR(255)` | User name |
| `email` | `VARCHAR(255) UNIQUE NOT NULL` | Login email |
| `password` | `VARCHAR(255) NOT NULL` | Hashed with `bcryptjs` |
| `age` | `INT` | Optional age |
| `is_Active` | `BOOLEAN DEFAULT true` | Account status (`is_active` in Postgres) |
| `role` | `VARCHAR(20) DEFAULT 'user'` | `admin`, `agent`, or `user` |
| `cretaed_at` | `TIMESTAMP DEFAULT NOW()` | Created timestamp |
| `updated_at` | `TIMESTAMP DEFAULT NOW()` | Updated timestamp |

### `profiles`

One-to-one relation with `users`. Deleting a user cascades and deletes their profile.

| Column | Type / Constraint | Notes |
| :--- | :--- | :--- |
| `id` | `SERIAL PRIMARY KEY` | Auto-increment ID |
| `user_id` | `INT UNIQUE REFERENCES users(id) ON DELETE CASCADE` | Owner user ID |
| `bio` | `TEXT` | Short bio |
| `address` | `TEXT` | Street or city address |
| `phone` | `VARCHAR(15)` | Phone number |
| `gender` | `VARCHAR(15)` | Gender |
| `cretaed_at` | `TIMESTAMP DEFAULT NOW()` | Created timestamp |
| `updated_at` | `TIMESTAMP DEFAULT NOW()` | Updated timestamp |

## Authentication Flow

- Logging in signs an access token (`1d`) and a refresh token (`10d`).
- The refresh token is also stored in an HTTP-only cookie named `refreshToken`.
- Protected routes expect the token in the `Authorization` header (`Authorization: <token>`).
- The `auth` middleware (`src/middleware/auth.ts`) verifies the JWT, checks if the user still exists in Postgres and has `is_active = true`, checks their role, and attaches the decoded user to `req.user`.

## API Endpoints

### Root
- `GET /` — Health check route.

### Auth (`/api/v1/auth`)

**Login**
- `POST /api/v1/auth/login` (Public)

Request body:
```json
{
  "email": "raz2001@gmail.com",
  "password": "securePassword123"
}
```

Response (`200`):
```json
{
  "success": true,
  "message": "User login successfully!",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "userData": {
      "id": 1,
      "name": "Raz",
      "email": "raz2001@gmail.com",
      "age": 20,
      "is_active": true,
      "role": "user"
    }
  }
}
```

### Users (`/api/v1/users`)

- **Create User:** `POST /api/v1/users` (Public)
  Hashes the password before saving and removes it from the returned data. Role defaults to `user` if omitted.
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "securePassword123",
    "age": 24,
    "role": "user"
  }
  ```
- **Get All Users:** `GET /api/v1/users` (Protected: `admin`, `agent`)
- **Get Single User:** `GET /api/v1/users/:id` (Protected: `admin`, `agent`, `user`)
- **Update User:** `PUT /api/v1/users/:id` (Protected: `admin`, `user`)
  Supports partial updates for `name`, `password`, `age`, and `is_Active` using SQL `COALESCE`, and updates `updated_at`.
- **Delete User:** `DELETE /api/v1/users/:id` (Public)

### Profiles (`/api/v1/profiles`)

- **Create Profile:** `POST /api/v1/profiles` (Public)
  Checks that the `user_id` exists in the `users` table before inserting.
  ```json
  {
    "user_id": 1,
    "bio": "Backend developer learning Express & PostgreSQL",
    "address": "Dhaka, Bangladesh",
    "phone": "01700000000",
    "gender": "male"
  }
  ```

## Response Format

All endpoints send responses through the `sendResponse` helper (`src/utils/sencResponse.ts`):

```json
{
  "success": true,
  "message": "User created!!",
  "data": {}
}
```

Every incoming request is also logged with its method, URL, and timestamp to `logger.txt`.

## Project Structure

```text
├── README.md
├── package.json
├── tsconfig.json
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    │   └── config.ts
    ├── db/
    │   └── index.ts
    ├── middleware/
    │   ├── auth.ts
    │   ├── globalErrorHandler.ts
    │   ├── index.d.ts
    │   └── logger.ts
    ├── types/
    │   └── index.ts
    ├── utils/
    │   └── sencResponse.ts
    └── modules/
        ├── auth/
        │   ├── auth.controller.ts
        │   ├── auth.route.ts
        │   └── auth.service.ts
        ├── profiles/
        │   ├── profile.controller.ts
        │   ├── profile.route.ts
        │   └── profile.service.ts
        └── users/
            ├── user.controller.ts
            ├── user.interface.ts
            ├── user.route.ts
            └── user.service.ts
```

## Setup & Running Locally

1. Install packages:
   ```bash
   npm install
   ```

2. Add a `.env` file in the project root:
   ```env
   PORT=8000
   DB_URL=postgresql://<user>:<password>@<host>/<database>?sslmode=require
   JWT_SECRET=your_access_token_secret
   JWT_REFRESH_SECRET=your_refresh_token_secret
   ```

3. Start the dev server:
   ```bash
   npm run dev
   ```
