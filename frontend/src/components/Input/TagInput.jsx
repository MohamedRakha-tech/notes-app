import React, { useState } from 'react';
import './TagInput.css';

export const TagInput = ({ label, tags = [], onChange, placeholder = 'Add tag and press Enter...' }) => {
  const [input, setInput] = useState('');

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = input.trim().toLowerCase();
      
      if (val && !tags.includes(val)) {
        const newTags = [...tags, val];
        onChange(newTags);
        setInput('');
      }
    }
  };

  const removeTag = (indexToRemove) => {
    const newTags = tags.filter((_, index) => index !== indexToRemove);
    onChange(newTags);
  };

  return (
    <div className="form-group">
      {label && <label className="form-label">{label}</label>}
      <div className="tag-input-container form-control">
        <ul className="tag-list">
          {tags.map((tag, index) => (
            <li key={index} className="tag-item badge badge-personal">
              <span>{tag}</span>
              <button type="button" className="tag-remove-btn" onClick={() => removeTag(index)}>
                &times;
              </button>
            </li>
          ))}
        </ul>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={tags.length === 0 ? placeholder : ''}
          className="tag-text-input"
        />
      </div>
    </div>
  );
};

export default TagInput;
