"""
REAL ARTICLE EXTRACTION & UPSC ANALYSIS
Working Flask Application
"""

from flask import Flask, jsonify, request
from anthropic import Anthropic
import requests
import json
from datetime import datetime, timedelta
from sqlalchemy import create_engine, Column, String, Integer, DateTime, Text, JSON, Float
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import feedparser
from bs4 import BeautifulSoup

# Initialize Flask
app = Flask(__name__)

# Database Setup
Base = declarative_base()
engine = create_engine('sqlite:///upsc_articles.db')
Session = sessionmaker(bind=engine)

# Claude Client
client = Anthropic()

# ============================================================
# DATABASE MODEL
# ============================================================

class UPSCArticle(Base):
    __tablename__ = 'upsc_articles'

    id = Column(Integer, primary_key=True)
    title = Column(String(500), nullable=False)
    source = Column(String(100))
    url = Column(String(500))
    published_at = Column(DateTime)

    # Content
    full_content = Column(Text)
    content_summary = Column(Text)

    # UPSC Mapping (stored as JSON text)
    gs_papers = Column(Text)  # JSON
    constitutional_articles = Column(Text)  # JSON
    upsc_topics = Column(Text)  # JSON
    key_facts = Column(Text)  # JSON
    exam_angles = Column(Text)  # JSON
    related_topics = Column(Text)  # JSON

    # Metrics
    relevance_score = Column(Float)
    importance_level = Column(String(50))
    confidence_score = Column(Float)

    # Status
    analyzed = Column(String(50), default='pending')
    created_at = Column(DateTime, default=datetime.now)
    updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'source': self.source,
            'url': self.url,
            'published_at': self.published_at.isoformat() if self.published_at else None,
            'gs_papers': json.loads(self.gs_papers) if self.gs_papers else [],
            'constitutional_articles': json.loads(self.constitutional_articles) if self.constitutional_articles else [],
            'upsc_topics': json.loads(self.upsc_topics) if self.upsc_topics else [],
            'key_facts': json.loads(self.key_facts) if self.key_facts else [],
            'exam_angles': json.loads(self.exam_angles) if self.exam_angles else {},
            'related_topics': json.loads(self.related_topics) if self.related_topics else [],
            'relevance_score': self.relevance_score,
            'importance_level': self.importance_level,
            'confidence_score': self.confidence_score
        }

# Create tables
Base.metadata.create_all(engine)

# ============================================================
# NEWS EXTRACTION FUNCTIONS
# ============================================================

def fetch_from_rss_feeds():
    """Fetch news from Indian news source RSS feeds"""

    rss_feeds = [
        'https://feeds.thehindu.com/nation',
        'https://feeds.livemint.com/news/india',
        'https://www.thewire.in/feed',
        'https://feeds.business-standard.com/home-page/rss'
    ]

    articles = []

    for feed_url in rss_feeds:
        try:
            feed = feedparser.parse(feed_url)
            for entry in feed.entries[:5]:  # Get last 5
                articles.append({
                    'title': entry.get('title', ''),
                    'summary': entry.get('summary', ''),
                    'link': entry.get('link', ''),
                    'published': entry.get('published', ''),
                    'source': feed.feed.get('title', feed_url)
                })
        except Exception as e:
            print(f"Error fetching {feed_url}: {e}")

    return articles

def fetch_from_newsapi(api_key):
    """Fetch news from NewsAPI (requires API key)"""

    keywords = [
        'India policy', 'government policy', 'constitution',
        'renewable energy', 'agriculture', 'economy',
        'environment wildlife', 'international relations'
    ]

    articles = []

    for keyword in keywords[:3]:  # Limit for demo
        try:
            url = "https://newsapi.org/v2/everything"
            params = {
                'q': f'{keyword} India',
                'sortBy': 'relevancy',
                'language': 'en',
                'pageSize': 5,
                'apiKey': api_key
            }

            response = requests.get(url, params=params, timeout=10)
            data = response.json()

            if data.get('articles'):
                for article in data['articles']:
                    articles.append({
                        'title': article.get('title'),
                        'summary': article.get('description'),
                        'link': article.get('url'),
                        'published': article.get('publishedAt'),
                        'source': article.get('source', {}).get('name')
                    })
        except Exception as e:
            print(f"Error fetching NewsAPI: {e}")

    return articles

def extract_article_content(url):
    """Extract full article content from URL"""

    try:
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
        response = requests.get(url, headers=headers, timeout=10)
        soup = BeautifulSoup(response.content, 'html.parser')

        # Extract paragraphs
        paragraphs = soup.find_all('p')
        content = '\n'.join([p.get_text().strip() for p in paragraphs if p.get_text().strip()])

        # Return first 2000 chars (limit for processing)
        return content[:2000] if content else None

    except Exception as e:
        print(f"Error extracting content from {url}: {e}")
        return None

# ============================================================
# CLAUDE AI ANALYSIS
# ============================================================

