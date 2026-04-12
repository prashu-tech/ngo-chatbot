'use client';

export const Select = ({ 
  value, 
  onChange, 
  options,
  className = '',
  ...props 
}) => {
  return (
    <select
      value={value}
      onChange={onChange}
      className={`px-4 py-2 rounded-full border-2 border-white bg-white text-purple-600 font-semibold cursor-pointer hover:shadow-lg transition-all ${className}`}
      {...props}
    >
      {options.map(option => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
};
