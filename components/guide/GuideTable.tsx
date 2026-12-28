'use client';

import React from 'react';
import { useLanguage } from '@/components/LanguageContext';

interface GuideTableProps {
  headers: string[];
  rows: (React.ReactNode[])[];
}

export const GuideTable: React.FC<GuideTableProps> = ({ headers, rows }) => {
  const { t } = useLanguage();

  return (
    // Focusable so keyboard users can scroll it sideways on small screens.
    <div role="region" aria-label={`${t('Table')}: ${headers.map((h) => t(h)).join(', ')}`} tabIndex={0} className="table-scroll overflow-x-auto my-5 border border-[#DDE5F5] rounded-md bg-white shadow-xs">
      <table className="w-full border-collapse min-w-[480px] text-xs sm:text-[13px] leading-relaxed">
        <thead>
          <tr className="bg-[#EAF2FF] border-b border-[#DDE5F5]">
            {headers.map((h, i) => (
              <th
                key={i}
                scope="col"
                className="p-3.5 sm:p-4 text-left font-semibold text-[#0B1F6B] align-top"
              >
                {typeof h === 'string' ? t(h) : h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rIndex) => (
            <tr
              key={rIndex}
              className="border-b border-[#EAF2FF] last:border-b-0 hover:bg-[#F9FBFF] transition-colors"
            >
              {row.map((cell, cIndex) => (
                <td
                  key={cIndex}
                  className="p-3.5 sm:p-4 text-left align-top text-[#1E2A4A]"
                >
                  {typeof cell === 'string' ? t(cell) : cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
