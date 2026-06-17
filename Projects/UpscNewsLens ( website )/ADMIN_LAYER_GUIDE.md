# UpscLensNews Admin Layer & Ingestion Pipeline

**Phase 2: Hidden Administrative Layer for Data Population**

> Complete backend administrator interface for secure, controlled article ingestion from both manual sources and automated RSS feeds.

---

## 🔐 Overview

The admin layer is a **completely hidden** backend-only system designed exclusively for administrators to populate the UpscLensNews database with curated content. It is:

- ✅ **Protected** - Requires Bearer token authentication
- ✅ **Separate** - Not exposed through public user-facing routes
- ✅ **Scalable** - Handles both manual submission and automated RSS ingestion
- ✅ **Auditable** - Logs all administrative actions
- ✅ **Intelligent** - Auto-categorizes and enriches content

---

## 🏗️ Architecture

### Admin Layer Components

```
┌─────────────────────────────────────────────────┐
│         Admin Layer (Hidden Backend)            │
├─────────────────────────────────────────────────┤
│                                                 │
│  routes/admin.js (Main admin controller)        │
│  ├── POST /api/admin/ingest (Manual ingestion)  │
│  ├── POST /api/admin/ingest-rss (Batch RSS)     │
│  ├── GET  /api/admin/stats (Statistics)         │
│  └── GET  /api/admin/health (Health check)      │
│                                                 │
│  ↓ Protected by                                 │
│                                                 │
│  middleware/adminAuth.js (Bearer token auth)    │
│                                                 │
│  ↓ Validated by                                 │
│                                                 │
│  middleware/validateIngestionPayload.js         │
│  ├── Field validation (title, content, etc.)    │
│  ├── Category classification                    │
│  ├── Theme extraction                           │
│  └── UPSC-specific enrichment                   │
│                                                 │
│  ↓ Uses                                         │
│                                                 │
│  services/rssParser.js (External feed parsing)  │
│  ├── PIB, Yojana, Down To Earth feeds           │
│  ├── XML/RSS parsing                            │
│  ├── Content transformation                     │
│  └── Automatic categorization                   │
│                                                 │
│  ↓ Inserts into                                 │
│                                                 │
│  Database (articles + exam_mappings tables)     │
│                                                 │
└─────────────────────────────────────────────────┘

NOT exposed to regular users or frontend clients
```

---

## 🔑 Authentication

### Admin Token Setup

Add to `.env`:

```env
# Admin tokens (comma-separated, used in production)
ADMIN_TOKENS=admin_token_secret_123,admin_token_secret_456

# For development (if not set, auth is bypassed)
NODE_ENV=development
```

### Bearer Token Authorization

All admin requests require:

```
Authorization: Bearer admin_token_secret_123
```

**Example:**
```bash
curl -X POST http://localhost:5000/api/admin/ingest \
  -H "Authorization: Bearer admin_token_secret_123" \
  -H "Content-Type: application/json" \
  -d '{...payload...}'
```

---

## 📤 Manual Article Ingestion

### Endpoint: `POST /api/admin/ingest`

**Purpose:** Accept manually analyzed newspaper articles or research submissions

**Use Cases:**
- Editorial team submits curated articles from The Hindu, Indian Express
- UPSC subject matter experts add specialized content
- Researchers upload analysis pieces

### Request Payload

```json
{
  "title": "Constitutional Framework and Governance Evolution",
  "content": "Long-form article content (50+ characters)...",
  "category": "Polity",
  "exam_type": "UPSC",
  "source": "The Hindu Editorial",
  "author": "Dr. Ramesh Kumar",
  "source_url": "https://thehindu.com/opinion/editorial/...",
  "analytical_depth": "high",
  "upsc_data": {
    "gs_paper": 2,
    "syllabus_topic": "Governance, Constitution, Polity",
    "syllabus_subtopic": "Constitutional framework and amendments",
    "model_answer_150_words": "India's Constitution, adopted on January 26, 1950...",
    "model_answer_250_words": "Longer, comprehensive answer for mains preparation...",
    "prelims_key_facts": [
      "470 articles and 12 schedules",
      "Dr. B.R. Ambedkar (Chief Architect)",
      "105+ amendments to date"
    ],
    "relevance_score": 0.95
  }
}
```

### Request Validation

**Required Fields:**
- `title` - 5-500 characters
- `content` - 50+ characters
- `category` - One of 7 valid categories
- `exam_type` - UPSC, SSC, Defence, or Others
- `source` - Source publication/feed name

**Optional Fields:**
- `author` - Content creator (default: "Administrator")
- `source_url` - Original article URL
- `analytical_depth` - Auto-assigned if not provided
- `upsc_data` - UPSC-specific metadata

