/**
 * Toast Component
 * Displays temporary success/error notifications with "Thanks for choosing UpscLensNews!" message
 */

import React, { useEffect, useState } from 'react';

/**
 * Toast notification component
 * Auto-dismisses after specified duration
 *
 * @param {Object} props - Component props
 * @param {string} props.message - Toast message text
 * @param {string} props.type - Toast type: 'success' or 'error' (default: 'success')
 * @param {number} props.duration - Duration in milliseconds before auto-dismiss (default: 3000)
 * @param {Function} props.onDismiss - Callback when toast dismisses
 * @returns {React.ReactElement|null} Toast element or null if dismissed
 */
export const Toast = ({
  message = 'Thanks for choosing UpscLensNews!',
  type = 'success',
  duration = 3000,
  onDismiss = () => {},
}) => {
  const [isVisible, setIsVisible] = useState(true);

  // Auto-dismiss after duration
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      onDismiss();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onDismiss]);

  if (!isVisible) {
    return null;
  }

  // Color classes based on type
  const bgColor = type === 'success' ? 'bg-emerald-50' : 'bg-red-50';
  const borderColor = type === 'success' ? 'border-emerald-200' : 'border-red-200';
  const textColor = type === 'success' ? 'text-emerald-800' : 'text-red-800';
  const iconColor = type === 'success' ? 'text-emerald-600' : 'text-red-600';

  return (
    <div
      className={`
        fixed bottom-6 right-6 z-50
        ${bgColor} ${borderColor}
        border rounded-lg shadow-lg
        px-4 py-3 flex items-center gap-3
        animate-fade-in-up
        max-w-sm
      `}
      role="alert"
    >
      {/* Icon */}
      <div className={`${iconColor} flex-shrink-0`}>
        {type === 'success' ? (
          <svg
            className="w-5 h-5"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
        ) : (
          <svg
            className="w-5 h-5"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clipRule="evenodd"
            />
          </svg>
        )}
      </div>

      {/* Message */}
      <p className={`${textColor} text-sm font-medium`}>
        {message}
      </p>

      {/* Close button */}
      <button
        onClick={() => {
          setIsVisible(false);
          onDismiss();
        }}
        className={`${textColor} ml-auto flex-shrink-0 hover:opacity-70 transition-opacity`}
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </button>
    </div>
  );
};

export default Toast;
