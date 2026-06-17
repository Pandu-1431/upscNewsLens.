/**
 * Onboarding View
 * Multi-step registration wizard capturing user profile and preparation preferences
 * Submits data to backend and confirms with success message
 */

import React, { useState } from 'react';
import Toast from '../components/Toast';

/**
 * Onboarding wizard component
 * Guides users through registration process with four steps
 *
 * @returns {React.ReactElement} Onboarding form wizard
 */
export const Onboarding = () => {
  // Current step (1-4)
  const [currentStep, setCurrentStep] = useState(1);

  // Form state
  const [formData, setFormData] = useState({
    preparationStyle: '',
    targetExams: [],
    challenges: '',
    whyUpscLensNews: '',
    howWeCanHelp: '',
    acquisitionChannel: '',
  });

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Available options
  const preparationStyles = [
    { id: 'coaching', label: 'Enrolled in Coaching', icon: '👥' },
    { id: 'self-study', label: 'Individual Self Study', icon: '📚' },
  ];

  const examOptions = [
    { id: 'upsc', label: 'UPSC Civil Services' },
    { id: 'state-psc', label: 'State PSC' },
    { id: 'ssc-gd', label: 'SSC GD Constable' },
    { id: 'ssc-cgle', label: 'SSC CGLE' },
    { id: 'navy', label: 'Navy Exam' },
    { id: 'army', label: 'Army Exam' },
    { id: 'airforce', label: 'Airforce Exam' },
  ];

  const acquisitionChannels = [
    { id: 'friends', label: 'Friends Recommendation' },
    { id: 'family', label: 'Family Suggestion' },
    { id: 'organic-search', label: 'Organic Search' },
    { id: 'coaching', label: 'Coaching Institution' },
  ];

  // ==================== FORM HANDLERS ====================

  const handlePreparationStyleChange = (style) => {
    setFormData(prev => ({ ...prev, preparationStyle: style }));
  };

  const handleExamToggle = (examId) => {
    setFormData(prev => {
      const exams = prev.targetExams;
      if (exams.includes(examId)) {
        return { ...prev, targetExams: exams.filter(e => e !== examId) };
      } else {
        return { ...prev, targetExams: [...exams, examId] };
      }
    });
  };

  const handleTextChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAcquisitionChannelChange = (channel) => {
    setFormData(prev => ({ ...prev, acquisitionChannel: channel }));
  };

  // ==================== VALIDATION ====================

  const isStep1Valid = formData.preparationStyle !== '';

  const isStep2Valid = formData.targetExams.length > 0;

  const isStep3Valid =
    formData.challenges.trim().length > 10 &&
    formData.whyUpscLensNews.trim().length > 10 &&
    formData.howWeCanHelp.trim().length > 10;

  const isStep4Valid = formData.acquisitionChannel !== '';

  // ==================== SUBMIT HANDLER ====================

  const handleSubmit = async () => {
    if (!isStep4Valid) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Prepare payload for backend
      const payload = {
        preparation_style: formData.preparationStyle,
        target_exams: formData.targetExams,
        preparation_challenges: formData.challenges,
        why_upsc_lens_news: formData.whyUpscLensNews,
        how_we_can_help: formData.howWeCanHelp,
        acquisition_channel: formData.acquisitionChannel,
        created_at: new Date().toISOString(),
      };

      // Submit to backend
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/onboarding`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();

      if (data.status === 'success') {
        setShowSuccessToast(true);
        setSubmitted(true);

        // Reset form after 2 seconds
        setTimeout(() => {
          setCurrentStep(1);
          setFormData({
            preparationStyle: '',
            targetExams: [],
            challenges: '',
            whyUpscLensNews: '',
            howWeCanHelp: '',
            acquisitionChannel: '',
          });
          setSubmitted(false);
        }, 2000);
      } else {
        throw new Error(data.message || 'Submission failed');
      }

    } catch (error) {
      console.error('Onboarding submit error:', error);
      setSubmitError(error.message);

    } finally {
      setIsSubmitting(false);
    }
  };

  // ==================== STEP COMPONENTS ====================

  const Step1 = () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-bold text-slate-900 mb-4">
          How do you prepare for exams?
        </h3>
        <p className="text-sm text-slate-600 mb-6">
          Select your primary preparation method
        </p>

        <div className="space-y-3">
          {preparationStyles.map(style => (
            <button
              key={style.id}
              onClick={() => handlePreparationStyleChange(style.id)}
              className={`
                w-full p-4 rounded-lg border-2 transition-all text-left
                ${
                  formData.preparationStyle === style.id
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-slate-200/60 bg-white hover:border-slate-300'
                }
              `}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{style.icon}</span>
                <div>
                  <p className="font-semibold text-slate-900">
                    {style.label}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const Step2 = () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-bold text-slate-900 mb-2">
          Which exams are you targeting?
        </h3>
        <p className="text-sm text-slate-600 mb-6">
          Select all that apply (at least one required)
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {examOptions.map(exam => (
            <label
              key={exam.id}
              className="flex items-center gap-3 p-3 rounded-lg border border-slate-200/60 cursor-pointer hover:bg-slate-50 transition-colors"
            >
              <input
                type="checkbox"
                checked={formData.targetExams.includes(exam.id)}
                onChange={() => handleExamToggle(exam.id)}
                className="w-5 h-5 text-indigo-600 rounded cursor-pointer"
              />
              <span className="text-sm text-slate-700 font-medium">
                {exam.label}
              </span>
            </label>
          ))}
        </div>

        {formData.targetExams.length > 0 && (
          <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200/60 rounded-lg">
            <p className="text-xs text-emerald-800 font-medium">
              ✓ {formData.targetExams.length} exam(s) selected
            </p>
          </div>
        )}
      </div>
    </div>
  );

  const Step3 = () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-bold text-slate-900 mb-2">
          Tell us about your preparation
        </h3>
        <p className="text-sm text-slate-600 mb-6">
          Help us understand your needs better (minimum 10 characters each)
        </p>

        {/* Challenges input */}
        <div className="mb-5">
          <label className="block text-sm font-semibold text-slate-900 mb-2">
            What are your core preparation challenges?
          </label>
          <textarea
            value={formData.challenges}
            onChange={(e) => handleTextChange('challenges', e.target.value)}
            placeholder="E.g., Struggling with current affairs, limited study time..."
            className="w-full p-3 border border-slate-200/60 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 resize-none text-sm"
            rows="3"
          />
          <p className="text-xs text-slate-500 mt-1">
            {formData.challenges.length} characters
          </p>
        </div>

        {/* Why UpscLensNews input */}
        <div className="mb-5">
          <label className="block text-sm font-semibold text-slate-900 mb-2">
            Why did you choose UpscLensNews?
          </label>
          <textarea
            value={formData.whyUpscLensNews}
            onChange={(e) => handleTextChange('whyUpscLensNews', e.target.value)}
            placeholder="E.g., Recommended by friends, clean interface, adaptive content..."
            className="w-full p-3 border border-slate-200/60 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 resize-none text-sm"
            rows="3"
          />
          <p className="text-xs text-slate-500 mt-1">
            {formData.whyUpscLensNews.length} characters
          </p>
        </div>

        {/* How we can help input */}
        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">
            How can UpscLensNews best help you?
          </label>
          <textarea
            value={formData.howWeCanHelp}
            onChange={(e) => handleTextChange('howWeCanHelp', e.target.value)}
            placeholder="E.g., Daily current affairs, mock tests, topic summaries..."
            className="w-full p-3 border border-slate-200/60 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 resize-none text-sm"
            rows="3"
          />
          <p className="text-xs text-slate-500 mt-1">
            {formData.howWeCanHelp.length} characters
          </p>
        </div>
      </div>
    </div>
  );

  const Step4 = () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-bold text-slate-900 mb-4">
          How did you discover UpscLensNews?
        </h3>
        <p className="text-sm text-slate-600 mb-6">
          Help us understand our reach
        </p>

        <div className="space-y-2">
          {acquisitionChannels.map(channel => (
            <button
              key={channel.id}
              onClick={() => handleAcquisitionChannelChange(channel.id)}
              className={`
                w-full p-3 rounded-lg border-2 transition-all text-left font-medium
                ${
                  formData.acquisitionChannel === channel.id
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                    : 'border-slate-200/60 bg-white text-slate-700 hover:border-slate-300'
                }
              `}
            >
              {channel.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  // ==================== MAIN RENDER ====================

  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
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
          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            Welcome!
          </h2>
          <p className="text-slate-600 mb-4">
            Your profile has been created successfully. Redirecting...
          </p>
          <div className="w-2 h-2 bg-indigo-600 rounded-full mx-auto animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <div className="bg-white border-b border-slate-200/60 sticky top-0 z-30">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-slate-900 mb-1">
            UpscLensNews Onboarding
          </h1>
          <p className="text-slate-600 text-sm">
            Step {currentStep} of 4 — {
              currentStep === 1 ? 'Preparation Style' :
              currentStep === 2 ? 'Target Exams' :
              currentStep === 3 ? 'Your Challenges' :
              'How You Found Us'
            }
          </p>
        </div>

        {/* Progress bar */}
        <div className="h-1 bg-slate-100">
          <div
            className="h-full bg-indigo-600 transition-all duration-500"
            style={{ width: `${(currentStep / 4) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error message */}
        {submitError && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200/60 rounded-lg">
            <p className="text-sm text-red-800 font-medium">
              ⚠️ Error: {submitError}
            </p>
          </div>
        )}

        {/* Step card */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200/60 p-6 sm:p-8 mb-8">
          {currentStep === 1 && <Step1 />}
          {currentStep === 2 && <Step2 />}
          {currentStep === 3 && <Step3 />}
          {currentStep === 4 && <Step4 />}
        </div>

        {/* Navigation buttons */}
        <div className="flex gap-4 justify-between">
          {/* Previous button */}
          <button
            onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
            disabled={currentStep === 1}
            className={`
              px-6 py-2 rounded-lg font-medium transition-colors
              ${
                currentStep === 1
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
              }
            `}
          >
            ← Previous
          </button>

          {/* Next/Submit button */}
          {currentStep < 4 ? (
            <button
              onClick={() => {
                // Validate current step
                if (currentStep === 1 && !isStep1Valid) return;
                if (currentStep === 2 && !isStep2Valid) return;
                if (currentStep === 3 && !isStep3Valid) return;

                setCurrentStep(currentStep + 1);
              }}
              disabled={
                (currentStep === 1 && !isStep1Valid) ||
                (currentStep === 2 && !isStep2Valid) ||
                (currentStep === 3 && !isStep3Valid)
              }
              className={`
                px-6 py-2 rounded-lg font-medium transition-colors
                ${
                  (currentStep === 1 && !isStep1Valid) ||
                  (currentStep === 2 && !isStep2Valid) ||
                  (currentStep === 3 && !isStep3Valid)
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700'
                }
              `}
            >
              Next →
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!isStep4Valid || isSubmitting}
              className={`
                px-6 py-2 rounded-lg font-medium transition-colors
                ${
                  !isStep4Valid || isSubmitting
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'bg-emerald-600 text-white hover:bg-emerald-700'
                }
              `}
            >
              {isSubmitting ? 'Submitting...' : 'Complete Setup'}
            </button>
          )}
        </div>

        {/* Form validation helper */}
        {currentStep < 4 && (
          <div className="mt-4 text-xs text-slate-600 text-center">
            {currentStep === 1 && !isStep1Valid && '👆 Select a preparation style to continue'}
            {currentStep === 2 && !isStep2Valid && '👆 Select at least one exam to continue'}
            {currentStep === 3 && !isStep3Valid && '👆 Fill all fields with at least 10 characters'}
            {currentStep === 4 && !isStep4Valid && '👆 Select how you found us to continue'}
          </div>
        )}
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

export default Onboarding;
