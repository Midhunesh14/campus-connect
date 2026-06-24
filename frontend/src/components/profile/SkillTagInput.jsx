import { useState, useEffect, useRef } from 'react';
import { skillsApi } from '../../lib/api';

export default function SkillTagInput({ value = [], onChange, max = 10 }) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!query) { setSuggestions([]); return; }
    const timer = setTimeout(async () => {
      try {
        const { skills } = await skillsApi.list(query);
        setSuggestions(skills.filter(s => !value.includes(s.name)));
      } catch {}
    }, 250);
    return () => clearTimeout(timer);
  }, [query, value]);

  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const addSkill = (skill) => {
    if (value.length >= max) return;
    if (!value.includes(skill)) onChange([...value, skill]);
    setQuery('');
    setSuggestions([]);
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const removeSkill = (skill) => onChange(value.filter(s => s !== skill));

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && query.trim()) {
      e.preventDefault();
      addSkill(query.trim());
    }
    if (e.key === 'Backspace' && !query && value.length > 0) {
      removeSkill(value[value.length - 1]);
    }
  };

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      <div
        style={{
          display: 'flex', flexWrap: 'wrap', gap: 6,
          padding: '8px 12px', border: '1.5px solid var(--border)',
          borderRadius: 'var(--radius-md)', background: 'var(--cream)',
          cursor: 'text', minHeight: 44
        }}
        onClick={() => inputRef.current?.focus()}
      >
        {value.map(skill => (
          <span key={skill} className="skill-tag" style={{ cursor: 'default' }}>
            {skill}
            <button
              onClick={(e) => { e.stopPropagation(); removeSkill(skill); }}
              style={{ background: 'none', border: 'none', cursor: 'pointer',
                       color: 'var(--terracotta)', padding: 0, lineHeight: 1, fontSize: 14 }}
            >×</button>
          </span>
        ))}
        {value.length < max && (
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setShowSuggestions(true); }}
            onKeyDown={handleKeyDown}
            onFocus={() => setShowSuggestions(true)}
            placeholder={value.length === 0 ? 'Type a skill and press Enter…' : ''}
            style={{
              border: 'none', outline: 'none', background: 'transparent',
              font: 'inherit', fontSize: '0.875rem', minWidth: 140, flex: 1,
              color: 'var(--ink)'
            }}
          />
        )}
      </div>

      {showSuggestions && suggestions.length > 0 && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 50,
          background: 'var(--cream)', border: '1.5px solid var(--border)',
          borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-warm)',
          marginTop: 4, overflow: 'hidden', maxHeight: 200, overflowY: 'auto'
        }}>
          {suggestions.map(s => (
            <div
              key={s.id}
              onClick={() => addSkill(s.name)}
              style={{
                padding: '9px 16px', cursor: 'pointer', fontSize: '0.875rem',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                transition: 'background 0.1s'
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--terracotta-bg)'}
              onMouseLeave={e => e.currentTarget.style.background = ''}
            >
              <span>{s.name}</span>
              {s.category && <span style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>{s.category}</span>}
            </div>
          ))}
        </div>
      )}
      <p className="form-hint" style={{ marginTop: 6 }}>
        Press Enter to add a custom skill · {value.length}/{max} skills
      </p>
    </div>
  );
}