### Automatic Enrichment

The system automatically:

1. **Generates slug** from title (URL-friendly)
2. **Extracts themes** (National Security, Economy, Gender Focus, Development, etc.)
3. **Assigns analytical depth** based on content length if not provided
4. **Validates UPSC fields** (word counts, GS papers, relevance scores)

### Response

**Success (201 Created):**
```json
{
  "status": "success",
  "message": "Thanks for choosing UpscLensNews!",
  "data": {
    "success": true,
    "article": {
      "id": 42,
      "title": "Constitutional Framework and Governance Evolution",
      "slug": "constitutional-framework-and-governance",
      "exam_type": "UPSC",
      "category": "Polity",
      "created_at": "2026-06-17T14:30:45.123Z"
    },
    "exam_mapping": {
      "id": 18
    },
    "detected_themes": [
      "Social Justice",
      "Government",
      "Constitutional"
    ],
    "ingestion_metadata": {
      "source": "The Hindu Editorial",
      "content_length": 2847,
      "analytical_depth": "high",
      "timestamp": "2026-06-17T14:30:45.123Z"
    }
  },
  "timestamp": "2026-06-17T14:30:45.123Z"
}
```

**Error (400 Validation Failed):**
```json
{
  "status": "error",
  "message": "Validation failed: Invalid ingestion payload",
  "error_details": {
    "validation_errors": [
      "title: must be at least 5 characters",
      "category: must be one of Polity, History, Geography, ..."
    ]
  },
  "timestamp": "2026-06-17T14:30:45.123Z"
}
```

---

## 🔄 Automated RSS Feed Ingestion

### Endpoint: `POST /api/admin/ingest-rss`

**Purpose:** Fetch, parse, and ingest articles from official RSS feeds

**Integrated Sources:**
- **PIB** (Press Information Bureau) - Government announcements
- **Yojana** - Government policy and scheme articles
- **Down To Earth** - Environmental and sustainability content
- **The Indian Express** - News and analysis
- **The Hindu** - Editorial and opinion pieces

### Request Payload

```json
{
  "sources": ["pib", "yojana", "downToEarth"],
  "auto_ingest": false
}
```

**Parameters:**
- `sources` - Array of source keys to fetch from
- `auto_ingest` - If true, automatically insert all valid articles into database

### Processing Pipeline

```
1. Fetch RSS XML from sources
   ↓
2. Parse XML and extract metadata
   ↓
3. Determine category from content keywords
   ↓
4. Assign analytical depth (high/medium/low)
   ↓
5. Extract prelims key facts
   ↓
6. Calculate relevance score
   ↓
7. Validate transformed articles
   ↓
8. Return for review OR auto-ingest if enabled
```

### Response

**Without Auto-Ingest (Review First):**
```json
{
  "status": "success",
  "message": "Thanks for choosing UpscLensNews!",
  "data": {
    "rss_fetch_status": {
      "successful": 5,
      "failed": 0,
      "errors": []
    },
    "articles": {
      "valid": 5,
      "invalid": 0,
      "invalid_details": []
    },
    "auto_ingest_status": {
      "enabled": false,
      "message": "Set auto_ingest: true to automatically insert articles"
    },
    "ready_for_ingestion": [
      {
        "title": "PIB Article about Defense Policy",
        "category": "Polity",
        "exam_type": "UPSC",
        "analytical_depth": "high",
        "source": "Press Information Bureau",
        "upsc_data": {
          "gs_paper": 2,
          "prelims_key_facts": ["...", "..."]
        }
      }
    ],
    "summary": {
      "total_articles_fetched": 5,
      "articles_ready": 5,
      "articles_auto_ingested": 0,
      "processing_time": "2026-06-17T14:35:20.456Z"
    }
  },
  "timestamp": "2026-06-17T14:35:20.456Z"
}
```

---

## 📊 Statistics & Monitoring

### Endpoint: `GET /api/admin/stats`

Retrieves content population statistics

**Response:**
```json
{
  "status": "success",
  "message": "Thanks for choosing UpscLensNews!",
  "data": {
    "articles": {
      "total": 42,
      "upsc": 35
    },
    "exam_mappings": {
      "total": 35
    },
    "by_category": {
      "Polity": 12,
      "Environment": 8,
      "International Relations": 7,
      "Economics": 6,
      "History": 5,
      "Science & Tech": 3,
      "Geography": 1
    },
    "by_exam_type": {
      "UPSC": 35,
      "SSC": 5,
      "Defence": 2,
      "Others": 0
    },
    "last_updated": "2026-06-17T14:40:15.789Z"
  },
  "timestamp": "2026-06-17T14:40:15.789Z"
}
```

---

## 🏥 Admin Health Check

