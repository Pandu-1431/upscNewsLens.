/**
 * Content Routes: Adaptive API for Exam-Specific Content
 * GET /api/content?exam_type=UPSC|SSC|Defence|Others
 *
 * Adaptive behavior:
 * - UPSC: Returns rich analytical data, 150/250-word model answers, GS syllabus mappings
 * - SSC/Defence/Others: Returns factual summaries, bullet points, high-yield facts
 */

const express = require('express');
const router = express.Router();

// ==================== VALIDATION & ENUM DEFINITIONS ====================

const VALID_EXAM_TYPES = ['UPSC', 'SSC', 'Defence', 'Others'];
const VALID_CATEGORIES = ['Polity', 'History', 'Geography', 'Environment', 'Economics', 'International Relations', 'Science & Tech'];

/**
 * Validates exam type parameter
 * @param {string} examType - Exam type from query
 * @returns {boolean} true if valid
 */
const isValidExamType = (examType) => VALID_EXAM_TYPES.includes(examType);

// ==================== ADAPTIVE CONTENT RESPONSE BUILDERS ====================

/**
 * Builds UPSC-specific response with analytical depth, model answers, and syllabus mapping
 * @param {Object} article - Article record from database
 * @param {Object} mapping - Exam mapping with syllabus details
 * @returns {Object} UPSC-adapted content object
 */
const buildUPSCContent = (article, mapping) => {
  return {
    id: article.id,
    title: article.title,
    category: article.category,
    summary: article.summary,
    analytical_depth: article.analytical_depth,
    full_content: article.full_content,
    author: article.author,
    published_date: article.published_date,

    // UPSC-specific: Syllabus mapping and prelims preparation
    syllabus_mapping: {
      gs_paper: mapping?.gs_paper ? `GS Paper ${mapping.gs_paper}` : null,
      topic: mapping?.syllabus_topic,
      subtopic: mapping?.syllabus_subtopic,
      relevance_score: mapping?.relevance_score,
    },

    // UPSC-specific: Model answers for mains preparation (150 and 250 word variants)
    mains_preparation: {
      model_answer_150_words: mapping?.mains_model_answer_150_words || null,
      model_answer_250_words: mapping?.mains_model_answer_250_words || null,
      word_count_guidance: {
        short_answer: '150 words for concise responses',
        long_answer: '250 words for comprehensive analysis',
      },
    },

    // UPSC-specific: Prelims high-yield facts in bullet format
    prelims_key_facts: mapping?.prelims_key_facts || [],

    // Metadata for tracking
    content_type: 'analytical',
    preparation_level: 'comprehensive_mains_and_prelims',
  };
};

/**
 * Builds SSC/Defence/Others response with factual summary and bullet points
 * @param {Object} article - Article record from database
 * @returns {Object} SSC/Other-adapted content object
 */
const buildSSCContent = (article) => {
  return {
    id: article.id,
    title: article.title,
    category: article.category,
    summary: article.summary,

    // SSC-specific: Concise factual content (no lengthy analysis)
    factual_overview: article.full_content.length > 300
      ? article.full_content.substring(0, 300) + '...'
      : article.full_content,

    // SSC-specific: High-yield bullet points extracted from content
    high_yield_facts: [
      'Key concept: ' + (article.summary?.split('.')[0] || 'Check article summary'),
      'Category: ' + article.category,
      'Static knowledge resource for GK preparation',
    ],

    // SSC-specific: Simple reference without deep analytical components
    quick_reference: {
      static_gk: true,
      best_for: ['CGLE', 'CHSL', 'MTS', 'Defence Exams'],
      topic: article.category,
    },

    author: article.author,
    published_date: article.published_date,
    content_type: 'factual',
    preparation_level: 'static_gk',
  };
};

// ==================== MAIN CONTENT ENDPOINT ====================

/**
 * GET /api/content
 *
 * Query parameters:
 *   - exam_type (required): 'UPSC', 'SSC', 'Defence', 'Others'
 *   - category (optional): Filter by content category
 *   - limit (optional, default: 10): Number of articles to return
 *   - offset (optional, default: 0): Pagination offset
 *
 * Returns:
 *   - UPSC: Rich analytical data with model answers and syllabus mappings
 *   - SSC/Defence/Others: Factual summaries with bullet points and static GK
 */
