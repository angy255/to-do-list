# Todo App

A full-stack to-do list application with user authentication.

## Tech Stack

- **Frontend:** React (Vite) + React Router
- **Backend:** Node.js / Express
- **Auth:** Passport.js (local strategy) with bcrypt
- **Database:** SQLite (better-sqlite3)

## Getting Started

### 1. Install dependencies

```bash
# Server
cd server && npm install

# Client
cd ../client && npm install
```

### 2. Run the app

Open two terminals:

```bash
# Terminal 1 — start the backend (port 3001)
cd server && npm run dev

# Terminal 2 — start the frontend (port 5173)
cd client && npm run dev
```

Then open **http://localhost:5173** in your browser.

### 3. Usage

1. **Register** a new account with your name, email, and password.
2. **Login** with your credentials.
3. **Add tasks**, check them off as complete, or uncheck to mark incomplete.
4. **Delete** individual tasks or use **Clear All** to remove everything.
5. **Sign Out** when done — your tasks persist and will be there when you log back in.
