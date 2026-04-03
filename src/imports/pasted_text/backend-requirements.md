TECH STACK REQUIREMENTS
Use a modern, scalable architecture:

Backend Framework:
- Node.js
- TypeScript
- Express OR Fastify

Database:
- PostgreSQL with Prisma ORM

Caching:
- Redis

Queue System:
- BullMQ or RabbitMQ for background jobs

API Layer:
- REST + optional GraphQL endpoint

Infrastructure:
- Dockerized services
- Environment configuration with dotenv
- Ready for deployment on Vercel / Railway / AWS

Authentication:
- JWT based authentication
- OAuth option (Google/Github login)

---

CORE FEATURES TO IMPLEMENT

1. Contact Form System
- API endpoint to receive contact submissions
- Rate limiting to prevent spam
- Store messages in database
- Trigger transactional email using Resend API
- Auto-response email template
- Admin notification email

2. Portfolio CMS
Allow the owner to manage:

Projects
Case studies
Blog posts
Skills
Testimonials

Implement:
- CRUD APIs
- Slug based routing
- Markdown support
- Image upload system

3. Analytics Engine
Create a lightweight custom analytics system that tracks:

- Page visits
- Referrer sources
- Device type
- Browser
- Country (IP based)

Store analytics events in database.

4. Email Automation System
Create a modular email service with:

- Transactional emails
- Template engine
- Queue based sending
- Retry mechanism
- Logging

5. Admin Dashboard API
Secure admin endpoints to manage:

- Projects
- Blog posts
- Contact messages
- Analytics reports

6. Security
Implement strong backend security:

- Rate limiting
- Helmet headers
- Request validation (Zod or Joi)
- CORS configuration
- Input sanitization
- SQL injection protection
- CSRF protection

7. Logging and Monitoring
Use:

- Winston or Pino logging
- Request logs
- Error tracking
- Structured logs

8. Background Workers
Create workers for:

- Email sending
- Analytics aggregation
- Cleanup jobs

9. File Storage
Implement file upload system using:

- AWS S3 or Cloudinary

10. API Documentation
Generate documentation with:

- Swagger / OpenAPI

---

PROJECT STRUCTURE

Create a professional scalable folder architecture:

src/
  controllers
  services
  routes
  middleware
  models
  workers
  jobs
  utils
  config
  validators
  analytics
  email
  cms

---

ADVANCED FEATURES

Add features that make the backend impressive:

- API versioning
- Feature flags
- Role based access control
- Rate limit tiers
- Webhook system
- API key authentication
- Modular service architecture

---

CODE QUALITY

Ensure:

- Full TypeScript typing
- Clean architecture
- SOLID principles
- Proper error handling
- Reusable service layers
- Dependency injection patterns

---

DEV EXPERIENCE

Include:

- Docker setup
- docker-compose
- ESLint + Prettier
- Husky git hooks
- Example environment file
- Seed script for database
- Migration setup
- Local development instructions

---

OUTPUT REQUIREMENTS

Generate:

1. Full backend folder structure
2. Key code files
3. API examples
4. Database schema
5. Setup instructions
6. Deployment guide

The backend should look like something built by a professional engineering team, not a beginner project.