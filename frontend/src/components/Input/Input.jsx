import React, { forwardRef } from 'react';

export const Input = forwardRef(({ label, error, type = 'text', className = '', ...props }, ref) => {
  return (
    <div className="form-group">
      {label && <label className="form-label">{label}</label>}
      <input
        ref={ref}
        type={type}
        className={`form-control ${error ? 'form-control-error' : ''} ${className}`}
        style={error ? { borderColor: 'var(--danger)' } : {}}
        {...props}
      />
      {error && <span className="form-error">{error.message || error}</span>}
    </div>
  );
});

Input.displayName = 'Input';
export default Input;
