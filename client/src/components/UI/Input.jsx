'use client';

export const Input = ({ 
  value, 
  onChange, 
  placeholder, 
  disabled = false,
  className = '',
  ...props 
}) => {
  return (
    <input
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      className={`px-4 py-3 border border-gray-300 rounded-full outline-none focus:ring-2 focus:ring-purple-500 disabled:bg-gray-100 disabled:opacity-50 transition-all ${className}`}
      {...props}
    />
  );
};
