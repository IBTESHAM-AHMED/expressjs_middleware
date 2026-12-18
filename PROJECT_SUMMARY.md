# Express.js Middleware & Authentication: Project Summary

A practice REST API built with **Express 5 + TypeScript + PostgreSQL**. It covers the fundamentals of Express middleware, a layered module structure, and JWT-based authentication with role-based authorization.

## 1. Tech Stack

| Area | Tool |
|---|---|
| Runtime / language | Node.js, TypeScript |
| Web framework | Express 5 |
| Database | PostgreSQL (`pg` connection pool) |
| Password hashing | `bcryptjs` (10 salt rounds) |
| Authentication | `jsonwebtoken` (access + refresh tokens) |
| Other middleware | `cors`, `cookie-parser`, `dotenv` |
| Dev runner | `tsx watch` (`npm run dev`) |

## 2. Project Structure

```
src/
├── server.ts            # Entry point: initDB() + app.listen()
├── app.ts               # Express app: middleware stack + route mounting
├── config/index.ts      # Reads .env (PORT, DATABASE_URL, JWT secrets)
├── db/index.ts          # pg Pool + table creation (users, profile)
├── middleware/
│   ├── logger.ts            # Custom request logger -> logger.txt
│   ├── auth.ts              # JWT verification + role check
│   ├── globalErrorHandler.ts# Central error handler
│   └── index.d.ts           # Adds req.user to Express's Request type
├── modules/
│   ├── users/    (route -> controller -> service, + interface)
│   ├── auth/     (route -> controller -> service)
│   └── profile/  (route -> controller -> service)
├── types/index.ts       # Role type and User_Role constants
└── utils/sendResponse.ts# Placeholder for a response helper (empty)
```

**Pattern:** each feature is a module with three layers. The **route** maps URLs to handlers. The **controller** handles the request and response. The **service** holds the SQL and business logic.

## 3. Middleware

Middleware in `app.ts` runs in this order:

| # | Middleware | Type | Purpose |
|---|---|---|---|
| 1 | `cors(corsOptions)` | Third-party | Restricts allowed origin |
| 2 | `cookieParser()` | Third-party | Populates `req.cookies` (used for the refresh token) |
| 3 | `express.json()` / `express.text()` / `express.urlencoded()` | Built-in | Parses request bodies |
| 4 | `logger` | Custom | Appends `Method / URL / Time` to `logger.txt` |
| 5 | `auth(...roles)` | Custom, route-level | Authenticates and authorizes per route |
| 6 | `globalErrorHandler` | Custom, error-handling | Catches errors passed via `next(error)` and returns a 500 JSON response |

`auth(...roles)` is a **middleware factory**: it takes allowed roles and returns the middleware function. For example, `auth(User_Role.admin, User_Role.user)`.

## 4. Database Schema

**users**: `id` (PK), `name`, `email` (unique, not null), `password` (hashed), `age`, `is_active`, `role` (default `'User'`), `created_at`, `updated_at`

**profile**: `id` (PK), `user_id` (unique FK -> `users.id`, `ON DELETE CASCADE`), `bio`, `address`, `phone`, `gender`, `created_at`, `updated_at`

The relationship is **one-to-one**: one user has at most one profile. Deleting a user also deletes their profile.

## 5. API Endpoints

Base URL: `http://localhost:8000`

### Users: `/api/v1/users`
| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/` | Public | Register a user (password is hashed) |
| GET | `/` | Admin, Agent | List all users |
| GET | `/:id` | Admin, User | Get one user |
| PUT | `/:id` | Admin, User | Update name, password, age, is_active |
| DELETE | `/:id` | Admin, User | Delete a user |

### Auth: `/api/v1/auth`
| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/login` | Public | Returns access token and user. Sets the refresh token as an HTTP-only cookie |
| POST | `/refresh-token` | Cookie | Issues a new access token from the refresh-token cookie |

### Profiles: `/api/v1/profiles`
| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/` | Public | Create a profile for an existing `user_id` |

## 6. Authentication Flow

1. **Login:** the server finds the user by email, compares the password with `bcrypt.compare`, and checks `is_active`.
2. **Tokens issued:**
   - Access token: valid for **1 hour**, sent in the response body.
   - Refresh token: valid for **10 days**, stored in an **HTTP-only cookie**, so JavaScript can't read it (XSS protection).
3. **Protected requests:** the client sends the access token in the `Authorization` header.
4. **`auth` middleware:**
   1. Reject if the token is missing (401).
   2. `jwt.verify` the token.
   3. Look up the user in the DB (404 if not found).
   4. Reject if the user is inactive (403).
   5. Reject if the role isn't allowed for the route (401).
   6. Attach the decoded payload to `req.user` and call `next()`.
5. **Refresh:** when the access token expires, `/refresh-token` verifies the cookie with the refresh secret and issues a new access token.

## 7. Concepts Demonstrated

- Application-level, route-level, built-in, third-party, and error-handling middleware
- Middleware order and `next()` / `next(error)`
- Middleware factory (higher-order function) for role-based access control
- Layered architecture (route -> controller -> service)
- Parameterized SQL queries (`$1, $2`) to prevent SQL injection
- `COALESCE` for partial updates and default values
- Password hashing and JWT access/refresh token strategy
- Cookie security options: `httpOnly`, `sameSite`, `secure`
- TypeScript: interfaces, `Partial` / `Omit` utility types, `as const`, global type augmentation (`req.user`)
- Environment configuration with `dotenv`

## 8. Known Limitations and Possible Improvements

These are listed honestly as next steps, not hidden:

| Issue | Where | Suggested fix |
|---|---|---|
| `GET` user endpoints return the `password` hash | `user.service.ts` | Select explicit columns, or strip `password` |
| Update stores the new password **unhashed** | `updateUserFromDB` | `bcrypt.hash` before saving |
| Controllers send a 404 and then also try to send a 200 (headers-already-sent error) | `updateUser`, `deleteUser` | Add `return` before the 404 response |
| "User not found" returns 500 instead of 404 | `getSingleUser` | Return 404 directly |
| Any logged-in `User` can read, update, or delete **any** user by id | `user.route.ts` | Check `req.user.id === id` unless the user is an Admin |
| Anyone can register with `role: "Admin"` | `createUserIntoDB` | Ignore `role` on public registration |
| Profile creation is not protected | `profile.route.ts` | Add `auth()` middleware |
| Logger prints `null` on every successful write | `logger.ts` | `if (err) console.log(err)` |
| `initDB()` is not awaited before the server starts | `server.ts` | `await initDB()` |
| Error responses include the raw `error` object | controllers | Return only `message` in production |
| `utils/sendResponse.ts` is an empty stub | `utils/` | Implement a shared response helper |
| `Bearer` prefix isn't handled in the `Authorization` header | `auth.ts` | Strip `Bearer ` before verifying |

## 9. How to Run

```bash
npm install
# create .env with:
#   PORT=8000
#   DATABASE_URL=postgresql://user:password@localhost:5432/dbname
#   JWT_SECRET=<secret>
#   JWT_REFRESH_SECRET=<another secret>
npm run dev
```

On startup the console shows `Express server is listening on port 8000` and `Database Connected!`. The tables are created automatically.
