# Troubleshooting Guide

## Common Issues

### Backend won't start

#### Issue: Port 3000 already in use

```bash
# Check if port 3000 is in use
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or use a different port
PORT=3001 npm run server:dev
```

#### Issue: Database connection failed

```bash
# Check if PostgreSQL is running
docker-compose ps

# Start database
npm run db:up

# Check DATABASE_URL
echo $DATABASE_URL

# Test connection
psql $DATABASE_URL -c "SELECT 1"
```

#### Issue: Cannot find module

```bash
# Reinstall dependencies
rm -rf node_modules
npm install

# Clear build cache
npm run server:build -- --clean

# Start again
npm run server:dev
```

#### View detailed logs

```bash
npm run docker:logs

# Or directly
npm run server:dev
```

### Frontend won't start

#### Issue: Vite dev server fails

```bash
# Check Node version (must be 18+)
node --version

# Clear cache
rm -rf .vite node_modules
npm install

# Rebuild
npm run build

# Start frontend
npm run dev
```

#### Issue: Build errors

```bash
# Check TypeScript errors
npx tsc --noEmit

# Run ESLint
npm run lint

# Fix lint issues
npm run lint -- --fix
```

### Database connection fails

#### Issue: Cannot connect to PostgreSQL

```bash
# Check PostgreSQL is running
docker-compose ps

# Start PostgreSQL
npm run db:up

# Check connection string
cat .env | grep DATABASE_URL

# Verify with psql
psql postgresql://postgres:postgres@localhost:5432/chat_socketio
```

#### Issue: Migrations failed

```bash
# Check migration status
npx prisma migrate status

# Apply pending migrations
npx prisma migrate deploy

# Or reset database (⚠️ deletes data)
npx prisma migrate reset

# Seed test data
npm run db:seed
```

#### Issue: Prisma client not found

```bash
# Generate Prisma client
npx prisma generate

# Reinstall
npm install

# Start again
npm run server:dev
```

### Socket.IO connection fails

#### Issue: WebSocket connection fails

```javascript
// Check JWT token is valid
console.log(localStorage.getItem('token'));

// Check server is running
curl http://localhost:3000/api/auth/verify

// Check browser console for errors
// F12 → Console tab
```

#### Issue: CORS errors

```bash
# Check CORS_ORIGIN in .env
cat .env | grep CORS_ORIGIN

# Verify frontend URL matches
# Frontend: http://localhost:5173
# CORS_ORIGIN should include this

# Restart backend after .env changes
npm run server:dev
```

#### Issue: Authentication failed

```bash
# Verify token in browser
localStorage.getItem('token')

# Check token is expired
jq -R 'split(".") | .[1] | @base64d | fromjson' <<< "$TOKEN"

# Try logging in again
// Go to login page
// Enter credentials
// Check browser Network tab
```

### Frontend build errors

#### Issue: TypeScript compilation errors

```bash
npm run lint

# Fix auto-fixable issues
npm run lint -- --fix

# Check types
npx tsc --noEmit
```

#### Issue: Module resolution errors

```bash
# Check import paths
# Should be: import Component from '@/components/...'

# Verify tsconfig.json paths
cat tsconfig.app.json | grep paths -A 5

# Reinstall
rm -rf node_modules
npm install
npm run build
```

#### Issue: Large bundle size

```bash
# Analyze bundle
npm run build -- --analyze

# Check for duplicates
npm ls

# Update packages
npm update
```

### Authentication issues

#### Issue: Login fails

```bash
# Check user exists
docker-compose exec postgres psql -U postgres -d chat_socketio -c "SELECT * FROM users;"

# Check password format (must meet requirements)
# At least 8 characters
# At least one uppercase letter
# At least one number

# Try creating new user
# Via API or test seed
npm run db:seed
```

#### Issue: Token expired

```bash
# Check JWT_EXPIRY in .env
cat .env | grep JWT_EXPIRY

# Check browser console
// F12 → Application → Local Storage

// Should see token with format: xxx.yyy.zzz

// Expired tokens will be rejected by server
```

#### Issue: Unauthorized errors

```bash
# Check Authorization header
# Should be: Authorization: Bearer <token>

# Check token is valid
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/users

# Try logging out and in again
```

### Tests failing

#### Issue: Tests won't run

```bash
# Clear test cache
npm run test:all -- --clearCache

# Run with verbose output
npm run test:backend -- --reporter=verbose

# Check test setup
cat backend/vitest.config.ts
```

#### Issue: Database tests fail

```bash
# Ensure test database exists
npx prisma migrate deploy

# Check DATABASE_URL for test env
echo $DATABASE_URL

# Run with logging
npm run test:backend -- --reporter=verbose
```

#### Issue: Component tests fail

```bash
# Update snapshots
npm run test -- --update

# Check for missing mocks
npm run test -- --reporter=verbose

# Clear node_modules
rm -rf node_modules && npm install
```

## Performance Issues

### Slow responses

#### Issue: API calls take too long

