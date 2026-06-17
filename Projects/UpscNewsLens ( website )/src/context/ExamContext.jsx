/**
 * Exam Global Context
 * Manages the user's active exam view state across the entire application
 * Provides adaptive content filtering and UI transformation
 */

import React, { createContext, useState, useCallback } from 'react';

// Create the context
export const ExamContext = createContext();

/**
 * Valid exam types that users can select
 * Each maps to backend exam_type parameter
 */
const VALID_EXAM_TYPES = [
  'UPSC',
  'State PSC',
  'SSC GD',
  'SSC CGLE',
  'Navy',
  'Army',
  'Defence',
  'Others',
];

/**
 * Backend exam type mapping
 * Maps frontend display names to backend API values
 */
const EXAM_TYPE_MAPPING = {
  'UPSC': 'UPSC',
  'State PSC': 'UPSC',
  'SSC GD': 'SSC',
  'SSC CGLE': 'SSC',
  'Navy': 'Defence',
  'Army': 'Defence',
  'Defence': 'Defence',
  'Others': 'Others',
};

/**
 * Determines content preparation mode based on exam type
 * UPSC: Analytical, deep content with model answers
 * Others: Factual, bullet-point static GK
 */
const PREPARATION_MODE = {
  'UPSC': 'analytical_comprehensive',
  'State PSC': 'analytical_comprehensive',
  'SSC GD': 'factual_static',
  'SSC CGLE': 'factual_static',
  'Navy': 'factual_static',
  'Army': 'factual_static',
  'Defence': 'factual_static',
  'Others': 'factual_static',
};

/**
 * ExamContextProvider Component
 * Wraps the application to provide global exam state
 *
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components
 * @returns {React.ReactElement} Context provider with children
 */
export const ExamContextProvider = ({ children }) => {
  // Global state: Currently selected exam type
  const [examType, setExamType] = useState('UPSC');

  // Global state: Whether loading data for selected exam
  const [isLoading, setIsLoading] = useState(false);

  // Global state: Error message if any
  const [error, setError] = useState(null);

  /**
   * Change exam context and trigger content refresh
   * Validates exam type before updating
   *
   * @param {string} newExamType - Exam type to switch to
   */
  const changeExamType = useCallback((newExamType) => {
    // Validate exam type
    if (!VALID_EXAM_TYPES.includes(newExamType)) {
      console.warn(`Invalid exam type: ${newExamType}`);
      return;
    }

    setExamType(newExamType);
    setError(null); // Clear previous errors when switching exams
  }, []);

  /**
   * Get backend API value for current exam type
   * Maps frontend display names to backend values
   *
   * @returns {string} Backend exam_type value
   */
  const getBackendExamType = useCallback(() => {
    return EXAM_TYPE_MAPPING[examType] || 'UPSC';
  }, [examType]);

  /**
   * Get content preparation mode for current exam type
   * Determines UI rendering strategy
   *
   * @returns {string} 'analytical_comprehensive' or 'factual_static'
   */
  const getPreparationMode = useCallback(() => {
    return PREPARATION_MODE[examType] || 'analytical_comprehensive';
  }, [examType]);

  /**
   * Check if current exam requires UPSC-level analytical content
   *
   * @returns {boolean} true if analytical mode required
   */
  const isAnalyticalMode = useCallback(() => {
    return getPreparationMode() === 'analytical_comprehensive';
  }, [getPreparationMode]);

  /**
   * Get user-friendly description of current exam preparation level
   *
   * @returns {string} Description of preparation mode
   */
  const getPreparationDescription = useCallback(() => {
    if (isAnalyticalMode()) {
      return 'Comprehensive preparation with analytical depth, model answers, and syllabus mapping';
    }
    return 'Factual knowledge with high-yield bullet points and static GK';
  }, [isAnalyticalMode]);

  /**
   * Context value object passed to consumers
   */
  const value = {
    // State
    examType,
    isLoading,
    error,

    // State setters (for advanced use)
    setIsLoading,
    setError,

    // Helper methods
    changeExamType,
    getBackendExamType,
    getPreparationMode,
    isAnalyticalMode,
    getPreparationDescription,

    // Constants
    validExamTypes: VALID_EXAM_TYPES,
    examTypeMapping: EXAM_TYPE_MAPPING,
  };

  return (
    <ExamContext.Provider value={value}>
      {children}
    </ExamContext.Provider>
  );
};

export default ExamContext;
