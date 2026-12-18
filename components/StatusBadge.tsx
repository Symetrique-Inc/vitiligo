import React from 'react';

/** Small status pill for sections that are not live yet, e.g. "Coming soon". */
export const StatusBadge: React.FC<{ label: string; className?: string }> = ({ label, className = '' }) => (
  <span
    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold text-[#B34F18] bg-[#FFF3E8] ml-1.5 align-middle ${className}`}
  >
    {label}
  </span>
);
