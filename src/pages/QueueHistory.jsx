import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Clock, Layers, ArrowLeft, Trash2, Search, Filter, Cpu, ArrowUpRight, Sparkles, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';
import TaskStatusBadge from '../components/TaskStatusBadge';
import { useTaskPoller } from '../hooks/useTaskPoller';

export function QueueHistoryPage() {
  const navigate = useNavigate();
  const { taskHistory, clearHistory, refreshHistory } = useTaskPoller(1500);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'SUCCESS' | 'PROCESSING' | 'FAILURE'

  // Filter tasks based on search and status filter
  const filteredTasks = taskHistory.filter((task) => {
    const matchesSearch =
      task.task_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (task.payload?.sqft_living && String(task.payload.sqft_living).includes(searchQuery));
    
    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'SUCCESS' && task.status === 'SUCCESS') ||
      (statusFilter === 'PROCESSING' && (task.status === 'PROCESSING' || task.status === 'QUEUED' || task.status === 'PENDING')) ||
      (statusFilter === 'FAILURE' && task.status === 'FAILURE');

    return matchesSearch && matchesStatus;
  });

  const viewLabels = ['Poor', 'Fair', 'Average', 'Good', 'Excellent'];

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      {/* Navigation Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors mb-2 group"
          >
            <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-1 transition-transform" />
            Back to Calculator
          </Link>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 shadow-xs">
              <Layers className="h-6 w-6" />
            </div>
            Celery Queue History Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Complete audit log of all asynchronous ML evaluation tasks dispatched to Redis broker.
          </p>
        </div>

        {taskHistory.length > 0 && (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={refreshHistory}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5 text-slate-500" />
              Refresh
            </button>
            <button
              type="button"
              onClick={clearHistory}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 hover:bg-rose-100 transition-all cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear History
            </button>
          </div>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Task ID or sqft..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
          />
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <span className="text-xs font-bold text-slate-400 mr-2 flex items-center gap-1 shrink-0">
            <Filter className="h-3.5 w-3.5" /> Filter:
          </span>
          {['ALL', 'SUCCESS', 'PROCESSING', 'FAILURE'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                statusFilter === status
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* History Grid */}
      {filteredTasks.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center flex flex-col items-center justify-center space-y-4">
          <div className="p-4 rounded-full bg-slate-100 text-slate-400">
            <Clock className="h-10 w-10" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800">No Queue History Found</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">
              {searchQuery || statusFilter !== 'ALL'
                ? 'No tasks match your filter criteria.'
                : 'Tasks submitted through the Redis & Celery queue will automatically be logged here.'}
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-all cursor-pointer shadow-md shadow-indigo-200"
          >
            <Sparkles className="h-4 w-4" />
            Dispatch New Task
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTasks.map((task) => {
            const sqft = task.payload?.sqft_living || task.result?.sqft_living || '---';
            const bedrooms = task.payload?.bedrooms || task.result?.bedrooms || '---';
            const bathrooms = task.payload?.bathrooms || task.result?.bathrooms || '---';
            const viewIndex = Number(task.payload?.view ?? task.result?.view ?? 0);
            const waterfront = Number(task.payload?.waterfront ?? task.result?.waterfront ?? 0);

            const estimatedPrice = task.result?.estimated_price || task.result?.predicted_price;

            return (
              <div
                key={task.task_id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-indigo-300 hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100">
                        <Cpu className="h-3.5 w-3.5 text-indigo-500" />
                        {task.task_id}
                      </span>
                      {task.is_mock && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-50 text-amber-700 font-semibold border border-amber-200">
                          Mock
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Dispatched: {new Date(task.created_at).toLocaleString()}
                    </p>
                  </div>

                  <TaskStatusBadge status={task.status} size="small" />
                </div>

                {/* Specs Pill List */}
                <div className="flex flex-wrap gap-2 text-xs font-semibold text-slate-600">
                  <span className="px-2.5 py-1 bg-slate-100 rounded-md border border-slate-200/60">
                    📐 {sqft} sqft
                  </span>
                  <span className="px-2.5 py-1 bg-slate-100 rounded-md border border-slate-200/60">
                    🛏️ {bedrooms} Beds
                  </span>
                  <span className="px-2.5 py-1 bg-slate-100 rounded-md border border-slate-200/60">
                    🚿 {bathrooms} Baths
                  </span>
                  <span className="px-2.5 py-1 bg-slate-100 rounded-md border border-slate-200/60">
                    👁️ {viewLabels[viewIndex] || 'Standard'}
                  </span>
                  {waterfront === 1 && (
                    <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-md border border-indigo-100">
                      🌊 Waterfront
                    </span>
                  )}
                </div>

                {/* Result Footer */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                      Valuation Result
                    </span>
                    {estimatedPrice ? (
                      <span className="text-lg font-black text-slate-900">
                        ${Number(estimatedPrice).toLocaleString()}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400 italic">Processing / Queued</span>
                    )}
                  </div>

                  {estimatedPrice && (
                    <button
                      type="button"
                      onClick={() => navigate('/')}
                      className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors group-hover:translate-x-0.5 cursor-pointer"
                    >
                      View in Predictor
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
