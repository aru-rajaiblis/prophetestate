import { Clock, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function TaskStatusBadge({ status, size = 'normal' }) {
  const isSmall = size === 'small';

  switch (status) {
    case 'QUEUED':
    case 'PENDING':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-bold rounded-full border bg-amber-50 text-amber-700 border-amber-200 animate-pulse ${
            isSmall ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-xs'
          }`}
        >
          <Clock className={isSmall ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
          <span>Queued in Redis</span>
        </span>
      );

    case 'STARTED':
    case 'PROCESSING':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-bold rounded-full border bg-blue-50 text-blue-700 border-blue-200 ${
            isSmall ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-xs'
          }`}
        >
          <Loader2 className={`animate-spin ${isSmall ? 'h-3 w-3' : 'h-3.5 w-3.5'}`} />
          <span>Celery Worker Processing</span>
        </span>
      );

    case 'SUCCESS':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-bold rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200 ${
            isSmall ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-xs'
          }`}
        >
          <CheckCircle2 className={isSmall ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
          <span>Completed</span>
        </span>
      );

    case 'FAILURE':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-bold rounded-full border bg-rose-50 text-rose-700 border-rose-200 ${
            isSmall ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-xs'
          }`}
        >
          <AlertTriangle className={isSmall ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
          <span>Worker Error</span>
        </span>
      );

    default:
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-semibold rounded-full bg-slate-100 text-slate-600 border border-slate-200">
          {status}
        </span>
      );
  }
}
