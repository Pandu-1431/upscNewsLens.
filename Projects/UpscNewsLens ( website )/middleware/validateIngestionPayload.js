/**
 * Ingestion Payload Validation Middleware
 * Strictly validates incoming article/content payload for admin ingestion
 * Categorizes content and validates all required fields
 */

// Valid content categories for UPSC/exam preparation
const VALID_CATEGORIES = [
  'Polity',
  'History',
  'Geography',
  'Environment',
  'Economics',
  'International Relations',
  'Science & Tech',
];

// Valid exam types
const VALID_EXAM_TYPES = ['UPSC', 'SSC', 'Defence', 'Others'];

// Valid analytical depth levels
const VALID_DEPTHS = ['high', 'medium', 'low'];

// Content categorization themes for intelligent tagging
const CONTENT_THEMES = {
  'National Security': [
    'defense',
    'military',
    'border',
    'china',
    'pakistan',
    'terrorism',
    'security',
    'defense policy',
    'naval',
    'armed forces',
  ],
  'Economy': [
    'gdp',
    'inflation',
    'monetary',
    'fiscal',
    'trade',
    'export',
    'import',
    'rupee',
    'commerce',
    'banking',
    'economic growth',
    'unemployment',
  ],
  'Gender Focus': [
    'women',
    'gender',
    'female',
    'female empowerment',
    'gender equality',
    'women rights',
    'girls education',
    'reproductive',
  ],
  'Development': [
    'sustainable development',
    'infrastructure',
    'poverty',
    'inequality',
    'development goals',
    'sdg',
    'rural development',
    'urban',
  ],
  'Environmental': [
    'climate',
    'environment',
    'pollution',
    'renewable',
    'biodiversity',
    'forest',
    'wildlife',
    'carbon',
    'green',
    'sustainability',
  ],
  'Social Justice': [
    'social justice',
    'caste',
    'reservation',
    'sc',
    'st',
    'obc',
    'marginalized',
    'discrimination',
    'rights',
  ],
  'Technology & Science': [
    'technology',
    'artificial intelligence',
    'ai',
    'startup',
    'innovation',
    'digital',
    'space',
    'science',
    'research',
  ],
  'Health & Nutrition': [
    'health',
    'nutrition',
    'disease',
    'pandemic',
    'healthcare',
    'medicine',
    'wellness',
    'sanitation',
  ],
  'Agriculture': [
    'agriculture',
    'farmer',
    'crop',
    'farming',
    'agricultural',
    'animal husbandry',
    'irrigation',
    'pesticide',
  ],
  'Education': [
    'education',
    'school',
    'university',
    'literacy',
    'student',
    'learning',
    'higher education',
  ],
};

/**
 * Extracts relevant themes from article title and content
 * Used for intelligent categorization and cross-referencing
 *
 * @param {string} title - Article title
 * @param {string} content - Article content
 * @returns {Array<string>} Array of detected themes
 */
const extractThemes = (title, content) => {
  const combinedText = `${title} ${content}`.toLowerCase();
  const detectedThemes = [];

  for (const [theme, keywords] of Object.entries(CONTENT_THEMES)) {
    const matchCount = keywords.filter(keyword =>
      combinedText.includes(keyword.toLowerCase())
    ).length;

    if (matchCount > 0) {
      detectedThemes.push({ theme, relevance: matchCount });
    }
  }

  // Sort by relevance (highest match count first)
  return detectedThemes
    .sort((a, b) => b.relevance - a.relevance)
    .map(t => t.theme);
};

/**
 * Validates UPSC-specific fields for model answers
 *
 * @param {Object} upscData - UPSC-specific data object
 * @returns {Object} { valid: boolean, errors: Array<string> }
 */
const validateUPSCFields = (upscData) => {
  const errors = [];

  if (!upscData) {
    return { valid: true, errors: [] };
  }

  // Validate GS paper (if provided)
  if (upscData.gs_paper !== undefined) {
    if (!Number.isInteger(upscData.gs_paper) || upscData.gs_paper < 1 || upscData.gs_paper > 4) {
      errors.push('gs_paper must be integer between 1 and 4');
    }
  }

  // Validate syllabus mapping
  if (upscData.syllabus_topic && typeof upscData.syllabus_topic !== 'string') {
    errors.push('syllabus_topic must be string');
  }

  // Validate model answers word counts (if provided)
  if (upscData.model_answer_150_words) {
    const wordCount = upscData.model_answer_150_words.split(/\s+/).length;
    if (wordCount < 100 || wordCount > 180) {
      errors.push(`model_answer_150_words should be ~150 words (got ${wordCount})`);
    }
  }

  if (upscData.model_answer_250_words) {
    const wordCount = upscData.model_answer_250_words.split(/\s+/).length;
    if (wordCount < 200 || wordCount > 300) {
      errors.push(`model_answer_250_words should be ~250 words (got ${wordCount})`);
    }
  }

  // Validate prelims key facts (if provided)
  if (upscData.prelims_key_facts) {
    if (!Array.isArray(upscData.prelims_key_facts)) {
      errors.push('prelims_key_facts must be array of strings');
    } else if (upscData.prelims_key_facts.length > 0) {
      const invalidFacts = upscData.prelims_key_facts.filter(f => typeof f !== 'string');
      if (invalidFacts.length > 0) {
        errors.push('All prelims_key_facts must be strings');
      }
    }
  }

  // Validate relevance score
  if (upscData.relevance_score !== undefined) {
    if (typeof upscData.relevance_score !== 'number' || upscData.relevance_score < 0 || upscData.relevance_score > 1) {
      errors.push('relevance_score must be decimal between 0 and 1');
    }
  }

  return { valid: errors.length === 0, errors };
};

