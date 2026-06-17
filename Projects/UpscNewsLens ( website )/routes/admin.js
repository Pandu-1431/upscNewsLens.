/**
 * Admin Routes: Hidden Administrative Layer
 * Strictly for backend administrators to populate and manage data
 * NOT exposed to regular users through frontend
 *
 * Protected by adminAuth middleware
 * Requires Bearer token in Authorization header
 */

const express = require('express');
const router = express.Router();
const adminAuth = require('../middleware/adminAuth');
const { validateIngestionPayload } = require('../middleware/validateIngestionPayload');
const rssParser = require('../services/rssParser');

// ==================== ADMIN CONTENT INGESTION ====================

/**
 * POST /api/admin/ingest
 *
 * Core administrative endpoint for data population
 * Accepts manually analyzed articles or automated RSS feed streams
 * Inserts into articles table and splits tier-specific data into exam_mappings
 *
 * Request body:
 * {
 *   title: string (required, 5-500 chars),
 *   content: string (required, 50+ chars),
 *   category: string (required, one of valid categories),
 *   exam_type: string (required, UPSC/SSC/Defence/Others),
 *   source: string (required, e.g., "The Hindu", "PIB Feed"),
 *   author: string (optional),
 *   source_url: string (optional, valid URL),
 *   analytical_depth: string (optional, auto-assigned if not provided),
 *   upsc_data: {
 *     gs_paper: number (1-4, optional),
 *     syllabus_topic: string,
 *     syllabus_subtopic: string,
 *     model_answer_150_words: string,
 *     model_answer_250_words: string,
 *     prelims_key_facts: array of strings,
 *     relevance_score: decimal (0-1)
 *   }
 * }
 *
 * Response: Ingested article with assigned ID and exam mappings
 */
router.post(
  '/ingest',
  adminAuth,
  validateIngestionPayload,
  async (req, res) => {
    let insertedArticle = null;
    let mappingId = null;

    try {
      const payload = req.validatedPayload;
      const pool = req.pool;

      // ==================== DATABASE TRANSACTION ====================

      const client = await pool.connect();

      try {
        // Start transaction for atomicity
        await client.query('BEGIN');

        // ========== STEP 1: Insert into articles table ==========

        const articleInsertQuery = `
          INSERT INTO articles (
            title,
            slug,
            exam_type,
            category,
            summary,
            full_content,
            analytical_depth,
            source_url,
            author,
            is_published
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
          RETURNING id, title, slug, exam_type, category, created_at;
        `;

        const summary = payload.content.substring(0, 200).trim() + '...';

        const articleResult = await client.query(articleInsertQuery, [
          payload.title,
          payload.slug,
          payload.exam_type,
          payload.category,
          summary,
          payload.content,
          payload.analytical_depth,
          payload.source_url || null,
          payload.author || 'Administrator',
          payload.is_published,
        ]);

        insertedArticle = articleResult.rows[0];

        // ========== STEP 2: Handle exam-specific mappings ==========

        // If UPSC and UPSC-specific data provided, create exam mapping
        if (payload.exam_type === 'UPSC' && payload.upsc_data) {
          const upscData = payload.upsc_data;

          const mappingInsertQuery = `
            INSERT INTO exam_mappings (
              article_id,
              gs_paper,
              syllabus_topic,
              syllabus_subtopic,
              relevance_score,
              mains_model_answer_150_words,
              mains_model_answer_250_words,
              prelims_key_facts
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING id;
          `;

          const mappingResult = await client.query(mappingInsertQuery, [
            insertedArticle.id,
            upscData.gs_paper || null,
            upscData.syllabus_topic || null,
            upscData.syllabus_subtopic || null,
            upscData.relevance_score || 0.70,
            upscData.model_answer_150_words || null,
            upscData.model_answer_250_words || null,
            upscData.prelims_key_facts || [],
          ]);

          mappingId = mappingResult.rows[0].id;
        }

        // ========== STEP 3: Log ingestion metadata ==========

        // Optional: Store ingestion log for audit trail
        const auditLogQuery = `
          INSERT INTO admin_audit_logs (
            admin_token_hash,
            action,
            article_id,
            mapping_id,
            source,
            status,
            details
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7)
          ON CONFLICT DO NOTHING;
        `;

        await client.query(auditLogQuery, [
          req.admin?.token_hash || 'unknown',
          'article_ingest',
          insertedArticle.id,
          mappingId,
          payload.source,
          'success',
          JSON.stringify({
            themes: payload.detected_themes,
            ingestion_time: new Date().toISOString(),
            content_length: payload.content.length,
          }),
        ]).catch(() => {
          // Table might not exist yet - ignore
        });

        // Commit transaction
        await client.query('COMMIT');

        // ========== STEP 4: Build response ==========

        const responseData = {
          success: true,
          article: {
            id: insertedArticle.id,
            title: insertedArticle.title,
            slug: insertedArticle.slug,
            exam_type: insertedArticle.exam_type,
            category: insertedArticle.category,
            created_at: insertedArticle.created_at,
          },
          exam_mapping: mappingId ? { id: mappingId } : null,
          detected_themes: payload.detected_themes,
          ingestion_metadata: {
            source: payload.source,
            content_length: payload.content.length,
            analytical_depth: payload.analytical_depth,
            timestamp: new Date().toISOString(),
          },
        };

        return res.success(responseData, 201);

      } catch (transactionError) {
        // Rollback on error
        await client.query('ROLLBACK');
        throw transactionError;

      } finally {
        client.release();
      }

    } catch (error) {
      console.error('[Admin] Ingestion error:', error);

      return res.error(
        'Failed to ingest article',
        500,
        {
          attempted_article: insertedArticle?.title || 'unknown',
          error: process.env.NODE_ENV === 'development' ? error.message : 'Database error',
        }
      );
    }
  }
);

