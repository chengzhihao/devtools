// app/json-to-typescript/page.tsx
'use client';

import { useState, useCallback } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import ToolLayout from '@/components/ToolLayout';
import {
  convertToTypeScript,
  getExampleJSON,
  prettifyJSON,
  copyToClipboard,
  validateJSON
} from './lib/logic';

export default function JsonToTypescriptPage() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [interfaceName, setInterfaceName] = useState('RootObject');
  const [enableNested, setEnableNested] = useState(true);

  const handleConvert = useCallback(() => {
    setError('');
    
    if (!input.trim()) {
      setOutput('');
      return;
    }

    const result = convertToTypeScript(input, interfaceName, enableNested);
    
    if (result.success) {
      setOutput(result.code!);
    } else {
      setError(result.error!);
      setOutput('');
    }
  }, [input, interfaceName, enableNested]);

  const clearAll = () => {
    setInput('');
    setOutput('');
    setError('');
  };

  const copyToClipboardHandler = async () => {
    if (!output) return;
    const success = await copyToClipboard(output);
    alert(success ? 'Copied to clipboard!' : 'Failed to copy');
  };

  const loadExample = () => {
    setInput(getExampleJSON());
    setError('');
  };

  const prettifyInput = () => {
    if (!input.trim()) return;
    
    const result = prettifyJSON(input);
    if (result.success) {
      setInput(result.data!);
      setError('');
    } else {
      setError(result.error!);
    }
  };

  const handleValidate = () => {
    if (!input.trim()) {
      alert('❌ Input is empty');
      return;
    }
    
    const result = validateJSON(input);
    if (result.valid) {
      alert('✅ Valid JSON');
      setError('');
    } else {
      alert(`❌ ${result.error}`);
      setError(result.error!);
    }
  };

  return (
    <ToolLayout
      title="JSON to TypeScript Converter"
      description="Convert JSON data to TypeScript interfaces instantly. Supports nested objects, arrays, and optional properties."
    >
      <div className="flex flex-col gap-6">
        {/* 工具栏 */}
        <div className="flex flex-wrap gap-3 mb-4">
          <button
            onClick={handleConvert}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
          >
            <span>🔄</span>
            Convert to TypeScript
          </button>
          <button
            onClick={clearAll}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition flex items-center gap-2"
          >
            <span>🗑️</span>
            Clear
          </button>
          <button
            onClick={copyToClipboardHandler}
            disabled={!output}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition disabled:opacity-50 flex items-center gap-2"
          >
            <span>📋</span>
            Copy Result
          </button>
          <button
            onClick={loadExample}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition flex items-center gap-2"
          >
            <span>📄</span>
            Load Example
          </button>
          <button
            onClick={prettifyInput}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition flex items-center gap-2"
          >
            <span>✨</span>
            Prettify JSON
          </button>
          <button
            onClick={handleValidate}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2"
          >
            <span>✓</span>
            Validate JSON
          </button>
        </div>

        {/* 配置选项 */}
        <div className="flex flex-wrap gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium mb-2">Interface Name</label>
            <input
              type="text"
              value={interfaceName}
              onChange={(e) => setInterfaceName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900"
              placeholder="e.g., User, Product, ApiResponse"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-900 rounded-lg border border-gray-300 dark:border-gray-600 cursor-pointer">
              <input
                type="checkbox"
                checked={enableNested}
                onChange={(e) => setEnableNested(e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-sm">Generate nested interfaces</span>
            </label>
          </div>
        </div>

        {/* 错误提示 */}
        {error && (
          <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg flex items-center gap-2">
            <span>⚠️</span>
            <span className="font-mono text-sm">{error}</span>
          </div>
        )}

        {/* 主内容区 */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* 左侧：JSON 输入 */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium">Input JSON</label>
              <div className="text-sm text-gray-500">
                {input.length > 0 ? `${input.length} characters` : ''}
              </div>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='Paste your JSON here, e.g. {"name": "John", "age": 30}'
              className="w-full h-[400px] p-4 font-mono text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              spellCheck="false"
            />
          </div>

          {/* 右侧：TypeScript 输出 */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium">Generated TypeScript</label>
              {output && (
                <div className="text-sm text-gray-500">
                  {output.split('\n').length} lines
                </div>
              )}
            </div>
            <div className="w-full h-[400px] border border-gray-300 dark:border-gray-600 rounded-lg overflow-auto bg-gray-900">
              {error ? (
                <div className="p-4 text-red-400 font-mono text-sm h-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-2xl mb-2">❌</div>
                    <div>Invalid JSON</div>
                  </div>
                </div>
              ) : output ? (
                <SyntaxHighlighter
                  language="typescript"
                  style={vscDarkPlus}
                  customStyle={{ 
                    margin: 0, 
                    padding: '1rem',
                    height: '100%',
                    backgroundColor: 'rgb(30, 30, 30)',
                    fontSize: '13px',
                    lineHeight: '1.5'
                  }}
                  wrapLongLines={false}
                  showLineNumbers={true}
                >
                  {output}
                </SyntaxHighlighter>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500 font-mono text-sm">
                  <div className="text-center">
                    <div className="text-3xl mb-4">📄 → 📋</div>
                    <div>TypeScript interface will appear here</div>
                    <div className="text-xs mt-2 text-gray-400">Click "Convert to TypeScript" to generate</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 示例区域 */}
        <div className="mt-4">
          <details className="border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden">
            <summary className="px-4 py-3 bg-gray-50 dark:bg-gray-800 cursor-pointer font-medium flex items-center gap-2">
              <span>📋</span>
              <span>Example JSON & Result</span>
            </summary>
            <div className="p-4 border-t border-gray-300 dark:border-gray-600">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-medium mb-2">Example JSON:</h4>
                  <div className="p-4 bg-gray-900 rounded-lg overflow-auto">
                    <pre className="text-sm text-gray-300 whitespace-pre-wrap font-mono">
{`{
  "user": {
    "id": 1,
    "name": "Alice",
    "profile": {
      "age": 28,
      "location": "NYC"
    }
  },
  "products": [
    { "id": 101, "name": "Laptop", "price": 999.99 }
  ]
}`}</pre>
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-medium mb-2">Generated TypeScript:</h4>
                  <div className="p-4 bg-gray-900 rounded-lg overflow-auto">
                    <pre className="text-sm text-blue-300 whitespace-pre-wrap font-mono">
{`export interface RootObject {
  user: User1;
  products: Products1[];
}

export interface User1 {
  id: number;
  name: string;
  profile: Profile2;
}

export interface Profile2 {
  age: number;
  location: string;
}

export interface Products1 {
  id: number;
  name: string;
  price: number;
}`}</pre>
                  </div>
                </div>
              </div>
            </div>
          </details>
        </div>
      </div>
    </ToolLayout>
  );
}