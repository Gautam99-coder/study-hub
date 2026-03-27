import { useState, useEffect } from 'react';
import api from '../api/axios';
import GroupCard from '../components/GroupCard';
import SearchBar from '../components/SearchBar';
import { FiFilter } from 'react-icons/fi';
import { SEMESTERS } from '../utils/constants';

const GroupList = () => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [search, setSearch] = useState('');
  const [semester, setSemester] = useState('');
  const [streamCategory, setStreamCategory] = useState('');
  const [subCategory, setSubCategory] = useState('');
  const [categories, setCategories] = useState([]);
  
  useEffect(() => {
    api.get('/categories').then(res => setCategories(res.data)).catch(console.error);
  }, []);

  useEffect(() => {
    const fetchGroups = async () => {
      setLoading(true);
      try {
        const query = new URLSearchParams();
        if (search) query.append('search', search);
        if (semester) query.append('semester', semester);
        if (streamCategory) query.append('streamCategory', streamCategory);
        if (subCategory) query.append('subCategory', subCategory);
        
        const { data } = await api.get(`/groups?${query.toString()}`);
        setGroups(data);
      } catch (err) {
        console.error('Failed to load groups');
      } finally {
        setLoading(false);
      }
    };
    
    // debounce fetching
    const t = setTimeout(fetchGroups, 300);
    return () => clearTimeout(t);
  }, [search, semester, streamCategory, subCategory]);

  return (
    <div className="page">
      <div className="container">
        <header className="page-header">
          <h1 className="page-title">Explore Groups</h1>
          <p className="page-subtitle">Find public study groups to join and collaborate.</p>
        </header>

        {/* Filters Bar */}
        <div className="glass-card" style={{ padding: 16, marginBottom: 32, display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: 250 }}>
            <SearchBar onSearch={setSearch} placeholder="Search groups by name..." />
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <FiFilter style={{ color: 'var(--text-muted)' }} />

            <select 
              className="input-field" 
              style={{ padding: '10px 14px', flex: 1, minWidth: 160 }}
              value={streamCategory} 
              onChange={e => { setStreamCategory(e.target.value); setSubCategory(''); }}
            >
              <option value="">All Categories</option>
              {categories.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
            </select>

            <select 
              className="input-field" 
              style={{ padding: '10px 14px', flex: 1, minWidth: 160 }}
              value={subCategory} 
              onChange={e => setSubCategory(e.target.value)}
              disabled={!streamCategory}
            >
              <option value="">All Sub-Categories</option>
              {streamCategory && categories.find(c => c.name === streamCategory)?.subCategories.map(s => <option key={s} value={s}>{s}</option>)}
            </select>

            <select 
              className="input-field" 
              style={{ padding: '10px 14px', flex: 1, minWidth: 140 }}
              value={semester} 
              onChange={e => setSemester(e.target.value)}
            >
              <option value="">All Semesters</option>
              {SEMESTERS.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : groups.length > 0 ? (
          <div className="grid-2">
            {groups.map(g => <GroupCard key={g._id} group={g} />)}
          </div>
        ) : (
          <div className="empty-state">
            <h3 style={{ fontSize: '1.2rem', color: 'var(--text-primary)' }}>No groups found</h3>
            <p>Try adjusting your search or filters.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default GroupList;
