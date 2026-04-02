import { useCallback, useEffect, useState } from 'react';
import * as api from '../api/contacts';
import { useAuth } from '../context/AuthContext';

export const useContacts = (search, page = 1) => {
  const { logout } = useAuth();
  const [contacts, setContacts]   = useState([]);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState(null);

  const load = useCallback(async () => {
    // Don't fetch if no token
    if (!localStorage.getItem('token')) return;

    setLoading(true);
    setError(null);
    try {
      const { data } = await api.fetchContacts({ search, page });
      setContacts(data.data);
      setPagination(data.pagination);
    } catch (err) {
      // Token expired or invalid → force logout
      if (err.status === 401) {
        logout();
        return;
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, page, logout]);

  useEffect(() => { load(); }, [load]);

  const addContact = async (formData) => {
    const { data } = await api.createContact(formData);
    setContacts((prev) => [data.data, ...prev]);
    setPagination((p) => ({ ...p, total: p.total + 1 }));
    return data.data;
  };

  const editContact = async (id, formData) => {
    const { data } = await api.updateContact(id, formData);
    setContacts((prev) => prev.map((c) => (c._id === id ? data.data : c)));
    return data.data;
  };

  const removeContact = async (id) => {
    const prev = [...contacts];
    setContacts((c) => c.filter((x) => x._id !== id));
    try {
      await api.deleteContact(id);
      setPagination((p) => ({ ...p, total: p.total - 1 }));
    } catch (err) {
      setContacts(prev); // rollback
      throw err;
    }
  };

  return {
    contacts, pagination, loading, error,
    reload: load, addContact, editContact, removeContact,
  };
};
