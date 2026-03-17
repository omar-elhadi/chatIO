# Chat_SocketIo - Real-Time Chat Application

<div align="center">

[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue?logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61dafb?logo=react)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express)](https://expressjs.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-4.8-010101)](https://socket.io/)
[![Vite](https://img.shields.io/badge/Vite-6.3-purple?logo=vite)](https://vitejs.dev/)
[![Docker](https://img.shields.io/badge/Docker-Containerized-2496ed?logo=docker)](https://www.docker.com/)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

A production-grade, real-time chat application showcasing modern full-stack development practices with TypeScript, React, Express, and Socket.IO.

[Features](#features) • [Tech Stack](#tech-stack) • [Quick Start](#quick-start) • [Architecture](#architecture) • [Testing](#testing) • [Contributing](#contributing)

</div>

---

## Features

### ✨ Core Functionality

- 🚀 **Real-Time Messaging** - Instant message delivery with Socket.IO
- 👥 **Room-Based Chat** - Create and join chat rooms dynamically
- 👀 **Online Users Display** - See who's active in each room
- 🔌 **Automatic Reconnection** - Seamless connection recovery
- 💬 **System Notifications** - Get alerts when users join/leave
- 🎯 **Message History** - Last 50 messages per room

### 🔒 Security

- **JWT Authentication** - Secure token-based auth
- **Input Validation** - Comprehensive XSS prevention
- **Rate Limiting** - Prevent spam and abuse
- **CORS Protection** - Configured cross-origin security
- **Security Headers** - Helmet.js integration
- **Type-Safe** - Full TypeScript strict mode

### 🧪 Testing & Quality

- **80%+ Test Coverage** - Comprehensive unit & integration tests
- **Component Testing** - React components with vitest
- **Service Testing** - Business logic isolated tests
- **ESLint Configured** - Code quality enforcement
- **TypeScript Strict** - Zero implicit any

### 📦 DevOps & Deployment

- **Docker & Compose** - Containerized dev environment
- **Multi-Stage Build** - Optimized production image
- **Environment Config** - 12-factor app compliant
- **Hot Reload** - Development with live updates
- **Production Ready** - Health checks & logging

---

## Tech Stack

| Category     | Technology             | Purpose                      |
| ------------ | ---------------------- | ---------------------------- |
| **Frontend** | React 19 + TypeScript  | Component-based UI           |
|              | Vite 6                 | Fast build tool & dev server |
|              | Socket.IO Client       | Real-time communication      |
|              | React Router 7         | Client-side navigation       |
|              | Tailwind CSS 4         | Utility-first styling        |
| **Backend**  | Express 5 + TypeScript | Web framework                |
|              | Socket.IO 4.8          | WebSocket server             |
|              | Node.js                | JavaScript runtime           |
| **Testing**  | Vitest                 | Lightning-fast test runner   |
|              | @vitest/browser-react  | React component testing      |
|              | jsdom                  | DOM simulation               |
| **DevOps**   | Docker                 | Containerization             |
|              | Docker Compose         | Multi-service orchestration  |
| **Security** | JWT                    | Authentication tokens        |
|              | Helmet.js              | Security headers             |
|              | express-validator      | Input validation             |

---

## Quick Start

### Prerequisites

- **Node.js** 20+ ([download](https://nodejs.org/))
- **Docker & Docker Compose** (optional, for containerized development)
- **Git**

### Installation

#### 1. Clone Repository

```bash
git clone https://github.com/yourusername/Chat_SocketIo.git
cd Chat_SocketIo
```

#### 2. Install Dependencies

```bash
npm install
```

#### 3. Setup Environment

```bash
cp .env.example .env
# Edit .env and change JWT_SECRET to a secure value
```

#### 4. Run in Development Mode

**Option A: Local Development**

```bash
# Terminal 1: Start Server
npm run server:dev
# Server runs on http://localhost:3000

# Terminal 2: Start Frontend
npm run dev
# Frontend runs on http://localhost:5173
```

**Option B: Docker Development**

```bash
docker-compose up --build

# Access:
# Frontend: http://localhost:5173
# Backend: http://localhost:3000
```

### Usage

1. **Open app** at `http://localhost:5173`
2. **Enter username** (3-20 alphanumeric characters)
3. **Enter room name** (e.g., "general", "random")
4. **Click Join** and start chatting!
5. **Messages update** in real-time for all users in the room

---

## Project Structure

```
Chat_SocketIo/
├── server/                      # Backend (Express.js)
│   ├── config/                 # Configuration & env variables
│   ├── middleware/             # Auth, validation, error handling
│   ├── routes/                 # API endpoints
│   ├── services/               # Business logic (message, user, room)
│   ├── types/                  # Shared TypeScript interfaces
│   ├── utils/                  # Helpers & utilities
│   ├── __tests__/              # Server tests
│   ├── app.ts                  # Express app
│   ├── socket.ts               # Socket.IO setup
│   └── index.ts                # Entry point
│
├── src/                        # Frontend (React)
│   ├── components/             # React components
│   ├── pages/                  # Page-level components
│   ├── hooks/                  # Custom React hooks
│   ├── services/               # Socket & API services
│   ├── types/                  # Frontend types
│   ├── __tests__/              # Component tests
│   ├── App.tsx                 # Root component
│   └── main.tsx                # React entry point
│
├── tests/                      # Integration tests
├── .env.example                # Environment template
├── docker-compose.yml          # Dev environment
├── Dockerfile                  # Multi-stage build
├── vitest.config.ts            # Test configuration
├── ARCHITECTURE.md             # System design docs
├── UPGRADE_PLAN.md             # Refactoring plan
└── README.md                   # This file
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed system design.

---

## Available Scripts

### Development

```bash
npm run dev              # Start Vite dev server (frontend)
npm run server:dev       # Start Express server with hot reload
npm test                # Run tests in watch mode
npm test:ui            # Run tests with UI dashboard
npm test:coverage      # Generate coverage report
npm run lint           # Run ESLint
npm run build          # Production build
npm run preview        # Preview production build
```

### Production

```bash
npm run build           # Build TypeScript & Vite
npm run serve          # Serve built app
docker build -t chat-socketio .
docker-compose up
```

---

## Testing

### Run Tests

```bash
npm test                # Watch mode
npm run test:ui        # Interactive UI
npm run test:coverage  # Coverage report
```

### Test Coverage

- **Unit Tests**: Services and utilities
- **Component Tests**: React components
- **Hook Tests**: Custom hooks
- **Integration Tests**: Socket.IO events
- **Target**: 80%+ coverage

---

## Architecture

### System Overview

The application follows a clean, layered architecture:

```
Frontend (React) ←→ Express Server ←→ Socket.IO ←→ In-Memory Store
```

For complete architecture details, see [ARCHITECTURE.md](ARCHITECTURE.md).

### Key Features

- **Service-Oriented Architecture** - Encapsulated business logic
- **Event-Driven Design** - Real-time updates via Socket.IO
- **Custom Hooks Pattern** - Reusable React logic
- **Middleware Pipeline** - Clean request processing
- **Type-Safe** - Full TypeScript strict mode
- **Well-Tested** - 80%+ coverage with vitest

---

## Security

### Implemented Security Features

✓ **JWT Authentication**  
✓ **Input Validation & Sanitization**  
✓ **XSS Prevention**  
✓ **CORS Protection**  
✓ **Rate Limiting**  
✓ **Secure Headers (Helmet.js)**  
✓ **Type-Safe Code**

---

## Environment Variables

See `.env.example` for all options:

```env
NODE_ENV=development
PORT=3000
JWT_SECRET=your_secret_key_here
CORS_ORIGIN=http://localhost:5173
VITE_API_URL=http://localhost:3000
VITE_SOCKET_URL=http://localhost:3000
LOG_LEVEL=debug
```

---

## Docker

### Development

```bash
docker-compose up --build
```

### Production

```bash
docker build -t chat-socketio:latest .
docker run -p 3000:3000 -e JWT_SECRET=your_secret chat-socketio:latest
```

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Write tests for new features
4. Commit changes (`git commit -m 'feat: add amazing feature'`)
5. Push to branch (`git push origin feature/amazing-feature`)
6. Open a Pull Request

See [CONTRIBUTING.md](CONTRIBUTING.md) for detailed guidelines.

---

## Roadmap

- [x] Core chat functionality
- [x] Real-time messaging
- [x] Docker support
- [x] Comprehensive testing
- [ ] User authentication (persistent accounts)
- [ ] Database integration
- [ ] Direct messaging
- [ ] Message reactions
- [ ] File upload

See [UPGRADE_PLAN.md](UPGRADE_PLAN.md) for the full roadmap.

---

## License

This project is licensed under the MIT License - see [LICENSE](LICENSE) file for details.

---

## Questions?

- 📧 Email: your.email@example.com
- 💼 LinkedIn: [Your Profile](https://linkedin.com/in/yourprofile)
- 🐦 Twitter: [@yourusername](https://twitter.com/yourusername)

---

<div align="center">

**Made with ❤️ for the community**

**⭐ Give us a star if you find this useful!**

[⬆ Back to top](#chat_socketio---real-time-chat-application)

</div>