router.get('/content', async (req, res) => {
  try {
    // Extract and validate query parameters
    const { exam_type, category, limit = 10, offset = 0 } = req.query;

    // Validate exam_type (required)
    if (!exam_type) {
      return res.error(
        'Missing required parameter: exam_type',
        400,
        { valid_values: VALID_EXAM_TYPES }
      );
    }

    if (!isValidExamType(exam_type)) {
      return res.error(
        `Invalid exam_type: ${exam_type}`,
        400,
        { valid_values: VALID_EXAM_TYPES }
      );
    }

    // Optional category filter validation
    const categoryFilter = category && VALID_CATEGORIES.includes(category) ? category : null;

    // Pagination validation
    const parsedLimit = Math.min(parseInt(limit) || 10, 50);
    const parsedOffset = parseInt(offset) || 0;

    // ==================== DATABASE QUERY ====================

    // Build dynamic query based on exam_type
    let articlesQuery = 'SELECT * FROM articles WHERE exam_type = $1 AND is_published = true';
    let countQuery = 'SELECT COUNT(*) FROM articles WHERE exam_type = $1 AND is_published = true';
    const queryParams = [exam_type];

    // Add category filter if provided
    if (categoryFilter) {
      articlesQuery += ' AND category = $2';
      countQuery += ' AND category = $2';
      queryParams.push(categoryFilter);
    }

    // Add pagination
    articlesQuery += ` ORDER BY published_date DESC LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}`;

    // Fetch articles from database
    const articlesResult = await req.pool.query(
      articlesQuery,
      [...queryParams, parsedLimit, parsedOffset]
    );

    // Fetch total count for pagination metadata
    const countResult = await req.pool.query(countQuery, queryParams);
    const totalCount = parseInt(countResult.rows[0].count);

    // ==================== ADAPTIVE CONTENT TRANSFORMATION ====================

    let contentData = [];

    if (exam_type === 'UPSC') {
      // UPSC: Fetch detailed mappings and build rich analytical responses
      for (const article of articlesResult.rows) {
        // Get exam mapping with model answers and syllabus details
        const mappingResult = await req.pool.query(
          'SELECT * FROM exam_mappings WHERE article_id = $1 LIMIT 1',
          [article.id]
        );

        const mapping = mappingResult.rows[0] || null;
        const upscContent = buildUPSCContent(article, mapping);
        contentData.push(upscContent);
      }
    } else {
      // SSC/Defence/Others: Return factual, bullet-point format responses
      contentData = articlesResult.rows.map(article => buildSSCContent(article));
    }

    // ==================== RESPONSE CONSTRUCTION ====================

    const responsePayload = {
      exam_type,
      category: categoryFilter || 'All Categories',
      preparation_mode: exam_type === 'UPSC' ? 'analytical_comprehensive' : 'factual_static',
      content_count: contentData.length,
      pagination: {
        limit: parsedLimit,
        offset: parsedOffset,
        total: totalCount,
        has_more: parsedOffset + parsedLimit < totalCount,
      },
      articles: contentData,
    };

    // Return success response with standard message
    return res.success(responsePayload, 200);

  } catch (error) {
    console.error('Content endpoint error:', error);
    return res.error(
      'Failed to retrieve content',
      500,
      process.env.NODE_ENV === 'development' ? error.message : null
    );
  }
});

// ==================== SINGLE ARTICLE ENDPOINT ====================

/**
 * GET /api/content/:articleId
 * Retrieves a single article with full adaptive context based on user's exam type
 */
router.get('/content/:articleId', async (req, res) => {
  try {
    const { articleId } = req.params;
    const { exam_type } = req.query;

    // Validate article ID format
    if (!articleId || isNaN(articleId)) {
      return res.error('Invalid article ID', 400);
    }

    if (!exam_type || !isValidExamType(exam_type)) {
      return res.error(
        'Missing or invalid exam_type parameter',
        400,
        { valid_values: VALID_EXAM_TYPES }
      );
    }

    // Fetch article from database
    const articleResult = await req.pool.query(
      'SELECT * FROM articles WHERE id = $1 AND is_published = true',
      [articleId]
    );

    if (articleResult.rows.length === 0) {
      return res.error('Article not found', 404);
    }

    const article = articleResult.rows[0];

    // Verify exam_type matches article's target audience
    if (article.exam_type !== exam_type && article.exam_type !== 'All') {
      return res.error(
        `This article is designed for ${article.exam_type} preparation, not ${exam_type}`,
        403
      );
    }

    // Build adaptive response based on exam_type
    let content;
    if (exam_type === 'UPSC') {
      const mappingResult = await req.pool.query(
        'SELECT * FROM exam_mappings WHERE article_id = $1 LIMIT 1',
        [articleId]
      );
      const mapping = mappingResult.rows[0] || null;
      content = buildUPSCContent(article, mapping);
    } else {
      content = buildSSCContent(article);
    }

    return res.success({ article: content }, 200);

  } catch (error) {
    console.error('Single article endpoint error:', error);
    return res.error(
      'Failed to retrieve article',
      500,
      process.env.NODE_ENV === 'development' ? error.message : null
    );
  }
});

// ==================== CONTENT METADATA ENDPOINT ====================

/**
 * GET /api/content/metadata/categories
 * Returns available categories for filtering
 */
router.get('/content/metadata/categories', (req, res) => {
  return res.success(
    {
      available_categories: VALID_CATEGORIES,
      exam_types: VALID_EXAM_TYPES,
      content_types: {
        UPSC: 'analytical with model answers and syllabus mapping',
        SSC: 'factual with high-yield bullet points',
        Defence: 'factual with high-yield bullet points',
        Others: 'factual with high-yield bullet points',
      },
    },
    200
  );
});

module.exports = router;
