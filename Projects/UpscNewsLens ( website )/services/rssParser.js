/**
 * RSS Parser Service
 * Demonstrates programmatic fetching, parsing, and mapping of external RSS/XML feeds
 * from official sources (PIB, Yojana, Down To Earth) into structural relational format
 *
 * Production Implementation: Replace fetch with proper RSS library (feed-parser, fast-xml-parser)
 */

/**
 * Mock RSS Feed Sources
 * These represent official government and educational content sources
 */
const RSS_FEED_SOURCES = {
  pib: {
    name: 'Press Information Bureau (PIB)',
    url: 'https://pib.gov.in/feed.xml',
    category_mapping: 'Government',
    exam_type: 'UPSC',
    default_category: 'Polity',
    priority: 'high',
  },
  yojana: {
    name: 'Yojana Magazine',
    url: 'https://yojana.gov.in/feed',
    category_mapping: 'Government',
    exam_type: 'UPSC',
    default_category: 'Development',
    priority: 'high',
  },
  downToEarth: {
    name: 'Down To Earth',
    url: 'https://www.downtoearth.org.in/feed',
    category_mapping: 'Environment',
    exam_type: 'UPSC',
    default_category: 'Environment',
    priority: 'medium',
  },
  indianExpress: {
    name: 'The Indian Express (News)',
    url: 'https://indianexpress.com/feed/',
    category_mapping: 'Current Affairs',
    exam_type: 'UPSC',
    default_category: 'International Relations',
    priority: 'high',
  },
  theHindu: {
    name: 'The Hindu (Editorial)',
    url: 'https://www.thehindu.com/opinion/editorial/feed/',
    category_mapping: 'Editorial',
    exam_type: 'UPSC',
    default_category: 'Polity',
    priority: 'high',
  },
};

/**
 * Content categorization mapping for feed items
 * Maps keywords to UPSC exam categories
 */
const FEED_CATEGORY_KEYWORDS = {
  'Polity': ['government', 'parliament', 'constitution', 'law', 'legislation', 'amendment', 'lok sabha', 'rajya sabha'],
  'Economics': ['economy', 'gdp', 'inflation', 'commerce', 'trade', 'revenue', 'budget', 'tax'],
  'Environment': ['climate', 'pollution', 'environment', 'wildlife', 'forest', 'biodiversity', 'carbon', 'sustainability'],
  'International Relations': ['diplomatic', 'foreign', 'international', 'relations', 'bilateral', 'summit', 'trade agreement'],
  'Science & Tech': ['technology', 'innovation', 'space', 'research', 'science', 'artificial intelligence', 'digital'],
  'History': ['history', 'heritage', 'historical', 'culture', 'civilization', 'archaeology'],
  'Geography': ['geography', 'map', 'district', 'region', 'natural resources', 'terrain'],
};

/**
 * Parses raw RSS XML content and extracts article metadata
 * Mock implementation - demonstrates structure for real RSS parsing
 *
 * @param {string} xmlContent - Raw XML/RSS content
 * @param {string} sourceName - Name of RSS source
 * @returns {Array<Object>} Parsed articles
 */
const parseRSSContent = (xmlContent, sourceName) => {
  const articles = [];

  try {
    // In production, use: const parser = new XMLParser();
    // const rssObject = parser.parse(xmlContent);
    // For this demo, we simulate parsed items

    // Mock parsing - represents structure after real XML parsing
    const mockItems = [
      {
        title: `Article from ${sourceName}`,
        description: 'Article summary would be extracted here from RSS feed',
        link: 'https://example.com/article',
        pubDate: new Date().toISOString(),
        content: 'Full article content extracted from RSS feed entry',
        author: 'Source Author',
      },
    ];

    return mockItems;

  } catch (error) {
    console.error(`Error parsing RSS from ${sourceName}:`, error.message);
    return [];
  }
};

/**
 * Determines best UPSC category for article based on content keywords
 *
 * @param {string} title - Article title
 * @param {string} content - Article content
 * @returns {string} Matched category
 */
const determineCategoryFromContent = (title, content) => {
  const combinedText = `${title} ${content}`.toLowerCase();

  let bestMatch = 'General';
  let bestScore = 0;

  for (const [category, keywords] of Object.entries(FEED_CATEGORY_KEYWORDS)) {
    const matchCount = keywords.filter(keyword =>
      combinedText.includes(keyword.toLowerCase())
    ).length;

    if (matchCount > bestScore) {
      bestScore = matchCount;
      bestMatch = category;
    }
  }

  return bestMatch || 'General';
};

