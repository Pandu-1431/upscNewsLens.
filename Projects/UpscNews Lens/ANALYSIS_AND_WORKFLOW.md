# UpscNews Lens - Website Analysis & Daily Update System

## 1. MISSING ELEMENTS IN CURRENT WEBSITE

### Critical Features Missing:

#### A. **User Features**
- ❌ User Authentication (Login/Signup)
- ❌ Personalized Dashboard (bookmark stories, save preferences)
- ❌ Search Functionality (search by topic, date, subject)
- ❌ Subject Filters & Advanced Sorting
- ❌ Notification System (push alerts for breaking news)
- ❌ Reading History & Progress Tracking
- ❌ Newsletter Subscription Form
- ❌ Mobile App / Responsive Testing

#### B. **Content Features**
- ❌ Past News Archive (searchable database)
- ❌ Related Stories (links between connected news)
- ❌ MCQ Generator (AI-generated questions from news)
- ❌ Essay Topics List (updatable, curator-driven)
- ❌ Revision Schedule (spaced repetition reminders)
- ❌ Downloadable PDF Digests
- ❌ Word of the Day (vocabulary from news)
- ❌ Timeline/Calendar View (news by date)

#### C. **Community & Engagement**
- ❌ Discussion Forum (aspirants share insights)
- ❌ Comments on Stories
- ❌ Social Sharing (WhatsApp, Telegram, LinkedIn)
- ❌ Leaderboard (most active learners)
- ❌ Live Chat with Moderators
- ❌ Success Stories (who cleared UPSC)

#### D. **Admin/Operational**
- ❌ Content Management System (CMS) for editors
- ❌ Editorial Calendar
- ❌ Analytics Dashboard (user behavior, popular topics)
- ❌ Quality Control Panel
- ❌ Automated Publishing Workflow
- ❌ Multi-user Editor Support

#### E. **Technical Infrastructure**
- ❌ Backend Database (PostgreSQL/MongoDB)
- ❌ API Endpoints (to feed data)
- ❌ Caching System (fast loading)
- ❌ SEO Optimization
- ❌ Security (SSL, user data protection)
- ❌ Rate Limiting & Bot Protection
- ❌ 404 Error Handling

---

## 2. HOW TO FEED DAILY CURRENT AFFAIRS / NEWS

### **Option 1: Hybrid Approach (Recommended for UpscNews)**

```
┌─────────────────────────────────────────────────────────────┐
│                    NEWS SOURCES (6 AM Daily)                 │
└─────────────────────────────────────────────────────────────┘
         │                    │                    │
         ▼                    ▼                    ▼
    ┌─────────┐         ┌──────────┐        ┌──────────┐
    │ NewsAPI │         │ RSS Feeds │       │  Manual  │
    │ (Global)│         │(Indian   │       │ Curation │
    │  News   │         │ News     │       │ (Experts)│
    └────┬────┘         └────┬─────┘       └────┬─────┘
         │                   │                   │
         └───────────────────┼───────────────────┘
                             │
                    ┌────────▼────────┐
                    │  Claude AI API   │
                    │  (Analysis)      │
                    └────────┬─────────┘
                             │
         ┌───────────────────┼───────────────────┐
         │                   │                   │
         ▼                   ▼                   ▼
    ┌────────┐         ┌────────┐         ┌──────────┐
    │ Filter │         │ Tag &  │         │ Generate │
    │& Score │         │ Analyze│         │ Q&A, MCQ │
    └────┬───┘         └───┬────┘         └────┬─────┘
         │                 │                    │
         └─────────────────┼────────────────────┘
                           │
                    ┌──────▼──────┐
                    │   Database  │
                    │   (Stories) │
                    └──────┬──────┘
                           │
         ┌─────────────────┼──────────────────┐
         │                 │                  │
         ▼                 ▼                  ▼
    ┌─────────┐      ┌──────────┐      ┌──────────┐
    │ Website │      │ Email    │      │ Telegram │
    │Display  │      │Newsletter│      │ Channel  │
    └─────────┘      └──────────┘      └──────────┘
```

### **Data Sources Details:**

#### **A. NewsAPI Integration**
```
API: https://newsapi.org/
Daily Limit: 500 requests/month (Free)
Provides: 50,000+ news sources worldwide

Python Code Example:
```python
import requests
from datetime import datetime, timedelta

api_key = "YOUR_API_KEY"
yesterday = (datetime.now() - timedelta(days=1)).strftime('%Y-%m-%d')

# Fetch India-specific news
url = f"https://newsapi.org/v2/everything?q=India+policy+OR+UPSC&from={yesterday}&language=en&sortBy=relevancy&pageSize=100&apiKey={api_key}"

response = requests.get(url)
articles = response.json()['articles']

