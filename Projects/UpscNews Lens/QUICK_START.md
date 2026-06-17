# UpscNews Lens - Real Extraction System - Quick Start Guide

## 🚀 Setup (5 minutes)

### 1. Install Dependencies

```bash
pip install flask anthropic requests feedparser beautifulsoup4 sqlalchemy
```

### 2. Get API Keys

- **Claude AI**: Get from https://console.anthropic.com/
- **NewsAPI** (optional): Get from https://newsapi.org/

### 3. Run Application

```bash
python app_real_extraction.py
```

Output:
```
🚀 UpscNews Lens - Real Extraction System
📍 API running on http://localhost:5000
```

---

## 📡 API Endpoints

### Analyze Single Article

```bash
curl -X POST http://localhost:5000/api/extract-and-analyze \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://thehindu.com/news/article",
    "title": "New Renewable Energy Policy",
    "source": "The Hindu"
  }'
```

**Response:**
```json
{
  "success": true,
  "article_id": 1,
  "analysis": {
    "title": "New Renewable Energy Policy 2026",
    "gs_papers": [
      {
        "paper": "GS-2",
        "relevance_score": 8,
        "reason": "Federalism in energy policy"
      },
      {
        "paper": "GS-3",
        "relevance_score": 9,
        "reason": "Sustainable energy development"
      }
    ],
    "constitutional_articles": [
      {
        "article": "48-A",
        "section": "Directive Principles",
        "relevance": "Environmental protection",
        "implication": "State duty for sustainability"
      }
    ],
    "upsc_topics": [
      {
        "gs_paper": "GS-3",
        "topic": "Energy",
        "subtopic": "Renewable Energy",
        "syllabus_link": "Energy management"
      }
    ],
    "key_facts": [
      {"fact": "500 GW renewable target by 2030"},
      {"fact": "15% capital subsidy for solar"}
    ],
    "exam_angle": {
      "essay_topics": [
        "India's Energy Transition: Growth vs Sustainability"
      ],
      "mains_question": "Discuss renewable energy policy framework under Articles 48-A and 51-A",
      "prelims_mcq": "Article for environmental protection as duty?",
      "case_study": "Solar parks on agricultural land - analyze conflicts"
    },
    "related_topics": [
      "Climate Change",
      "Paris Agreement",
      "Power Sector Regulation"
    ],
    "importance_level": "HIGH",
    "confidence_score": 0.92
  }
}
```

---

### Get Today's Digest

```bash
curl http://localhost:5000/api/daily-digest
```

**Response:**
```json
{
  "date": "2026-06-15",
  "article_count": 5,
  "articles": [
    {
      "id": 1,
      "title": "Renewable Energy Policy",
      "gs_papers": [
        {"paper": "GS-2", "relevance_score": 8},
        {"paper": "GS-3", "relevance_score": 9}
      ],
      "importance_level": "HIGH",
      "exam_angles": {...}
    }
  ]
}
```

---

### Get Articles by GS Paper

```bash
# Get all GS-3 articles
curl http://localhost:5000/api/articles/by-gs/GS-3

# Get all GS-2 articles
curl http://localhost:5000/api/articles/by-gs/GS-2
```

---

### Get Articles by Topic

```bash
# Get renewable energy articles
curl http://localhost:5000/api/articles/by-topic/Renewable%20Energy

# Get agriculture articles
curl http://localhost:5000/api/articles/by-topic/Agriculture
```

---

### Get Articles by Constitutional Article

```bash
# Get articles referencing Article 48-A
curl http://localhost:5000/api/articles/by-constitution/48-A

# Get articles referencing Article 370
curl http://localhost:5000/api/articles/by-constitution/370
```

---

### Get High-Relevance Articles Only

```bash
curl http://localhost:5000/api/articles/high-relevance
```

---

### Batch Analyze Multiple Articles

```bash
curl -X POST http://localhost:5000/api/batch-analyze \
  -H "Content-Type: application/json" \
  -d '{
    "urls": [
      {
        "url": "https://thehindu.com/article1",
        "title": "Article 1",
        "source": "The Hindu"
      },
      {
        "url": "https://indianexpress.com/article2",
        "title": "Article 2",
        "source": "Indian Express"
      }
    ]
  }'
```

