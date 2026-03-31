'use client';

import { useState, useCallback } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import ToolLayout from '@/components/ToolLayout';

export default function JsonFormatterPage() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [isMinified, setIsMinified] = useState(false);

  const formatJSON = useCallback(() => {
    setError('');
    if (!input.trim()) {
      setOutput('');
      return;
    }

    try {
      const parsed = JSON.parse(input);
      const formatted = isMinified
        ? JSON.stringify(parsed)
        : JSON.stringify(parsed, null, 2);
      setOutput(formatted);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid JSON');
      setOutput('');
    }
  }, [input, isMinified]);

  const clearAll = () => {
    setInput('');
    setOutput('');
    setError('');
  };

  const copyToClipboard = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    alert('Copied to clipboard!');
  };

  const loadExample = () => {
    const example = {
      name: 'JSON Formatter',
      version: '1.0.0',
      features: ['format', 'validate', 'minify'],
    };
    setInput(JSON.stringify(example, null, 2));
    setError('');
  };

  return (
    <ToolLayout
      title="JSON Formatter & Validator"
      description="Format, validate, and beautify your JSON code instantly."
    >
      <div className="flex flex-wrap gap-3 mb-4">
        <button
          onClick={formatJSON}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Format JSON
        </button>
        <button
          onClick={clearAll}
          className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition"
        >
          Clear
        </button>
        <button
          onClick={copyToClipboard}
          disabled={!output}
          className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition disabled:opacity-50"
        >
          Copy Result
        </button>
        <button
          onClick={loadExample}
          className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition"
        >
          Load Example
        </button>
        <label className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg cursor-pointer">
          <input
            type="checkbox"
            checked={isMinified}
            onChange={(e) => setIsMinified(e.target.checked)}
            className="w-4 h-4"
          />
          <span className="text-sm">Minify output</span>
        </label>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">Input JSON</label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder='{"example": "Paste JSON here..."}'
            className="w-full h-[300px] p-3 font-mono text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 resize-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">
            Output {error && <span className="text-red-500 ml-2">{error}</span>}
          </label>
          <div className="w-full h-[300px] border border-gray-300 dark:border-gray-600 rounded-lg overflow-auto bg-gray-900">
            {error ? (
              <div className="p-3 text-red-400 font-mono text-sm">
                {error}
              </div>
            ) : output ? (
              <SyntaxHighlighter
                language="json"
                style={vscDarkPlus}
                customStyle={{ margin: 0, borderRadius: 0 }}
                wrapLongLines
              >
                {output}
              </SyntaxHighlighter>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500 font-mono text-sm">
                Formatted JSON will appear here
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}