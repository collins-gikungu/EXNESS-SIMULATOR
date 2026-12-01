const styles: Record<string, string> = {
  active: 'bg-green-100 text-green-800',
  suspended: 'bg-amber-100 text-amber-800',
  archived: 'bg-slate-200 text-slate-600',
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${styles[status] ?? styles.archived}`}>{status}</span>;
}
