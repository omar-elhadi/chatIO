# Chat_SocketIO - Professional Chat Application

A modern, scalable real-time chat application built with Node.js, Express, React, TypeScript, and Socket.IO.

## Features

### Core Features
- 🔐 Secure authentication with JWT tokens
- 💬 Real-time messaging with Socket.IO
- 🚪 Chat rooms with member management
- 👥 User profiles and presence detection
- 🔔 Real-time notifications
- 🔍 User search functionality
- 📱 Responsive UI with Tailwind CSS

### Technical Highlights
- **Backend**: Node.js + Express + TypeScript
- **Frontend**: React + Vite + TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Real-time**: Socket.IO with authentication
- **Security**: JWT, password hashing (argon2), XSS protection
- **DevOps**: Docker + Docker Compose + GitHub Actions CI/CD
- **Code Quality**: ESLint + TypeScript strict mode

## Quick Start

### Prerequisites
- Docker & Docker Compose (recommended)
- Node.js 20+ and npm 10+ (for local development)
- PostgreSQL 16+ (if running without Docker)

### Using Docker (Recommended)

```bash
# Copy environment template
cp .env.example .env

# Start development environment
npm run docker:dev

# View logs
npm run docker:logs

# Stop services
npm run docker:dev:down
```

Application will be available at:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000/api
- **Database**: localhost:5432 (postgres:postgres)

### Local Development

```bash
# Install dependencies
npm install

# Setup database
npx prisma migrate dev

# Start backend
npm run server:dev

# In another terminal, start frontend
npm run dev
```

## Project Structure

```
.
├── backend/                    # Node.js backend
│   ├── src/
│   │   ├── server.ts          # Express server setup
│   │   ├── routes/            # API route handlers
│   │   ├── services/          # Business logic
│   │   ├── middleware/        # Express middleware
│   │   ├── utils/             # Utility functions
│   │   ├── types/             # TypeScript types
│   │   └── db.ts              # Prisma client singleton
│   ├── prisma/
│   │   ├── schema.prisma      # Database schema
│   │   └── migrations/        # Database migrations
│   └── package.json
├── src/                        # React frontend
│   ├── components/            # React components
│   ├── hooks/                 # Custom React hooks
│   ├── services/              # API client services
│   ├── App.tsx                # Main app component
│   └── main.tsx               # React entry point
├── Dockerfile                  # Production image
├── Dockerfile.dev              # Development image
├── docker-compose.yml          # Production stack
├── docker-compose.dev.yml      # Development stack
└── .github/workflows/          # GitHub Actions CI/CD
```

## API Documentation

### Authentication Endpoints

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "username": "john_doe"
}

Response: { token, user }
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}

Response: { token, user }
```

### Room Endpoints
```http
GET /api/rooms                    # List all rooms
POST /api/rooms                   # Create new room
GET /api/rooms/:id               # Get room details
PUT /api/rooms/:id               # Update room
DELETE /api/rooms/:id            # Delete room
POST /api/rooms/:id/join         # Join room
POST /api/rooms/:id/leave        # Leave room
GET /api/rooms/:id/members       # Get room members
```

### Message Endpoints
```http
GET /api/messages                # Get messages with pagination
POST /api/messages               # Send message
PUT /api/messages/:id            # Edit message
DELETE /api/messages/:id         # Delete message
GET /api/messages/search         # Search messages
```

### User Endpoints
```http
GET /api/users                   # List users
GET /api/users/search            # Search users
GET /api/users/:id               # Get user details
PUT /api/users/:id               # Update user profile
```

## Socket.IO Events

### Authentication
```javascript
io('http://localhost:3000', {
  auth: { token: 'your_jwt_token' }
})
```

### Room Events
```javascript
socket.emit('join-room', { roomId })
socket.emit('leave-room', { roomId })
socket.on('room-updated', (data) => { })
```

### Message Events
```javascript
socket.emit('send-message', { roomId, content })
socket.on('new-message', (message) => { })
socket.emit('typing', { roomId })
socket.on('user-typing', (data) => { })
```

### Notifications
```javascript
socket.on('notification', (notification) => { })
socket.emit('mark-notification-read', { notificationId })
```

## Development

### Available Scripts

```bash
# Backend
npm run server:dev               # Start backend with hot-reload
npm run server:build             # Build TypeScript
npm run lint                     # Run ESLint