def analyze_article_with_claude(article_title, article_content, source):
    """
    REAL ANALYSIS: Use Claude to map article to UPSC syllabus
    """

    prompt = f"""Analyze this news article for IAS exam preparation. Be specific and actionable.

ARTICLE TITLE: {article_title}
SOURCE: {source}
ARTICLE TEXT:
{article_content}

Respond with VALID JSON (no extra text):

{{
    "title": "Article title",
    "source": "{source}",
    "summary": "2-3 sentence summary",

    "gs_papers": [
        {{"paper": "GS-2", "relevance_score": 8, "reason": "Explanation"}},
        {{"paper": "GS-3", "relevance_score": 7, "reason": "Explanation"}}
    ],

    "constitutional_articles": [
        {{"article": "48-A", "section": "Directive Principles", "relevance": "How relates to article", "implication": "What it means"}}
    ],

    "upsc_topics": [
        {{"gs_paper": "GS-3", "topic": "Energy", "subtopic": "Renewable Energy", "syllabus_link": "Relevant syllabus item"}}
    ],

    "key_facts": [
        {{"fact": "Key fact 1"}},
        {{"fact": "Key fact 2"}}
    ],

    "exam_angle": {{
        "essay_topics": ["Essay topic 1"],
        "mains_question": "Sample mains question",
        "prelims_mcq": "Sample MCQ",
        "case_study": "Sample case study"
    }},

    "related_topics": ["Topic 1", "Topic 2"],

    "importance_level": "HIGH",
    "confidence_score": 0.85
}}"""

    try:
        message = client.messages.create(
            model="claude-opus-4-8",
            max_tokens=1500,
            messages=[
                {"role": "user", "content": prompt}
            ]
        )

        response_text = message.content[0].text

        # Extract JSON
        json_start = response_text.find('{')
        json_end = response_text.rfind('}') + 1
        json_str = response_text[json_start:json_end]
        analysis = json.loads(json_str)

        return analysis

    except Exception as e:
        print(f"Error in Claude analysis: {e}")
        return None

# ============================================================
# SAVE TO DATABASE
# ============================================================

def save_article_to_db(article_data):
    """Save analyzed article to database"""

    try:
        session = Session()

        # Check if article already exists
        existing = session.query(UPSCArticle).filter(
            UPSCArticle.url == article_data.get('url')
        ).first()

        if existing:
            session.close()
            return existing.id

        # Create new article
        article = UPSCArticle(
            title=article_data.get('title'),
            source=article_data.get('source'),
            url=article_data.get('url'),
            published_at=datetime.fromisoformat(article_data['published_at'].replace('Z', '+00:00')) if article_data.get('published_at') else datetime.now(),
            full_content=article_data.get('content'),
            content_summary=article_data['analysis'].get('summary'),

            gs_papers=json.dumps(article_data['analysis'].get('gs_papers', [])),
            constitutional_articles=json.dumps(article_data['analysis'].get('constitutional_articles', [])),
            upsc_topics=json.dumps(article_data['analysis'].get('upsc_topics', [])),
            key_facts=json.dumps(article_data['analysis'].get('key_facts', [])),
            exam_angles=json.dumps(article_data['analysis'].get('exam_angle', {})),
            related_topics=json.dumps(article_data['analysis'].get('related_topics', [])),

            relevance_score=max([p.get('relevance_score', 0) for p in article_data['analysis'].get('gs_papers', [])]),
            importance_level=article_data['analysis'].get('importance_level', 'MEDIUM'),
            confidence_score=article_data['analysis'].get('confidence_score', 0.8),
            analyzed='analyzed'
        )

        session.add(article)
        session.commit()
        article_id = article.id
        session.close()

        return article_id

    except Exception as e:
        print(f"Error saving to DB: {e}")
        return None

# ============================================================
# API ENDPOINTS
# ============================================================

@app.route('/api/health', methods=['GET'])
def health():
    """Health check"""
    return jsonify({'status': 'UP', 'timestamp': datetime.now().isoformat()})

@app.route('/api/extract-and-analyze', methods=['POST'])
def extract_and_analyze():
    """
    Extract article from URL and analyze with Claude
    """

    data = request.json
    url = data.get('url')
    title = data.get('title', 'Article')
    source = data.get('source', 'Unknown')

    if not url:
        return jsonify({'error': 'URL required'}), 400

    # Extract content
    content = extract_article_content(url)
    if not content or len(content) < 100:
        return jsonify({'error': 'Could not extract article content'}), 400

    # Analyze with Claude
    analysis = analyze_article_with_claude(title, content, source)
    if not analysis:
        return jsonify({'error': 'Analysis failed'}), 500

    # Save to database
    article_data = {
        'title': title,
        'source': source,
        'url': url,
        'published_at': datetime.now().isoformat(),
        'content': content,
        'analysis': analysis
    }

    article_id = save_article_to_db(article_data)

    return jsonify({
        'success': True,
        'article_id': article_id,
        'analysis': analysis
    })

@app.route('/api/daily-digest', methods=['GET'])
def get_daily_digest():
    """Get today's high-relevance articles"""

    session = Session()
    today = datetime.now().date()

    articles = session.query(UPSCArticle).filter(
        UPSCArticle.analyzed == 'analyzed'
    ).order_by(UPSCArticle.relevance_score.desc()).limit(10).all()

    session.close()

    return jsonify({
        'date': str(today),
        'article_count': len(articles),
        'articles': [a.to_dict() for a in articles]
    })

