# UpscLensNews: Premium EdTech Platform for Competitive Exam Preparation

> A pragmatic, light-mode EdTech platform delivering adaptive content for UPSC, SSC, Defence, and other competitive examinations.

---

## 🎯 Project Overview

**UpscLensNews** is a full-stack EdTech application designed to revolutionize competitive exam preparation through intelligent, adaptive content delivery. The platform understands that different exams demand different preparation strategies:

- **UPSC candidates** need deep analytical insights, model answers for mains, syllabus mappings, and comprehensive prelims facts
- **SSC/Defence candidates** benefit from factual summaries, bullet points, and static GK organized by topics

The backend intelligently adapts content delivery based on user's exam type, ensuring every interaction is relevant and actionable.

---

## 🏗️ Architecture

### Technology Stack

**Frontend:**
- React.js (Vite)
- Tailwind CSS
- Adaptive light-mode UI

**Backend (This Repository):**
- **Runtime:** Node.js v18+
- **Framework:** Express.js v4.18
- **Database:** PostgreSQL v12+ with native `pg` connection pooling
- **Port:** 5000 (development) / configurable

**Infrastructure:**
- CORS-enabled for cross-origin requests
- RESTful API design
- Standardized response format with "Thanks for choosing UpscLensNews!" confirmation

---

## 📁 Project Structure

```
backend/
├── server.js                      # Express entry point, CORS, middleware
├── schema.sql                     # PostgreSQL database initialization
├── routes/
│   └── content.js                # Adaptive content API endpoints
├── package.json                   # Dependencies and scripts
├── .env.example                   # Environment template
├── .env                          # Local configuration (not in git)
├── API_DOCUMENTATION.md          # Complete API reference
├── BACKEND_SETUP.md              # Step-by-step setup guide
└── README.md                     # This file
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18.0.0
- PostgreSQL >= 12.0
- npm >= 9.0.0

### Installation

1. **Clone/Download project:**
```bash
cd UpscNewsLens
```

2. **Install dependencies:**
```bash
npm install
```

3. **Configure environment:**
```bash
cp .env.example .env
# Edit .env with your PostgreSQL credentials
```

4. **Initialize database:**
```bash
npm run db:init
```

5. **Start development server:**
```bash
npm run dev
```

Server available at: `http://localhost:5000`

---

## 📚 API Endpoints

### Core Endpoints

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| GET | `/api/health` | Server status check | No |
| GET | `/api/content` | Adaptive content list | No |
| GET | `/api/content/:id` | Single article details | No |
| GET | `/api/content/metadata/categories` | Available categories | No |

### Query Parameters

**GET `/api/content`**
- `exam_type` (required): `UPSC`, `SSC`, `Defence`, `Others`
- `category` (optional): Filter by topic
- `limit` (optional): Results per page (1-50, default: 10)
- `offset` (optional): Pagination offset (default: 0)

### Response Format

**Success:**
```json
{
  "status": "success",
  "message": "Thanks for choosing UpscLensNews!",
  "data": { /* endpoint-specific data */ },
  "timestamp": "ISO 8601 timestamp"
}
```

**Error:**
```json
{
  "status": "error",
  "message": "Error description",
  "error_details": { /* debugging info */ },
  "timestamp": "ISO 8601 timestamp"
}
```

---

## 🧠 Adaptive Content Strategy

### UPSC Content (`exam_type: UPSC`)

Delivers comprehensive preparation material:

```
✓ Analytical depth classification
✓ Full article text for deep understanding
✓ GS Paper mapping (1, 2, 3, 4)
✓ Syllabus topic and subtopic alignment
✓ Model answers: 150-word concise format
✓ Model answers: 250-word comprehensive format
✓ Prelims key facts as bullet points
✓ Relevance score for syllabus alignment
✓ Content type: "analytical_comprehensive"
```

**Example:** Constitutional Framework article includes Paper 2 mapping, model answers on constitutional features, key facts on Preamble, and 0.95 relevance score.

### SSC/Defence/Others Content

Delivers factual, high-yield preparation:

```
✓ Concise summary (300-char overview)
✓ Bullet-point high-yield facts
✓ Topic categorization
✓ Static GK suitability
✓ Best-for indicators (CGLE, CHSL, MTS, etc.)
✓ Content type: "factual_static"
```

**Example:** History article shows revolt timeline, key figures, impact on governance, ideal for SSC CGLE preparation.

---

## 💾 Database Schema

### Key Tables

**`users`** - User authentication and profiles
```sql
id, email, password_hash, full_name, created_at, updated_at
```

