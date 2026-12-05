# 🚀 Express-Postgres-Essentials

> **Modular REST API Backend with Express 5, TypeScript, and PostgreSQL**
>
> *A clean, modular backend fundamentals project featuring raw parameterized SQL queries, JWT authentication with refresh tokens, role-based access control (RBAC), request logging, and standardized response handling.*

---

## 🛠️ Technology Stack & Architecture

| Technology / Concept | Implementation |
| :--- | :--- |
| **Runtime** | Node.js (ES Modules) |
| **Language** | TypeScript (`strict: true`) |
| **Framework** | Express.js 5.x (Modular architecture: `route` → `controller` → `service`) |
| **Database** | PostgreSQL with native `pg` (`Pool`) — parameterized SQL queries (`$1, $2`) |
| **Authentication** | `jsonwebtoken` (Access Token & HTTP-only Cookie Refresh Token) |
| **Password Security** | `bcryptjs` hashing & comparison |
| **Middleware** | `cors`, custom request `logger` (`logger.txt`), `auth` RBAC guard, `globalErrorHandler` |
| **Response Helper** | Centralized `sendResponse` utility |

---

## 👥 User Roles & Access Control

| Role | Allowed Actions (Users Module) |
| :--- | :--- |
| **admin** | • View all users (`GET /api/v1/users`)<br>• View single user (`GET /api/v1/users/:id`)<br>• Update user (`PUT /api/v1/users/:id`) |
| **agent** | • View all users (`GET /api/v1/users`)<br>• View single user (`GET /api/v1/users/:id`) |
| **user** *(default)* | • View single user (`GET /api/v1/users/:id`)<br>• Update user (`PUT /api/v1/users/:id`) |

> Public routes include `GET /`, `POST /api/v1/auth/login`, `POST /api/v1/users`, `DELETE /api/v1/users/:id`, and `POST /api/v1/profiles`.

---

## 🗄️ Database Schema Design

Tables are automatically initialized on server startup via `initDB()` in `src/db/index.ts`.

### Table 1: `users`
| Field | Type / Constraint | Description |
| :--- | :--- | :--- |
| `id` | `SERIAL PRIMARY KEY` | Unique identifier for each user |
| `name` | `VARCHAR(255)` | Full display name |
| `email` | `VARCHAR(255) UNIQUE NOT NULL` | Unique login email |
| `password` | `VARCHAR(255) NOT NULL` | Hashed password using `bcryptjs` |
| `age` | `INT` | Optional user age |
| `is_Active` | `BOOLEAN DEFAULT true` | Account active status (`is_active` in PostgreSQL) |
| `role` | `VARCHAR(20) DEFAULT 'user'` | Access role (`admin`, `agent`, `user`) |
| `cretaed_at` | `TIMESTAMP DEFAULT NOW()` | Account creation timestamp |
| `updated_at` | `TIMESTAMP DEFAULT NOW()` | Last update timestamp |

### Table 2: `profiles` *(1-to-1 with `users`)*
| Field | Type / Constraint | Description |
| :--- | :--- | :--- |
| `id` | `SERIAL PRIMARY KEY` | Unique identifier for each profile |
| `user_id` | `INT UNIQUE REFERENCES users(id) ON DELETE CASCADE` | Links profile to a user (cascade deletes with user) |
| `bio` | `TEXT` | User biography |
| `address` | `TEXT` | User address |
| `phone` | `VARCHAR(15)` | Contact phone number |
| `gender` | `VARCHAR(15)` | User gender |
| `cretaed_at` | `TIMESTAMP DEFAULT NOW()` | Profile creation timestamp |
| `updated_at` | `TIMESTAMP DEFAULT NOW()` | Last update timestamp |

---

## 🔐 Authentication & Security Rules

- **JWT Payload:** `{ id, email, name, is_active, role }`
- **Token Expiry:** Access Token (`1d`) & Refresh Token (`10d`, stored in HTTP-only cookie `refreshToken`)
- **Protected Header:** `Authorization: <JWT_TOKEN>`
- **Middleware Checks (`src/middleware/auth.ts`):**
  1. Verifies token presence (`401`) and signature using `JWT_SECRET`.
  2. Confirms user exists in PostgreSQL (`404`) and `is_active` is `true` (`403`).
  3. Validates user role against route permissions (`401`).
  4. Attaches decoded payload to `req.user`.

---

## 🌐 API Endpoints Specification

### 🔹 Health Check
- **`GET /`** — Returns server status (`200 OK`).

### 🔹 Auth Module (`/api/v1/auth`)

#### 1. User Login
- **Endpoint:** `POST /api/v1/auth/login`
- **Access:** Public
- **Request Body:**
  ```json
  {
    "email": "raz2001@gmail.com",
    "password": "securePassword123"
  }
  ```
- **Success Response (`200 OK`):** Sets `refreshToken` cookie and returns:
  ```json
  {
    "success": true,
    "message": "User login successfully!",
    "data": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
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

---

### 🔹 Users Module (`/api/v1/users`)

#### 2. Create User
- **Endpoint:** `POST /api/v1/users`
- **Access:** Public
- **Request Body:**
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "securePassword123",
    "age": 24,
    "role": "user"
  }
  ```
- **Success Response (`200 OK`):** Password is hashed before insert and omitted from response.

#### 3. Get All Users
- **Endpoint:** `GET /api/v1/users`
- **Access:** Protected (`admin`, `agent`)
- **Header:** `Authorization: <JWT_TOKEN>`

#### 4. Get Single User
- **Endpoint:** `GET /api/v1/users/:id`
- **Access:** Protected (`admin`, `agent`, `user`)
- **Header:** `Authorization: <JWT_TOKEN>`
- **Error Case:** `404` if user does not exist.

#### 5. Update User
- **Endpoint:** `PUT /api/v1/users/:id`
- **Access:** Protected (`admin`, `user`)
- **Header:** `Authorization: <JWT_TOKEN>`
- **Note:** Uses SQL `COALESCE` for partial updates (`name`, `password`, `age`, `is_Active`) and automatically updates `updated_at = NOW()`. Password is re-hashed if provided.

#### 6. Delete User
- **Endpoint:** `DELETE /api/v1/users/:id`
- **Access:** Public
- **Note:** Cascades to remove the associated record in `profiles`.

---

### 🔹 Profiles Module (`/api/v1/profiles`)

#### 7. Create Profile
- **Endpoint:** `POST /api/v1/profiles`
- **Access:** Public
- **Request Body:**
  ```json
  {
    "user_id": 1,
    "bio": "Backend developer learning Express & PostgreSQL",
    "address": "Dhaka, Bangladesh",
    "phone": "01700000000",
    "gender": "male"
  }
  ```
- **Note:** Verifies that `user_id` exists in `users` before creating the profile.

---

## 🚨 Standard Response Structure

All responses across controllers and middlewares are formatted through `sendResponse`:

```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

---

## 📂 Project Folder Structure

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

---

## ⚙️ Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory:
```env
PORT=8000
DB_URL=postgresql://<user>:<password>@<host>/<database>?sslmode=require
JWT_SECRET=your_access_token_secret
JWT_REFRESH_SECRET=your_refresh_token_secret
```

### 3. Run Development Server
```bash
npm run dev
```

The server will start on `http://localhost:8000` and automatically initialize the PostgreSQL tables.