### Endpoint: `GET /api/admin/health`

Verifies admin API is operational

**Response:**
```json
{
  "status": "success",
  "message": "Thanks for choosing UpscLensNews!",
  "data": {
    "admin_panel": "operational",
    "authenticated": true,
    "access_time": "2026-06-17T14:45:10.123Z",
    "endpoints": [
      "POST /api/admin/ingest",
      "POST /api/admin/ingest-rss",
      "GET /api/admin/stats",
      "GET /api/admin/health"
    ]
  },
  "timestamp": "2026-06-17T14:45:10.123Z"
}
```

---

## 📋 Content Categorization

### Automatic Theme Detection

The system extracts relevant themes from article content:

**Detected Themes:**
- National Security
- Economy
- Gender Focus
- Development
- Environmental
- Social Justice
- Technology & Science
- Health & Nutrition
- Agriculture
- Education

**Example:**
Article about "Defense budget allocation and military modernization" would detect:
- Primary: National Security
- Secondary: Economy

### Category Assignment

Content is automatically categorized into UPSC syllabus categories:

| Category | GS Paper | Example Topics |
|----------|----------|-----------------|
| Polity | 2 | Constitution, Parliament, Governance |
| History | 1 | Indian History, Culture, Heritage |
| Geography | 1 | Physical Features, Natural Resources |
| Environment | 3 | Climate, Biodiversity, Sustainability |
| Economics | 3 | GDP, Trade, Monetary Policy |
| International Relations | 2 | Bilateral Relations, Diplomacy |
| Science & Tech | 3 | Innovation, Research, Technology |

---

## 🔒 Security Considerations

### Authentication
- Bearer token validation (replace with JWT in production)
- Token environment variable separation
- Admin operations logged and auditable

### Data Validation
- Strict field validation with detailed error messages
- SQL injection prevention through parameterized queries
- Content length and format validation
- Atomic transactions (all-or-nothing insertion)

### Audit Trail
- Admin token hash logged
- Action timestamps recorded
- Content source tracking
- Ingestion metadata stored

### Hidden by Default
- Admin routes NOT registered in public API documentation
- Requires explicit Bearer token in Authorization header
- No frontend UI exposure
- Backend-only accessible

---

## 🚀 Usage Examples

### Example 1: Manual Article Ingestion

```bash
curl -X POST http://localhost:5000/api/admin/ingest \
  -H "Authorization: Bearer admin_token_123" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "India-US Strategic Partnership: New Dimensions",
    "content": "India and the United States have elevated their strategic partnership to new heights with emphasis on defense cooperation, technology transfer, and shared democratic values. The Quad framework has emerged as a key mechanism for Indo-Pacific security cooperation. Recent trade agreements and military exercises reflect deepening strategic alignment.",
    "category": "International Relations",
    "exam_type": "UPSC",
    "source": "The Hindu Editorial",
    "author": "Foreign Affairs Correspondent",
    "source_url": "https://thehindu.com/opinion/editorial/...",
    "upsc_data": {
      "gs_paper": 2,
      "syllabus_topic": "India and its Neighborhood",
      "syllabus_subtopic": "India-US Relations and Strategic Alignment",
      "model_answer_150_words": "India-US relations have evolved from Cold War distance to strategic partnership. The Quad framework demonstrates commitment to Indo-Pacific security. Recent initiatives include defense agreements, technology cooperation, and trade partnerships. Both democracies share values including democratic governance, rule of law, and market economies. Challenges include managing different approaches to China, trade disparities, and technology access. Yet mutual strategic interests ensure continued cooperation.",
      "model_answer_250_words": "India-US strategic partnership has undergone remarkable transformation from initial Cold War period of non-alignment. Contemporary India-US relations are characterized by elevated strategic partnership across defense, technology, and economic cooperation. The Quad framework (India, US, Japan, Australia) represents shared commitment to maintaining rules-based international order and freedom of navigation in Indo-Pacific region. Defense cooperation manifests through joint military exercises, defense procurement agreements, and intelligence sharing arrangements. Technology collaboration spans semiconductor manufacturing, artificial intelligence, and critical technology sectors. Trade partnerships address supply chain resilience and economic interdependence. Both nations recognize China's growing assertiveness requires coordinated response. Democratic values alignment strengthens institutional cooperation. Yet challenges persist including trade deficits, visa restrictions, and differing approaches to multilateralism. Overall trajectory remains positive with increasing people-to-people exchanges and institutional linkages.",
      "prelims_key_facts": [
        "Quad framework: India, US, Japan, Australia",
        "Indo-Pacific security cooperation mechanism",
        "Defense agreement COMCASA and LEMOA",
        "Technology collaboration in semiconductors",
        "Shared democratic values and rule of law"
      ],
      "relevance_score": 0.92
    }
  }'
```

