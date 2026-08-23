import React from 'react';

interface OrangeIconProps {
  className?: string;
  style?: React.CSSProperties;
}

export const OrangeIcon: React.FC<OrangeIconProps> = ({ className, style }) => (
  <svg 
    width="32" 
    height="32" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
    style={{ color: '#f97316', ...style }}
  >
    <circle cx="12" cy="13" r="8" fill="#ffedd5" stroke="#ea580c" strokeWidth="2"/>
    <path d="M12 2C12 2 12 5 9 5" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round"/>
    <path d="M12 2C12 2 13 4.5 16 4" stroke="#15803d" strokeWidth="2" strokeLinecap="round"/>
    <circle cx="9" cy="11" r="0.75" fill="#c2410c"/>
    <circle cx="14" cy="12" r="0.75" fill="#c2410c"/>
    <circle cx="11" cy="15" r="0.75" fill="#c2410c"/>
    <circle cx="15" cy="15" r="0.75" fill="#c2410c"/>
  </svg>
);
