export default function FAB({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 hover:bg-indigo-700
                 active:scale-95 text-white rounded-full shadow-lg shadow-indigo-500/30
                 flex items-center justify-center transition-all duration-150
                 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
                 dark:focus:ring-offset-slate-900"
      aria-label="Kontakt qo'shish"
    >
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
      </svg>
    </button>
  );
}