**Response:**
- Article ID 52 created
- Exam mapping ID 28 created
- Themes detected: International Relations, Government, Diplomacy
- Ready for UPSC preparation

### Example 2: RSS Feed Ingestion (Review First)

```bash
curl -X POST http://localhost:5000/api/admin/ingest-rss \
  -H "Authorization: Bearer admin_token_123" \
  -H "Content-Type: application/json" \
  -d '{
    "sources": ["pib", "yojana"],
    "auto_ingest": false
  }'
```

Returns 5 articles parsed from PIB and Yojana feeds for manual review before insertion.

### Example 3: RSS Feed Ingestion (Auto-Insert)

```bash
curl -X POST http://localhost:5000/api/admin/ingest-rss \
  -H "Authorization: Bearer admin_token_123" \
  -H "Content-Type: application/json" \
  -d '{
    "sources": ["downToEarth"],
    "auto_ingest": true
  }'
```

Automatically fetches, parses, and inserts all Down To Earth articles directly into database.

---

## 🔧 Implementation Details

### Database Transaction Handling

All admin operations use PostgreSQL transactions:

```javascript
BEGIN;
  INSERT INTO articles (...) RETURNING id;
  INSERT INTO exam_mappings (...);
  INSERT INTO admin_audit_logs (...);
COMMIT;  // or ROLLBACK on error
```

This ensures data consistency - either all operations succeed or all are rolled back.

### Content Enrichment Pipeline

1. **Title → Slug Conversion**
   - "Constitutional Framework" → "constitutional-framework"

2. **Keyword Extraction**
   - Extract important terms for search indexing

3. **Theme Detection**
   - Scan article content for predefined theme keywords
   - Return sorted by relevance (match count)

4. **Analytical Depth Assignment**
   - < 500 words = "low"
   - 500-1000 words = "medium"
   - > 1000 words = "high"

5. **UPSC Field Validation**
   - Model answer word count validation
   - Relevance score range (0-1)
   - GS paper mapping (1-4)

### RSS Parser Strategy

The RSS parser (`services/rssParser.js`) demonstrates production-ready patterns:

```
Fetch XML → Parse → Transform → Validate → Return
    ↓         ↓         ↓         ↓
  10s timeout  Stream  Relational  Error handling
  Error handling parsing  format
```

---

## 📈 Data Volume Handling

### Single Article Ingestion
- Time: < 500ms
- Database: 2 inserts (articles + exam_mappings)
- Response: Immediate

### Batch RSS Ingestion (5 articles)
- Fetch time: 5-10 seconds (depends on source response)
- Parse time: < 500ms
- Insert time: 2-5 seconds
- Total: ~10-15 seconds

### Scaling Considerations
- Use connection pooling (already implemented)
- Add rate limiting for public APIs
- Batch insert for large RSS ingestions
- Archive old articles periodically

---

## ⚠️ Error Scenarios

### Authentication Failures
```
401 Unauthorized: Missing authorization header
403 Forbidden: Invalid admin token
```

### Validation Failures
```
400 Bad Request: Invalid ingestion payload
  - title must be 5-500 characters
  - content must be 50+ characters
  - category must be one of...
  - analytical_depth must be high/medium/low
```

### Database Failures
```
500 Internal Server Error: Failed to ingest article
  - Connection pool exhausted
  - Constraint violations
  - Transaction failures
```

---

## 🎯 Best Practices

### For Content Curators
1. Write titles (5-500 chars)
2. Provide full content (50+ chars)
3. Specify correct category
4. Include source reference
5. Add author attribution
6. For UPSC: Include model answers and key facts

### For System Administrators
1. Store admin tokens in environment variables
2. Rotate tokens regularly
3. Monitor ingestion success rates
4. Review audit logs periodically
5. Test RSS feeds monthly
6. Maintain content quality standards

### For Developers
1. Validate all inputs strictly
2. Use parameterized SQL queries
3. Implement transaction handling
4. Log administrative actions
5. Return detailed error messages
6. Test with various payload sizes

---

## 📞 Troubleshooting

| Error | Cause | Solution |
|-------|-------|----------|
| 401 Unauthorized | Missing auth header | Add `Authorization: Bearer token` |
| 403 Forbidden | Invalid token | Check ADMIN_TOKENS in .env |
| 400 Bad Request | Invalid payload | Review validation_errors in response |
| 500 DB Error | Transaction failed | Check database connection and free space |
| RSS Parse Error | Feed unreachable | Verify feed URL and network connectivity |

---

**Built for secure, scalable data population.** ✅

*End-to-end admin layer with manual and automated ingestion capabilities.*
