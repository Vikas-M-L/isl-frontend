'use client';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

export default function ThemeDebugger() {
  const { theme, setTheme, systemTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [hasClass, setHasClass] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    // Check if dark class exists
    const checkClass = () => {
      setHasClass(document.documentElement.classList.contains('dark'));
    };
    
    checkClass();
    
    // Watch for changes
    const observer = new MutationObserver(checkClass);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });
    
    return () => observer.disconnect();
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 rounded-lg p-4 shadow-xl z-50 max-w-xs">
      <h3 className="font-bold text-slate-900 dark:text-white mb-2">🐛 Theme Debugger</h3>
      <div className="space-y-1 text-sm">
        <div className="flex justify-between">
          <span className="text-slate-600 dark:text-slate-400">Current Theme:</span>
          <span className="font-mono text-blue-600 dark:text-blue-400">{theme}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-600 dark:text-slate-400">System Theme:</span>
          <span className="font-mono text-purple-600 dark:text-purple-400">{systemTheme}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-600 dark:text-slate-400">Dark Class:</span>
          <span className={`font-mono ${hasClass ? 'text-green-600' : 'text-red-600'}`}>
            {hasClass ? '✅ YES' : '❌ NO'}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-600 dark:text-slate-400">LocalStorage:</span>
          <span className="font-mono text-slate-900 dark:text-slate-100">
            {typeof window !== 'undefined' ? localStorage.getItem('isl-theme') || 'null' : 'N/A'}
          </span>
        </div>
      </div>
      <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700">
        <div className="flex gap-2">
          <button
            onClick={() => setTheme('light')}
            className={`flex-1 px-3 py-1 rounded text-xs font-medium ${
              theme === 'light'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            ☀️ Light
          </button>
          <button
            onClick={() => setTheme('dark')}
            className={`flex-1 px-3 py-1 rounded text-xs font-medium ${
              theme === 'dark'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            🌙 Dark
          </button>
        </div>
      </div>
    </div>
  );
}
