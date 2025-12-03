# DSE Project API

Simple Node.js/Express REST API for authentication and todos using MySQL.

## Features
- Register and login (bcrypt + JWT)
- CRUD for todos
- MySQL connection using `mysql2` pool

## Prerequisites
- Node.js (16+ recommended)
- MySQL server
- Optional: Postman or Thunder Client for API testing

## Install
1. Clone repository
2. Install dependencies:

```powershell
npm install
```

## Environment variables
Create a `.env` file in the project root with the following keys:

```
PORT=3005
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASS=your_mysql_password
DB_NAME=dse_backend
JWT_SECRET=your_jwt_secret
```

## Database schema
Create the database and tables (run in MySQL client):

```sql
CREATE DATABASE IF NOT EXISTS dse_backend;
USE dse_backend;

CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100),
  email VARCHAR(100) UNIQUE,
  password VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS todos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  completed TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Run
Start the dev server (uses `nodemon`):

```powershell
npm run dev
```

Server will run on `http://localhost:<PORT>` (default `3005`).

## API Endpoints
All endpoints are prefixed with `/api`.

- Auth
  - `POST /api/auth/register` — register user
    - Body JSON: `{ name, email, password, passwordConfirm }`
  - `POST /api/auth/login` — login
    - Body JSON: `{ email, password }`

- Todos
  - `POST /api/todos` — create a todo
    - Body JSON: `{ title, description }`
  - `GET /api/todos` — list todos
  - `GET /api/todos/:id` — get single todo
  - `PUT /api/todos/:id` — update todo (partial)
    - Body JSON: `{ title?, description?, completed? }`
  - `DELETE /api/todos/:id` — delete todo

## Testing with Postman / Thunder
See `postman_test_guide.md` for step-by-step Postman instructions and example requests you can import.

## Troubleshooting
- `ECONNREFUSED` connecting to MySQL:
  - Ensure MySQL server is running and listening on `DB_HOST`/`DB_PORT`.
  - Verify credentials and that the `dse_backend` database exists.
- `WRONG_VERSION_NUMBER` or OpenSSL errors in API client:
  - That means you requested `https://` but server runs plain HTTP. Use `http://` unless you configure HTTPS on the server.

## Next steps / Improvements
- Add user ownership for todos (link `todos.user_id` to `users.id` and require auth)
- Add input validation and better error handling
- Add tests and CI

---
If you want, I can also export a Postman collection JSON with the register/login/todo requests ready to import.