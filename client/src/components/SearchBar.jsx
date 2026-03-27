import { useState, useCallback } from 'react';
import { FiSearch, FiX } from 'react-icons/fi';

const SearchBar = ({ onSearch, placeholder = 'Search...', style }) => {
  const [value, setValue] = useState('');

  const handleChange = useCallback((e) => {
    const v = e.target.value;
    setValue(v);
    onSearch(v);
  }, [onSearch]);

  const clear = () => {
    setValue('');
    onSearch('');
  };

  return (
    <div style={{ position: 'relative', ...style }}>
      <FiSearch style={{
        position: 'absolute', left: 14, top: '50%',
        transform: 'translateY(-50%)',
        color: 'var(--text-muted)', pointerEvents: 'none',
        fontSize: 16,
      }} />
      <input
        className="input-field"
        style={{ paddingLeft: 42, paddingRight: value ? 40 : 14 }}
        placeholder={placeholder}
        value={value}
        onChange={handleChange}
      />
      {value && (
        <button onClick={clear} style={{
          position: 'absolute', right: 12, top: '50%',
          transform: 'translateY(-50%)',
          color: 'var(--text-muted)',
          display: 'flex', alignItems: 'center',
          padding: 2,
          borderRadius: 4,
          transition: 'color 0.15s',
        }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
        >
          <FiX size={16} />
        </button>
      )}
    </div>
  );
};

export default SearchBar;