@app.route('/api/articles/by-gs/<gs_paper>', methods=['GET'])
def get_by_gs_paper(gs_paper):
    """Get articles for a specific GS paper"""

    session = Session()
    articles = session.query(UPSCArticle).filter(
        UPSCArticle.analyzed == 'analyzed'
    ).all()
    session.close()

    filtered = []
    for article in articles:
        gs_data = json.loads(article.gs_papers) if article.gs_papers else []
        if any(gs.get('paper') == gs_paper for gs in gs_data):
            filtered.append(article.to_dict())

    return jsonify({
        'gs_paper': gs_paper,
        'count': len(filtered),
        'articles': filtered
    })

@app.route('/api/articles/high-relevance', methods=['GET'])
def get_high_relevance():
    """Get high-relevance articles"""

    session = Session()
    articles = session.query(UPSCArticle).filter(
        UPSCArticle.importance_level == 'HIGH'
    ).all()
    session.close()

    return jsonify({
        'count': len(articles),
        'articles': [a.to_dict() for a in articles]
    })

@app.route('/api/articles/<int:article_id>', methods=['GET'])
def get_article(article_id):
    """Get specific article with full analysis"""

    session = Session()
    article = session.query(UPSCArticle).filter(
        UPSCArticle.id == article_id
    ).first()
    session.close()

    if not article:
        return jsonify({'error': 'Article not found'}), 404

    return jsonify(article.to_dict())

@app.route('/api/articles/by-topic/<topic>', methods=['GET'])
def get_by_topic(topic):
    """Get articles for a specific UPSC topic"""

    session = Session()
    articles = session.query(UPSCArticle).filter(
        UPSCArticle.analyzed == 'analyzed'
    ).all()
    session.close()

    filtered = []
    for article in articles:
        topics_data = json.loads(article.upsc_topics) if article.upsc_topics else []
        if any(t.get('topic') == topic for t in topics_data):
            filtered.append(article.to_dict())

    return jsonify({
        'topic': topic,
        'count': len(filtered),
        'articles': filtered
    })

@app.route('/api/articles/by-constitution/<article_num>', methods=['GET'])
def get_by_constitution(article_num):
    """Get articles referencing a constitutional article"""

    session = Session()
    articles = session.query(UPSCArticle).filter(
        UPSCArticle.analyzed == 'analyzed'
    ).all()
    session.close()

    filtered = []
    for article in articles:
        const_articles = json.loads(article.constitutional_articles) if article.constitutional_articles else []
        if any(ca.get('article') == article_num for ca in const_articles):
            filtered.append(article.to_dict())

    return jsonify({
        'constitutional_article': article_num,
        'count': len(filtered),
        'articles': filtered
    })

@app.route('/api/articles/all', methods=['GET'])
def get_all_articles():
    """Get all analyzed articles"""

    session = Session()
    articles = session.query(UPSCArticle).filter(
        UPSCArticle.analyzed == 'analyzed'
    ).order_by(UPSCArticle.created_at.desc()).all()
    session.close()

    return jsonify({
        'total_count': len(articles),
        'articles': [a.to_dict() for a in articles]
    })

@app.route('/api/batch-analyze', methods=['POST'])
def batch_analyze():
    """Analyze multiple articles at once"""

    data = request.json
    urls = data.get('urls', [])

    if not urls or len(urls) == 0:
        return jsonify({'error': 'URLs required'}), 400

    results = []
    for item in urls[:10]:  # Limit to 10 at a time
        try:
            content = extract_article_content(item.get('url'))
            if content and len(content) > 100:
                analysis = analyze_article_with_claude(
                    item.get('title', 'Article'),
                    content,
                    item.get('source', 'Unknown')
                )

                if analysis:
                    article_data = {
                        'title': item.get('title'),
                        'source': item.get('source'),
                        'url': item.get('url'),
                        'published_at': datetime.now().isoformat(),
                        'content': content,
                        'analysis': analysis
                    }

                    article_id = save_article_to_db(article_data)
                    results.append({'url': item.get('url'), 'article_id': article_id, 'status': 'success'})

        except Exception as e:
            results.append({'url': item.get('url'), 'status': 'failed', 'error': str(e)})

    return jsonify({
        'processed': len(results),
        'results': results
    })

# ============================================================
# RUN
# ============================================================

if __name__ == '__main__':
    print("🚀 UpscNews Lens - Real Extraction System")
    print("📍 API running on http://localhost:5000")
    print("\nAvailable endpoints:")
    print("  POST /api/extract-and-analyze - Analyze single article")
    print("  POST /api/batch-analyze - Analyze multiple articles")
    print("  GET /api/daily-digest - Today's top articles")
    print("  GET /api/articles/by-gs/<GS-1|GS-2|GS-3> - By GS paper")
    print("  GET /api/articles/high-relevance - High importance only")
    print("  GET /api/articles/all - All articles")

    app.run(debug=True, port=5000)
