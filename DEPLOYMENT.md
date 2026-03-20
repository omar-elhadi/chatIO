# Deployment Guide

## Prerequisites

- Docker & Docker Compose installed
- Server with Docker support (AWS EC2, DigitalOcean, Heroku, etc.)
- PostgreSQL backup strategy
- SSL certificate (recommended)

## Deployment Methods

### 1. Docker Compose (Recommended for Teams)

```bash
# On production server
git clone <repo>
cd Chat_SocketIO

# Setup environment
cp .env.example .env
# Edit .env with production values

# Start services
docker-compose up -d

# View logs
docker-compose logs -f app

# Update application
git pull
docker-compose up -d --build
```

### 2. Manual Docker Deployment

```bash
# Build image
docker build -t ChatIO:1.0.0 .

# Run container
docker run -d \
  --name ChatIO \
  -p 3000:3000 \
  -e DATABASE_URL="postgresql://..." \
  -e JWT_SECRET="..." \
  -e NODE_ENV=production \
  ChatIO:1.0.0
```

### 3. Cloud Deployment

#### AWS EC2

```bash
# SSH into EC2 instance
ssh -i key.pem ec2-user@instance-ip

# Install Docker
sudo yum update -y
sudo yum install docker -y
sudo systemctl start docker

# Clone and deploy
git clone <repo>
cd Chat_SocketIO
docker-compose up -d
```

#### DigitalOcean Droplet

```bash
# SSH into Droplet
ssh root@droplet_ip

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Clone and deploy
git clone <repo>
cd Chat_SocketIO
docker-compose up -d
```

#### Heroku

```bash
# Install Heroku CLI
curl https://cli-assets.heroku.com/install.sh | sh

# Login to Heroku
heroku login

# Create app
heroku create ChatIO

# Set environment variables
heroku config:set DATABASE_URL=postgresql://...
heroku config:set JWT_SECRET=...

# Deploy
git push heroku main
```

## Database Management

### Backup

```bash
# Backup PostgreSQL
docker-compose exec postgres pg_dump -U postgres chat_socketio > backup.sql

# Backup with compression
docker-compose exec postgres pg_dump -U postgres chat_socketio | gzip > backup.sql.gz

# Backup to S3
docker-compose exec postgres pg_dump -U postgres chat_socketio | \
  aws s3 cp - s3://my-bucket/backups/backup-$(date +%Y%m%d).sql.gz
```

### Restore Backup

```bash
# Restore from local file
docker-compose exec -T postgres psql -U postgres chat_socketio < backup.sql

# Restore from compressed file
gunzip < backup.sql.gz | docker-compose exec -T postgres psql -U postgres chat_socketio

# Restore from S3
aws s3 cp s3://my-bucket/backups/backup.sql.gz - | gunzip | \
  docker-compose exec -T postgres psql -U postgres chat_socketio
```

### Migrations

```bash
# Apply pending migrations
docker-compose exec app npx prisma migrate deploy

# Create new migration
npx prisma migrate dev --name description

# Reset database (caution: deletes all data)
npx prisma migrate reset
```

## Monitoring & Maintenance

### Logs

```bash
# View real-time logs
docker-compose logs -f

# View specific service
docker-compose logs -f app

# View last 100 lines
docker-compose logs --tail=100

# Export logs
docker-compose logs > application.log

# Follow logs with timestamps
docker-compose logs -f --timestamps
```

### Health Checks

```bash
# Check service status
curl http://localhost:3000/api/auth/verify

# Check database
docker-compose exec postgres pg_isready -U postgres

# Check all services
docker-compose ps

# Check resource usage
docker stats
```

### Container Management

```bash
# Restart specific service
docker-compose restart app

# Restart all services
docker-compose restart

# Rebuild and restart
docker-compose up -d --build

# Remove stopped containers
docker-compose rm -f

# Verify services are running
docker-compose ps
```

## Updates & Patching

### Update Application

```bash
# Pull latest code
git pull

# Update dependencies
docker-compose exec app npm install

# Apply migrations
docker-compose exec app npx prisma migrate deploy

# Rebuild and restart
docker-compose up -d --build

# Verify deployment
docker-compose logs -f app
```

### Security Updates

```bash
# Check for vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix

# Update packages
npm update

# Rebuild and test
npm run build
npm run test:all

# Deploy updates
git add .
git commit -m "chore: security updates"
git push
docker-compose up -d --build
```

## Performance Optimization

### Frontend Optimization

