import { getPriorityMeta } from '@/types/meeting';
export default function PriorityBadge({ priority }) {
  const meta = getPriorityMeta(priority);
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${meta.className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}