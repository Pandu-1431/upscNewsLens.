/**
 * Know Your Exam View
 * All-in-one information dashboard for exam tracking
 * Features: Interactive syllabus accordion, completion tracking, cutoff data, exam structure guide
 */

import React, { useState } from 'react';

/**
 * Know Your Exam component
 * Comprehensive exam information hub with syllabus tracking and cutoff analysis
 *
 * @returns {React.ReactElement} Exam information dashboard
 */
export const KnowYourExam = () => {
  // Syllabus structure with completion tracking
  const [syllabusData, setSyllabusData] = useState([
    {
      id: 'polity',
      title: 'Polity & Constitution',
      completed: false,
      subtopics: [
        { id: 'p-1', title: 'Indian Constitution - Structure & Salient Features', completed: false },
        { id: 'p-2', title: 'Fundamental Rights & Duties', completed: false },
        { id: 'p-3', title: 'Directive Principles of State Policy', completed: false },
        { id: 'p-4', title: 'Union & State Executive', completed: false },
        { id: 'p-5', title: 'Parliament & Legislatures', completed: false },
        { id: 'p-6', title: 'Judicial System', completed: false },
      ],
    },
    {
      id: 'history',
      title: 'History & Culture',
      completed: false,
      subtopics: [
        { id: 'h-1', title: 'Ancient India', completed: false },
        { id: 'h-2', title: 'Medieval India', completed: false },
        { id: 'h-3', title: 'Modern India - Pre-Independence', completed: false },
        { id: 'h-4', title: 'Indian Independence Movement', completed: false },
        { id: 'h-5', title: 'Post-Independence India', completed: false },
        { id: 'h-6', title: 'Indian Culture & Heritage', completed: false },
      ],
    },
    {
      id: 'geography',
      title: 'Geography & Environment',
      completed: false,
      subtopics: [
        { id: 'g-1', title: 'Physical Geography of India', completed: false },
        { id: 'g-2', title: 'Climate & Natural Resources', completed: false },
        { id: 'g-3', title: 'Environmental Issues & Conservation', completed: false },
        { id: 'g-4', title: 'World Geography', completed: false },
      ],
    },
    {
      id: 'economy',
      title: 'Economics & Development',
      completed: false,
      subtopics: [
        { id: 'e-1', title: 'Indian Economy - Overview & Growth', completed: false },
        { id: 'e-2', title: 'Monetary & Fiscal Policy', completed: false },
        { id: 'e-3', title: 'Trade & Commerce', completed: false },
        { id: 'e-4', title: 'Sustainable Development', completed: false },
      ],
    },
  ]);

  // Accordion expansion state
  const [expandedSections, setExpandedSections] = useState({});

  // Tab state for exam structure guide
  const [activeTab, setActiveTab] = useState('prelims');

  // ==================== SYLLABUS HANDLERS ====================

  const toggleSection = (sectionId) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  const toggleSubtopic = (sectionId, subtopicId) => {
    setSyllabusData(prev => {
      const newData = [...prev];
      const section = newData.find(s => s.id === sectionId);
      if (section) {
        const subtopic = section.subtopics.find(st => st.id === subtopicId);
        if (subtopic) {
          subtopic.completed = !subtopic.completed;

          // Auto-check parent if all subtopics completed
          const allCompleted = section.subtopics.every(st => st.completed);
          section.completed = allCompleted;
        }
      }
      return newData;
    });
  };

  // Calculate overall completion percentage
  const totalSubtopics = syllabusData.reduce((sum, s) => sum + s.subtopics.length, 0);
  const completedSubtopics = syllabusData.reduce(
    (sum, s) => sum + s.subtopics.filter(st => st.completed).length,
    0
  );
  const completionPercentage = Math.round((completedSubtopics / totalSubtopics) * 100);

  // ==================== RENDER COMPONENTS ====================

  // Circular completion chart
  const CompletionChart = () => {
    const circumference = 2 * Math.PI * 45;
    const strokeDashoffset = circumference - (completionPercentage / 100) * circumference;

    return (
      <div className="flex flex-col items-center">
        <div className="relative w-40 h-40 mb-4">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            {/* Background circle */}
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="8"
            />

            {/* Progress circle */}
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="#4F46E5"
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-500"
            />
          </svg>

          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-4xl font-bold text-indigo-600">
              {completionPercentage}%
            </div>
            <div className="text-xs text-slate-600 mt-1">Complete</div>
          </div>
        </div>

        {/* Stats */}
        <div className="text-center">
          <p className="text-sm text-slate-700 font-medium">
            {completedSubtopics} of {totalSubtopics} topics completed
          </p>
          <p className="text-xs text-slate-600 mt-1">
            Keep going! You're making great progress.
          </p>
        </div>
      </div>
    );
  };

  // Syllabus accordion
  const SyllabusAccordion = () => (
    <div className="space-y-3">
      {syllabusData.map(section => (
        <div
          key={section.id}
          className="bg-white border border-slate-200/60 rounded-lg overflow-hidden"
        >
          {/* Section header */}
          <button
            onClick={() => toggleSection(section.id)}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-center gap-3 flex-1">
              {/* Section checkbox */}
              <input
                type="checkbox"
                checked={section.completed}
                onChange={(e) => {
                  e.stopPropagation();
                  setSyllabusData(prev => {
                    const newData = [...prev];
                    const s = newData.find(x => x.id === section.id);
                    if (s) {
                      const isCompleting = !s.completed;
                      s.completed = isCompleting;
                      s.subtopics.forEach(st => {
                        st.completed = isCompleting;
                      });
                    }
                    return newData;
                  });
                }}
                className="w-5 h-5 text-indigo-600 rounded cursor-pointer"
              />

              <span className="font-bold text-slate-900 text-left">
                {section.title}
              </span>
            </div>

            {/* Expand icon */}
            <svg
              className={`w-5 h-5 text-slate-600 transition-transform ${
                expandedSections[section.id] ? 'rotate-180' : ''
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

          {/* Subtopics (expanded) */}
          {expandedSections[section.id] && (
            <div className="border-t border-slate-200/60 bg-slate-50">
              <div className="p-4 space-y-3">
                {section.subtopics.map(subtopic => (
                  <label
                    key={subtopic.id}
                    className="flex items-start gap-3 p-2 rounded hover:bg-white transition-colors cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={subtopic.completed}
                      onChange={() => toggleSubtopic(section.id, subtopic.id)}
                      className="w-4 h-4 text-indigo-600 rounded mt-1 cursor-pointer flex-shrink-0"
                    />
                    <span
                      className={`text-sm leading-relaxed flex-1 ${
                        subtopic.completed
                          ? 'text-slate-500 line-through'
                          : 'text-slate-700'
                      }`}
                    >
                      {subtopic.title}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Progress indicator */}
          <div className="px-6 py-2 bg-slate-50 border-t border-slate-200/40">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600">
                {section.subtopics.filter(st => st.completed).length}/{section.subtopics.length} completed
              </span>
              <div className="w-20 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-600 transition-all"
                  style={{
                    width: `${
                      (section.subtopics.filter(st => st.completed).length /
                        section.subtopics.length) *
                      100
                    }%`,
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  // Cutoff and vacancy table
  const CutoffTable = () => {
    const cutoffData = [
      {
        year: '2023',
        generalCutoff: 632,
        generalVacancy: 45,
        oberCutoff: 610,
        scCutoff: 557,
        stCutoff: 538,
      },
      {
        year: '2022',
        generalCutoff: 638,
        generalVacancy: 48,
        oberCutoff: 616,
        scCutoff: 563,
        stCutoff: 544,
      },
      {
        year: '2021',
        generalCutoff: 645,
        generalVacancy: 50,
        oberCutoff: 623,
        scCutoff: 570,
        stCutoff: 551,
      },
      {
        year: '2020',
        generalCutoff: 650,
        generalVacancy: 52,
        oberCutoff: 628,
        scCutoff: 575,
        stCutoff: 556,
      },
      {
        year: '2019',
        generalCutoff: 655,
        generalVacancy: 49,
        oberCutoff: 633,
        scCutoff: 580,
        stCutoff: 561,
      },
    ];

    return (
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-indigo-50 border-y border-slate-200/60">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-slate-900">Year</th>
              <th className="px-4 py-3 text-left font-semibold text-slate-900">General Cutoff</th>
              <th className="px-4 py-3 text-left font-semibold text-slate-900">Vacancies</th>
              <th className="px-4 py-3 text-left font-semibold text-slate-900">OBC Cutoff</th>
              <th className="px-4 py-3 text-left font-semibold text-slate-900">SC Cutoff</th>
              <th className="px-4 py-3 text-left font-semibold text-slate-900">ST Cutoff</th>
            </tr>
          </thead>
          <tbody>
            {cutoffData.map((row, idx) => (
              <tr
                key={row.year}
                className={`border-b border-slate-200/40 ${
                  idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'
                }`}
              >
                <td className="px-4 py-3 font-bold text-slate-900">{row.year}</td>
                <td className="px-4 py-3 text-slate-700">{row.generalCutoff}</td>
                <td className="px-4 py-3">
                  <span className="inline-block bg-emerald-100 text-emerald-800 px-2 py-1 rounded text-xs font-semibold">
                    {row.generalVacancy}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-700">{row.oberCutoff}</td>
                <td className="px-4 py-3 text-slate-700">{row.scCutoff}</td>
                <td className="px-4 py-3 text-slate-700">{row.stCutoff}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  // Exam structure guide
  const ExamStructureGuide = () => {
    const guides = {
      prelims: {
        title: 'Prelims Exam',
        details: [
          { label: 'Format', value: 'Multiple Choice Questions (MCQs)' },
          { label: 'Duration', value: '2 hours per paper' },
          { label: 'Total Papers', value: '2 papers' },
          { label: 'Questions per Paper', value: '100 questions' },
          { label: 'Marks per Paper', value: '200 marks' },
          { label: 'Negative Marking', value: '0.67 marks per wrong answer' },
          { label: 'Total Marks', value: '400 marks' },
          {
            label: 'Qualifying Criteria',
            value: 'Top 6000 candidates selected based on total marks',
          },
        ],
        focus: [
          '✓ Current affairs (1 year prior)',
          '✓ Static GK (geography, history, polity)',
          '✓ Indian economy and development',
          '✓ Environmental and social issues',
          '✓ Science and technology',
        ],
      },
      mains: {
        title: 'Mains Exam',
        details: [
          { label: 'Format', value: 'Subjective Essays & Descriptive Questions' },
          { label: 'Duration', value: '3 hours per paper' },
          { label: 'Total Papers', value: '9 papers (7 GS + 1 Essay + 1 Optional)' },
          { label: 'Marks per Paper', value: '250 marks' },
          { label: 'Total Marks', value: '1750 marks' },
          { label: 'Answer Type', value: 'Written answers (150-250 words typical)' },
          { label: 'Qualifying Criteria', value: 'Based on combined Prelims + Mains score' },
          {
            label: 'Number of Candidates Selected',
            value: 'Approximately 1000 called for interview',
          },
        ],
        focus: [
          '✓ Comprehensive essay writing',
          '✓ Conceptual depth and analysis',
          '✓ Current affairs connections',
          '✓ Case studies and examples',
          '✓ Ethical and administrative concepts',
        ],
      },
      interview: {
        title: 'Interview',
        details: [
          { label: 'Format', value: 'Face-to-face interview with panel' },
          { label: 'Duration', value: '20-25 minutes' },
          { label: 'Marks', value: '275 marks' },
          { label: 'Panel Members', value: 'Usually 3-5 members' },
          { label: 'Focus Areas', value: 'Personality, general awareness, communication' },
          { label: 'Selection Criteria', value: 'Overall merit based on Prelims + Mains + Interview' },
          { label: 'Final Selection', value: 'Based on combined performance across all stages' },
          {
            label: 'Final Ranking',
            value: 'Top candidates selected based on merit (rank 1 onwards)',
          },
        ],
        focus: [
          '✓ Personality and communication skills',
          '✓ Current affairs awareness',
          '✓ Personal background and motivation',
          '✓ Ethical decision-making',
          '✓ Professional and social commitment',
        ],
      },
    };

    const current = guides[activeTab];

    return (
      <div>
        {/* Tab buttons */}
        <div className="flex gap-2 mb-6 border-b border-slate-200/60">
          {Object.keys(guides).map(key => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`
                px-4 py-3 font-semibold border-b-2 transition-colors capitalize
                ${
                  activeTab === key
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }
              `}
            >
              {key === 'prelims' ? 'Prelims' : key === 'mains' ? 'Mains' : 'Interview'}
            </button>
          ))}
        </div>

        {/* Content */}
        <div>
          <h3 className="text-xl font-bold text-slate-900 mb-6">{current.title}</h3>

          {/* Details grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            {current.details.map((item, idx) => (
              <div key={idx} className="bg-slate-50 rounded-lg p-4 border border-slate-200/40">
                <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">
                  {item.label}
                </p>
                <p className="text-sm font-serif text-slate-900">{item.value}</p>
              </div>
            ))}
          </div>

          {/* Focus areas */}
          <div className="bg-indigo-50 border border-indigo-200/60 rounded-lg p-6">
            <h4 className="font-bold text-slate-900 mb-4">Key Focus Areas</h4>
            <ul className="space-y-2">
              {current.focus.map((item, idx) => (
                <li key={idx} className="text-sm text-slate-700 font-serif">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    );
  };

  // ==================== MAIN RENDER ====================

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <div className="bg-white border-b border-slate-200/60 sticky top-16 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Know Your Exam</h1>
          <p className="text-slate-600">
            Complete exam information, syllabus tracking, and performance benchmarks
          </p>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Three-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* Column 1: Completion tracker */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg border border-slate-200/60 p-8 sticky top-32">
              <h2 className="text-xl font-bold text-slate-900 mb-6">Syllabus Progress</h2>
              <CompletionChart />
            </div>
          </div>

          {/* Column 2-3: Syllabus accordion */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg border border-slate-200/60 p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-6">UPSC GS Syllabus</h2>
              <SyllabusAccordion />
            </div>
          </div>
        </div>

        {/* Cutoff and vacancy data */}
        <div className="bg-white rounded-lg border border-slate-200/60 p-6 mb-12">
          <h2 className="text-xl font-bold text-slate-900 mb-6">
            Past 5 Years Cutoff & Vacancy Data
          </h2>
          <div className="text-xs text-slate-600 mb-4">
            All figures in marks (out of 2025 total mains marks)
          </div>
          <CutoffTable />
        </div>

        {/* Exam structure guide */}
        <div className="bg-white rounded-lg border border-slate-200/60 p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Exam Structure & Guide</h2>
          <ExamStructureGuide />
        </div>
      </div>
    </div>
  );
};

export default KnowYourExam;