# Filter for relevant topics
relevant_keywords = ['policy', 'economy', 'environment', 'governance', 'supreme court', 'parliament']
filtered = [a for a in articles if any(kw in a['title'].lower() for kw in relevant_keywords)]
```

#### **B. RSS Feed Aggregation**
```
Sources to Aggregate:
1. The Hindu (thehindu.com/news) - Editorial Board articles
2. Indian Express (indianexpress.com)
3. The Wire (thewire.in)
4. Down to Earth (downtoearth.org.in) - Environment
5. LiveMint (livemint.com) - Economy
6. The Print (theprint.in)
7. Mint (mint.live) - Business
8. DNA India (dnaIndia.com) - Brief updates
9. Business Standard (business-standard.com)

RSS Feed Reader Library: feedparser (Python)
```python
import feedparser

feeds = [
    'https://feeds.thehindu.com/nation',
    'https://feeds.livemint.com/news/india'
]

all_articles = []
for feed_url in feeds:
    parsed = feedparser.parse(feed_url)
    all_articles.extend(parsed.entries)
```

#### **C. Manual Expert Curation**
- Team of 3-4 UPSC coaches/subject matter experts
- Review articles at 6 AM, flag the important ones
- Add context, exam angles, constitutional links
- Check AI-generated analysis for accuracy
- Final quality assurance before publishing

---

## 3. DAILY UPDATE WORKFLOW (LIKE NEWSPAPER COMPANY)

### **Publishing Schedule:**

```
TIME          ACTIVITY                           OWNER
─────────────────────────────────────────────────────────────
5:00 AM       System wakes up, fetches news     Automation
5:15 AM       NewsAPI, RSS feeds aggregated     Script
5:30 AM       Claude AI analyzes stories        AI Engine
5:45 AM       Filters low-relevance stories     Algorithm
6:00 AM       Expert team reviews top 20        Editors (Manual)
6:30 AM       Add missing context, fix errors   Subject Experts
7:00 AM       Generate MCQs, essay topics       AI + QC
7:15 AM       Create email digest layout        Template Engine
7:30 AM       Database updated with new stories Database
7:45 AM       Website refreshed, email sent     Publishing Engine
8:00 AM       Telegram/WhatsApp alerts sent     Notification Service
```

### **Backend System Architecture:**

```
┌─────────────────────────────────────────────────────┐
│         AUTOMATED DAILY PIPELINE (Cron Job)         │
└─────────────────────────────────────────────────────┘

1. FETCH (5:15 AM)
   └─ Fetch from NewsAPI, RSS feeds, manual uploads
   └─ Store raw articles in temp_articles table
   
2. ANALYZE (5:30 AM)
   └─ Call Claude API for each article:
      - Category classification (Polity, Economy, etc.)
      - Relevance score (1-10 for UPSC)
      - GS Paper mapping (GS-1, GS-2, GS-3, etc.)
      - Constitutional references extraction
      - Keywords extraction
   └─ Output stored in analyzed_articles table
   
3. FILTER (5:45 AM)
   └─ Keep only articles with relevance_score >= 6
   └─ Remove duplicates
   └─ Check against published_articles table (avoid repeats)
   
4. ENHANCE (6:30 AM)
   └─ Expert adds exam angle, related topics link
   └─ Fact-check AI analysis
   └─ Add 2-3 related previous stories
   
5. GENERATE (7:00 AM)
   └─ Auto-generate 3-5 MCQs per story using Claude
   └─ Auto-generate essay topic suggestions
   └─ Create thumbnail image (if needed)
   
6. PUBLISH (7:30 AM)
   └─ Insert into current_affairs table
   └─ Mark as "live" in website database
   └─ Generate static HTML if using static site
   
7. DISTRIBUTE (7:45 AM)
   └─ Send email to subscribers
   └─ Post to website daily digest
   └─ Push to mobile app (notification)
   └─ Post on Telegram/WhatsApp channels
```

### **Database Schema:**

```sql
-- News Articles Table
CREATE TABLE articles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    source_url VARCHAR(500),
    source_name VARCHAR(100),
    published_at DATETIME,
    
    -- AI Analysis Fields
    category VARCHAR(50), -- 'Polity', 'Economy', etc.
    relevance_score INT, -- 1-10
    gs_paper VARCHAR(50), -- 'GS-2', 'GS-3', etc.
    constitutional_references JSON, -- Array of articles
    keywords JSON, -- Array of keywords
    
    -- Exam Angles
    exam_angle TEXT,
    related_topics JSON,
    potential_questions JSON, -- MCQ/Essay ideas
    
    -- Metadata
    editor_approved BOOLEAN DEFAULT FALSE,
    published_date DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- User Preferences
CREATE TABLE user_preferences (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    preferred_subjects JSON, -- ['Polity', 'Economy', 'Science']
    daily_digest_time TIME,
    newsletter_frequency VARCHAR(20), -- 'daily', 'weekly'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bookmarks
CREATE TABLE bookmarks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    article_id INT,
    bookmarked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (article_id) REFERENCES articles(id)
);
```

---

## 4. CLAUDE AI INTEGRATION FOR DAILY UPDATES

### **How Claude AI Processes Each Article:**

