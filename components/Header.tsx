'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ThemeToggle from './ThemeToggle';

const tools = [
  { slug: 'json-formatter', name: 'JSON Formatter' },
  { slug: 'json-to-typescript', name: 'JSON → TS' },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-xl font-bold">
            <span className="text-blue-600">Dev</span>
            <span className="text-gray-800 dark:text-gray-200">Tools</span>
          </Link>

          <div className="flex items-center gap-4">
            <nav className="hidden md:flex gap-1">
              {tools.map((tool) => (
                <Link
                  key={tool.slug}
                  href={`/${tool.slug}`}
                  className={`px-3 py-1.5 rounded-lg text-sm transition ${
                    pathname === `/${tool.slug}`
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  {tool.name}
                </Link>
              ))}
            </nav>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}