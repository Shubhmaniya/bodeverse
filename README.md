# 🎲 BoardVerse — Stage 2 Game Platform

> **Choose a game. Make your move. Have fun!**

BoardVerse is a modern, responsive digital board game platform built with the MERN stack (MongoDB, Express, React, Node.js).

---

## 🌟 Stage 2 Features

1. **Cyberpunk & Digital Lounge Gaming Aesthetic**:
   - Dark theme with radiant purple, cyan, emerald, and amber neon accents.
   - Interactive game cards with glowing hover effects and live badges.
   - Gaming-themed login & registration screens.

2. **Real Full-Stack Authentication**:
   - **Backend**: Express + Node.js with REST API endpoints (`/api/auth/register`, `/api/auth/login`, `/api/auth/me`).
   - **Database**: MongoDB with Mongoose Schema validation.
   - **Security**: Password hashing with `bcryptjs`, token-based session handling with `JWT` (JSON Web Tokens), and CORS support.
   - **Client**: `AuthContext` + `ProtectedRoute` preventing unauthorized access to playable games and redirecting back after login.

3. **Playable Local 2-Player Games**:
   - **Tic Tac Toe**: Interactive 3x3 grid, turn alternating (Player X vs Player O), win & draw detection, winning line glow animation, and match scoreboard.
   - **Connect Four**: 7-column × 6-row digital board, column drop buttons, gravity piece placement, horizontal/vertical/diagonal win checking, and score tracking.

4. **Future Game Placeholders**:
   - **Chess** (👥 2 Players — Coming Soon)
   - **Judgement** (👥 2+ Players — Coming Soon for Stage 3 multiplayer integration)

---

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, React Router v6, Bootstrap 5, Custom Gaming CSS
- **Backend**: Node.js, Express.js
- **Database**: MongoDB & Mongoose
- **Auth**: JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **Configuration**: `dotenv`, `cors`

---

## 📁 Project Structure

```text
BoardVerse/
│
├── client/                     # Frontend Vite + React application
│   ├── src/
│   │   ├── components/         # Navbar, Footer, GameCard, ProtectedRoute
│   │   ├── context/            # AuthContext.jsx (global authentication state)
│   │   ├── games/              # Pure game logic (ticTacToeLogic.js, connectFourLogic.js)
│   │   ├── pages/              # Home, Login, Register, TicTacToe, ConnectFour, Chess, Judgement
│   │   ├── App.jsx             # Route definitions and AuthProvider wrapper
│   │   ├── App.css             # Gaming theme styles and animations
│   │   └── main.jsx            # Entry point
│   ├── index.html
│   └── package.json
│
├── server/                     # Backend Node.js + Express API
│   ├── controllers/            # authController.js
│   ├── middleware/             # authMiddleware.js
│   ├── models/                 # User.js (Mongoose Schema)
│   ├── routes/                 # authRoutes.js
│   ├── server.js               # Express app and MongoDB connection
│   └── package.json
│
├── .env                        # Local environment variables
├── .env.example                # Template for environment variables
├── .gitignore
└── README.md
```

---

## ⚙️ Environment Variables

Create a `.env` file in the root directory (or use `.env.example` as a template):

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/boardverse
JWT_SECRET=boardverse_super_secret_jwt_key_2026
```

---

## 🚀 Getting Started

### 1. Prerequisites

- **Node.js** (v18 or higher)
- **MongoDB** (Local MongoDB Community Server running on `localhost:27017` or MongoDB Atlas URI)

### 2. Backend Setup & Run

```bash
# Navigate to the server folder
cd server

# Install dependencies
npm install

# Start the server (runs on http://localhost:5000)
npm start
```

For development with automatic restarts:

```bash
npm run dev
```

### 3. Frontend Setup & Run

In a separate terminal window:

```bash
# Navigate to the client folder
cd client

# Install dependencies
npm install

# Start the Vite development server (runs on http://localhost:5173)
npm run dev
```

---

## 🌐 Routes Overview

| Route           | Access        | Description                                         |
| --------------- | ------------- | --------------------------------------------------- |
| `/`             | Public        | Homepage with Hero banner, Game cards, and Features |
| `/login`        | Public        | Player login screen                                 |
| `/register`     | Public        | New player registration screen                      |
| `/tic-tac-toe`  | **Protected** | Playable 2-Player Tic Tac Toe Arena                 |
| `/connect-four` | **Protected** | Playable 2-Player Connect Four Arena                |
| `/chess`        | Public        | Chess placeholder page                              |
| `/judgement`    | Public        | Judgement card game placeholder page                |

---

## 📡 Backend API Endpoints

- `POST /api/auth/register` — Register a new user (`{ username, email, password }`)
- `POST /api/auth/login` — Authenticate and receive JWT (`{ email, password }`)
- `GET /api/auth/me` — Retrieve logged-in user details (requires `Bearer <token>` header)
- `GET /api/health` — API health check
