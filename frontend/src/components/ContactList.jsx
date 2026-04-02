import ContactCard from './ContactCard';

export default function ContactList({ contacts, onEdit, onDelete, total }) {
  if (contacts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <svg className="w-16 h-16 text-gray-300 dark:text-slate-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <p className="text-gray-500 dark:text-slate-400 font-medium">Kontakt topilmadi</p>
        <p className="text-sm text-gray-400 dark:text-slate-500 mt-1">
          Yangi kontakt qo'shish uchun + tugmasini bosing
        </p>
      </div>
    );
  }

  return (
    <div>
      <p className="text-xs text-gray-400 dark:text-slate-500 mb-3">
        {total} ta kontakt
      </p>
      <div className="space-y-2">
        {contacts.map((contact) => (
          <ContactCard
            key={contact._id}
            contact={contact}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
}
