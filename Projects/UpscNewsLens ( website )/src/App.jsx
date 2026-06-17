/**
 * Main App Component
 * Root component that wraps the entire application with context providers and layouts
 */

import React from 'react';
import { ExamContextProvider } from './context/ExamContext';
import Navbar from './components/Navbar';
import Dashboard from './views/Dashboard';

/**
 * Main App component
 * Provides global context and renders main application layout
 *
 * @returns {React.ReactElement} Full application layout
 */
function App() {
  return (
    <ExamContextProvider>
      <div className="min-h-screen bg-slate-50 flex flex-col">
        {/* Sticky navbar at top */}
        <Navbar />

        {/* Main content area */}
        <main className="flex-1">
          <Dashboard />
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-slate-200/60">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
              {/* Column 1: About */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-3">About UpscLensNews</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Adaptive exam preparation platform delivering curated content for UPSC, SSC, Defence, and other competitive examinations.
                </p>
              </div>

              {/* Column 2: Resources */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-3">Resources</h3>
                <ul className="space-y-2 text-xs text-slate-600">
                  <li><a href="#" className="hover:text-indigo-600 transition-colors">API Documentation</a></li>
                  <li><a href="#" className="hover:text-indigo-600 transition-colors">Setup Guide</a></li>
                  <li><a href="#" className="hover:text-indigo-600 transition-colors">FAQ</a></li>
                </ul>
              </div>

              {/* Column 3: Contact */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-3">Support</h3>
                <p className="text-xs text-slate-600 mb-2">
                  Need help? Contact us at:
                </p>
                <a
                  href="mailto:support@upsclensnews.com"
                  className="text-xs text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                  support@upsclensnews.com
                </a>
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-slate-200/60 pt-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs text-slate-600">
                  © 2026 UpscLensNews. All rights reserved.
                </p>
                <div className="flex items-center gap-4 text-xs text-slate-600">
                  <a href="#" className="hover:text-indigo-600 transition-colors">Privacy Policy</a>
                  <span className="text-slate-300">•</span>
                  <a href="#" className="hover:text-indigo-600 transition-colors">Terms of Service</a>
                  <span className="text-slate-300">•</span>
                  <a href="#" className="hover:text-indigo-600 transition-colors">Status</a>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </ExamContextProvider>
  );
}

export default App;
