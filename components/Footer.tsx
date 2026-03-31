export default function Footer() {
  return (
    <footer className="border-t border-gray-200 dark:border-gray-800 mt-12 py-6">
      <div className="mt-4 flex justify-center">
        <a
          href="https://ko-fi.com/chengzhihao" // 🔴 把这里换成你自己的 Ko-fi 链接！
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 bg-amber-400 hover:bg-amber-500 text-gray-800 rounded-full transition shadow-sm text-sm font-medium"
        >
          <span>☕</span>
          Buy me a coffee
        </a>
      </div>
      <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-500 dark:text-gray-400">
        <p className="mb-2">
          🔒 All processing happens in your browser. No data is sent to any server.
        </p>
        <p>
          Free online tools for developers — no signup required.
        </p>
      </div>
    </footer>
  );
}