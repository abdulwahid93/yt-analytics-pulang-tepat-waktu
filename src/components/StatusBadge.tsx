import type { DecisionStatus, Pilar } from '../types';

export function StatusBadge({ status }: { status: DecisionStatus }) {
  const styles: Record<DecisionStatus, string> = {
    'DOUBLE DOWN': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'FIX PACKAGING': 'bg-amber-100 text-amber-800 border-amber-200',
    'FIX HOOK': 'bg-orange-100 text-orange-800 border-orange-200',
    'EVALUASI IDE': 'bg-rose-100 text-rose-800 border-rose-200',
  };

  const icons: Record<DecisionStatus, string> = {
    'DOUBLE DOWN': '🏆',
    'FIX PACKAGING': '🔧',
    'FIX HOOK': '✂️',
    'EVALUASI IDE': '🛑',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${styles[status]}`}
    >
      <span>{icons[status]}</span>
      {status}
    </span>
  );
}

export function PilarBadge({ pilar }: { pilar: Pilar }) {
  const styles: Record<Pilar, string> = {
    AI: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Excel: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Karier: 'bg-sky-50 text-sky-700 border-sky-200',
    Eksperimen: 'bg-orange-50 text-orange-700 border-orange-200',
    Tools: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${styles[pilar]}`}
    >
      {pilar}
    </span>
  );
}
