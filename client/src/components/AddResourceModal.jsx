import { useState, useRef } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { FiX, FiPlus, FiLink, FiUploadCloud, FiFile } from 'react-icons/fi';

const TYPES = ['link', 'pdf', 'video', 'doc', 'code', 'image'];

const AddResourceModal = ({ groupId, onClose, onAdded }) => {
  const [form, setForm] = useState({
    title: '', url: '', type: 'link', description: '',
    tags: '', isPublic: false,
  });
  const [loading, setLoading] = useState(false);
  const [fileMode, setFileMode] = useState(false);
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef(null);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be under 5MB');
      return;
    }

    setFileName(file.name);
    if (!form.title) set('title', file.name.split('.')[0]);
    
    // Auto-detect type
    const m = file.type;
    if (m.includes('pdf')) set('type', 'pdf');
    else if (m.includes('image')) set('type', 'image');
    else if (m.includes('video')) set('type', 'video');
    else set('type', 'doc');

    const reader = new FileReader();
    reader.onloadend = () => set('url', reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.url.trim()) {
      toast.error('Title and URL/File are required');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/resources', {
        title: form.title.trim(),
        url: form.url.trim(), // it will send Base64 string if file mode
        type: form.type,
        description: form.description.trim(),
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
        isPublic: form.isPublic,
        groupId,
      });
      toast.success('Resource added!');
      onAdded(data);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Failed to add resource');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1000 }}>
      <div className="modal glass-card" style={{ maxWidth: 520, margin: 'auto' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 className="modal-title" style={{ margin: 0 }}>Add Resource</h2>
          <button onClick={onClose} className="btn-icon btn-ghost"><FiX /></button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input className="input-field" placeholder="Resource title" value={form.title}
              onChange={e => set('title', e.target.value)} />
          </div>

          <div className="tabs" style={{ display: 'flex', gap: 10, marginBottom: 4 }}>
            <button className={`btn btn-sm ${!fileMode ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setFileMode(false)}>
               <FiLink /> URL Link
            </button>
            <button className={`btn btn-sm ${fileMode ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setFileMode(true)}>
               <FiUploadCloud /> Upload File
            </button>
          </div>

          {!fileMode ? (
            <div className="form-group" style={{ animation: 'fadeIn 0.2s' }}>
              <label className="form-label"><FiLink style={{ display: 'inline', marginRight: 4 }} />Resource URL *</label>
              <input className="input-field" placeholder="https://..." value={form.url}
                onChange={e => set('url', e.target.value)} />
            </div>
          ) : (
            <div className="form-group" style={{ animation: 'fadeIn 0.2s' }}>
               <label className="form-label">Attachment * (Under 5MB)</label>
               <input type="file" ref={fileInputRef} onChange={handleFileChange} style={{ display: 'none' }} />
               <div onClick={() => fileInputRef.current?.click()} 
                 style={{ 
                   border: '2px dashed var(--border)', padding: 32, borderRadius: 'var(--radius-md)',
                   textAlign: 'center', cursor: 'pointer', background: 'rgba(255,255,255,0.02)',
                   transition: 'all 0.2s'
                 }}
                 onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent-purple)'}
                 onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
               >
                 {fileName ? (
                   <div style={{ color: 'var(--accent-light)' }}><FiFile size={32} style={{ marginBottom: 8 }}/> <div>{fileName}</div></div>
                 ) : (
                   <div style={{ color: 'var(--text-secondary)' }}><FiUploadCloud size={32} style={{ marginBottom: 8 }}/> <div>Click to browse files</div></div>
                 )}
               </div>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Type</label>
              <select className="input-field" value={form.type} onChange={e => set('type', e.target.value)}>
                {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Tags (comma-separated)</label>
              <input className="input-field" placeholder="react, js, tutorial" value={form.tags}
                onChange={e => set('tags', e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="input-field" rows={3} placeholder="Brief description…"
              value={form.description} onChange={e => set('description', e.target.value)}
              style={{ resize: 'vertical' }} />
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
            <input type="checkbox" checked={form.isPublic} onChange={e => set('isPublic', e.target.checked)}
              style={{ width: 16, height: 16, accentColor: 'var(--accent-purple)' }} />
            <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Make public (visible on Home feed)
            </span>
          </label>
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 24 }}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            <FiPlus /> {loading ? 'Adding…' : 'Add Resource'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddResourceModal;
