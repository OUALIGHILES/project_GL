# DZ-RentIt Deployment Guide

## Deployment Options

### 1. Vercel (Recommended for Next.js)

Vercel is the optimal choice for Next.js applications with zero-config deployment.

#### Steps:
1. **Push to GitHub**
   ```bash
   git push origin main
   ```

2. **Connect to Vercel**
   - Go to [Vercel.com](https://vercel.com)
   - Click "New Project"
   - Select your GitHub repository
   - Click "Import"

3. **Configure Environment Variables**
   In Vercel dashboard → Settings → Environment Variables:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key
   SUPABASE_SERVICE_ROLE_KEY=your-key
   CHARGILY_SECRET_KEY=your-key
   NEXT_PUBLIC_CHARGILY_PUBLIC_KEY=your-key
   NEXT_PUBLIC_APP_URL=https://your-domain.com
   ```

4. **Deploy**
   - Click "Deploy"
   - Automatic deployments on push to main

#### Advantages:
- Zero configuration
- Automatic HTTPS
- Global CDN
- Preview deployments
- Built-in analytics
- Serverless functions

### 2. Docker + Self-Hosted

For complete control over infrastructure.

#### Build and Run Locally

```bash
# Build image
docker build -t dz-rentit:latest .

# Run container
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_SUPABASE_URL=your-url \
  -e NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key \
  -e SUPABASE_SERVICE_ROLE_KEY=your-key \
  dz-rentit:latest
```

#### Using Docker Compose

```bash
# Create .env file with all variables
cat > .env.production << EOF
NEXT_PUBLIC_SUPABASE_URL=your-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key
SUPABASE_SERVICE_ROLE_KEY=your-key
CHARGILY_SECRET_KEY=your-key
NEXT_PUBLIC_CHARGILY_PUBLIC_KEY=your-key
NEXT_PUBLIC_APP_URL=https://your-domain.com
EOF

# Start services
docker-compose up -d

# View logs
docker-compose logs -f app
```

### 3. AWS Deployment

#### Using ECS (Elastic Container Service)

1. **Push image to ECR**
   ```bash
   aws ecr create-repository --repository-name dz-rentit
   docker tag dz-rentit:latest [account-id].dkr.ecr.[region].amazonaws.com/dz-rentit:latest
   aws ecr get-login-password --region [region] | docker login --username AWS --password-stdin [account-id].dkr.ecr.[region].amazonaws.com
   docker push [account-id].dkr.ecr.[region].amazonaws.com/dz-rentit:latest
   ```

2. **Create ECS Task Definition**
   - Container image: ECR image URI
   - Memory: 512 MB
   - CPU: 256 units
   - Port mapping: 3000

3. **Create ECS Service**
   - Launch type: Fargate
   - Desired count: 2 (for HA)
   - Load balancer: ALB

4. **Configure Route 53**
   - Point domain to ALB

### 4. DigitalOcean App Platform

```bash
# Create app.yaml
name: dz-rentit
services:
  - name: api
    github:
      repo: your-username/dz-rentit
      branch: main
    build_command: npm install && npm run build
    run_command: npm start
    envs:
      - key: NODE_ENV
        value: production
      - key: NEXT_PUBLIC_SUPABASE_URL
        value: ${SUPABASE_URL}
```

## Production Checklist

### Security
- [ ] Enable HTTPS/TLS
- [ ] Set secure headers (HSTS, CSP)
- [ ] Enable CORS correctly
- [ ] Set secure session cookies
- [ ] Use environment variables for secrets
- [ ] Enable authentication on all API endpoints
- [ ] Implement rate limiting
- [ ] Add request logging
- [ ] Enable database backups

### Performance
- [ ] Enable compression (gzip)
- [ ] Configure caching headers
- [ ] Use CDN for static assets
- [ ] Optimize database queries
- [ ] Set up monitoring/alerts
- [ ] Enable application logging

### Database
- [ ] Set up automated backups
- [ ] Enable SSL connections
- [ ] Configure connection pooling
- [ ] Set up read replicas if needed
- [ ] Enable Row Level Security (RLS)
- [ ] Create database indexes

### Monitoring
- [ ] Set up error tracking (Sentry)
- [ ] Set up performance monitoring
- [ ] Set up uptime monitoring
- [ ] Configure log aggregation
- [ ] Set up alerts for critical issues

## CI/CD Pipeline

### GitHub Actions Example

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Run Tests
        run: npm test
      
      - name: Build
        run: npm run build
      
      - name: Deploy to Vercel
        uses: vercel/action@master
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

## Scaling Strategies

### Horizontal Scaling
- Use load balancer (ALB/NLB)
- Deploy multiple instances
- Use container orchestration (K8s)

### Vertical Scaling
- Increase server resources
- Optimize database queries
- Implement caching

### Database Scaling
- Read replicas
- Connection pooling
- Query optimization
- Archiving old data

## Cost Optimization

### Vercel
- Use serverless functions
- Optimize build times
- Monitor bandwidth

### Docker/Self-Hosted
- Right-size instances
- Use spot instances for non-critical workloads
- Implement auto-scaling
- Monitor resource usage

## Troubleshooting

### App not starting
1. Check environment variables
2. View container logs: `docker logs container-id`
3. Verify database connectivity
4. Check file permissions

### Database connection issues
1. Verify connection string
2. Check database credentials
3. Ensure database is accessible
4. Check network/firewall rules

### Payment gateway issues
1. Verify API keys
2. Check webhook endpoint
3. Review Chargily logs
4. Test with sandbox environment

## Rollback Procedure

### Vercel
1. Go to Deployments
2. Select previous deployment
3. Click "Promote to Production"

### Docker
```bash
# Tag current as previous
docker tag dz-rentit:latest dz-rentit:previous

# Pull and run previous stable version
docker run -d --name app dz-rentit:previous
```

## Backup and Recovery

### Database Backups
```bash
# Supabase automated backups (enabled by default)
# Manual backup:
pg_dump -h [host] -U [user] -d [database] > backup.sql

# Restore:
psql -h [host] -U [user] -d [database] < backup.sql
```

### Application Backups
```bash
# Docker image backups
docker save dz-rentit:latest | gzip > dz-rentit-backup.tar.gz

# Restore
gunzip dz-rentit-backup.tar.gz | docker load
```

## Support

For deployment issues:
- Check Vercel documentation: https://vercel.com/docs
- Check Docker documentation: https://docs.docker.com
- Review application logs
- Contact hosting provider support
