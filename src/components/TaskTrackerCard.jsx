import TaskStatusBadge from './TaskStatusBadge';
import { Cpu, ArrowRight, XCircle, RotateCcw } from 'lucide-react';

export default function TaskTrackerCard({ task, onViewResult, onDismiss, onRetry }) {
  if (!task) return null;

  const isCompleted = task.status === 'SUCCESS';
  const isFailed = task.status === 'FAILURE';
  const progress = task.progress || 0;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono text-[11px] font-bold border border-slate-200">
              <Cpu className="h-3 w-3 text-slate-500" />
              {task.task_id}
            </span>
            {task.is_mock && (
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-50 text-amber-700 font-semibold border border-amber-200">
                Mock Engine
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 tabular-nums">
            Target: {task.payload?.sqft_living || '---'} sqft • {task.payload?.bedrooms || '---'} Beds • {task.payload?.bathrooms || '---'} Baths
          </p>
        </div>

        <TaskStatusBadge status={task.status} />
      </div>

      {/* Animated Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
          <span>Processing Pipeline</span>
          <span className="tabular-nums">{progress}%</span>
        </div>
        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200/60">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isFailed
                ? 'bg-rose-500'
                : isCompleted
                ? 'bg-emerald-500'
                : 'bg-blue-600 animate-pulse'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
        <span className="text-[11px] text-slate-400">
          {isCompleted ? 'Finished successfully' : isFailed ? 'Failed during inference' : 'Queued via Redis Broker'}
        </span>

        <div className="flex items-center gap-2">
          {isFailed && onRetry && (
            <button
              type="button"
              onClick={() => onRetry(task)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Retry Task
            </button>
          )}

          {isCompleted && onViewResult && (
            <button
              type="button"
              onClick={() => onViewResult(task.result)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors cursor-pointer"
            >
              View Result
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}

          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              title="Close tracker"
            >
              <XCircle className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