/**
 * Main validation middleware for ingestion payload
 * Validates structure, required fields, and data types
 *
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Express next
 */
const validateIngestionPayload = (req, res, next) => {
  try {
    const payload = req.body;

    // Validate payload exists
    if (!payload || typeof payload !== 'object') {
      return res.error(
        'Invalid payload: Expected JSON object',
        400,
        { received_type: typeof payload }
      );
    }

    const errors = [];

    // ========== REQUIRED FIELDS VALIDATION ==========

    // Title validation
    if (!payload.title || typeof payload.title !== 'string') {
      errors.push('title: required string field');
    } else if (payload.title.trim().length < 5) {
      errors.push('title: must be at least 5 characters');
    } else if (payload.title.length > 500) {
      errors.push('title: must not exceed 500 characters');
    }

    // Content validation
    if (!payload.content || typeof payload.content !== 'string') {
      errors.push('content: required string field');
    } else if (payload.content.trim().length < 50) {
      errors.push('content: must be at least 50 characters');
    }

    // Exam type validation
    if (!payload.exam_type || !VALID_EXAM_TYPES.includes(payload.exam_type)) {
      errors.push(`exam_type: must be one of ${VALID_EXAM_TYPES.join(', ')}`);
    }

    // Category validation
    if (!payload.category || !VALID_CATEGORIES.includes(payload.category)) {
      errors.push(`category: must be one of ${VALID_CATEGORIES.join(', ')}`);
    }

    // ========== OPTIONAL FIELDS VALIDATION ==========

    // Source validation (required for tracking)
    if (!payload.source) {
      errors.push('source: required field (e.g., "The Hindu", "PIB Feed")');
    } else if (typeof payload.source !== 'string') {
      errors.push('source: must be string');
    }

    // Author validation
    if (payload.author && typeof payload.author !== 'string') {
      errors.push('author: must be string if provided');
    }

    // Analytical depth validation
    if (payload.analytical_depth) {
      if (!VALID_DEPTHS.includes(payload.analytical_depth)) {
        errors.push(`analytical_depth: must be one of ${VALID_DEPTHS.join(', ')}`);
      }
    } else {
      // Auto-assign depth based on content length and exam type
      const contentLength = (payload.content || '').split(/\s+/).length;
      payload.analytical_depth = contentLength > 1000 ? 'high' : contentLength > 500 ? 'medium' : 'low';
    }

    // Source URL validation
    if (payload.source_url) {
      try {
        new URL(payload.source_url);
      } catch (e) {
        errors.push('source_url: must be valid URL if provided');
      }
    }

    // ========== EXAM-SPECIFIC VALIDATION ==========

    // UPSC-specific fields validation
    if (payload.exam_type === 'UPSC' && payload.upsc_data) {
      const upscValidation = validateUPSCFields(payload.upsc_data);
      if (!upscValidation.valid) {
        errors.push(...upscValidation.errors.map(e => `upsc_data: ${e}`));
      }
    }

    // Return early if validation errors exist
    if (errors.length > 0) {
      return res.error(
        'Validation failed: Invalid ingestion payload',
        400,
        { validation_errors: errors }
      );
    }

    // ========== PAYLOAD ENRICHMENT ==========

    // Generate slug from title
    payload.slug = payload.title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 100);

    // Extract and assign themes automatically
    payload.detected_themes = extractThemes(payload.title, payload.content);

    // Set published flag (default true for ingested content)
    payload.is_published = payload.is_published !== false;

    // Add ingestion metadata
    payload.ingestion_metadata = {
      source_type: payload.source_type || 'manual',
      ingested_at: new Date().toISOString(),
      admin_token: req.admin?.token_hash || 'unknown',
    };

    // Attach enriched payload to request
    req.validatedPayload = payload;

    next();

  } catch (error) {
    console.error('Validation middleware error:', error);
    return res.error(
      'Validation processing error',
      500,
      process.env.NODE_ENV === 'development' ? error.message : null
    );
  }
};

module.exports = {
  validateIngestionPayload,
  extractThemes,
  CONTENT_THEMES,
  VALID_CATEGORIES,
  VALID_EXAM_TYPES,
};