// ==================== BATCH RSS INGESTION ====================

/**
 * POST /api/admin/ingest-rss
 *
 * Automated RSS feed ingestion from official sources
 * Fetches, parses, and ingests articles from PIB, Yojana, Down To Earth, etc.
 *
 * Request body:
 * {
 *   sources: array of strings (optional, default: ['pib', 'yojana']),
 *   auto_ingest: boolean (optional, default: false - if true, auto-inserts all articles)
 * }
 *
 * Response: List of transformed articles ready for ingestion
 */
router.post('/ingest-rss', adminAuth, async (req, res) => {
  try {
    const { sources = ['pib', 'yojana'], auto_ingest = false } = req.body;

    // Validate sources parameter
    if (!Array.isArray(sources) || sources.length === 0) {
      return res.error(
        'Invalid sources parameter',
        400,
        { expected: 'array of source keys (pib, yojana, downToEarth, etc.)' }
      );
    }

    console.log(`[Admin] Initiating RSS ingestion for sources: ${sources.join(', ')}`);

    // ========== FETCH AND TRANSFORM RSS FEEDS ==========

    const rssResults = await rssParser.ingestFromRSSFeeds(sources);

    // Validate parsed articles
    const validArticles = [];
    const invalidArticles = [];

    for (const article of rssResults.articles) {
      const validation = rssParser.validateRSSPayload(article);
      if (validation.valid) {
        validArticles.push(article);
      } else {
        invalidArticles.push({ article: article.title, errors: validation.errors });
      }
    }

    console.log(`[Admin RSS] Valid articles: ${validArticles.length}, Invalid: ${invalidArticles.length}`);

    // ========== AUTO-INGEST IF REQUESTED ==========

    let autoIngestedCount = 0;
    const autoIngestErrors = [];

    if (auto_ingest && validArticles.length > 0) {
      const pool = req.pool;

      for (const article of validArticles) {
        try {
          const client = await pool.connect();

          try {
            await client.query('BEGIN');

            // Insert article
            const articleResult = await client.query(
              `INSERT INTO articles (
                title, slug, exam_type, category, summary, full_content,
                analytical_depth, source_url, author, is_published
              ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
              RETURNING id;`,
              [
                article.title,
                article.title.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-'),
                article.exam_type,
                article.category,
                article.content.substring(0, 200) + '...',
                article.content,
                article.analytical_depth,
                article.source_url || null,
                article.author || 'RSS Feed',
                true,
              ]
            );

            const articleId = articleResult.rows[0].id;

            // Insert exam mapping if UPSC
            if (article.exam_type === 'UPSC' && article.upsc_data) {
              await client.query(
                `INSERT INTO exam_mappings (
                  article_id, gs_paper, syllabus_topic, syllabus_subtopic,
                  relevance_score, mains_model_answer_150_words,
                  mains_model_answer_250_words, prelims_key_facts
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8);`,
                [
                  articleId,
                  article.upsc_data.gs_paper,
                  article.upsc_data.syllabus_topic,
                  null,
                  article.upsc_data.relevance_score,
                  null,
                  null,
                  article.upsc_data.prelims_key_facts,
                ]
              );
            }

            await client.query('COMMIT');
            autoIngestedCount += 1;

          } catch (error) {
            await client.query('ROLLBACK');
            autoIngestErrors.push({ article: article.title, error: error.message });
          } finally {
            client.release();
          }

        } catch (error) {
          autoIngestErrors.push({ article: article.title, error: error.message });
        }
      }
    }

    // ========== RESPONSE ==========

    const responseData = {
      rss_fetch_status: {
        successful: rssResults.successful,
        failed: rssResults.failed,
        errors: rssResults.errors,
      },
      articles: {
        valid: validArticles.length,
        invalid: invalidArticles.length,
        invalid_details: invalidArticles,
      },
      auto_ingest_status: auto_ingest ? {
        enabled: true,
        ingested: autoIngestedCount,
        failed: autoIngestErrors.length,
        errors: autoIngestErrors,
      } : {
        enabled: false,
        message: 'Set auto_ingest: true to automatically insert articles',
      },
      ready_for_ingestion: validArticles,
      summary: {
        total_articles_fetched: rssResults.articles.length,
        articles_ready: validArticles.length,
        articles_auto_ingested: autoIngestedCount,
        processing_time: new Date().toISOString(),
      },
    };

    return res.success(responseData, 200);

  } catch (error) {
    console.error('[Admin RSS] Error:', error);

    return res.error(
      'Failed to process RSS feeds',
      500,
      process.env.NODE_ENV === 'development' ? error.message : null
    );
  }
});

