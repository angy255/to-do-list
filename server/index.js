const express = require('express');
const cors = require('cors');
const session = require('express-session');
const BetterSqlite3Store = require('better-sqlite3-session-store')(session);
const db = require('./db');
const passport = require('./passport');
const authRoutes = require('./routes/auth');
const todoRoutes = require('./routes/todos');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

// Session configuration
app.use(
  session({
    store: new BetterSqlite3Store({
      client: db,
      expired: {
        clear: true,
        intervalMs: 900000, // Clear expired sessions every 15 min
      },
    }),
    secret: 'todo-app-secret-key-change-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false, // Set to true in production with HTTPS
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      sameSite: 'lax',
    },
  })
);

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/todos', todoRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
