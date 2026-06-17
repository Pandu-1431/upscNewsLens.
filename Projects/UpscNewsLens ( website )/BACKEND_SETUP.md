# UpscLensNews Backend Setup Guide

Complete step-by-step instructions for setting up the Node.js + Express + PostgreSQL backend.

---

## Phase 1: Prerequisites

### System Requirements
- **Node.js:** v18.0.0 or higher
- **npm:** v9.0.0 or higher
- **PostgreSQL:** v12.0 or higher
- **Git:** For version control

### Installation Commands

**macOS (using Homebrew):**
```bash
brew install node postgresql
brew services start postgresql
```

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install nodejs npm postgresql postgresql-contrib
sudo systemctl start postgresql
```

**Windows:**
- Download and install Node.js from https://nodejs.org/
- Download and install PostgreSQL from https://www.postgresql.org/download/windows/
- Add PostgreSQL `bin` directory to PATH

---

## Phase 2: Database Setup

### Step 1: Create PostgreSQL User and Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Inside psql shell:
CREATE USER upsc_user WITH PASSWORD 'secure_password_here';
CREATE DATABASE upsc_lens_news OWNER upsc_user;

# Grant privileges
GRANT ALL PRIVILEGES ON DATABASE upsc_lens_news TO upsc_user;
GRANT ALL PRIVILEGES ON SCHEMA public TO upsc_user;

# Exit psql
\q
```

### Step 2: Initialize Database Schema

```bash
# From project root directory
psql -U postgres -d upsc_lens_news -f schema.sql
```

**Verify installation:**
```bash
psql -U upsc_user -d upsc_lens_news -c "\dt"
# Should list: articles, exam_mappings, mock_tests, onboarding_responses, users
```

---

## Phase 3: Backend Application Setup

### Step 1: Clone/Download Project

```bash
cd /path/to/your/workspace
# Copy all backend files to this directory
```

### Step 2: Install Node Dependencies

```bash
npm install
```

**Installed packages:**
- `express` (4.18.2) - Web framework
- `cors` (2.8.5) - CORS middleware
- `pg` (8.11.3) - PostgreSQL client with native pooling
- `dotenv` (16.3.1) - Environment variable management
- `nodemon` (dev) - Auto-restart on file changes
- `jest` (dev) - Testing framework

### Step 3: Configure Environment Variables

Create `.env` file from template:

```bash
cp .env.example .env
```

Edit `.env` with your settings:

```env
# Server Configuration
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000

# Database Configuration (IMPORTANT: Update these)
DB_USER=upsc_user
DB_PASSWORD=secure_password_here
DB_HOST=localhost
DB_PORT=5432
DB_NAME=upsc_lens_news

# Optional
JWT_SECRET=your_jwt_secret_for_future_auth
LOG_LEVEL=info
```

### Step 4: Verify Database Connection

Create a test file `test-connection.js`:

```javascript
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
});

pool.query('SELECT * FROM articles LIMIT 1', (err, result) => {
  if (err) {
    console.error('❌ Connection failed:', err.message);
  } else {
    console.log('✓ Connection successful!');
    console.log('Articles in database:', result.rowCount);
  }
  pool.end();
});
```

Run test:
```bash
node test-connection.js
```

---

## Phase 4: Start Development Server

### Development Mode (with auto-reload)

```bash
npm run dev
```

Expected output:
```
╔════════════════════════════════════════╗
║  UpscLensNews Backend Server Started  ║
║  Port: 5000                           ║
║  Environment: development             ║
╚════════════════════════════════════════╝

✓ Database connection established
✓ Database pool initialized successfully
```

### Production Mode

```bash
npm start
```

---

## Phase 5: Test API Endpoints

### Using cURL

```bash
# 1. Health Check
curl http://localhost:5000/api/health

# 2. UPSC Content - Polity
curl "http://localhost:5000/api/content?exam_type=UPSC&category=Polity"

# 3. SSC Content - History
curl "http://localhost:5000/api/content?exam_type=SSC&category=History"

# 4. Single Article
curl "http://localhost:5000/api/content/1?exam_type=UPSC"

# 5. Metadata
curl http://localhost:5000/api/content/metadata/categories
```

### Using Postman

1. **Create new request collection**
2. **Add requests:**

| Method | URL | Query Params |
|--------|-----|--------------|
| GET | `http://localhost:5000/api/health` | — |
| GET | `http://localhost:5000/api/content` | exam_type=UPSC, category=Polity, limit=10 |
| GET | `http://localhost:5000/api/content` | exam_type=SSC, category=History |
| GET | `http://localhost:5000/api/content/1` | exam_type=UPSC |
| GET | `http://localhost:5000/api/content/metadata/categories` | — |

