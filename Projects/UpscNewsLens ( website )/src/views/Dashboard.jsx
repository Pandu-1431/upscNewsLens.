/**
 * Dashboard View
 * Main responsive dashboard that fetches content from API based on selected exam type
 * Adapts UI rendering: UPSC shows analytical depth + model answers, others show bullet points + static GK
 */

import React, { useEffect, useState } from 'react';
import { useExam } from '../hooks/useExam';
import Toast from '../components/Toast';

/**
 * Dashboard view component
 * Displays exam-specific content with adaptive rendering
 *
 * @returns {React.ReactElement} Dashboard content area
 */
export const Dashboard = () => {
  const {
    examType,
    getBackendExamType,
    isAnalyticalMode,
    setIsLoading,
    setError,
  } = useExam();

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setLocalError] = useState(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [expandedAnswers, setExpandedAnswers] = useState(new Set());

  // Toggle expanded answers for UPSC articles
  const toggleAnswerExpansion = (articleId) => {
    const newExpanded = new Set(expandedAnswers);
    if (newExpanded.has(articleId)) {
      newExpanded.delete(articleId);
    } else {
      newExpanded.add(articleId);
    }
    setExpandedAnswers(newExpanded);
  };

  // Fetch content from API based on exam type
  useEffect(() => {
    const fetchContent = async () => {
      setLoading(true);
      setLocalError(null);
      setIsLoading(true);

      try {
        const backendExamType = getBackendExamType();
        const apiUrl = `${import.meta.env.VITE_API_BASE_URL}/api/content?exam_type=${backendExamType}&limit=6`;

        const response = await fetch(apiUrl);

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }

        const data = await response.json();

        if (data.status === 'success' && data.data?.articles) {
          setArticles(data.data.articles);
          setShowSuccessToast(true);
          setError(null);
        } else {
          throw new Error(data.message || 'Failed to fetch content');
        }

      } catch (err) {
        console.error('Dashboard fetch error:', err);
        setLocalError(err.message);
        setError(err.message);
        setArticles([]);

      } finally {
        setLoading(false);
        setIsLoading(false);
      }
    };

    fetchContent();
  }, [examType, getBackendExamType, setIsLoading, setError]);

  // ==================== UPSC CONTENT RENDERER ====================

  const renderUPSCArticle = (article) => (
    <article
      key={article.id}
      className="bg-white border border-slate-200/60 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
    >
      {/* Article header */}
      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 px-6 py-4 border-b border-slate-200/60">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              {article.title}
            </h3>
            <p className="text-sm text-slate-600 font-serif italic">
              {article.summary}
            </p>
          </div>
        </div>
      </div>

      {/* Syllabus mapping section */}
      {article.syllabus_mapping && (
        <div className="px-6 py-3 bg-slate-50/50 border-b border-slate-200/40">
          <div className="flex flex-wrap items-center gap-3">
            {article.syllabus_mapping.gs_paper && (
              <span className="inline-block bg-indigo-600 text-white px-3 py-1 rounded-full text-xs font-semibold">
                {article.syllabus_mapping.gs_paper}
              </span>
            )}

            {article.syllabus_mapping.topic && (
              <span className="inline-block bg-slate-200 text-slate-800 px-3 py-1 rounded-full text-xs font-medium">
                {article.syllabus_mapping.topic}
              </span>
            )}

            {article.syllabus_mapping.subtopic && (
              <span className="inline-block text-xs text-slate-600 font-medium italic">
                {article.syllabus_mapping.subtopic}
              </span>
            )}

            {article.syllabus_mapping.relevance_score && (
              <div className="ml-auto text-xs text-slate-600">
                <span className="font-semibold text-indigo-600">
                  Relevance: {(article.syllabus_mapping.relevance_score * 100).toFixed(0)}%
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Full article content */}
      <div className="px-6 py-4">
        <div className="mb-4">
          <h4 className="text-sm font-bold text-slate-900 mb-2 uppercase tracking-wide">
            Article Content
          </h4>
          <p className="text-sm text-slate-700 font-serif leading-relaxed">
            {article.full_content}
          </p>
        </div>

        {/* Prelims key facts section */}
        {article.prelims_key_facts && article.prelims_key_facts.length > 0 && (
          <div className="mb-4">
            <h4 className="text-sm font-bold text-slate-900 mb-3 uppercase tracking-wide">
              📌 Prelims Key Facts
            </h4>
            <ul className="space-y-2">
              {article.prelims_key_facts.map((fact, idx) => (
                <li key={idx} className="flex gap-3 text-sm text-slate-700">
                  <span className="text-indigo-600 font-bold flex-shrink-0">•</span>
                  <span className="font-serif">{fact}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Model answers toggle section */}
        {article.mains_preparation && (
          <div className="bg-blue-50/50 border border-blue-200/50 rounded-lg p-4">
            <button
              onClick={() => toggleAnswerExpansion(article.id)}
              className="w-full flex items-center justify-between text-left hover:bg-blue-50 p-2 rounded transition-colors"
            >
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                📝 Mains Preparation - Model Answers
              </h4>
              <svg
                className={`w-5 h-5 text-indigo-600 transition-transform ${
                  expandedAnswers.has(article.id) ? 'rotate-180' : ''
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 14l-7 7m0 0l-7-7m7 7V3"
                />
              </svg>
            </button>

            {/* Expandable model answers */}
            {expandedAnswers.has(article.id) && (
              <div className="mt-4 space-y-4">
                {article.mains_preparation.model_answer_150_words && (
                  <div className="bg-white p-4 rounded border border-blue-200/60">
                    <h5 className="text-xs font-bold text-slate-900 uppercase tracking-wide mb-2">
                      150-Word Answer
                    </h5>
                    <p className="text-sm text-slate-700 font-serif leading-relaxed">
                      {article.mains_preparation.model_answer_150_words}
                    </p>
                  </div>
                )}

                {article.mains_preparation.model_answer_250_words && (
                  <div className="bg-white p-4 rounded border border-blue-200/60">
                    <h5 className="text-xs font-bold text-slate-900 uppercase tracking-wide mb-2">
                      250-Word Answer (Comprehensive)
                    </h5>
                    <p className="text-sm text-slate-700 font-serif leading-relaxed">
                      {article.mains_preparation.model_answer_250_words}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Metadata footer */}
      <div className="px-6 py-3 bg-slate-50/50 border-t border-slate-200/40 text-xs text-slate-600">
        <p>
          <span className="font-semibold">Author:</span> {article.author}
          {' '} • {' '}
          <span className="font-semibold">Published:</span> {new Date(article.published_date).toLocaleDateString()}
        </p>
      </div>
    </article>
  );

  // ==================== SSC/DEFENCE CONTENT RENDERER ====================

  const renderSSCArticle = (article) => (
    <article
      key={article.id}
      className="bg-white border border-slate-200/60 rounded-lg p-6 hover:shadow-md transition-shadow"
    >
      {/* Title */}
      <h3 className="text-lg font-bold text-slate-900 mb-2">
        {article.title}
      </h3>

      {/* Quick reference section */}
      {article.quick_reference && (
        <div className="mb-4 flex flex-wrap gap-2">
          {article.quick_reference.best_for?.map((exam, idx) => (
            <span
              key={idx}
              className="inline-block bg-emerald-100 text-emerald-800 px-2 py-1 rounded text-xs font-semibold"
            >
              {exam}
            </span>
          ))}
        </div>
      )}

      {/* Factual overview */}
      <div className="mb-4">
        <p className="text-sm text-slate-700 font-serif leading-relaxed">
          {article.factual_overview}
        </p>
      </div>

      {/* High-yield facts - bullet points */}
      {article.high_yield_facts && article.high_yield_facts.length > 0 && (
        <div className="bg-yellow-50/50 border border-yellow-200/50 rounded-lg p-4">
          <h4 className="text-sm font-bold text-slate-900 mb-3 uppercase tracking-wide">
            ⚡ High-Yield Facts
          </h4>
          <ul className="space-y-2">
            {article.high_yield_facts.map((fact, idx) => (
              <li
                key={idx}
                className="flex gap-3 text-sm text-slate-700 font-sans"
              >
                <span className="text-yellow-600 font-bold flex-shrink-0">✓</span>
                <span>{fact}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Metadata */}
      <div className="mt-4 text-xs text-slate-600 font-medium">
        <p>
          <span className="font-semibold">Category:</span> {article.category}
          {' '} • {' '}
          <span className="font-semibold">Source:</span> {article.author}
        </p>
      </div>
    </article>
  );

  // ==================== RENDER LOGIC ====================

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Page header */}
      <div className="bg-white border-b border-slate-200/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">
            {isAnalyticalMode() ? '📚 Analytical Preparation' : '⚡ Static GK Preparation'}
          </h2>
          <p className="text-slate-600 text-sm">
            {isAnalyticalMode()
              ? 'Deep content analysis with model answers and syllabus mapping'
              : 'High-yield facts and static knowledge for competitive exams'}
          </p>
        </div>
      </div>

      {/* Content area */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Loading state */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="inline-block">
                <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
              </div>
              <p className="mt-4 text-slate-600 font-medium">Loading content...</p>
            </div>
          </div>
        )}

        {/* Error state */}
        {error && !loading && (
          <div className="bg-red-50 border border-red-200/60 rounded-lg p-6 text-center">
            <svg
              className="w-12 h-12 text-red-600 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4v2m0 0a9 9 0 110-18 9 9 0 010 18z"
              />
            </svg>
            <p className="text-slate-700 font-medium mb-2">Failed to load content</p>
            <p className="text-sm text-slate-600">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && articles.length === 0 && (
          <div className="text-center py-12">
            <svg
              className="w-16 h-16 text-slate-300 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <p className="text-slate-600 font-medium">No content available yet</p>
            <p className="text-sm text-slate-500 mt-2">Check back soon for {examType} preparation content</p>
          </div>
        )}

        {/* Articles grid */}
        {!loading && !error && articles.length > 0 && (
          <div className="space-y-6">
            {isAnalyticalMode()
              ? articles.map(renderUPSCArticle)
              : articles.map(renderSSCArticle)}
          </div>
        )}
      </div>

      {/* Success toast notification */}
      {showSuccessToast && (
        <Toast
          message="Thanks for choosing UpscLensNews!"
          type="success"
          duration={3000}
          onDismiss={() => setShowSuccessToast(false)}
        />
      )}
    </div>
  );
};

export default Dashboard;
