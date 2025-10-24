# Deployment Guide - CRM Machine Tracking System

## Quick Start (Development)

### Prerequisites
- Node.js 16+ 
- MongoDB 4.4+
- Git

### 1. Clone and Setup
```bash
git clone <repository-url>
cd sih
chmod +x setup.sh
./setup.sh
```

### 2. Start Services
```bash
# Terminal 1: Backend
cd backend && npm run dev

# Terminal 2: Frontend  
cd frontend && npm start

# Terminal 3: Mock Data Simulation
cd mock-data && npm run simulate
```

### 3. Access Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **WebSocket**: ws://localhost:5000

## Production Deployment

### Frontend Deployment (Vercel)

1. **Install Vercel CLI**
```bash
npm i -g vercel
```

2. **Deploy Frontend**
```bash
cd frontend
vercel --prod
```

3. **Environment Variables in Vercel**
```
REACT_APP_API_URL=https://your-backend-url.com/api
REACT_APP_WS_URL=https://your-backend-url.com
```

### Backend Deployment (Railway)

1. **Install Railway CLI**
```bash
npm install -g @railway/cli
```

2. **Login and Deploy**
```bash
cd backend
railway login
railway init
railway up
```

3. **Environment Variables in Railway**
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/crm_tracking
JWT_SECRET=your-production-secret
FRONTEND_URL=https://your-frontend-url.com
NODE_ENV=production
```

### Database (MongoDB Atlas)

1. **Create MongoDB Atlas Account**
2. **Create Cluster**
3. **Get Connection String**
4. **Update MONGODB_URI in backend**

### Domain Configuration

1. **Custom Domain Setup**
2. **SSL Certificates**
3. **CORS Configuration**
4. **WebSocket Proxy Settings**

## Docker Deployment

### Dockerfile (Backend)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

### Dockerfile (Frontend)
```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Docker Compose
```yaml
version: '3.8'
services:
  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - MONGODB_URI=mongodb://mongo:27017/crm_tracking
    depends_on:
      - mongo

  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    depends_on:
      - backend

  mongo:
    image: mongo:4.4
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

volumes:
  mongo_data:
```

## Performance Optimization

### Frontend
- **Code Splitting**: Implement lazy loading
- **Image Optimization**: Use WebP format
- **Bundle Analysis**: Analyze bundle size
- **CDN**: Use CDN for static assets

### Backend
- **Database Indexing**: Add proper indexes
- **Caching**: Implement Redis caching
- **Compression**: Enable gzip compression
- **Rate Limiting**: Configure appropriate limits

### Database
- **Connection Pooling**: Optimize connections
- **Indexes**: Add compound indexes
- **Sharding**: For large datasets
- **Backup Strategy**: Regular backups

## Monitoring & Logging

### Application Monitoring
- **Uptime Monitoring**: Pingdom/UptimeRobot
- **Performance Monitoring**: New Relic/DataDog
- **Error Tracking**: Sentry
- **Log Aggregation**: ELK Stack

### Database Monitoring
- **MongoDB Atlas Monitoring**
- **Query Performance Analysis**
- **Index Usage Statistics**
- **Connection Pool Monitoring**

## Security Checklist

### Authentication
- [ ] JWT tokens with proper expiration
- [ ] Password hashing with bcrypt
- [ ] Rate limiting implemented
- [ ] CORS properly configured

### Data Security
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention
- [ ] XSS protection
- [ ] HTTPS enforcement

### Infrastructure
- [ ] Environment variables secured
- [ ] Database access restricted
- [ ] API keys rotated regularly
- [ ] Security headers configured

## Backup & Recovery

### Database Backup
```bash
# MongoDB backup
mongodump --uri="mongodb+srv://..." --out=backup/

# Restore
mongorestore --uri="mongodb+srv://..." backup/
```

### Application Backup
- **Code Repository**: Git with proper branching
- **Environment Configs**: Secure storage
- **Database Dumps**: Regular automated backups
- **File Storage**: Cloud storage with versioning

## Scaling Strategy

### Horizontal Scaling
- **Load Balancer**: Nginx/HAProxy
- **Multiple Backend Instances**
- **Database Replication**
- **CDN for Static Assets**

### Vertical Scaling
- **Increase Server Resources**
- **Database Optimization**
- **Caching Implementation**
- **Query Optimization**

## Troubleshooting

### Common Issues
1. **CORS Errors**: Check frontend URL in backend CORS config
2. **WebSocket Connection**: Verify WebSocket URL and ports
3. **Database Connection**: Check MongoDB URI and network access
4. **Build Failures**: Check Node.js version and dependencies

### Debug Commands
```bash
# Check backend logs
railway logs

# Check frontend build
npm run build

# Test API endpoints
curl http://localhost:5000/api/health

# Check WebSocket connection
wscat -c ws://localhost:5000
```

## Support

For deployment issues:
1. Check logs for error messages
2. Verify environment variables
3. Test database connectivity
4. Check network configurations

**Smart India Hackathon 2025 - Ministry of Agriculture & Farmers Welfare**