# Frontend
npm run dev                      # Start Vite dev server
npm run build                    # Build for production
npm run preview                  # Preview production build

# Both
npm run dev:all                  # Start both backend & frontend

# Docker
npm run docker:dev               # Start full dev stack
npm run docker:up                # Start production stack
npm run docker:logs              # View container logs
npm run docker:build             # Build production image

# Database
npm run db:up                    # Start PostgreSQL
npm run db:down                  # Stop PostgreSQL
npm run db:studio                # Open Prisma Studio
npx prisma migrate dev           # Create migration
npm run db:seed                  # Seed test data
```

### Code Quality

```bash
npm run lint                     # Run ESLint
npx tsc --noEmit                 # Type check
npm run test:backend             # Run backend tests
npm run test                     # Run frontend tests
npm run test:coverage            # Generate coverage report
npm run test:all                 # Run all tests
```

## Deployment

### Using Docker

```bash
# Build production image
npm run docker:build

# Run with environment variables
docker run -p 3000:3000 \
  -e DATABASE_URL="postgresql://..." \
  -e JWT_SECRET="your_secret" \
  chat-socketio:latest
```

### Environment Variables

See `.env.example` for all available variables. Key variables:

```bash
# Database
DATABASE_URL=postgresql://user:password@host:5432/database

# Auth
JWT_SECRET=your_32_char_minimum_secret_key_here
JWT_EXPIRY=7d

# Server
NODE_ENV=production
PORT=3000
CORS_ORIGIN=https://yourdomain.com
```

For detailed deployment instructions, see [DEPLOYMENT.md](DEPLOYMENT.md).

## Security

- ✅ JWT-based authentication with token expiration
- ✅ Passwords hashed with argon2id
- ✅ XSS protection via input sanitization
- ✅ CORS enabled with origin validation
- ✅ SQL injection prevention via Prisma ORM
- ✅ Rate limiting ready (configurable)
- ✅ HTTPS support (reverse proxy recommended)

## Performance

- Multi-stage Docker builds for optimized images
- Database connection pooling via Prisma
- Client-side caching strategies
- WebSocket connection optimization
- Code splitting with Vite

## Testing

```bash
# Run all tests
npm run test:all

# Run tests in watch mode
npm run test:watch
npm run test:backend:watch

# Generate coverage report
npm run test:coverage
npm run test:backend:coverage
```

Tests are located in:
- Frontend: `src/__tests__/`
- Backend: `backend/src/__tests__/`

## Troubleshooting

For common issues and solutions, see [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

Common issues:
- Backend won't start: Check port 3000 and database connection
- Socket.IO connection fails: Verify JWT token and CORS settings
- Database errors: Ensure PostgreSQL is running and migrations are applied

## Contributing

Please see [.github/CONTRIBUTING.md](.github/CONTRIBUTING.md) for guidelines.

### Commit Format
Follow [Conventional Commits](https://www.conventionalcommits.org/):
- `feat:` new feature
- `fix:` bug fix
- `docs:` documentation
- `test:` tests
- `chore:` dependencies, config

## License

MIT License - See LICENSE file for details

## Support

For issues, please open a GitHub issue with:
- Clear description
- Steps to reproduce
- Expected vs actual behavior
- Environment details (Node version, OS, etc.)

## Roadmap

- [ ] End-to-end encryption
- [ ] File upload support
- [ ] Voice/video calls
- [ ] Message reactions
- [ ] Advanced search
- [ ] User roles & permissions
- [ ] Database replication
- [ ] API rate limiting
- [ ] Message threading
- [ ] Custom emojis

---

**Built with ❤️ using modern web technologies**