**`onboarding_responses`** - User exam preferences
```sql
id, user_id, exam_type, target_completion_date, study_duration_weekly_hours
```

**`articles`** - Content repository
```sql
id, title, slug, exam_type, category, summary, full_content, 
analytical_depth, source_url, author, published_date, is_published
```

**`exam_mappings`** - UPSC syllabus and model answers
```sql
id, article_id, gs_paper, syllabus_topic, syllabus_subtopic,
relevance_score, mains_model_answer_150_words, 
mains_model_answer_250_words, prelims_key_facts[]
```

**`mock_tests`** - Assessment tracking
```sql
id, user_id, exam_type, test_title, total_questions, correct_answers,
score_percentage, time_spent_minutes, test_data (JSONB), completed_at
```

### Indexes
- `articles(exam_type, category, is_published)`
- `exam_mappings(article_id, gs_paper)`
- `mock_tests(user_id, exam_type)`

---

## 🔧 Development

### Available Scripts

```bash
# Development with auto-reload
npm run dev

# Production server
npm start

# Initialize database
npm run db:init

# Reset database (dev only)
npm run db:reset

# Run tests
npm run test

# Lint code
npm run lint

# Fix linting
npm run lint:fix
```

### Making Changes

1. **Add API endpoint:** Edit `routes/content.js`, auto-reloads
2. **Update database schema:** Modify `schema.sql`, run `npm run db:reset`
3. **Add content:** Use `psql` or database client

### Testing

Using cURL:
```bash
# UPSC content
curl "http://localhost:5000/api/content?exam_type=UPSC&category=Polity"

# SSC content
curl "http://localhost:5000/api/content?exam_type=SSC&category=History"

# Single article
curl "http://localhost:5000/api/content/1?exam_type=UPSC"
```

---

## 🔐 Configuration

### Environment Variables

Required in `.env`:
```env
NODE_ENV=development
PORT=5000
DB_USER=upsc_user
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=upsc_lens_news
FRONTEND_URL=http://localhost:3000
```

Optional:
```env
JWT_SECRET=your_secret_key
LOG_LEVEL=info
```

---

## 📖 Documentation

- **[API_DOCUMENTATION.md](API_DOCUMENTATION.md)** - Complete API reference with request/response examples
- **[BACKEND_SETUP.md](BACKEND_SETUP.md)** - Step-by-step setup guide and troubleshooting

---

## 🎯 Key Features

### ✅ Implemented

- [x] Express server with CORS
- [x] PostgreSQL connection pooling
- [x] Adaptive content API (`/api/content`)
- [x] UPSC-specific endpoints with model answers and syllabus mapping
- [x] SSC/Defence/Others with factual, bullet-point content
- [x] Standardized response format with confirmation message
- [x] Comprehensive database schema
- [x] Health check endpoint
- [x] Error handling middleware
- [x] Environment configuration

### 📋 Planned

- [ ] JWT authentication
- [ ] User progress tracking
- [ ] Mock test creation and evaluation
- [ ] Content search and filtering
- [ ] Analytics and engagement metrics
- [ ] Admin dashboard
- [ ] Content review workflow
- [ ] Notification system

---

## 🚢 Deployment

### Development Environment
```bash
NODE_ENV=development npm run dev
```

### Production Deployment

1. Set environment:
```bash
NODE_ENV=production
```

2. Use production database credentials

3. Enable authentication (JWT recommended)

4. Configure rate limiting

5. Set up HTTPS/SSL

6. Enable comprehensive logging

7. Implement monitoring (APM tools)

8. Database backups and disaster recovery

---

## 🤝 Contributing

1. Create feature branch: `git checkout -b feature/description`
2. Commit changes: `git commit -m "feat: description"`
3. Push to branch: `git push origin feature/description`
4. Submit pull request

---

## 📜 License

MIT License - See LICENSE file for details

---

## 📞 Support

For issues or questions:
- Check [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
- Review [BACKEND_SETUP.md](BACKEND_SETUP.md)
- Examine error messages in server logs

---

## 🙏 Acknowledgments

Built with ❤️ for aspirants preparing for India's most challenging competitive examinations.

**"Thanks for choosing UpscLensNews!"** 🎓

---

## 📊 Project Status

- **Status:** Active Development
- **Version:** 1.0.0
- **Last Updated:** June 2026
- **Team:** Principal Full-Stack Engineers

---

**Next steps:** Deploy frontend, integrate authentication, add mock test engine, implement analytics.
