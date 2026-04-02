export default function DeleteConfirm({ contact, onConfirm, onCancel, loading }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-sm p-6">
        {/* Icon */}
        <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center
                        justify-center mx-auto mb-4">
          <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </div>

        <h3 className="text-lg font-semibold text-center text-gray-900 dark:text-white mb-2">
          Kontaktni o'chirish
        </h3>
        <p className="text-sm text-center text-gray-500 dark:text-slate-400 mb-6">
          <span className="font-medium text-gray-700 dark:text-slate-200">{contact.name}</span> ni o'chirishni
          istaysizmi? Bu amalni qaytarib bo'lmaydi.
        </p>

        <div className="flex gap-3">
          <button onClick={onCancel} className="btn-ghost flex-1">
            Bekor qilish
          </button>
          <button onClick={onConfirm} disabled={loading} className="btn-danger flex-1">
            {loading ? "O'chirilmoqda..." : "O'chirish"}
          </button>
        </div>
      </div>
    </div>
  );
}
