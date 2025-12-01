import React from 'react';
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { variant?: 'primary'|'secondary'|'outline'|'ghost'|'danger'; size?: 'sm'|'md'|'lg'; fullWidth?: boolean; }
export const Button: React.FC<ButtonProps> = ({ children, variant='primary', size='md', fullWidth=false, className='', ...props }) => {
  const base="rounded-full font-bold transition-all duration-200 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 shadow-md";
  const sz={sm:"px-4 py-2 text-sm",md:"px-6 py-3",lg:"px-8 py-4 text-lg"};
  const varS={primary:"bg-teal-500 hover:bg-teal-400 text-white",secondary:"bg-slate-900 text-white",outline:"border-2 border-slate-200 hover:border-teal-500 hover:text-teal-600 bg-white text-slate-600",ghost:"text-slate-500 hover:text-teal-600",danger:"bg-red-50 text-red-600"};
  return <button className={`${base} ${sz[size]} ${varS[variant]} ${fullWidth?'w-full':''} ${className}`} {...props}>{children}</button>;
};