/**
 * Custom Hook: useExam
 * Provides easy access to global exam context and helper methods
 * Simplifies component consumption of exam state
 */

import { useContext } from 'react';
import { ExamContext } from '../context/ExamContext';

/**
 * Custom hook to use exam context
 * Throws error if used outside ExamContextProvider
 *
 * @returns {Object} Exam context value with state and methods
 * @throws {Error} If used outside ExamContextProvider
 *
 * @example
 * const { examType, changeExamType, isAnalyticalMode } = useExam();
 */
export const useExam = () => {
  const context = useContext(ExamContext);

  if (!context) {
    throw new Error(
      'useExam must be used within ExamContextProvider. ' +
      'Wrap your component tree with ExamContextProvider.'
    );
  }

  return context;
};

export default useExam;
