/**
 * Time Table Generator Component
 * Dynamic study schedule creator with allocation logic
 * Generates weekly calendar based on daily hours and focus priority
 */

import React, { useState } from 'react';
import Toast from './Toast';

/**
 * TimeTableGenerator component
 * Creates personalized study schedules based on user inputs
 *
 * @returns {React.ReactElement} Timetable builder interface
 */
export const TimeTableGenerator = () => {
  // Form inputs
  const [dailyHours, setDailyHours] = useState(6);
  const [targetYear, setTargetYear] = useState('2026');
  const [focusPriority, setFocusPriority] = useState('balanced');
  const [scheduleGenerated, setScheduleGenerated] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Time allocations based on focus priority
  const focusProfiles = {
    balanced: {
      coreSubjects: 50,
      currentAffairs: 30,
      mockTests: 20,
      description: 'Balanced approach to all three areas',
    },
    currentAffairs: {
      coreSubjects: 40,
      currentAffairs: 45,
      mockTests: 15,
      description: 'More emphasis on current affairs and news analysis',
    },
    staticKnowledge: {
      coreSubjects: 60,
      currentAffairs: 20,
      mockTests: 20,
      description: 'More focus on core subjects and static GK',
    },
    mockTests: {
      coreSubjects: 40,
      currentAffairs: 25,
      mockTests: 35,
      description: 'Heavy emphasis on practice and mock testing',
    },
  };

  // Calculate time allocation
  const getAllocation = () => {
    const profile = focusProfiles[focusPriority];
    const coreHours = Math.round((dailyHours * profile.coreSubjects) / 100);
    const currentAffairsHours = Math.round((dailyHours * profile.currentAffairs) / 100);
    const mockTestsHours = Math.round((dailyHours * profile.mockTests) / 100);

    return {
      coreSubjects: coreHours,
      currentAffairs: currentAffairsHours,
      mockTests: mockTestsHours,
      profile,
    };
  };

  // Generate weekly schedule
  const generateSchedule = () => {
    setScheduleGenerated(true);
  };

  const handleActivateSchedule = () => {
    setShowSuccessModal(true);
  };

  // Days of week
  const daysOfWeek = [
    { day: 'Monday', emoji: '📅' },
    { day: 'Tuesday', emoji: '📚' },
    { day: 'Wednesday', emoji: '💡' },
    { day: 'Thursday', emoji: '🎯' },
    { day: 'Friday', emoji: '✨' },
    { day: 'Saturday', emoji: '🏆' },
    { day: 'Sunday', emoji: '🧘' },
  ];

  const allocation = getAllocation();

  // ==================== RENDER COMPONENTS ====================

  // Input section
  const InputSection = () => (
    <div className="space-y-6">
      {/* Daily hours slider */}
      <div>
        <label className="block text-sm font-bold text-slate-900 mb-3">
          Daily Study Hours: <span className="text-indigo-600 text-lg">{dailyHours}</span>
        </label>
        <input
          type="range"
          min="1"
          max="12"
          value={dailyHours}
          onChange={(e) => setDailyHours(parseInt(e.target.value))}
          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between text-xs text-slate-600 mt-2">
          <span>1 hour</span>
          <span>12 hours</span>
        </div>
      </div>

      {/* Target year dropdown */}
      <div>
        <label className="block text-sm font-bold text-slate-900 mb-2">
          Target Exam Year
        </label>
        <select
          value={targetYear}
          onChange={(e) => setTargetYear(e.target.value)}
          className="w-full px-4 py-2 border border-slate-200/60 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-slate-900"
        >
          <option value="2025">2025</option>
          <option value="2026">2026</option>
          <option value="2027">2027</option>
          <option value="2028">2028</option>
        </select>
      </div>

      {/* Focus priority selector */}
      <div>
        <label className="block text-sm font-bold text-slate-900 mb-3">
          Priority Focus Area
        </label>
        <div className="space-y-2">
          {Object.entries(focusProfiles).map(([key, profile]) => (
            <label
              key={key}
              className="flex items-center p-3 rounded-lg border-2 cursor-pointer transition-all"
              style={{
                borderColor: focusPriority === key ? '#4F46E5' : '#E2E8F0',
                backgroundColor: focusPriority === key ? '#EEF2FF' : '#FFFFFF',
              }}
            >
              <input
                type="radio"
                name="focus"
                value={key}
                checked={focusPriority === key}
                onChange={(e) => setFocusPriority(e.target.value)}
                className="w-4 h-4 text-indigo-600 cursor-pointer"
              />
              <div className="ml-3">
                <p className="font-medium text-slate-900 capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </p>
                <p className="text-xs text-slate-600">{profile.description}</p>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Generate button */}
      <button
        onClick={generateSchedule}
        className="w-full py-3 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 transition-colors"
      >
        Generate My Schedule
      </button>
    </div>
  );

  // Allocation breakdown
  const AllocationBreakdown = () => (
    <div className="space-y-4">
      <h3 className="font-bold text-slate-900 mb-4">Daily Time Allocation</h3>

      {/* Core subjects */}
      <div className="bg-blue-50 border border-blue-200/60 rounded-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-semibold text-slate-900">📖 Core Subjects</h4>
          <span className="text-2xl font-bold text-blue-600">{allocation.coreSubjects}h</span>
        </div>
        <p className="text-sm text-slate-600 mb-3">
          Polity, History, Geography, Economics, Environment
        </p>
        <div className="w-full h-2 bg-blue-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all"
            style={{ width: `${allocation.profile.coreSubjects}%` }}
          ></div>
        </div>
        <p className="text-xs text-slate-600 mt-2">{allocation.profile.coreSubjects}% of daily time</p>
      </div>

      {/* Current affairs */}
      <div className="bg-amber-50 border border-amber-200/60 rounded-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-semibold text-slate-900">📰 Current Affairs</h4>
          <span className="text-2xl font-bold text-amber-600">{allocation.currentAffairs}h</span>
        </div>
        <p className="text-sm text-slate-600 mb-3">
          News analysis, articles, government policies
        </p>
        <div className="w-full h-2 bg-amber-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-amber-600 transition-all"
            style={{ width: `${allocation.profile.currentAffairs}%` }}
          ></div>
        </div>
        <p className="text-xs text-slate-600 mt-2">{allocation.profile.currentAffairs}% of daily time</p>
      </div>

      {/* Mock tests */}
      <div className="bg-purple-50 border border-purple-200/60 rounded-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-semibold text-slate-900">✅ Mock Tests</h4>
          <span className="text-2xl font-bold text-purple-600">{allocation.mockTests}h</span>
        </div>
        <p className="text-sm text-slate-600 mb-3">
          Practice tests, revision, analysis
        </p>
        <div className="w-full h-2 bg-purple-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-purple-600 transition-all"
            style={{ width: `${allocation.profile.mockTests}%` }}
          ></div>
        </div>
        <p className="text-xs text-slate-600 mt-2">{allocation.profile.mockTests}% of daily time</p>
      </div>
    </div>
  );

  // Weekly calendar view
  const WeeklyCalendar = () => (
    <div>
      <h3 className="font-bold text-slate-900 mb-6">Weekly Schedule</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
        {daysOfWeek.map((dayObj, idx) => (
          <div key={dayObj.day} className="bg-white rounded-lg border border-slate-200/60 overflow-hidden">
            {/* Day header */}
            <div className="bg-gradient-to-r from-indigo-50 to-blue-50 px-4 py-3 border-b border-slate-200/40">
              <p className="text-3xl mb-1">{dayObj.emoji}</p>
              <p className="font-bold text-slate-900 text-sm">{dayObj.day}</p>
            </div>

            {/* Schedule items */}
            <div className="p-4 space-y-2 text-xs">
              {/* Core subjects block */}
              <div className="bg-blue-100 border-l-4 border-blue-600 p-2 rounded">
                <p className="font-semibold text-blue-900">Core</p>
                <p className="text-blue-800">{allocation.coreSubjects}h</p>
              </div>

              {/* Current affairs block */}
              <div className="bg-amber-100 border-l-4 border-amber-600 p-2 rounded">
                <p className="font-semibold text-amber-900">CA</p>
                <p className="text-amber-800">{allocation.currentAffairs}h</p>
              </div>

              {/* Mock tests block */}
              <div className="bg-purple-100 border-l-4 border-purple-600 p-2 rounded">
                <p className="font-semibold text-purple-900">Mocks</p>
                <p className="text-purple-800">{allocation.mockTests}h</p>
              </div>

              {/* Total */}
              <div className="pt-2 border-t border-slate-200">
                <p className="text-xs text-slate-600">
                  Total: <span className="font-bold text-slate-900">{dailyHours}h</span>
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Schedule summary */}
      <div className="mt-6 bg-indigo-50 border border-indigo-200/60 rounded-lg p-6">
        <h4 className="font-bold text-slate-900 mb-3">📊 Schedule Summary</h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-slate-600 font-medium">Daily Total</p>
            <p className="text-2xl font-bold text-indigo-600">{dailyHours}h</p>
          </div>
          <div>
            <p className="text-slate-600 font-medium">Weekly Total</p>
            <p className="text-2xl font-bold text-indigo-600">{dailyHours * 7}h</p>
          </div>
          <div>
            <p className="text-slate-600 font-medium">Exam Year</p>
            <p className="text-2xl font-bold text-indigo-600">{targetYear}</p>
          </div>
        </div>
      </div>

      {/* Activate button */}
      <button
        onClick={handleActivateSchedule}
        className="w-full mt-6 py-3 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-700 transition-colors"
      >
        Activate Schedule
      </button>
    </div>
  );

  // ==================== MAIN RENDER ====================

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <div className="bg-white border-b border-slate-200/60 sticky top-16 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Personal Time-Table Engine
          </h1>
          <p className="text-slate-600">
            Create a customized study schedule based on your daily availability
          </p>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left column: Inputs */}
          <div>
            <div className="bg-white rounded-lg border border-slate-200/60 p-6 sticky top-32">
              <h2 className="text-xl font-bold text-slate-900 mb-6">
                Plan Your Study
              </h2>
              <InputSection />
            </div>
          </div>

          {/* Right columns: Output */}
          <div className="lg:col-span-2 space-y-6">
            {!scheduleGenerated ? (
              <div className="bg-slate-50 border border-slate-200/60 rounded-lg p-8 text-center py-12">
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
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <p className="text-slate-600 font-medium">
                  Configure your schedule settings and click "Generate My Schedule"
                </p>
              </div>
            ) : (
              <>
                {/* Allocation breakdown */}
                <div className="bg-white rounded-lg border border-slate-200/60 p-6">
                  <AllocationBreakdown />
                </div>

                {/* Weekly calendar */}
                <div className="bg-white rounded-lg border border-slate-200/60 p-6">
                  <WeeklyCalendar />
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-8 text-center animate-fade-in-up">
            {/* Success icon */}
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-emerald-600"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </div>

            {/* Modal content */}
            <h2 className="text-2xl font-bold text-slate-900 mb-3">
              Schedule Activated!
            </h2>
            <p className="text-slate-600 mb-2">
              Thanks for choosing UpscLensNews!
            </p>
            <p className="text-sm text-slate-600 mb-6">
              Your personalized {dailyHours}-hour daily study schedule for {targetYear} has been saved.
              Start following your routine now!
            </p>

            {/* Schedule summary */}
            <div className="bg-slate-50 rounded-lg p-4 mb-6 text-left">
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div>
                  <p className="text-slate-600">Core Subjects</p>
                  <p className="font-bold text-slate-900">{allocation.coreSubjects}h</p>
                </div>
                <div>
                  <p className="text-slate-600">Current Affairs</p>
                  <p className="font-bold text-slate-900">{allocation.currentAffairs}h</p>
                </div>
                <div>
                  <p className="text-slate-600">Mock Tests</p>
                  <p className="font-bold text-slate-900">{allocation.mockTests}h</p>
                </div>
              </div>
            </div>

            {/* Close button */}
            <button
              onClick={() => setShowSuccessModal(false)}
              className="w-full py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
            >
              Got It!
            </button>
          </div>
        </div>
      )}

      {/* Success toast (alternative to modal) */}
      {showSuccessModal && (
        <Toast
          message="Thanks for choosing UpscLensNews!"
          type="success"
          duration={5000}
          onDismiss={() => setShowSuccessModal(false)}
        />
      )}
    </div>
  );
};

export default TimeTableGenerator;
