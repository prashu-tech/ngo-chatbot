'use client';

export const Button = ({ 
  children, 
  onClick, 
  disabled = false, 
  variant = 'primary',
  className = '',
  ...props 
}) => {
  const baseStyles = 'px-4 py-2 font-semibold rounded-lg transition-all active:scale-95';
  
  const variants = {
    primary: 'bg-gradient-to-r from-purple-600 to-orange-500 text-white hover:shadow-lg disabled:opacity-50',
    secondary: 'bg-white text-gray-900 border-2 border-gray-300 hover:border-purple-500',
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