```python
from anthropic import Anthropic

client = Anthropic()

def analyze_article_with_claude(article_title, article_description):
    """
    Uses Claude AI to analyze article relevance for UPSC
    """
    
    prompt = f"""
    Analyze this news article for UPSC IAS exam relevance:
    
    Title: {article_title}
    Content: {article_description}
    
    Provide in JSON format:
    {{
        "relevance_score": 1-10,
        "category": "Polity/Economy/Environment/Science/Geography/International",
        "gs_papers": ["GS-1", "GS-2", "GS-3"],
        "constitutional_articles": ["Article X", "Article Y"],
        "exam_angle": "Why this matters for UPSC with 2-3 sentences",
        "related_topics": ["Topic 1", "Topic 2"],
        "potential_essay_topics": ["Essay title 1", "Essay title 2"],
        "mcq_candidates": [
            {{"question": "Which...", "options": ["A", "B", "C", "D"], "answer": "B"}}
        ],
        "keywords": ["keyword1", "keyword2"]
    }}
    """
    
    message = client.messages.create(
        model="claude-opus-4-8",
        max_tokens=1024,
        messages=[
            {"role": "user", "content": prompt}
        ]
    )
    
    return json.loads(message.content[0].text)

# Run for all new articles daily
articles = fetch_daily_articles()
for article in articles:
    analysis = analyze_article_with_claude(article['title'], article['description'])
    save_to_database(analysis)
```

---

## 5. TECH STACK RECOMMENDATION

### **Frontend:**
- React.js (dashboard, interactive features)
- Next.js (SEO, static generation)
- TailwindCSS (styling)
- Redux (state management)

### **Backend:**
- Node.js + Express.js (REST API)
- OR Python + Flask/FastAPI

### **Database:**
- PostgreSQL (main database)
- Redis (caching, session management)
- Elasticsearch (search functionality)

### **Automation:**
- Node-cron or APScheduler (daily task scheduling)
- Celery + RabbitMQ (distributed task processing)

### **APIs & Services:**
- Claude API (content analysis)
- NewsAPI (news aggregation)
- SendGrid (email newsletters)
- Firebase (push notifications)
- Telegram Bot API (Telegram updates)

### **Deployment:**
- Docker (containerization)
- AWS EC2 or DigitalOcean (hosting)
- GitHub Actions (CI/CD)
- AWS S3 (image storage)
- CloudFlare (CDN, caching)

---

## 6. COST BREAKDOWN (Monthly)

| Service | Usage | Cost |
|---------|-------|------|
| Claude API | 1000+ req/day | ~$50-100 |
| NewsAPI Pro | Unlimited requests | $99/month |
| AWS EC2 | Small instance | $10-20 |
| Database (RDS) | 20 GB storage | $20-30 |
| Redis Cache | Standard | $5-10 |
| Email (SendGrid) | 1000s/day | $19-49 |
| Telegram API | Free | $0 |
| Domain + SSL | Annual | $5-10/month |
| **Total** | | **~$200-320/month** |

---

## 7. HOW TO STAY FRESH LIKE NEWSPAPER

### **Daily Quality Checklist:**

```
✅ No duplicate stories (check last 30 days)
✅ Verified facts before publishing
✅ Sources are credible (not opinion blogs)
✅ Constitutional links are accurate
✅ Exam angles match GS syllabus
✅ MCQs have correct answers
✅ Images are relevant & compressed
✅ Links are not broken
✅ Mobile view tested
✅ Email digest formatting checked
```

### **Weekly Tasks:**
- Analyze which stories got most views
- Identify gaps (missing topics from news)
- Update editorial calendar
- Gather user feedback
- Optimize AI prompts based on feedback

### **Monthly Tasks:**
- Review analytics dashboard
- Update syllabus mapping if UPSC changes
- Train/update expert curation team
- Performance review of Claude outputs
- User engagement metrics review

---

## 8. NEXT STEPS TO IMPLEMENT

### **Phase 1 (2-3 weeks):** MVP (Minimum Viable Product)
- [ ] Create database schema
- [ ] Build backend API (3-4 endpoints)
- [ ] Integrate NewsAPI
- [ ] Integrate Claude API
- [ ] Manual curation workflow
- [ ] Simple email newsletter
- [ ] Deploy to basic server

### **Phase 2 (4-6 weeks):** User Features
- [ ] User authentication
- [ ] Personalized dashboard
- [ ] Search functionality
- [ ] Bookmarking system
- [ ] Subject filters
- [ ] Mobile responsive design

### **Phase 3 (6-8 weeks):** Engagement
- [ ] MCQ generator (automated)
- [ ] Discussion forum
- [ ] Analytics dashboard
- [ ] Newsletter automation
- [ ] Telegram/WhatsApp integration
- [ ] Social sharing

### **Phase 4 (Ongoing):** Scaling
- [ ] Mobile app development
- [ ] Performance optimization
- [ ] Advanced AI features
- [ ] Community growth
- [ ] Partnerships with UPSC coaching centers

---

## Summary

**Current Website:** Good UI/UX foundation
**Missing:** Backend infrastructure, automation, database, user features
**Solution:** Build full-stack platform with Claude AI + automated news pipeline
**Timeline:** 3-6 months to full production
**Cost:** ~$200-300/month for tech + team
