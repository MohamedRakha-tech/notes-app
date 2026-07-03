import React, { forwardRef } from 'react';

export const Textarea = forwardRef(({ label, error, className = '', rows = 4, ...props }, ref) => {
  return (
    <div className="form-group">
      {label && <label className="form-label">{label}</label>}
      <textarea
        ref={ref}
        rows={rows}
        className={`form-control ${error ? 'form-control-error' : ''} ${className}`}
        style={error ? { borderColor: 'var(--danger)' } : {}}
        {...props}
      />
      {error && <span className="form-error">{error.message || error}</span>}
    </div>
  );
});

Textarea.displayName = 'Textarea';
export default Textarea;
