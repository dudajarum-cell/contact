import { useState } from 'react';
import ContactForm from '../components/ContactForm';
import ContactList from '../components/ContactList';
import DeleteConfirm from '../components/DeleteConfirm';
import FAB from '../components/FAB';
import Navbar from '../components/Navbar';
import SearchBar from '../components/SearchBar';
import SkeletonCard from '../components/SkeletonCard';
import Toast from '../components/Toast';
import { useContacts } from '../hooks/useContacts';
import { useDebounce } from '../hooks/useDebounce';
import { importContacts, triggerBackup } from '../api/contacts';

// ── Contact Picker API (mobile) ───────────────────────────────────────────────
const pickDeviceContacts = async () => {
  if (!('contacts' in navigator && 'ContactsManager' in window)) {
    return { supported: false };
  }
  const contacts = await navigator.contacts.select(['name', 'tel', 'email'], { multiple: true });
  return { supported: true, contacts };
};

export default function Home() {
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage]               = useState(1);
  const search = useDebounce(searchInput);

  const { contacts, pagination, loading, error, addContact, editContact, removeContact } =
    useContacts(search, page);

  const [formContact, setFormContact]   = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [backupLoading, setBackupLoading] = useState(false);
  const [importLoading, setImportLoading] = useState(false);
  const [toast, setToast]               = useState(null);

  const showToast = (message, type = 'success') => setToast({ message, type });

  // ── CRUD handlers ─────────────────────────────────────────────────────────────
  const handleSave = async (data) => {
    setActionLoading(true);
    try {
      if (formContact?._id) {
        await editContact(formContact._id, data);
        showToast('Kontakt yangilandi');
      } else {
        await addContact(data);
        showToast('Kontakt qo\'shildi');
      }
      setFormContact(null);
    } catch (err) {
      const msg = err.errors?.length ? err.errors.map((e) => e.message).join(', ') : err.message;
      showToast(msg, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    setActionLoading(true);
    try {
      await removeContact(deleteTarget._id);
      showToast('Kontakt o\'chirildi');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // ── Google Drive Backup ───────────────────────────────────────────────────────
  const handleBackup = async () => {
    setBackupLoading(true);
    try {
      const { data } = await triggerBackup();
      showToast(data.message || 'Backup muvaffaqiyatli yaratildi');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBackupLoading(false);
    }
  };

  // ── Import from Device ────────────────────────────────────────────────────────
  const handleImportFromDevice = async () => {
    try {
      const result = await pickDeviceContacts();

      if (!result.supported) {
        showToast('Bu brauzer qurilma kontaktlarini o\'qishni qo\'llab-quvvatlamaydi', 'info');
        return;
      }
      if (!result.contacts?.length) return;

      setImportLoading(true);

      // Map device contacts to our schema
      const mapped = result.contacts
        .filter((c) => c.name?.[0] && c.tel?.[0])
        .map((c) => ({
          name: c.name[0],
          phone: c.tel[0].replace(/\s/g, ''),
          email: c.email?.[0] || undefined,
        }));

      if (!mapped.length) {
        showToast('Import qilish uchun ism va telefon raqam kerak', 'info');
        return;
      }

      const { data } = await importContacts(mapped);
      showToast(data.message, data.skipped ? 'info' : 'success');

      // Reload list
      setPage(1);
      setSearchInput('');
    } catch (err) {
      if (err?.name !== 'AbortError') showToast(err.message || 'Import xatoligi', 'error');
    } finally {
      setImportLoading(false);
    }
  };

  const handleSearchChange = (val) => { setSearchInput(val); setPage(1); };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onBackup={handleBackup} backupLoading={backupLoading} />

      <main className="max-w-2xl mx-auto px-4 py-5 pb-24 space-y-4">
        {/* Search + Import row */}
        <div className="flex gap-2">
          <div className="flex-1">
            <SearchBar value={searchInput} onChange={handleSearchChange} />
          </div>

          {/* Import from device button */}
          <button
            onClick={handleImportFromDevice}
            disabled={importLoading}
            className="flex-shrink-0 h-10 px-3 flex items-center gap-1.5 rounded-lg
                       bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600
                       text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700
                       transition-colors disabled:opacity-50 text-sm font-medium shadow-sm"
            title="Qurilma kontaktlarini import qilish"
          >
            {importLoading ? (
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            )}
            <span className="hidden sm:inline">Import</span>
          </button>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800
                          rounded-xl p-4 text-sm text-red-700 dark:text-red-400">
            {error}
          </div>
        )}

        {loading ? (
          <SkeletonCard count={6} />
        ) : (
          <ContactList
            contacts={contacts}
            total={pagination.total}
            onEdit={(c) => setFormContact(c)}
            onDelete={(c) => setDeleteTarget(c)}
          />
        )}

        {/* Pagination */}
        {!loading && pagination.pages > 1 && (
          <div className="flex justify-center gap-2 pt-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="btn-ghost text-sm disabled:opacity-40"
            >
              Oldingi
            </button>
            <span className="text-sm text-gray-500 dark:text-slate-400 self-center">
              {page} / {pagination.pages}
            </span>
            <button
              disabled={page >= pagination.pages}
              onClick={() => setPage((p) => p + 1)}
              className="btn-ghost text-sm disabled:opacity-40"
            >
              Keyingi
            </button>
          </div>
        )}
      </main>

      <FAB onClick={() => setFormContact({})} />

      {formContact !== null && (
        <ContactForm
          contact={formContact._id ? formContact : null}
          onSave={handleSave}
          onClose={() => setFormContact(null)}
          loading={actionLoading}
        />
      )}

      {deleteTarget && (
        <DeleteConfirm
          contact={deleteTarget}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={actionLoading}
        />
      )}

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
}
