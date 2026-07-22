import TaskStatusBadge from './TaskStatusBadge';
import { X, Trash2, Clock, CheckCircle2, AlertTriangle, ChevronRight } from 'lucide-react';

export default function TaskHistoryDrawer({ isOpen, onClose, tasks, onSelectTaskResult, onClearHistory }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity animate-fade-in"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl border-l border-slate-200 flex flex-col">
          {/* Header */}
          <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Task Queue History</h2>
                <p className="text-xs text-slate-500">Celery background jobs log</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* List Content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            {tasks.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                <div className="p-4 rounded-full bg-slate-100 text-slate-400">
                  <Clock className="h-8 w-8" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-700">No Queue History</p>
                  <p className="text-xs text-slate-400 mt-1 max-w-xs">
                    Task requests sent via Celery queue will appear here.
                  </p>
                </div>
              </div>
            ) : (
              tasks.map((task) => (
                <div
                  key={task.task_id}
                  onClick={() => task.result && onSelectTaskResult && onSelectTaskResult(task.result)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer group ${
                    task.result
                      ? 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-md'
                      : 'bg-slate-50/70 border-slate-200/80 opacity-80'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                      {task.task_id}
                    </span>
                    <TaskStatusBadge status={task.status} size="small" />
                  </div>

                  <div className="text-xs text-slate-600 space-y-1">
                    <p className="font-semibold text-slate-800">
                      {task.payload?.sqft_living || '---'} sqft • {task.payload?.bedrooms || '---'} Beds • {task.payload?.bathrooms || '---'} Baths
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                      <span>{new Date(task.created_at).toLocaleTimeString()}</span>
                      {task.result?.predicted_price && (
                        <span className="font-bold text-emerald-600 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                          ${task.result.predicted_price.toLocaleString()}
                          <ChevronRight className="h-3 w-3" />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {tasks.length > 0 && (
            <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium">
                Total Jobs: <strong>{tasks.length}</strong>
              </span>

              <button
                type="button"
                onClick={onClearHistory}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-rose-600 hover:bg-rose-50 border border-rose-200 transition-all cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear History
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