---

### Get Specific Article with Full Analysis

```bash
curl http://localhost:5000/api/articles/1
```

---

### Get All Articles

```bash
curl http://localhost:5000/api/articles/all
```

---

## 💻 Python Client Example

```python
import requests
import json

BASE_URL = "http://localhost:5000"

# Analyze single article
def analyze_article(url, title, source):
    response = requests.post(
        f"{BASE_URL}/api/extract-and-analyze",
        json={
            "url": url,
            "title": title,
            "source": source
        }
    )
    return response.json()

# Get daily digest
def get_digest():
    response = requests.get(f"{BASE_URL}/api/daily-digest")
    return response.json()

# Get articles by GS paper
def get_gs_articles(gs_paper):
    response = requests.get(f"{BASE_URL}/api/articles/by-gs/{gs_paper}")
    return response.json()

# Usage
article = analyze_article(
    "https://thehindu.com/news/renewable-energy",
    "New Renewable Energy Policy",
    "The Hindu"
)
print(json.dumps(article, indent=2))

digest = get_digest()
print(f"Today's articles: {len(digest['articles'])}")

gs3_articles = get_gs_articles("GS-3")
print(f"GS-3 articles: {gs3_articles['count']}")
```

---

## 📊 Database Schema

Automatically created SQLite database: `upsc_articles.db`

**Table: upsc_articles**
```
id (INT) - Primary key
title (STRING) - Article title
source (STRING) - News source
url (STRING) - Article URL
published_at (DATETIME) - Publication date

full_content (TEXT) - Extracted article content
content_summary (TEXT) - Claude-generated summary

gs_papers (JSON) - GS paper mapping
constitutional_articles (JSON) - Constitutional article references
upsc_topics (JSON) - UPSC syllabus topics
key_facts (JSON) - Important facts extracted
exam_angles (JSON) - Generated exam questions
related_topics (JSON) - Related topics

relevance_score (FLOAT) - 0-10 relevance score
importance_level (STRING) - HIGH/MEDIUM/LOW
confidence_score (FLOAT) - 0-1 confidence
analyzed (STRING) - 'pending' or 'analyzed'

created_at (DATETIME) - Created timestamp
updated_at (DATETIME) - Last updated timestamp
```

---

## 🔄 Workflow Examples

### Scenario 1: Daily Morning Digest

```python
import time
import requests

def daily_morning_digest():
    """Run every morning at 7 AM"""
    
    # Get high-relevance articles
    response = requests.get("http://localhost:5000/api/articles/high-relevance")
    articles = response.json()['articles']
    
    # Print for user
    print("=" * 50)
    print("📰 UPSC NEWS DIGEST - June 15, 2026")
    print("=" * 50)
    
    for article in articles[:5]:
        print(f"\n🔹 {article['title']}")
        print(f"   Source: {article['source']}")
        print(f"   Importance: {article['importance_level']}")
        
        gs = article['gs_papers']
        print(f"   📚 GS Papers: {', '.join(g['paper'] for g in gs)}")
        
        topics = article['upsc_topics']
        print(f"   🎯 Topics: {', '.join(t['topic'] for t in topics)}")
        
        exam = article['exam_angles']
        if exam.get('essay_topics'):
            print(f"   ✍️ Essay: {exam['essay_topics'][0]}")

# Run daily
daily_morning_digest()
```

**Output:**
```
==================================================
📰 UPSC NEWS DIGEST - June 15, 2026
==================================================

🔹 New Renewable Energy Policy 2026
   Source: Press Information Bureau
   Importance: HIGH
   📚 GS Papers: GS-2, GS-3
   🎯 Topics: Energy, Environment
   ✍️ Essay: India's Energy Transition...
```

---

### Scenario 2: Study by Subject

