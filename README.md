# 🎮 Kahoot Clone - Real-Time Quiz Platform

A full-stack multiplayer quiz application inspired by Kahoot, featuring real-time gameplay, dynamic scoring, and interactive leaderboards.

![Status](https://img.shields.io/badge/status-active-success.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)

## ✨ Features

- 🎯 **Real-time Multiplayer** - Support for 50+ concurrent players
- 📝 **Quiz Builder** - Create custom quizzes with multiple-choice questions
- ⚡ **Live Gameplay** - WebSocket-powered synchronization with <200ms latency
- 🏆 **Dynamic Scoring** - Points based on correctness and speed
- 📊 **Live Leaderboards** - Real-time rankings after each question
- 📱 **Responsive Design** - Works seamlessly on all devices

## 🛠️ Tech Stack

**Frontend:** React 18 • Vite • Tailwind CSS • Socket.io-client  
**Backend:** Node.js • Express • Socket.io • MongoDB • Mongoose

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB v7.0+
- npm v10+

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/kahoot-local.git
cd kahoot-local
```

2. **Setup Backend**
```bash
cd server
npm install
cp .env.example .env
# Edit .env with your MongoDB URI
```

3. **Setup Frontend**
```bash
cd ../client
npm install
cp .env.example .env
```

4. **Start MongoDB**
```bash
mongod --dbpath ./data/db
```

5. **Run the Application**
```bash
# Terminal 1 - Backend (http://localhost:3000)
cd server && npm run dev

# Terminal 2 - Frontend (http://localhost:5173)
cd client && npm run dev
```

6. **Open your browser** → `http://localhost:5173`

## 📁 Project Structure

```
kahoot-local/
├── server/              # Backend (Node.js + Express)
│   ├── features/        # Quiz & Game controllers
│   ├── models/          # MongoDB schemas
│   ├── sockets/         # Socket.io handlers
│   └── index.js         # Entry point
│
└── client/              # Frontend (React + Vite)
    ├── src/
    │   ├── components/  # UI components
    │   ├── hooks/       # Custom React hooks
    │   └── services/    # API & Socket clients
    └── index.html
```

## 🎯 How to Play

### As a Host
1. Create a quiz using the Quiz Builder
2. Start a game session → Get a 6-digit PIN
3. Share the PIN with players
4. Control question flow and view live results

### As a Player
1. Enter the game PIN
2. Choose a nickname
3. Answer questions quickly for bonus points
4. Check your ranking on the leaderboard

## 🔧 Environment Variables

**Backend** (`server/.env`)
```env
MONGODB_URI=mongodb://localhost:27017/kahoot_clone
PORT=3000
CLIENT_URL=http://localhost:5173
```

**Frontend** (`client/.env`)
```env
VITE_API_URL=http://localhost:3000/api
VITE_SOCKET_URL=http://localhost:3000
```

## 📡 API Overview

### REST Endpoints
- **Quizzes**: `POST|GET|PUT|DELETE /api/quizzes`
- **Games**: `POST /api/games/create`, `GET /api/games/:pin/results`

### WebSocket Events (Namespace: `/game`)
- Player actions: `join-game`, `submit-answer`
- Host actions: `start-question`, `end-question`
- Broadcasts: `player-joined`, `leaderboard-update`

## 🏆 Scoring Algorithm

```javascript
Base Points = Question Value (100-2000)
Time Bonus = (Remaining Time / Total Time) × (Base Points × 0.5)
Final Score = Base Points + Time Bonus (if correct)
```

Answer faster to earn up to **50% bonus points**! 🚀

## 🔒 Security Features

- ✅ Server-side score validation
- ✅ Input sanitization
- ✅ CORS protection
- ✅ Rate limiting
- ✅ Helmet security headers

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

Inspired by [Kahoot!](https://kahoot.com/) - Built with modern web technologies and real-time architecture patterns.

---

**Made with ❤️ by San20506**
