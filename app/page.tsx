import Link from 'next/link';

const tools = [
  {
    slug: 'json-formatter',
    name: 'JSON Formatter',
    description: 'Format, validate, and beautify your JSON code instantly',
  },
];

export default function Home() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Free Developer Tools</h1>
        <p className="text-xl text-gray-600 dark:text-gray-400">
          Simple, fast, and privacy-focused tools for developers
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tools.map((tool) => (
          <Link
            key={tool.slug}
            href={`/${tool.slug}`}
            className="group p-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition"
          >
            <h2 className="text-xl font-semibold mb-2 group-hover:text-blue-600">
              {tool.name}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              {tool.description}
            </p>
          </Link>
        ))}
      </div>

      <div className="mt-16 p-6 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-center">
        <h3 className="text-lg font-semibold mb-2">Get new tools in your inbox</h3>
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
          I'm building new tools regularly. Subscribe to get notified.
        </p>
        <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
          <input
            type="email"
            placeholder="your@email.com"
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800"
            required
          />
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Subscribe
          </button>
        </form>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
          No spam. Unsubscribe anytime.
        </p>
      </div>
    </div>
  );
}