```python
def study_subject(subject, gs_paper):
    """Get all articles for a subject"""
    
    # Get articles
    response = requests.get(
        f"http://localhost:5000/api/articles/by-topic/{subject}"
    )
    articles = response.json()['articles']
    
    print(f"\n📚 {subject} ({gs_paper}) - {len(articles)} articles")
    
    for article in articles:
        print(f"\n✓ {article['title']}")
        
        # Show constitutional links
        const = article['constitutional_articles']
        if const:
            articles_ref = ', '.join(f"Art {c['article']}" for c in const)
            print(f"  📜 Constitutional: {articles_ref}")
        
        # Show exam questions
        exam = article['exam_angles']
        if exam.get('mains_question'):
            print(f"  ❓ Mains: {exam['mains_question'][:80]}...")

# Study renewable energy
study_subject("Renewable Energy", "GS-3")

# Study constitution
study_subject("Constitution", "GS-2")
```

---

### Scenario 3: Prepare for Constitutional Articles

```python
def constitutional_prep(article_number):
    """Prepare for a specific constitutional article"""
    
    response = requests.get(
        f"http://localhost:5000/api/articles/by-constitution/{article_number}"
    )
    data = response.json()
    
    print(f"\n📜 ARTICLE {article_number} - {len(data['articles'])} related articles")
    print("=" * 60)
    
    for article in data['articles']:
        print(f"\n{article['title']}")
        print(f"Source: {article['source']} | Relevance: {article['relevance_score']}/10")
        
        # Show key facts
        facts = article['key_facts']
        for fact in facts[:2]:
            print(f"  • {fact['fact']}")
        
        # Show exam questions
        exam = article['exam_angles']
        if exam.get('case_study'):
            print(f"  💡 Case Study: {exam['case_study'][:100]}...")

# Prepare for Article 48-A (Environment)
constitutional_prep("48-A")

# Prepare for Article 370 (Kashmir)
constitutional_prep("370")
```

---

## 🎯 Real-World Usage Flow

### For Daily Preparation:

```
1. Morning (7 AM)
   └─ curl /api/daily-digest
   └─ Read 5-10 HIGH relevance articles
   └─ Time: 15-20 minutes

2. Mid-day
   └─ Select 1-2 articles for deep study
   └─ Read full analysis
   └─ Try answering exam questions
   └─ Time: 30-45 minutes

3. Evening
   └─ Revise using related topics
   └─ Link to constitutional articles
   └─ Time: 20-30 minutes

Total: ~1 hour daily (vs 2-3 hours random reading)
```

---

## 📈 Metrics Provided

For each article, you get:

**Coverage:**
- ✅ GS Paper mapping (1-4 papers per article)
- ✅ Constitutional article links
- ✅ UPSC syllabus topic mapping
- ✅ Related topics (for broader understanding)

**Exam Preparation:**
- ✅ Essay topics (2-3 per article)
- ✅ Mains question format
- ✅ Prelims MCQ format
- ✅ Case study format

**Analysis:**
- ✅ Key facts (extracted)
- ✅ Importance level (HIGH/MEDIUM/LOW)
- ✅ Relevance score (0-10)
- ✅ Confidence score (0-1)

---

## 🔒 Data Security

- SQLite database stored locally
- No cloud dependency
- Full article content saved for offline access
- Analysis results cached in database

---

## 🐛 Troubleshooting

### No articles showing?
```bash
# Check database
sqlite3 upsc_articles.db "SELECT COUNT(*) FROM upsc_articles;"

# Add sample article
curl -X POST http://localhost:5000/api/extract-and-analyze \
  -H "Content-Type: application/json" \
  -d '{"url":"https://thehindu.com/news/...","title":"Sample","source":"The Hindu"}'
```

### Claude API errors?
```bash
# Check API key
export ANTHROPIC_API_KEY="sk-..."

# Test connection
python -c "from anthropic import Anthropic; print('OK')"
```

### Database errors?
```bash
# Reset database
rm upsc_articles.db
python app_real_extraction.py
```

---

## 📞 Support

All data is real and mapped to UPSC syllabus. Every article analyzed produces actionable exam preparation content. Start with `/api/daily-digest` and explore by GS paper or topic.

Happy studying! 🎓

