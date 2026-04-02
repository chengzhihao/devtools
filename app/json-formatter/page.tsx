// app/json-formatter/page.tsx
'use client';

import { useState, useCallback } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import ToolLayout from '@/components/ToolLayout';
// 导入提取的函数
import { 
  formatJSON, 
  validateJSON, 
  getExampleJSON, 
  copyToClipboard as copyUtil 
} from './lib/logic';

export default function JsonFormatterPage() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [isMinified, setIsMinified] = useState(false);

  // 使用提取的函数
  const handleFormat = useCallback(() => {
    setError('');
    
    const result = formatJSON(input, isMinified);
    
    if (result.success) {
      setOutput(result.output!);
    } else {
      setError(result.error || 'Formatting failed');
      setOutput('');
    }
  }, [input, isMinified]);

  const handleValidate = useCallback(() => {
    const { valid, error } = validateJSON(input);
    if (valid) {
      alert('✅ Valid JSON');
    } else {
      alert(`❌ ${error}`);
    }
  }, [input]);

  const clearAll = () => {
    setInput('');
    setOutput('');
    setError('');
  };

  const copyToClipboard = async () => {
    if (!output) return;
    const success = await copyUtil(output);
    alert(success ? 'Copied to clipboard!' : 'Failed to copy');
  };

  const loadExample = () => {
    setInput(getExampleJSON());
    setError('');
  };

  // JSX 完全不变
  return (
    <ToolLayout
      title="JSON Formatter & Validator"
      description="Format, validate, and beautify your JSON code instantly."
    >
      <div className="flex flex-wrap gap-3 mb-4">
        <button
          onClick={handleFormat}  // 改为 handleFormat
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
        <button
          onClick={handleValidate}  // 新增验证按钮
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
        >
          Validate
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

      {/* 输入输出区域保持不变 */}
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