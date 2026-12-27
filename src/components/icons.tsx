// Duotone SVG icon set (original paths, stroke + soft fill).
const P: Record<string, React.ReactNode> = {
  home: <><path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z" fill="currentColor" opacity=".25"/><path d="M10 21v-6h4v6z" fill="currentColor" opacity=".55"/><path d="M4 11l8-7 8 7M6 9.5V20h4v-6h4v6h4V9.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></>,
  chat: <><path d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4z" fill="currentColor" opacity=".25"/><path d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4V5z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><circle cx="8.5" cy="9.5" r="1.3" fill="currentColor"/><circle cx="12.5" cy="9.5" r="1.3" fill="currentColor"/><circle cx="16.5" cy="9.5" r="1.3" fill="currentColor"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="3" fill="currentColor" opacity=".25"/><rect x="3" y="5" width="18" height="16" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><circle cx="8" cy="14.6" r="1.25" fill="currentColor" opacity=".55"/><circle cx="12" cy="14.6" r="1.25" fill="currentColor"/><circle cx="16" cy="14.6" r="1.25" fill="currentColor" opacity=".55"/><circle cx="8" cy="18" r="1.25" fill="currentColor" opacity=".4"/><circle cx="12" cy="18" r="1.25" fill="currentColor" opacity=".4"/></>,
  notice: <><path d="M4 10v4l12 5V5z" fill="currentColor" opacity=".3"/><path d="M4 10v4l12 5V5L4 10zM7 14.5V19a2 2 0 0 0 4 0v-3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><path d="M19 9a4 4 0 0 1 0 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></>,
  book: <><path d="M5 4h13v16H5z" fill="currentColor" opacity=".25"/><path d="M9 8h6M9 11.5h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" opacity=".65"/><path d="M5 4a2 2 0 0 1 2-2h11v18H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></>,
  grid: <><rect x="4" y="4" width="7" height="7" rx="2" fill="currentColor" opacity=".55"/><rect x="13" y="4" width="7" height="7" rx="2" fill="currentColor" opacity=".3"/><rect x="4" y="13" width="7" height="7" rx="2" fill="currentColor" opacity=".3"/><rect x="13" y="13" width="7" height="7" rx="2" fill="currentColor" opacity=".55"/></>,
  wallet: <><rect x="3" y="6" width="18" height="13" rx="3" fill="currentColor" opacity=".25"/><path d="M3 9.2h18v2.2H3z" fill="currentColor" opacity=".4"/><rect x="3" y="6" width="18" height="13" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="M3 10h18" stroke="currentColor" strokeWidth="1.8"/><circle cx="16.5" cy="14.5" r="1.6" fill="currentColor"/></>,
  exam: <><path d="M6 3h9l4 4v14H6z" fill="currentColor" opacity=".25"/><path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h6M9 16h6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"/></>,
  calc: <><rect x="5" y="3" width="14" height="18" rx="3" fill="currentColor" opacity=".25"/><rect x="5" y="3" width="14" height="18" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8"/><rect x="8" y="6" width="8" height="3.5" rx="1" fill="currentColor"/><circle cx="8.8" cy="13.5" r="1.2" fill="currentColor"/><circle cx="12" cy="13.5" r="1.2" fill="currentColor"/><circle cx="15.2" cy="13.5" r="1.2" fill="currentColor"/><circle cx="8.8" cy="17" r="1.2" fill="currentColor"/><circle cx="12" cy="17" r="1.2" fill="currentColor"/><circle cx="15.2" cy="17" r="1.2" fill="currentColor"/></>,
  folder: <><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="currentColor" opacity=".3"/><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></>,
  spark: <><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" fill="currentColor" opacity=".4"/><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" fill="currentColor"/></>,
  bell: <><path d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 3h-15z" fill="currentColor" opacity=".3"/><path d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 3h-15zM10 21a2.2 2.2 0 0 0 4 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></>,
  moon: <><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" fill="currentColor" opacity=".35"/><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></>,
  sun: <><circle cx="12" cy="12" r="4.5" fill="currentColor" opacity=".4"/><circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5 5l1.8 1.8M17.2 17.2L19 19M19 5l-1.8 1.8M6.8 17.2L5 19" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></>,
  user: <><circle cx="12" cy="8" r="4" fill="currentColor" opacity=".35"/><circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></>,
  form: <><rect x="5" y="3" width="14" height="18" rx="3" fill="currentColor" opacity=".25"/><rect x="5" y="3" width="14" height="18" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="M8.5 9l1.5 1.5L13 7.5M8.5 15l1.5 1.5 3-3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></>,
  card: <><rect x="3" y="5" width="18" height="14" rx="3" fill="currentColor" opacity=".25"/><rect x="3" y="5" width="18" height="14" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8"/><circle cx="8.5" cy="11" r="2" fill="currentColor"/><path d="M5.5 16.5a3.2 3.2 0 0 1 6 0M14.5 10h4M14.5 13.5h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" fill="none"/></>,
  result: <><circle cx="12" cy="10" r="6" fill="currentColor" opacity=".3"/><circle cx="12" cy="10" r="6" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="M9.5 10l2 2 3.5-3.5M8.5 15.5L7 21l5-2.5L17 21l-1.5-5.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"/></>,
  pen: <><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z" fill="currentColor" opacity=".3"/><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19zM14.5 6.5l3 3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></>,
  task: <><rect x="4" y="4" width="16" height="17" rx="3" fill="currentColor" opacity=".22"/><rect x="4" y="4" width="16" height="17" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="M8 10l1.6 1.6L13 8M8 16l1.6 1.6L13 14M15.5 10H17M15.5 16H17" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>,
  gift: <><rect x="4" y="10" width="16" height="4" fill="currentColor" opacity=".35"/><path d="M5 14v7h14v-7M12 10v11M12 10a3 3 0 1 1 3-3c0 2-3 3-3 3zM12 10a3 3 0 1 0-3-3c0 2 3 3 3 3z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></>,
  phone: <><path d="M5 4h4l1.5 5L8 11a13 13 0 0 0 5 5l2-2.5 5 1.5v4a2 2 0 0 1-2 2A17 17 0 0 1 3 6a2 2 0 0 1 2-2z" fill="currentColor" opacity=".3"/><path d="M5 4h4l1.5 5L8 11a13 13 0 0 0 5 5l2-2.5 5 1.5v4a2 2 0 0 1-2 2A17 17 0 0 1 3 6a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></>,
  search: <><circle cx="11" cy="11" r="7" fill="currentColor" opacity=".25"/><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="1.9"/><path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round"/></>,
  shield: <><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" fill="currentColor" opacity=".3"/><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6zM9 12l2.2 2.2L15.5 10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"/></>,
  building: <><rect x="5" y="8" width="14" height="13" fill="currentColor" opacity=".25"/><circle cx="8.6" cy="13" r="1.15" fill="currentColor"/><circle cx="15.4" cy="13" r="1.15" fill="currentColor"/><path d="M3 21h18M5 21V10l7-5 7 5v11M10 21v-5h4v5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></>,
  share: <><circle cx="6" cy="12" r="2.6" fill="currentColor" opacity=".5"/><circle cx="17" cy="5.5" r="2.6" fill="currentColor" opacity=".5"/><circle cx="17" cy="18.5" r="2.6" fill="currentColor" opacity=".5"/><path d="M8.3 10.8l6.4-4M8.3 13.2l6.4 4" stroke="currentColor" strokeWidth="1.8"/></>,
  download: <><path d="M4 16.5V19a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-2.5z" fill="currentColor" opacity=".35"/><path d="M12 3.5v10M7.5 9.5L12 14l4.5-4.5M4.5 17v2.5h15V17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></>,
  plus: <><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></>,
  check: <><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></>,
  x: <><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></>,
  back: <><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></>,
  chev: <><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></>,
  send: <><path d="M21 3L10 14M21 3l-7 18-3.5-7.5L3 10z" fill="currentColor" opacity=".35"/><path d="M21 3L10 14M21 3l-7 18-3.5-7.5L3 10z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></>,
  bookmark: <><path d="M7 4h10v17l-5-4-5 4z" fill="currentColor" opacity=".35"/><path d="M7 4h10v17l-5-4-5 4z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></>,
  cap: <><path d="M12 5L2.5 9.5 12 14l9.5-4.5z" fill="currentColor" opacity=".85"/><path d="M6.5 11.5V16c0 1.7 2.5 3 5.5 3s5.5-1.3 5.5-3v-4.5M21.5 9.5V15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></>,
  bolt: <><path d="M13 2L4.5 13.5H11L9.5 22 19 10h-6.5z" fill="currentColor" opacity=".75"/></>,
  gear: <><circle cx="12" cy="12" r="6.4" fill="currentColor" opacity=".22"/><circle cx="12" cy="12" r="3.2" fill="currentColor" opacity=".6"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></>,
  chip: <><rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" opacity=".4"/><rect x="7" y="7" width="10" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="M10 7V4M14 7V4M10 20v-3M14 20v-3M7 10H4M7 14H4M20 10h-3M20 14h-3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></>,
  bridge: <><path d="M2 17c3-6 6.5-9 10-9s7 3 10 9l-1.2 4H3.2z" fill="currentColor" opacity=".22"/><path d="M2 17c3-6 6.5-9 10-9s7 3 10 9M2 21h20M6 13.5V21M12 10v11M18 13.5V21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></>,
  flask: <><path d="M10 3h4M11 3v6l-5 9a2.4 2.4 0 0 0 2.1 3.6h7.8A2.4 2.4 0 0 0 18 18l-5-9V3" fill="currentColor" opacity=".25"/><path d="M10 3h4M11 3v6l-5 9a2.4 2.4 0 0 0 2.1 3.6h7.8A2.4 2.4 0 0 0 18 18l-5-9V3M8.5 15h7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></>,
  leaf: <><path d="M5 19C5 10 11 4.5 20 4c.5 9-4.5 15-13.5 15M5 19c2-5 5.5-8.5 10-10.5" fill="currentColor" opacity=".3"/><path d="M5 19C5 10 11 4.5 20 4c.5 9-4.5 15-13.5 15M5 19c2-5 5.5-8.5 10-10.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></>,
  fish: <><path d="M3 12c3-4.5 7-7 11-7 3.5 0 6 2 7 7-1 5-3.5 7-7 7-4 0-8-2.5-11-7z" fill="currentColor" opacity=".3"/><path d="M3 12c3-4.5 7-7 11-7 3.5 0 6 2 7 7-1 5-3.5 7-7 7-4 0-8-2.5-11-7z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><circle cx="8" cy="11" r="1.4" fill="currentColor"/></>,
  heart: <><path d="M12 20.5S4 15.5 4 9.8A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8c0 5.7-8 10.7-8 10.7z" fill="currentColor" opacity=".45"/><path d="M12 20.5S4 15.5 4 9.8A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8c0 5.7-8 10.7-8 10.7z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></>,
  clock: <><circle cx="12" cy="12" r="9" fill="currentColor" opacity=".22"/><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="M12 7v5l3.5 2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></>,
  pin: <><path d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z" fill="currentColor" opacity=".3"/><path d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z" fill="none" stroke="currentColor" strokeWidth="1.8"/><circle cx="12" cy="10.5" r="2.3" fill="currentColor"/></>,
  globe: <><circle cx="12" cy="12" r="9" fill="currentColor" opacity=".2"/><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="M3 12h18M12 3c2.7 2.6 4 5.7 4 9s-1.3 6.4-4 9c-2.7-2.6-4-5.7-4-9s1.3-6.4 4-9z" fill="none" stroke="currentColor" strokeWidth="1.6"/></>,
  users: <><circle cx="9" cy="8.5" r="3.5" fill="currentColor" opacity=".4"/><circle cx="16.8" cy="8.5" r="2.9" fill="currentColor" opacity=".3"/><path d="M3 20a6 6 0 0 1 12 0M16 5.6a3.5 3.5 0 0 1 0 5.9M17.5 14.6A6 6 0 0 1 21 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></>,
  flag: <><path d="M5 21V4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M5 4.5c4-2 7 2 12 0v8c-5 2-8-2-12 0z" fill="currentColor" opacity=".45"/></>,
  trash: <><path d="M6.5 7l1 13h9l1-13z" fill="currentColor" opacity=".28"/><path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v6M14 11v6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></>,
  edit: <><path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17z" fill="currentColor" opacity=".3"/><path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17zM14.5 7.5l3 3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></>,
};
export type IconName = keyof typeof P;
export function Icon({ name, size = 24, className }: { name: string; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className} style={{ flex: "none" }}>
      {P[name] ?? P.spark}
    </svg>
  );
}
/* Rich 3-stop duotone badge gradients (same 8 slots/order as before). */
export const GRADIENTS = [
  "linear-gradient(140deg,#2dd4a8 0%,#0ea47a 48%,#065f46 100%)",
  "linear-gradient(140deg,#fcd34d 0%,#f59e0b 48%,#c2410c 100%)",
  "linear-gradient(140deg,#a5b4fc 0%,#6366f1 48%,#312e81 100%)",
  "linear-gradient(140deg,#f9a8d4 0%,#ec4899 48%,#9d174d 100%)",
  "linear-gradient(140deg,#7dd3fc 0%,#0ea5e9 48%,#075985 100%)",
  "linear-gradient(140deg,#c4b5fd 0%,#8b5cf6 48%,#5b21b6 100%)",
  "linear-gradient(140deg,#5eead4 0%,#14b8a6 48%,#115e59 100%)",
  "linear-gradient(140deg,#fda4af 0%,#f43f5e 48%,#9f1239 100%)",
];
const GLOW = ["rgba(14,164,122,.55)","rgba(245,158,11,.55)","rgba(99,102,241,.55)","rgba(236,72,153,.5)",
  "rgba(14,165,233,.55)","rgba(139,92,246,.55)","rgba(20,184,166,.55)","rgba(244,63,94,.5)"];
export function IconBadge({ name, i = 0, size = 54 }: { name: string; i?: number; size?: number }) {
  const k = ((i % GRADIENTS.length) + GRADIENTS.length) % GRADIENTS.length;
  return (
    <span className="icon-badge" style={{
      background: GRADIENTS[k], width: size, height: size,
      borderRadius: Math.max(12, Math.round(size * 0.32)),
      boxShadow: `0 12px 22px -8px ${GLOW[k]}, inset 0 1px 0 rgba(255,255,255,.45), inset 0 -8px 14px rgba(0,0,0,.18)`,
    }}>
      <Icon name={name} size={Math.round(size * 0.52)} />
    </span>
  );
}
