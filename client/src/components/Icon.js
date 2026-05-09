import React from 'react';

const icons = {
  activity: 'M4 12h4l2-7 4 14 2-7h4',
  calendar: 'M7 3v3M17 3v3M4.5 8.5h15M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z',
  check: 'm5 12 4 4L19 6',
  clipboard: 'M9 5h6M9 4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V6H9V4.5ZM7 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-1',
  dashboard: 'M4 5a1 1 0 0 1 1-1h5v7H4V5ZM14 4h5a1 1 0 0 1 1 1v3h-6V4ZM14 12h6v7a1 1 0 0 1-1 1h-5v-8ZM4 15h6v5H5a1 1 0 0 1-1-1v-4Z',
  doctor: 'M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 21a7.5 7.5 0 0 1 15 0M9 17v4M15 17v4M12 18v-2',
  heart: 'M20.5 8.5c0 5.2-8.5 10-8.5 10s-8.5-4.8-8.5-10A4.5 4.5 0 0 1 12 5.7a4.5 4.5 0 0 1 8.5 2.8Z',
  menu: 'M4 7h16M4 12h16M4 17h16',
  search: 'M11 19a8 8 0 1 1 5.66-13.66A8 8 0 0 1 11 19ZM21 21l-4.35-4.35',
  star: 'm12 3 2.7 5.47 6.03.88-4.36 4.25 1.03 6-5.4-2.84-5.4 2.84 1.03-6-4.36-4.25 6.03-.88L12 3Z',
  users: 'M16 20a4 4 0 0 0-8 0M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 20a3.5 3.5 0 0 0-5-3.15M2 20a3.5 3.5 0 0 1 5-3.15',
  x: 'M6 6l12 12M18 6 6 18',
};

export default function Icon({ name, size = 20, className = '' }) {
  return (
    <svg className={`icon ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={icons[name] || icons.activity} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
