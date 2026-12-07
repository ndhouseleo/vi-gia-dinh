// Bộ biểu tượng nét mảnh dùng chung toàn app (thay cho emoji).
const P = {
  food: 'M4 11h16a8 8 0 0 1-16 0Z M9 7.5c0-1.2 1-1.5 1-2.7 M13.5 7.5c0-1.2 1-1.5 1-2.7',
  bolt: 'M13 2 4.5 13.5h6.5L10 22l9-12h-6.5L13 2Z',
  wifi: 'M2 8.5a15 15 0 0 1 20 0 M5 12a10 10 0 0 1 14 0 M8.5 15.5a5 5 0 0 1 7 0 M12 19.2v.1',
  car: 'M5 17h14v-5l-2-5H7l-2 5v5Z M5 12h14 M7.5 17v2.5 M16.5 17v2.5 M8 14.5h.01 M16 14.5h.01',
  school: 'M2.5 8 12 4l9.5 4L12 12 2.5 8Z M6.5 10v5c0 1.5 2.5 3 5.5 3s5.5-1.5 5.5-3v-5 M21.5 8v6',
  health: 'M20.8 8.6a5 5 0 0 0-8.8-3.2A5 5 0 0 0 3.2 8.6c0 5.4 8.8 11.4 8.8 11.4s8.8-6 8.8-11.4Z M5 12h3.5l2-3 3 6 2-3H19',
  home: 'M3 11 12 4l9 7 M5.5 9.5V20h13V9.5 M10 20v-5.5h4V20',
  bag: 'M5 8h14l-1 13H6L5 8Z M9 8V6a3 3 0 0 1 6 0v2',
  gift: 'M3.5 9h17v4h-17z M5 13v8h14v-8 M12 9v12 M12 9c-1-2.5-3-4.5-4.6-3.6C5.9 6.3 8 9 12 9Zm0 0c1-2.5 3-4.5 4.6-3.6C18.1 6.3 16 9 12 9Z',
  card: 'M3 6h18v12H3z M3 10h18 M7 14.5h4',
  shield: 'M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z M9 12l2 2 4-4',
  ticket: 'M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4V7Z M14.5 7v10',
  box: 'M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9Z M3 7.5 12 12l9-4.5 M12 12v9',
  briefcase: 'M3 7h18v12H3z M8.5 7V5h7v2 M3 12.5h18',
  store: 'M4 9h16l-1.2-5H5.2L4 9Z M5 9v11h14V9 M10 20v-5h4v5',
  trophy: 'M8 4h8v5a4 4 0 0 1-8 0V4Z M8 6H5a3 3 0 0 0 3 4 M16 6h3a3 3 0 0 1-3 4 M12 13v4 M9 20.5h6',
  envelope: 'M5.5 3h13v18h-13z M5.5 8l6.5 4 6.5-4 M12 15.5v.1',
  swap: 'M6 8h12l-3.5-3.5 M18 16H6l3.5 3.5',
  coin: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M14.5 9.2c-.5-1-1.4-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5 1 2.5 2.1-1 2-2.5 2c-1.2 0-2.2-.6-2.6-1.5 M12 6.2v1.5 M12 16.3v1.5',
  tag: 'M3 12.5V3.5h9l9 9-9 9-9-9Z M7.5 7.5h.01',
  list: 'M8.5 6.5H20 M8.5 12H20 M8.5 17.5H20 M4.5 6.5h.01 M4.5 12h.01 M4.5 17.5h.01',
  chart: 'M4 20V11 M10 20V5 M16 20v-6 M2 20.5h20',
  users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M2 21c0-4 3-6 7-6s7 2 7 6 M16 3.6a4 4 0 0 1 0 7.4 M18.5 15.3c2.2.7 3.5 2.7 3.5 5.7',
  scan: 'M3 8V5a2 2 0 0 1 2-2h3 M16 3h3a2 2 0 0 1 2 2v3 M21 16v3a2 2 0 0 1-2 2h-3 M8 21H5a2 2 0 0 1-2-2v-3 M7 9h10 M7 12h10 M7 15h6',
  plus: 'M12 5v14 M5 12h14',
  minus: 'M5 12h14',
  receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2V3Z M9 8h6 M9 12h6',
  key: 'M15 3a6 6 0 0 0-5.6 8.2L3 17.6V21h3.4l1-1v-2h2v-2h2l1.2-1.2A6 6 0 1 0 15 3Z M16.5 7.5h.01',
  sparkle: 'M12 3l1.9 5.6L19.5 10.5 13.9 12.4 12 18l-1.9-5.6L4.5 10.5l5.6-1.9L12 3Z',
  wallet: 'M3.5 7.5h15a2.5 2.5 0 0 1 2.5 2.5v8a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2V7.5Z M3.5 7.5 15 4.5v3 M16.5 13.5h2',
  close: 'M6 6l12 12 M18 6 6 18',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z M20.5 20.5 16 16',
  copy: 'M9 9h11v11H9z M5 15H4V4h11v1',
};

export default function Icon({ name, size = 22, stroke = 1.6, className = '' }) {
  const d = P[name] || P.box;
  return (
    <svg className={'ic ' + className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {d.split(' M').map((seg, i) => <path key={i} d={(i ? 'M' : '') + seg} />)}
    </svg>
  );
}
