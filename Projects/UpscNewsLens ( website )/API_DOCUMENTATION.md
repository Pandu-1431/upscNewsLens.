# UpscLensNews Backend API Documentation

**Version:** 1.0.0  
**Environment:** Production-Ready (Node.js + Express + PostgreSQL)  
**Tagline:** Pragmatic, adaptive EdTech platform for competitive exam preparation

---

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [API Endpoints](#api-endpoints)
4. [Response Format](#response-format)
5. [Error Handling](#error-handling)
6. [Database Schema](#database-schema)
7. [Setup Instructions](#setup-instructions)

---

## Overview

UpscLensNews backend provides **adaptive content delivery** based on examination type:

- **UPSC**: Rich analytical content, 150/250-word model answers, GS syllabus mappings, prelims key facts
- **SSC/Defence/Others**: Factual summaries, bullet points, static GK, high-yield facts

Every API response includes the confirmation message: **"Thanks for choosing UpscLensNews!"**

---

## Authentication

*Authentication implementation pending (JWT/OAuth2 recommended for production)*

Currently, all endpoints are public. For future implementation:
- Include `Authorization: Bearer <token>` in request headers
- Implement user-specific content personalization and progress tracking

---

## API Endpoints

### 1. Health Check

**Endpoint:** `GET /api/health`

**Description:** Verifies backend server status and uptime

**Response:**
```json
{
  "status": "success",
  "message": "Thanks for choosing UpscLensNews!",
  "data": {
    "server": "UpscLensNews Backend",
    "status": "operational",
    "uptime": 3456.789,
    "environment": "production"
  },
  "timestamp": "2026-06-17T10:30:45.123Z"
}
```

---

### 2. Get Adaptive Content (List)

**Endpoint:** `GET /api/content`

**Query Parameters:**

| Parameter | Type | Required | Description | Valid Values |
|-----------|------|----------|-------------|---------------|
| `exam_type` | string | Yes | Target examination type | `UPSC`, `SSC`, `Defence`, `Others` |
| `category` | string | No | Filter by content category | `Polity`, `History`, `Geography`, `Environment`, `Economics`, `International Relations`, `Science & Tech` |
| `limit` | integer | No | Results per page (max: 50) | 1-50 (default: 10) |
| `offset` | integer | No | Pagination offset | 0+ (default: 0) |

**Example Request (UPSC):**
```bash
GET /api/content?exam_type=UPSC&category=Polity&limit=10&offset=0
```

**UPSC Response Format:**
```json
{
  "status": "success",
  "message": "Thanks for choosing UpscLensNews!",
  "data": {
    "exam_type": "UPSC",
    "category": "Polity",
    "preparation_mode": "analytical_comprehensive",
    "content_count": 2,
    "pagination": {
      "limit": 10,
      "offset": 0,
      "total": 2,
      "has_more": false
    },
    "articles": [
      {
        "id": 1,
        "title": "Constitutional Framework and Governance",
        "category": "Polity",
        "summary": "Deep dive into India's constitutional structure...",
        "analytical_depth": "high",
        "full_content": "The Indian Constitution establishes a sovereign democratic republic...",
        "author": "Constitutional Law Expert",
        "published_date": "2026-06-15",
        
        "syllabus_mapping": {
          "gs_paper": "GS Paper 2",
          "topic": "Governance, Constitution, Polity",
          "subtopic": "Indian Constitution: salient features and historical underpinnings",
          "relevance_score": 0.95
        },
        
        "mains_preparation": {
          "model_answer_150_words": "India's Constitution, adopted on January 26, 1950, represents the world's longest written constitution with 470 articles and 12 schedules. It establishes a sovereign democratic republic with a three-tier federal structure (Union, State, Local). The Preamble articulates foundational values: justice, liberty, equality, and fraternity. The Constitution creates separation of powers through distinct legislative, executive, and judicial branches, ensuring checks and balances. Fundamental Rights (Part III) guarantee individual liberties, while Directive Principles (Part IV) guide state policy. This adaptive framework has accommodated 105+ amendments, reflecting democratic evolution while preserving core constitutional principles essential for governance.",
          
          "model_answer_250_words": "India's Constitution, adopted on January 26, 1950, is the world's longest written constitution containing 470 articles and 12 schedules that have grown through 105+ amendments. It establishes a sovereign democratic republic structured as a union of states with a three-tier federal system: Union, State, and Local authorities. The Preamble articulates foundational values including justice (social, economic, political), liberty (of thought, expression, belief, faith, worship), equality (of status, opportunity), and fraternity ensuring dignity and national unity. The Constitution creates a sophisticated separation of powers through distinct legislative bodies (Parliament), executive authority (President, Council of Ministers, Prime Minister), and an independent judiciary. Fundamental Rights (Part III) guarantee individual liberties including equality before law, freedom of expression, right to life and liberty, and protection against exploitation. Directive Principles of State Policy (Part IV) provide socioeconomic guidance prioritizing welfare, education, healthcare, and environmental protection. This adaptive constitutional framework has proven resilient across 75+ years of democratic governance while accommodating contemporary challenges including federalism tensions, minority rights protection, and environmental justice.",
          
          "word_count_guidance": {
            "short_answer": "150 words for concise responses",
            "long_answer": "250 words for comprehensive analysis"
          }
        },
        
        "prelims_key_facts": [
          "Sovereign Democratic Republic",
          "January 26, 1950",
          "Dr. B.R. Ambedkar (Chief Architect)",
          "Preamble: Justice, Liberty, Equality, Fraternity",
          "Federal Structure: Union + States + UTs"
        ],
        
        "content_type": "analytical",
        "preparation_level": "comprehensive_mains_and_prelims"
      }
    ]
  },
  "timestamp": "2026-06-17T10:35:20.456Z"
}
```

**SSC Response Format:**
```json
{
  "status": "success",
  "message": "Thanks for choosing UpscLensNews!",
  "data": {
    "exam_type": "SSC",
    "category": "History",
    "preparation_mode": "factual_static",
    "content_count": 1,
    "pagination": {
      "limit": 10,
      "offset": 0,
      "total": 1,
      "has_more": false
    },
    "articles": [
      {
        "id": 4,
        "title": "Indian History: The Revolt of 1857",
        "category": "History",
        "summary": "Key facts and timeline of the Indian Rebellion against British rule.",
        
        "factual_overview": "The Revolt of 1857, also known as the Sepoy Mutiny or Indian Rebellion, was a major uprising against British East India Company rule. Started on May 10, 1857, in Meerut, it spread across North and Central India. Led by figures like Rani Lakshmibai, Bahadur Shah II, and Nana Sahib, the rebellion challenged colonial authority. Though suppressed by September 1858, it marked a turning point in Indian independence struggle and led to direct British Crown rule...",
        
        "high_yield_facts": [
          "Key concept: Major uprising against British East India Company rule.",
          "Category: History",
          "Static knowledge resource for GK preparation"
        ],
        
        "quick_reference": {
          "static_gk": true,
          "best_for": [
            "CGLE",
            "CHSL",
            "MTS",
            "Defence Exams"
          ],
          "topic": "History"
        },
        
        "author": "History Educator",
        "published_date": "2026-06-12",
        "content_type": "factual",
        "preparation_level": "static_gk"
      }
    ]
  },
  "timestamp": "2026-06-17T10:36:00.789Z"
}
```

---

### 3. Get Single Article (Detailed)

**Endpoint:** `GET /api/content/:articleId`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `exam_type` | string | Yes | Target examination type |

**Example Request:**
```bash
GET /api/content/1?exam_type=UPSC
```

**Response:** Returns single article with full adaptive context (same structure as list endpoint)

---

### 4. Get Content Metadata

**Endpoint:** `GET /api/content/metadata/categories`

**Description:** Retrieve available categories, exam types, and content type descriptions

**Response:**
```json
{
  "status": "success",
  "message": "Thanks for choosing UpscLensNews!",
  "data": {
    "available_categories": [
      "Polity",
      "History",
      "Geography",
      "Environment",
      "Economics",
      "International Relations",
      "Science & Tech"
    ],
    "exam_types": [
      "UPSC",
      "SSC",
      "Defence",
      "Others"
    ],
    "content_types": {
      "UPSC": "analytical with model answers and syllabus mapping",
      "SSC": "factual with high-yield bullet points",
      "Defence": "factual with high-yield bullet points",
      "Others": "factual with high-yield bullet points"
    }
  },
  "timestamp": "2026-06-17T10:37:15.234Z"
}
```

---

## Response Format

### Success Response Structure

```json
{
  "status": "success",
  "message": "Thanks for choosing UpscLensNews!",
  "data": { /* endpoint-specific data */ },
  "timestamp": "ISO 8601 timestamp"
}
```

### Error Response Structure

```json
{
  "status": "error",
  "message": "Error description",
  "error_details": { /* optional debugging info */ },
  "timestamp": "ISO 8601 timestamp"
}
```

---

## Error Handling

| Status Code | Message | Cause |
|-------------|---------|-------|
| 200 | Success response | Valid request processed |
| 400 | Bad Request | Missing/invalid parameters |
| 403 | Forbidden | Exam type mismatch or unauthorized access |
| 404 | Not Found | Article or resource doesn't exist |
| 500 | Internal Server Error | Unexpected server error |

**Example Error Response:**
```json
{
  "status": "error",
  "message": "Invalid exam_type: MBA",
  "error_details": {
    "valid_values": ["UPSC", "SSC", "Defence", "Others"]
  },
  "timestamp": "2026-06-17T10:38:00.000Z"
}
```

---

## Database Schema

### Tables Overview

#### `users`
- User authentication and profile management
- Fields: id, email, password_hash, full_name, created_at, updated_at

#### `onboarding_responses`
- User exam type preferences and learning profile
- Fields: id, user_id, exam_type, target_completion_date, preferred_languages, study_duration_weekly_hours, created_at, updated_at
- Relationship: ONE-to-ONE with users (CASCADE on delete)

#### `articles`
- Core content repository with exam-specific metadata
- Fields: id, title, slug, exam_type, category, summary, full_content, analytical_depth, source_url, author, published_date, created_at, updated_at, is_published
- Indexes: exam_type, category, is_published

#### `exam_mappings`
- UPSC-specific syllabus mappings and model answers
- Fields: id, article_id, gs_paper, syllabus_topic, syllabus_subtopic, relevance_score, mains_model_answer_150_words, mains_model_answer_250_words, prelims_key_facts[], created_at
- Relationship: MANY-to-ONE with articles (CASCADE on delete)

#### `mock_tests`
- User assessment attempts and performance tracking
- Fields: id, user_id, exam_type, test_title, total_questions, correct_answers, attempted, score_percentage, time_spent_minutes, test_data (JSONB), completed_at, created_at
- Indexes: user_id, exam_type

---

## Setup Instructions

### Prerequisites
- Node.js >= 18.0.0
- npm >= 9.0.0
- PostgreSQL >= 12.0

### Installation

1. **Clone and navigate to project:**
```bash
cd UpscNewsLens
```

2. **Install dependencies:**
```bash
npm install
```

3. **Configure environment variables:**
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

Server runs on `http://localhost:5000`

---

## Testing API Endpoints

### Using cURL

```bash
# Health check
curl http://localhost:5000/api/health

# UPSC content (Polity category)
curl "http://localhost:5000/api/content?exam_type=UPSC&category=Polity&limit=5"

# SSC content (History category)
curl "http://localhost:5000/api/content?exam_type=SSC&category=History"

# Single article
curl "http://localhost:5000/api/content/1?exam_type=UPSC"

# Metadata
curl http://localhost:5000/api/content/metadata/categories
```

### Using Postman

Import this collection template:

**Base URL:** `http://localhost:5000`

**Endpoints:**
- GET /api/health
- GET /api/content (with query params: exam_type, category, limit, offset)
- GET /api/content/:articleId (with query param: exam_type)
- GET /api/content/metadata/categories

---

## Production Deployment

1. Set `NODE_ENV=production` in .env
2. Use connection pooling with optimized settings
3. Implement authentication (JWT recommended)
4. Enable request rate limiting and validation
5. Set up comprehensive logging and monitoring
6. Configure backup and disaster recovery procedures

---

**Built with ❤️ for competitive exam aspirants**
