/**
 * Navbar Component
 * Clean, minimalistic header with brand name and exam type selector
 * Features smooth, horizontal pill-shaped tab bar for exam selection
 */

import React from 'react';
import { useExam } from '../hooks/useExam';

/**
 * Navbar component
 * Displays application branding and exam type selector
 *
 * @returns {React.ReactElement} Navbar element
 */
export const Navbar = () => {
  const { examType, changeExamType, validExamTypes } = useExam();

  return (
    <nav className="sticky top-0 z-40 bg-white border-b border-slate-200/60 shadow-sm">
      {/* Main navbar container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Navbar content flex wrapper */}
        <div className="flex items-center justify-between h-16 gap-8">
          {/* Left: Brand section */}
          <div className="flex items-center gap-3 flex-shrink-0">
            {/* Brand icon - minimalistic circle */}
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-600 to-indigo-700 flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-lg">U</span>
            </div>

            {/* Brand name and tagline */}
            <div className="flex flex-col">
              <h1 className="text-xl font-bold text-slate-900 leading-tight">
                UpscLensNews
              </h1>
              <p className="text-xs text-slate-500 font-medium">
                Adaptive exam preparation
              </p>
            </div>
          </div>

          {/* Center: Exam type selector tabs */}
          <div className="flex-1 flex justify-center">
            <div className="flex items-center gap-2 bg-slate-100/50 rounded-full p-1.5 flex-wrap justify-center">
              {validExamTypes.map((exam) => (
                <button
                  key={exam}
                  onClick={() => changeExamType(exam)}
                  className={`
                    px-4 py-1.5 rounded-full font-medium text-sm
                    transition-all duration-200 whitespace-nowrap
                    ${
                      examType === exam
                        ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/60'
                        : 'text-slate-700 hover:text-slate-900 hover:bg-white/50'
                    }
                  `}
                  aria-pressed={examType === exam}
                  aria-label={`Select ${exam} exam type`}
                >
                  {exam}
                </button>
              ))}
            </div>
          </div>

          {/* Right: User actions placeholder */}
          <div className="flex items-center gap-4 flex-shrink-0">
            {/* Help icon */}
            <button
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
              aria-label="Help and documentation"
              title="Help"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </button>

            {/* Settings icon */}
            <button
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
              aria-label="Settings"
              title="Settings"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Preparation mode indicator subtitle */}
      <div className="bg-slate-50/50 border-t border-slate-200/40 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto py-2">
          <p className="text-xs text-slate-600 font-medium">
            {examType === 'UPSC' || examType === 'State PSC' ? (
              <>
                📚 <span className="text-indigo-600 font-semibold">Analytical Mode</span>
                {' '}— Deep content, model answers, syllabus mapping
              </>
            ) : (
              <>
                ⚡ <span className="text-emerald-600 font-semibold">Static GK Mode</span>
                {' '}— High-yield facts, bullet points
              </>
            )}
          </p>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