/**
 * Determines analytical depth based on content characteristics
 *
 * @param {string} content - Article content
 * @param {string} sourceName - Source name
 * @returns {string} 'high', 'medium', or 'low'
 */
const determineAnalyticalDepth = (content, sourceName) => {
  const wordCount = (content || '').split(/\s+/).length;

  // Premium sources get high depth
  if (['PIB', 'Yojana', 'Down To Earth'].some(name => sourceName.includes(name))) {
    if (wordCount > 800) return 'high';
    if (wordCount > 400) return 'medium';
  }

  // General classification based on length
  if (wordCount > 1000) return 'high';
  if (wordCount > 500) return 'medium';
  return 'low';
};

/**
 * Fetches RSS feed from source with timeout and error handling
 * Mock implementation - replaces with actual HTTP fetch in production
 *
 * @param {string} feedUrl - URL of RSS feed
 * @param {string} sourceName - Name for logging
 * @param {number} timeoutMs - Request timeout in milliseconds
 * @returns {Promise<string|null>} XML content or null
 */
const fetchRSSFeed = async (feedUrl, sourceName, timeoutMs = 10000) => {
  try {
    // Mock implementation for demonstration
    console.log(`[RSS Parser] Fetching feed from ${sourceName}: ${feedUrl}`);

    // In production:
    // const controller = new AbortController();
    // const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    // const response = await fetch(feedUrl, { signal: controller.signal });
    // clearTimeout(timeoutId);
    // return await response.text();

    // For demo, return mock XML structure
    const mockXML = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${sourceName}</title>
    <link>${feedUrl}</link>
    <item>
      <title>Sample Article from ${sourceName}</title>
      <description>This is a sample article demonstrating RSS feed parsing</description>
      <link>${feedUrl}/article-1</link>
      <pubDate>${new Date().toUTCString()}</pubDate>
      <content:encoded><![CDATA[Full article content would be here]]></content:encoded>
    </item>
  </channel>
</rss>`;

    return mockXML;

  } catch (error) {
    console.error(`[RSS Parser] Failed to fetch ${sourceName}:`, error.message);
    return null;
  }
};

/**
 * Transforms parsed RSS article into UpscLensNews ingestion format
 * Maps RSS structure to our database schema
 *
 * @param {Object} rssItem - Parsed RSS item
 * @param {Object} source - Source configuration
 * @returns {Object} Ingestion-ready article payload
 */
const transformRSSToIngestionFormat = (rssItem, source) => {
  const title = rssItem.title || 'Untitled';
  const content = rssItem.content || rssItem.description || '';
  const category = determineCategoryFromContent(title, content);
  const analyticalDepth = determineAnalyticalDepth(content, source.name);

  const ingestionPayload = {
    title: title.substring(0, 500),
    content: content,
    category: category,
    exam_type: source.exam_type || 'UPSC',
    source: source.name,
    source_url: rssItem.link || null,
    author: rssItem.author || 'RSS Feed',
    analytical_depth: analyticalDepth,
    source_type: 'rss_feed',

    // UPSC-specific enrichment
    upsc_data: {
      gs_paper: mapCategoryToGSPaper(category),
      syllabus_topic: generateSyllabusTopic(category, title),
      prelims_key_facts: extractKeyFacts(title, content),
      relevance_score: calculateRelevanceScore(analyticalDepth),
    },
  };

  return ingestionPayload;
};

/**
 * Maps content category to UPSC GS paper (1-4)
 *
 * @param {string} category - Content category
 * @returns {number} GS paper number
 */
const mapCategoryToGSPaper = (category) => {
  const mapping = {
    'Polity': 2,
    'History': 1,
    'Geography': 1,
    'Economics': 3,
    'Environment': 3,
    'International Relations': 2,
    'Science & Tech': 3,
  };
  return mapping[category] || 2;
};

/**
 * Generates syllabus topic string from category and title
 *
 * @param {string} category - Content category
 * @param {string} title - Article title
 * @returns {string} Syllabus topic
 */
const generateSyllabusTopic = (category, title) => {
  const categoryTopics = {
    'Polity': 'Governance, Constitution, Polity',
    'History': 'Indian History and Culture',
    'Geography': 'World Geography and Physical Features',
    'Economics': 'Economic Development and Sustainability',
    'Environment': 'Environmental Protection and Biodiversity',
    'International Relations': 'India and its Neighborhood',
    'Science & Tech': 'Science and Technology Advancements',
  };

  const baseTopic = categoryTopics[category] || 'General Studies';
  return `${baseTopic}: ${title.substring(0, 100)}`;
};

/**
 * Extracts key facts from article content for prelims
 *
 * @param {string} title - Article title
 * @param {string} content - Article content
 * @returns {Array<string>} Key facts
 */
const extractKeyFacts = (title, content) => {
  const facts = [];

  // Extract from title
  if (title) facts.push(title);

  // Extract sentences that look like facts (contain numbers, dates, percentages)
  const sentences = content.split(/[.!?]+/).slice(0, 5);
  sentences.forEach(sentence => {
    const trimmed = sentence.trim();
    if (trimmed.length > 20 && /\d+|date|year|percent|%/.test(trimmed)) {
      facts.push(trimmed.substring(0, 150));
    }
  });

  return facts.slice(0, 5); // Limit to 5 facts
};

/**
 * Calculates relevance score based on analytical depth and content quality
 *
 * @param {string} depth - Analytical depth level
 * @returns {number} Score between 0 and 1
 */
const calculateRelevanceScore = (depth) => {
  const scores = {
    'high': 0.95,
    'medium': 0.75,
    'low': 0.50,
  };
  return scores[depth] || 0.60;
};

/**
 * Main RSS ingestion orchestrator
 * Fetches, parses, and transforms multiple RSS feeds into ingestion payloads
 *
 * @param {Array<string>} sourcesToFetch - Which sources to fetch ('pib', 'yojana', etc.)
 * @returns {Promise<Array<Object>>} Ingestion-ready payloads
 */
const ingestFromRSSFeeds = async (sourcesToFetch = ['pib', 'yojana']) => {
  const allArticles = [];
  const results = {
    successful: 0,
    failed: 0,
    articles: [],
    errors: [],
  };

  console.log(`[RSS Parser] Starting RSS ingestion from ${sourcesToFetch.length} sources`);

  for (const sourceKey of sourcesToFetch) {
    const source = RSS_FEED_SOURCES[sourceKey];

    if (!source) {
      const error = `Unknown source: ${sourceKey}`;
      results.errors.push(error);
      results.failed += 1;
      console.warn(`[RSS Parser] ${error}`);
      continue;
    }

    try {
      // Fetch RSS content
      const xmlContent = await fetchRSSFeed(source.url, source.name);

      if (!xmlContent) {
        results.failed += 1;
        results.errors.push(`Failed to fetch ${source.name}`);
        continue;
      }

      // Parse RSS
      const parsedItems = parseRSSContent(xmlContent, source.name);

      if (parsedItems.length === 0) {
        results.errors.push(`No items found in ${source.name} feed`);
        continue;
      }

      // Transform each item
      for (const item of parsedItems) {
        const ingestionPayload = transformRSSToIngestionFormat(item, source);
        allArticles.push(ingestionPayload);
        results.successful += 1;
      }

      console.log(`[RSS Parser] Successfully processed ${parsedItems.length} items from ${source.name}`);

    } catch (error) {
      results.failed += 1;
      results.errors.push(`Error processing ${source.name}: ${error.message}`);
      console.error(`[RSS Parser] Error with ${source.name}:`, error);
    }
  }

  results.articles = allArticles;

  console.log(`[RSS Parser] Ingestion complete: ${results.successful} successful, ${results.failed} failed`);

  return results;
};

/**
 * Validates RSS ingestion payload before database insertion
 *
 * @param {Object} payload - Ingestion payload
 * @returns {Object} { valid: boolean, errors: Array<string> }
 */
const validateRSSPayload = (payload) => {
  const errors = [];

  if (!payload.title || payload.title.trim().length === 0) {
    errors.push('title is required');
  }

  if (!payload.content || payload.content.trim().length === 0) {
    errors.push('content is required');
  }

  if (!payload.category) {
    errors.push('category is required');
  }

  if (!payload.source) {
    errors.push('source is required');
  }

  return {
    valid: errors.length === 0,
    errors: errors,
  };
};

module.exports = {
  ingestFromRSSFeeds,
  fetchRSSFeed,
  parseRSSContent,
  transformRSSToIngestionFormat,
  validateRSSPayload,
  RSS_FEED_SOURCES,
  determineCategoryFromContent,
  determineAnalyticalDepth,
  extractKeyFacts,
  calculateRelevanceScore,
};
