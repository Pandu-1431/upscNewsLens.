/**
 * Mock Test View
 * Premium online test workspace with split-screen layout
 * Features question tags, interactive selection, and score calculation
 */

import React, { useState, useEffect } from 'react';
import Toast from '../components/Toast';

/**
 * Mock Test component
 * Displays questions in split-screen with options and scoring
 *
 * @returns {React.ReactElement} Mock test interface
 */
export const MockTest = () => {
  // Sample mock test data (in production, would fetch from API)
  const mockQuestions = [
    {
      id: 1,
      text: "Which article of the Indian Constitution establishes the Fundamental Rights?",
      options: [
        { id: 'a', text: 'Article 12', letter: 'A' },
        { id: 'b', text: 'Article 14', letter: 'B' },
        { id: 'c', text: 'Article 16', letter: 'C' },
        { id: 'd', text: 'Article 20', letter: 'D' },
      ],
      correctAnswer: 'a',
      tags: ['PYQ Derivative', 'Board Predictive'],
      category: 'Polity',
    },
    {
      id: 2,
      text: "What is the capital of Kerala?",
      options: [
        { id: 'a', text: 'Kochi', letter: 'A' },
        { id: 'b', text: 'Thiruvananthapuram', letter: 'B' },
        { id: 'c', text: 'Ernakulam', letter: 'C' },
        { id: 'd', text: 'Kozhikode', letter: 'D' },
      ],
      correctAnswer: 'b',
      tags: ['PYQ Derivative'],
      category: 'Geography',
    },
    {
      id: 3,
      text: "Which country recently signed a major trade agreement with India in 2024?",
      options: [
        { id: 'a', text: 'United Kingdom', letter: 'A' },
        { id: 'b', text: 'Japan', letter: 'B' },
        { id: 'c', text: 'Australia', letter: 'C' },
        { id: 'd', text: 'Vietnam', letter: 'D' },
      ],
      correctAnswer: 'b',
      tags: ['Current Affair Anchor'],
      category: 'International Relations',
    },
    {
      id: 4,
      text: "Who is the current Governor of the Reserve Bank of India?",
      options: [
        { id: 'a', text: 'Shaktikanta Das', letter: 'A' },
        { id: 'b', text: 'Sanjay Malhotra', letter: 'B' },
        { id: 'c', text: 'Urjit Patel', letter: 'C' },
        { id: 'd', text: 'Raghuram Rajan', letter: 'D' },
      ],
      correctAnswer: 'b',
      tags: ['Current Affair Anchor', 'Board Predictive'],
      category: 'Economy',
    },
    {
      id: 5,
      text: "Which of the following is NOT a Fundamental Right under the Indian Constitution?",
      options: [
        { id: 'a', text: 'Right to Equality', letter: 'A' },
        { id: 'b', text: 'Right to Education', letter: 'B' },
        { id: 'c', text: 'Right to Property', letter: 'C' },
        { id: 'd', text: 'Right to Freedom', letter: 'D' },
      ],
      correctAnswer: 'c',
      tags: ['PYQ Derivative'],
      category: 'Polity',
    },
  ];

  // Test state
  const [testStarted, setTestStarted] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // { questionId: selectedOptionId }
  const [testSubmitted, setTestSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // Calculate score when test is submitted
  useEffect(() => {
    if (testSubmitted) {
      let correctCount = 0;
      mockQuestions.forEach(question => {
        if (answers[question.id] === question.correctAnswer) {
          correctCount += 1;
        }
      });
      setScore(correctCount);
    }
  }, [testSubmitted]);

  // ==================== HANDLERS ====================

  const handleStartTest = () => {
    setTestStarted(true);
    setAnswers({});
    setTestSubmitted(false);
    setCurrentQuestionIndex(0);
  };

  const handleOptionSelect = (optionId) => {
    setAnswers(prev => ({
      ...prev,
      [mockQuestions[currentQuestionIndex].id]: optionId,
    }));
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < mockQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmitTest = () => {
    setTestSubmitted(true);
    setShowSuccessToast(true);
  };

  const handleRetry = () => {
    setTestStarted(false);
    setTestSubmitted(false);
    setAnswers({});
    setCurrentQuestionIndex(0);
    setScore(0);
  };

  // ==================== RENDER: START SCREEN ====================

  if (!testStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
        {/* Header */}
        <div className="bg-white border-b border-slate-200/60">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">
              Mock Test
            </h1>
            <p className="text-slate-600">
              Practice with our curated question bank
            </p>
          </div>
        </div>

        {/* Info section */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Test card */}
          <div className="bg-white rounded-lg shadow-sm border border-slate-200/60 overflow-hidden mb-8">
            <div className="bg-gradient-to-r from-indigo-50 to-blue-50 px-6 sm:px-8 py-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">
                General Studies Mock Test
              </h2>
              <p className="text-slate-600 mb-6">
                Test your knowledge across polity, history, geography, and more
              </p>

              {/* Test details grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                <div className="bg-white rounded-lg p-4 border border-slate-200/60">
                  <div className="text-2xl font-bold text-indigo-600 mb-1">
                    {mockQuestions.length}
                  </div>
                  <p className="text-xs text-slate-600 font-medium">Questions</p>
                </div>
                <div className="bg-white rounded-lg p-4 border border-slate-200/60">
                  <div className="text-2xl font-bold text-indigo-600 mb-1">
                    60
                  </div>
                  <p className="text-xs text-slate-600 font-medium">Minutes</p>
                </div>
                <div className="bg-white rounded-lg p-4 border border-slate-200/60">
                  <div className="text-2xl font-bold text-indigo-600 mb-1">
                    1
                  </div>
                  <p className="text-xs text-slate-600 font-medium">Mark/Q</p>
                </div>
                <div className="bg-white rounded-lg p-4 border border-slate-200/60">
                  <div className="text-2xl font-bold text-indigo-600 mb-1">
                    {mockQuestions.length}
                  </div>
                  <p className="text-xs text-slate-600 font-medium">Max Score</p>
                </div>
              </div>

              {/* Instructions */}
              <div className="bg-blue-50 border border-blue-200/60 rounded-lg p-4 mb-8">
                <h3 className="font-bold text-slate-900 mb-3 text-sm">
                  📋 Instructions
                </h3>
                <ul className="space-y-2 text-sm text-slate-700">
                  <li>✓ Read each question carefully</li>
                  <li>✓ Select one answer per question</li>
                  <li>✓ You can navigate between questions</li>
                  <li>✓ Submit your answers when ready</li>
                  <li>✓ View your score and detailed review</li>
                </ul>
              </div>

              {/* Start button */}
              <button
                onClick={handleStartTest}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 transition-colors text-lg"
              >
                Start Test →
              </button>
            </div>
          </div>

          {/* Features section */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg border border-slate-200/60 p-6">
              <div className="text-3xl mb-3">🏷️</div>
              <h3 className="font-bold text-slate-900 mb-2">Smart Tags</h3>
              <p className="text-sm text-slate-600">
                Questions tagged with PYQ Derivative, Current Affairs, and Board Predictive
              </p>
            </div>
            <div className="bg-white rounded-lg border border-slate-200/60 p-6">
              <div className="text-3xl mb-3">📊</div>
              <h3 className="font-bold text-slate-900 mb-2">Instant Scoring</h3>
              <p className="text-sm text-slate-600">
                Get your score immediately with detailed answer review
              </p>
            </div>
            <div className="bg-white rounded-lg border border-slate-200/60 p-6">
              <div className="text-3xl mb-3">🔄</div>
              <h3 className="font-bold text-slate-900 mb-2">Practice Mode</h3>
              <p className="text-sm text-slate-600">
                Retry unlimited times to improve your knowledge
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== RENDER: TEST SCREEN ====================

  if (!testSubmitted) {
    const currentQuestion = mockQuestions[currentQuestionIndex];
    const selectedAnswer = answers[currentQuestion.id];

    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        {/* Header with progress */}
        <div className="bg-white border-b border-slate-200/60 sticky top-0 z-30">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-xl font-bold text-slate-900">Mock Test</h1>
              <span className="text-sm text-slate-600 font-medium">
                Question {currentQuestionIndex + 1} of {mockQuestions.length}
              </span>
            </div>

            {/* Progress bar */}
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-600 transition-all duration-300"
                style={{
                  width: `${((currentQuestionIndex + 1) / mockQuestions.length) * 100}%`,
                }}
              ></div>
            </div>
          </div>
        </div>

        {/* Main test area - split screen */}
        <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* LEFT COLUMN: Question */}
            <div className="order-2 lg:order-1">
              <div className="bg-white rounded-lg border border-slate-200/60 p-6 sticky top-24">
                {/* Question number */}
                <div className="text-sm font-semibold text-slate-500 mb-3 uppercase tracking-wide">
                  Question {currentQuestionIndex + 1}
                </div>

                {/* Question tags */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {currentQuestion.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className={`
                        inline-block px-2 py-1 rounded-full text-xs font-semibold
                        ${
                          tag === 'PYQ Derivative'
                            ? 'bg-blue-100 text-blue-800'
                            : tag === 'Current Affair Anchor'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-purple-100 text-purple-800'
                        }
                      `}
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Category badge */}
                <div className="mb-4">
                  <span className="inline-block bg-slate-100 text-slate-700 px-3 py-1 rounded text-xs font-medium">
                    {currentQuestion.category}
                  </span>
                </div>

                {/* Question text */}
                <h2 className="text-xl font-bold text-slate-900 leading-relaxed font-serif">
                  {currentQuestion.text}
                </h2>
              </div>
            </div>

            {/* RIGHT COLUMN: Options */}
            <div className="order-1 lg:order-2">
              <div className="space-y-3">
                {/* Options */}
                {currentQuestion.options.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => handleOptionSelect(option.id)}
                    className={`
                      w-full text-left p-4 rounded-lg border-2 transition-all
                      ${
                        selectedAnswer === option.id
                          ? 'border-indigo-600 bg-indigo-50'
                          : 'border-slate-200/60 bg-white hover:border-slate-300'
                      }
                    `}
                  >
                    <div className="flex items-start gap-4">
                      {/* Letter badge */}
                      <div
                        className={`
                          w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm flex-shrink-0
                          ${
                            selectedAnswer === option.id
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 text-slate-700'
                          }
                        `}
                      >
                        {option.letter}
                      </div>

                      {/* Option text */}
                      <div className="flex-1 pt-1">
                        <p
                          className={`
                            font-medium
                            ${
                              selectedAnswer === option.id
                                ? 'text-indigo-900'
                                : 'text-slate-700'
                            }
                          `}
                        >
                          {option.text}
                        </p>
                      </div>

                      {/* Checkmark */}
                      {selectedAnswer === option.id && (
                        <svg
                          className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-1"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                    </div>
                  </button>
                ))}
              </div>

              {/* Navigation buttons */}
              <div className="mt-8 flex gap-3">
                <button
                  onClick={handlePreviousQuestion}
                  disabled={currentQuestionIndex === 0}
                  className={`
                    flex-1 py-3 rounded-lg font-semibold transition-colors
                    ${
                      currentQuestionIndex === 0
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                    }
                  `}
                >
                  ← Previous
                </button>

                {currentQuestionIndex < mockQuestions.length - 1 ? (
                  <button
                    onClick={handleNextQuestion}
                    className="flex-1 py-3 rounded-lg font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
                  >
                    Next →
                  </button>
                ) : (
                  <button
                    onClick={handleSubmitTest}
                    className="flex-1 py-3 rounded-lg font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                  >
                    Submit Test
                  </button>
                )}
              </div>

              {/* Question navigator */}
              <div className="mt-8">
                <h4 className="text-sm font-semibold text-slate-900 mb-3">
                  Questions ({Object.keys(answers).length}/{mockQuestions.length} answered)
                </h4>
                <div className="grid grid-cols-5 gap-2">
                  {mockQuestions.map((q, idx) => (
                    <button
                      key={q.id}
                      onClick={() => setCurrentQuestionIndex(idx)}
                      className={`
                        w-full aspect-square rounded-lg font-semibold text-sm transition-colors
                        ${
                          idx === currentQuestionIndex
                            ? 'bg-indigo-600 text-white'
                            : answers[q.id]
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200/60'
                            : 'bg-slate-100 text-slate-700'
                        }
                      `}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== RENDER: RESULTS SCREEN ====================

  const totalQuestions = mockQuestions.length;
  const correctAnswers = score;
  const incorrectAnswers = totalQuestions - correctAnswers;
  const percentage = Math.round((correctAnswers / totalQuestions) * 100);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <div className="bg-white border-b border-slate-200/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold text-slate-900">Test Results</h1>
        </div>
      </div>

      {/* Results section */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Main score card */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200/60 overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-indigo-50 to-blue-50 px-8 py-12 text-center">
            {/* Score circle */}
            <div className="w-32 h-32 rounded-full border-8 border-indigo-600 flex items-center justify-center mx-auto mb-6">
              <div>
                <div className="text-4xl font-bold text-indigo-600">
                  {percentage}%
                </div>
                <div className="text-sm text-slate-600 mt-1">
                  {correctAnswers}/{totalQuestions}
                </div>
              </div>
            </div>

            {/* Performance message */}
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              {percentage >= 80
                ? '🎉 Excellent Performance!'
                : percentage >= 60
                ? '👍 Good Attempt!'
                : percentage >= 40
                ? '💪 Keep Practicing!'
                : '📚 More Practice Needed'}
            </h2>
            <p className="text-slate-600 mb-6">
              You got {correctAnswers} out of {totalQuestions} questions correct
            </p>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 px-8 py-8 bg-slate-50 border-t border-slate-200/60">
            <div>
              <div className="text-2xl font-bold text-emerald-600 mb-1">
                {correctAnswers}
              </div>
              <p className="text-xs text-slate-600 font-medium">Correct</p>
            </div>
            <div>
              <div className="text-2xl font-bold text-red-600 mb-1">
                {incorrectAnswers}
              </div>
              <p className="text-xs text-slate-600 font-medium">Incorrect</p>
            </div>
            <div>
              <div className="text-2xl font-bold text-indigo-600 mb-1">
                {percentage}%
              </div>
              <p className="text-xs text-slate-600 font-medium">Accuracy</p>
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-600 mb-1">
                ~12m
              </div>
              <p className="text-xs text-slate-600 font-medium">Time Taken</p>
            </div>
          </div>
        </div>

        {/* Detailed review section */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200/60 p-8 mb-8">
          <h3 className="text-xl font-bold text-slate-900 mb-6">
            📋 Detailed Review
          </h3>

          <div className="space-y-6">
            {mockQuestions.map((question, idx) => {
              const isCorrect = answers[question.id] === question.correctAnswer;
              const selectedOption = question.options.find(
                o => o.id === answers[question.id]
              );
              const correctOption = question.options.find(
                o => o.id === question.correctAnswer
              );

              return (
                <div
                  key={question.id}
                  className={`
                    p-4 rounded-lg border
                    ${
                      isCorrect
                        ? 'bg-emerald-50 border-emerald-200/60'
                        : 'bg-red-50 border-red-200/60'
                    }
                  `}
                >
                  {/* Question header */}
                  <div className="flex items-start justify-between mb-3">
                    <h4 className="font-semibold text-slate-900">
                      Q{idx + 1}. {question.text}
                    </h4>
                    <span
                      className={`
                        px-3 py-1 rounded-full text-xs font-bold flex-shrink-0
                        ${
                          isCorrect
                            ? 'bg-emerald-600 text-white'
                            : 'bg-red-600 text-white'
                        }
                      `}
                    >
                      {isCorrect ? '✓ Correct' : '✗ Wrong'}
                    </span>
                  </div>

                  {/* Your answer */}
                  <div className="mb-2">
                    <p className="text-xs text-slate-600 font-medium mb-1">
                      Your Answer:
                    </p>
                    <p className="text-sm text-slate-700">
                      {selectedOption ? `${selectedOption.letter}. ${selectedOption.text}` : 'Not answered'}
                    </p>
                  </div>

                  {/* Correct answer (if wrong) */}
                  {!isCorrect && (
                    <div>
                      <p className="text-xs text-slate-600 font-medium mb-1">
                        Correct Answer:
                      </p>
                      <p className="text-sm text-emerald-800 font-medium">
                        {correctOption?.letter}. {correctOption?.text}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-4 justify-center">
          <button
            onClick={handleRetry}
            className="px-8 py-3 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 transition-colors"
          >
            Retry Test
          </button>
          <button
            onClick={() => window.location.href = '/'}
            className="px-8 py-3 bg-slate-200 text-slate-700 rounded-lg font-bold hover:bg-slate-300 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>

      {/* Success toast */}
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

export default MockTest;
