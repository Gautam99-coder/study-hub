import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { FiPlus, FiTrash2, FiSave, FiList } from 'react-icons/fi';

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState('');
  const [newSubCats, setNewSubCats] = useState('');

  const fetchCategories = async () => {
    try {
      const { data } = await api.get('/categories');
      setCategories(data);
    } catch {
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return toast.error('Category name required');
    const subsArray = newSubCats.split(',').map(s => s.trim()).filter(s => s);
    try {
      await api.post('/categories', { name: newName.trim(), subCategories: subsArray });
      toast.success('Category saved');
      setNewName(''); setNewSubCats('');
      fetchCategories();
    } catch {
      toast.error('Could not save category');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category forever? Group forms might break if they rely on it.')) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Category removed');
      fetchCategories();
    } catch {
      toast.error('Could not remove category');
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner"/></div>;

  return (
    <div className="page container">
      <header className="page-header">
        <h1 className="page-title">Manage Categories</h1>
        <p className="page-subtitle">Configure the stream and sub-category taxonomy for forms.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
        <div className="glass-card" style={{ padding: 24, alignSelf: 'start' }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: 16 }}>Add Category</h2>
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label className="form-label">Stream Name</label>
              <input className="input-field" value={newName} onChange={e=>setNewName(e.target.value)} placeholder="e.g. Engineering" required />
            </div>
            <div>
              <label className="form-label">Sub-Categories (comma separated)</label>
              <textarea className="input-field" rows="3" value={newSubCats} onChange={e=>setNewSubCats(e.target.value)} placeholder="Computer Science, Mechanical, Civil" />
            </div>
            <button className="btn btn-primary" type="submit"><FiSave/> Save Category</button>
          </form>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {categories.map(c => (
            <div key={c._id} className="glass-card" style={{ padding: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}><FiList/> {c.name}</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                  {c.subCategories.map(s => <span key={s} className="tag-chip">{s}</span>)}
                  {c.subCategories.length === 0 && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>No sub-categories</span>}
                </div>
              </div>
              <button className="btn-icon btn-ghost" style={{ color: '#f87171' }} onClick={() => handleDelete(c._id)}>
                <FiTrash2 />
              </button>
            </div>
          ))}
          {categories.length === 0 && <div className="empty-state">No categories instantiated yet.</div>}
        </div>
      </div>
    </div>
  );
};
export default AdminCategories;