// ==================== ADMIN STATS & MONITORING ====================

/**
 * GET /api/admin/stats
 * Returns statistics about ingested content
 */
router.get('/stats', adminAuth, async (req, res) => {
  try {
    const pool = req.pool;

    // Fetch statistics
    const statsQueries = [
      pool.query('SELECT COUNT(*) as total FROM articles;'),
      pool.query('SELECT COUNT(*) as total FROM articles WHERE exam_type = $1;', ['UPSC']),
      pool.query('SELECT COUNT(*) as total FROM exam_mappings;'),
      pool.query(`
        SELECT category, COUNT(*) as count FROM articles
        GROUP BY category ORDER BY count DESC;
      `),
      pool.query(`
        SELECT exam_type, COUNT(*) as count FROM articles
        GROUP BY exam_type;
      `),
    ];

    const results = await Promise.all(statsQueries);

    const stats = {
      articles: {
        total: parseInt(results[0].rows[0].total),
        upsc: parseInt(results[1].rows[0].total),
      },
      exam_mappings: {
        total: parseInt(results[2].rows[0].total),
      },
      by_category: results[3].rows.reduce((acc, row) => {
        acc[row.category] = parseInt(row.count);
        return acc;
      }, {}),
      by_exam_type: results[4].rows.reduce((acc, row) => {
        acc[row.exam_type] = parseInt(row.count);
        return acc;
      }, {}),
      last_updated: new Date().toISOString(),
    };

    return res.success(stats, 200);

  } catch (error) {
    console.error('[Admin Stats] Error:', error);
    return res.error(
      'Failed to fetch statistics',
      500,
      process.env.NODE_ENV === 'development' ? error.message : null
    );
  }
});

// ==================== ADMIN HEALTH CHECK ====================

/**
 * GET /api/admin/health
 * Verifies admin API is operational and accessible
 */
router.get('/health', adminAuth, (req, res) => {
  return res.success(
    {
      admin_panel: 'operational',
      authenticated: true,
      access_time: new Date().toISOString(),
      endpoints: [
        'POST /api/admin/ingest',
        'POST /api/admin/ingest-rss',
        'GET /api/admin/stats',
        'GET /api/admin/health',
      ],
    },
    200
  );
});

module.exports = router;