---

## Phase 6: Database Management

### Add New Content

```sql
-- Connect to database
psql -U upsc_user -d upsc_lens_news

-- Insert article
INSERT INTO articles (title, slug, exam_type, category, summary, full_content, analytical_depth, author)
VALUES (
  'Your Article Title',
  'your-article-slug',
  'UPSC',
  'Polity',
  'Summary text here',
  'Full content here...',
  'high',
  'Author Name'
);

-- Insert exam mapping (for UPSC articles)
INSERT INTO exam_mappings (article_id, gs_paper, syllabus_topic, mains_model_answer_150_words, mains_model_answer_250_words)
VALUES (
  5,
  2,
  'Topic Name',
  '150-word model answer...',
  '250-word model answer...'
);
```

### Backup Database

```bash
pg_dump -U upsc_user -d upsc_lens_news > backup.sql
```

### Restore Database

```bash
psql -U upsc_user -d upsc_lens_news < backup.sql
```

### Reset Database (Development Only)

```bash
npm run db:reset
```

---

## Phase 7: Troubleshooting

### Error: "connect ECONNREFUSED 127.0.0.1:5432"

**Solution:** PostgreSQL is not running

```bash
# macOS
brew services start postgresql

# Ubuntu/Debian
sudo systemctl start postgresql

# Windows
# Use Services app to start PostgreSQL service
```

### Error: "FATAL: role 'upsc_user' does not exist"

**Solution:** Create the user again

```bash
psql -U postgres -c "CREATE USER upsc_user WITH PASSWORD 'password';"
psql -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE upsc_lens_news TO upsc_user;"
```

### Error: "database 'upsc_lens_news' does not exist"

**Solution:** Initialize database schema

```bash
psql -U postgres -d upsc_lens_news -f schema.sql
```

### Error: "CORS policy: No 'Access-Control-Allow-Origin' header"

**Solution:** Update FRONTEND_URL in .env

```env
FRONTEND_URL=http://localhost:3000
# or your actual frontend URL
```

### Error: "connect ENOTFOUND postgres" (Docker environment)

**Solution:** Use Docker hostname

```env
DB_HOST=postgres
# instead of localhost
```

---

## Phase 8: Development Workflow

### File Structure

```
UpscNewsLens/
├── server.js                 # Express entry point
├── schema.sql               # Database initialization
├── routes/
│   └── content.js          # Content API endpoints
├── package.json            # Dependencies
├── .env.example            # Environment template
├── .env                    # Local environment (not in git)
├── API_DOCUMENTATION.md    # API reference
└── BACKEND_SETUP.md        # This file
```

### Making Changes

1. **Edit route logic:**
   - Modify `/routes/content.js`
   - Server auto-reloads (with `npm run dev`)

2. **Add new endpoints:**
   - Create new route file in `/routes`
   - Register in `server.js`

3. **Update database schema:**
   - Modify `schema.sql`
   - Run `npm run db:reset` (development only)

### Code Quality

```bash
# Linting
npm run lint

# Fix linting issues
npm run lint:fix

# Run tests
npm run test
```

---

## Phase 9: Frontend Integration

### Connect React Frontend

Update your React `.env`:

```env
REACT_APP_API_BASE_URL=http://localhost:5000
```

### Example Fetch Call

```javascript
// React component
const [content, setContent] = useState([]);

useEffect(() => {
  fetch(`${process.env.REACT_APP_API_BASE_URL}/api/content?exam_type=UPSC&category=Polity`)
    .then(res => res.json())
    .then(data => setContent(data.data.articles))
    .catch(err => console.error(err));
}, []);
```

---

## Phase 10: Deployment Checklist

Before moving to production:

- [ ] Set `NODE_ENV=production` in .env
- [ ] Use strong `DB_PASSWORD` (generated, not hardcoded)
- [ ] Implement authentication (JWT tokens)
- [ ] Add rate limiting middleware
- [ ] Enable HTTPS/SSL
- [ ] Configure proper CORS origins
- [ ] Set up logging and monitoring
- [ ] Implement database backups
- [ ] Add error tracking (Sentry, etc.)
- [ ] Performance optimization (caching, indexes)
- [ ] Security review (OWASP top 10)

---

## Quick Commands Reference

```bash
# Start development server
npm run dev

# Start production server
npm start

# Initialize database
npm run db:init

# Reset database (dev only)
npm run db:reset

# Run tests
npm run test

# Lint code
npm run lint

# Fix linting issues
npm run lint:fix
```

---

**Build with confidence. Prepare with purpose. 🚀**
