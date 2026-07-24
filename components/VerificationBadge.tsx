export default function VerificationBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 font-black text-blue-700 ${compact ? "px-2 py-1 text-[10px]" : "px-3 py-1.5 text-xs"}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true" className={compact ? "h-3 w-3" : "h-4 w-4"} fill="none" stroke="currentColor" strokeWidth="2.2"><path d="m9 12 2 2 4-4" strokeLinecap="round" strokeLinejoin="round"/><path d="M12 3 9.5 5 6.3 4.7 5.8 8 3 10l1.6 3L4 16.3l3.3.5L9 20l3-1.5 3 1.5 1.7-3.2 3.3-.5-.6-3.3L21 10l-2.8-2-.5-3.3-3.2.3L12 3Z" strokeLinejoin="round"/></svg>
      {compact ? "Terverifikasi" : "Mahasiswa Terverifikasi"}
    </span>
  );
}