```bash
# Check database indexes
docker-compose exec postgres psql -U postgres -d chat_socketio -c "\du"

# Check query performance
EXPLAIN ANALYZE SELECT * FROM messages WHERE room_id = 1;

# Add missing indexes
CREATE INDEX idx_messages_room_id ON messages(room_id);
```

#### Issue: Database queries slow

```bash
# Check connections
docker-compose exec postgres psql -U postgres -c "SELECT count(*) FROM pg_stat_activity;"

# View slow queries
SET log_min_duration_statement = 1000;

# Vacuum and analyze
docker-compose exec postgres psql -U postgres -c "VACUUM ANALYZE;"
```

#### Issue: Socket.IO latency

```bash
# Check network tab in DevTools
// F12 → Network tab

// Look for:
// - High latency (>100ms)
// - Dropped connections
// - Reconnection loops
```

### High memory usage

#### Issue: Server memory leak

```bash
# Check memory usage
docker stats

# Inspect heap
node --inspect server.js

# Open chrome://inspect in Chrome

# Take heap snapshots and compare
```

#### Issue: Build process uses too much memory

```bash
# Use --max-old-space-size
NODE_OPTIONS="--max-old-space-size=2048" npm run build

# Or in package.json
"build": "NODE_OPTIONS=--max-old-space-size=2048 vite build"
```

#### Issue: Frontend uses too much memory

```bash
# Check for memory leaks in useEffect
npm run test:coverage

# Profile with DevTools
// F12 → Performance tab

// Record session and analyze
```

## Security Issues

### Suspicious activity

#### Issue: Multiple failed login attempts

```bash
# Check logs for pattern
docker-compose logs app | grep "login"

# Check IP of attacker
grep "failed" logs/security.log | head -20

# Block IP with firewall
sudo ufw deny from <IP>
```

#### Issue: Unusual database queries

```bash
# Check audit logs
SELECT * FROM pg_stat_statements;

# Monitor slow queries
SET log_min_duration_statement = 5000;

# Review access logs
tail -f /var/log/postgresql/postgresql.log
```

### Injection attacks

#### Issue: SQL injection attempts

```bash
# Check Prisma prevents injection (it does)
// Prisma uses parameterized queries by default

# Never use raw queries
❌ prisma.$queryRaw(`SELECT * FROM users WHERE email = '${email}'`)

✅ prisma.$queryRaw`SELECT * FROM users WHERE email = ${email}`
```

#### Issue: XSS attempts

```bash
# Check input validation
// Backend validates all inputs

// Frontend sanitizes with DOMPurify (recommended)
import DOMPurify from 'dompurify'
const clean = DOMPurify.sanitize(userInput)

// Never use dangerouslySetInnerHTML
```

## Version Compatibility

### Node.js version mismatch

```bash
# Check current version
node --version

# Expected: v20.x.x or higher

# Install correct version with nvm
nvm install 20
nvm use 20
```

### PostgreSQL version issues

```bash
# Check PostgreSQL version
psql --version

# Inside container
docker-compose exec postgres postgres --version

# Expected: PostgreSQL 16+
```

### Package version conflicts

```bash
# Check for conflicts
npm ls

# Force resolution
npm install --legacy-peer-deps

# Update all packages
npm update

# Lock versions in package-lock.json
npm ci
```

## Docker Issues

### Container won't start

```bash
# Check logs
docker-compose logs <service>

# Rebuild image
docker-compose build --no-cache

# Remove dangling images
docker image prune
```

### Volume mount issues

```bash
# Check volumes
docker volume ls

# Inspect volume
docker volume inspect <volume_name>

# Clean up unused volumes
docker volume prune
```

### Network issues

```bash
# Check network
docker network ls

# Inspect network
docker network inspect <network_name>

# Verify services can communicate
docker-compose exec app:ping postgres
```

## Getting Help

### Before asking for help:

1. Check this troubleshooting guide
2. Check logs: `npm run docker:logs`
3. Search [GitHub Issues](../../../issues)
4. Check [Stack Overflow](https://stackoverflow.com/questions/tagged/socket.io)

### When opening an issue:

Include:

- **Error message** (complete, not truncated)
- **Steps to reproduce** (detailed, reproducible)
- **Expected behavior** (what should happen)
- **Actual behavior** (what happens instead)
- **System info**:
  - Node.js version: `node --version`
  - npm version: `npm --version`
  - OS: macOS/Linux/Windows
  - Docker version: `docker --version`
- **Relevant logs**:
  ```bash
  npm run docker:logs > logs.txt
  ```
- **Minimal reproducible example** if applicable

### Useful diagnostic commands

```bash
# System info
uname -a
node --version
npm --version
docker --version
docker-compose --version

# Check all services
docker-compose ps

# View all logs
docker-compose logs --tail=200

# Check resource usage
docker stats

# Test connectivity
curl http://localhost:3000/api/auth/verify
curl http://localhost:5173

# Check database
psql $DATABASE_URL -c "SELECT COUNT(*) FROM users;"
```

---

Still stuck? Check [DEPLOYMENT.md](DEPLOYMENT.md) and [README.md](README.md) for more information.