- Enable gzip compression
- Use CDN for static assets
- Implement browser caching
- Code splitting and lazy loading
- Minification in production

### Backend Optimization

- Implement database indexes
- Use connection pooling
- Enable response caching
- Optimize database queries
- Monitor API response times

### Database Optimization

```sql
-- Create indexes for common queries
CREATE INDEX idx_messages_room_id ON messages(room_id);
CREATE INDEX idx_messages_created_at ON messages(created_at DESC);
CREATE INDEX idx_users_email ON users(email);

-- Vacuum and analyze
VACUUM ANALYZE;
```

### Docker Optimization

- Use multi-stage builds
- Minimize image size
- Use Alpine base images
- Remove unnecessary dependencies
- Implement proper caching strategies

## Security Hardening

### HTTPS/TLS Configuration

```bash
# Using nginx reverse proxy with SSL
docker-compose.yml includes nginx service:

services:
  nginx:
    image: nginx:alpine
    ports:
      - "443:443"
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - /etc/letsencrypt:/etc/letsencrypt
    depends_on:
      - app
```

### Firewall Configuration

```bash
# Allow only necessary ports
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable
```

### Secret Management

```bash
# Use environment variables (never commit secrets)
# Store in:
# - .env (local, never commit)
# - Docker secrets (for Swarm)
# - AWS Secrets Manager
# - HashiCorp Vault

# Rotate secrets regularly
# - Change JWT_SECRET
# - Update database passwords
```

### Database Security

```bash
# Strong password
DATABASE_URL=postgresql://admin:SecurePassword123!@host:5432/db

# Network isolation
# - Run database in private subnet
# - Restrict database access to app only
# - Use SSL connections to database

# Backup encryption
# - Encrypt backups at rest
# - Encrypt during transmission
```

### Regular Maintenance

```bash
# Daily
- Monitor application logs
- Check system resources
- Verify backups completed

# Weekly
- Review security logs
- Check for failed login attempts
- Run security scans

# Monthly
- Update dependencies
- Review and rotate secrets
- Test backup restore
- Performance analysis

# Quarterly
- Security audit
- Dependency updates
- Capacity planning
```

## Disaster Recovery

### Backup Strategy

```bash
# Automated daily backups at 2 AM
0 2 * * * /scripts/backup-database.sh

# Keep backups
# - 7 daily backups
# - 4 weekly backups
# - 12 monthly backups
```

### Restore Procedure

```bash
# 1. Stop application
docker-compose down

# 2. Restore database
docker-compose exec -T postgres psql -U postgres < backup.sql

# 3. Verify data
SELECT COUNT(*) FROM users;

# 4. Start application
docker-compose up -d

# 5. Test functionality
curl http://localhost:3000/api/auth/verify
```

### High Availability Setup

```yaml
# Load balancing
frontend:
  - Primary: app1
  - Secondary: app2
  - Load Balancer: nginx/haproxy

# Database replication
primary_db -> replica_db

# Session persistence
- Redis for session storage
- Sticky sessions via load balancer
```

## Troubleshooting Deployment

### Container won't start

```bash
# Check logs
docker-compose logs app

# Rebuild image
docker-compose build --no-cache

# Check environment variables
docker-compose config | grep -i database
```

### Database connection errors

```bash
# Verify database is running
docker-compose ps

# Test connection
docker-compose exec postgres psql -U postgres -c "SELECT 1"

# Check DATABASE_URL format
echo $DATABASE_URL
```

### Port conflicts

```bash
# Find process using port
lsof -i :3000

# Kill process (if needed)
kill -9 <PID>

# Change port in docker-compose.yml
```

## Monitoring Stack

### Recommended Tools

- **Logs**: ELK Stack (Elasticsearch, Logstash, Kibana)
- **Metrics**: Prometheus + Grafana
- **Tracing**: Jaeger
- **APM**: New Relic, DataDog, or Scout
- **Uptime**: UptimeRobot, Pingdom

### Example Prometheus Setup

```yaml
services:
  prometheus:
    image: prom/prometheus
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
    ports:
      - "9090:9090"
```

## Cost Optimization

- Use managed databases (RDS, Cloud SQL)
- Implement auto-scaling
- Schedule non-critical services
- Use spot instances for CI/CD
- Optimize storage and backups
- Monitor and alert on unusual costs

---

For issues, refer to [TROUBLESHOOTING.md](TROUBLESHOOTING.md) and [README.md](README.md).
