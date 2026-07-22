import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Info, Check, Plus, Minus, Ruler, Waves, Layers } from 'lucide-react';
import ViewRating from '../components/ViewRating';
import PredictionResult from '../components/PredictionResult';
import TaskTrackerCard from '../components/TaskTrackerCard';
import { createAsyncTask } from '../api/taskApi';
import { useTaskPoller } from '../hooks/useTaskPoller';

export default function PricePredictor() {
  const [formData, setFormData] = useState({
    sqft_living: '',
    bedrooms: 3,
    bathrooms: 2.5,
    view: 2,
    waterfront: 0,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Celery Poller Hook
  const {
    activeTask,
    setActiveTask,
    taskHistory,
    startPolling,
  } = useTaskPoller(1500);

  // Handle Steppers
  const adjustBedrooms = (amount) => {
    setFormData((prev) => {
      const nextVal = prev.bedrooms + amount;
      if (nextVal >= 1 && nextVal <= 8) {
        return { ...prev, bedrooms: nextVal };
      }
      return prev;
    });
  };

  const adjustBathrooms = (amount) => {
    setFormData((prev) => {
      const nextVal = prev.bathrooms + amount;
      if (nextVal >= 1 && nextVal <= 6) {
        return { ...prev, bathrooms: nextVal };
      }
      return prev;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    const sqft = Number(formData.sqft_living);
    if (!formData.sqft_living || sqft <= 0) {
      setError('Please provide a valid living area square footage.');
      return;
    }
    if (sqft < 250 || sqft > 15000) {
      setError('Living area must be between 250 and 15,000 sqft.');
      return;
    }

    setLoading(true);

    try {
      // Send task to Celery Queue directly
      const newTask = await createAsyncTask(formData);
      startPolling(newTask);
    } catch (err) {
      setError(err.message || 'Error processing property evaluation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setActiveTask(null);
    setFormData({
      sqft_living: '',
      bedrooms: 3,
      bathrooms: 2.5,
      view: 2,
      waterfront: 0,
    });
  };

  // Determine active display result (completed Task Queue result)
  const displayResult = activeTask?.status === 'SUCCESS' ? activeTask.result : null;

  return (
    <div className="space-y-8">
      {/* Workbench Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-4 border-b border-slate-200/80 pb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            House Price Valuation Workbench
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Async ML inference engine powered by Celery background workers and Redis queue.
          </p>
        </div>

        <Link
          to="/history"
          className="sm:hidden inline-flex items-center justify-center gap-1.5 py-1.5 px-3 bg-slate-100 rounded-lg text-xs font-semibold text-slate-700 border border-slate-200"
        >
          <Layers className="h-3.5 w-3.5 text-slate-600" />
          <span>Queue ({taskHistory.length})</span>
        </Link>
      </div>

      {/* 2-Column Workbench Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Workbench Form Container */}
        <div className={`bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 sm:p-7 ${displayResult ? 'lg:col-span-6' : 'lg:col-span-7'}`}>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Sqft Input */}
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>Living Area (sqft)</span>
                <span className="text-[10px] text-slate-400 font-normal tabular-nums">250 – 15,000 sqft</span>
              </label>
              <div className="relative">
                <Ruler className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="number"
                  name="sqft_living"
                  value={formData.sqft_living}
                  onChange={(e) => setFormData(prev => ({ ...prev, sqft_living: e.target.value }))}
                  placeholder="e.g., 2000"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 tabular-nums focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition-colors"
                />
              </div>
            </div>

            {/* Rooms Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Bedrooms Stepper */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Bedrooms
                </label>
                <div className="flex items-center justify-between border border-slate-200 rounded-xl p-1 bg-slate-50/70">
                  <button
                    type="button"
                    onClick={() => adjustBedrooms(-1)}
                    disabled={formData.bedrooms <= 1}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300 disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="text-xs font-bold text-slate-800 tabular-nums">
                    {formData.bedrooms >= 6 ? '6+ Beds' : `${formData.bedrooms} Beds`}
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustBedrooms(1)}
                    disabled={formData.bedrooms >= 8}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300 disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Bathrooms Stepper */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Bathrooms
                </label>
                <div className="flex items-center justify-between border border-slate-200 rounded-xl p-1 bg-slate-50/70">
                  <button
                    type="button"
                    onClick={() => adjustBathrooms(-0.5)}
                    disabled={formData.bathrooms <= 1}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300 disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="text-xs font-bold text-slate-800 tabular-nums">
                    {formData.bathrooms} Baths
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustBathrooms(0.5)}
                    disabled={formData.bathrooms >= 6}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300 disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* View Rating Select */}
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                View Quality Rating
              </label>
              <ViewRating
                value={formData.view}
                onChange={(rating) => setFormData(prev => ({ ...prev, view: rating }))}
              />
            </div>

            {/* Waterfront Property Selector */}
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                Waterfront Location
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, waterfront: 0 }))}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                    formData.waterfront === 0
                      ? 'border-blue-600 bg-blue-50/60 text-blue-800'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  Standard Inland
                </button>
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, waterfront: 1 }))}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                    formData.waterfront === 1
                      ? 'border-blue-600 bg-blue-50/60 text-blue-800'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <Waves className="h-3.5 w-3.5 shrink-0" />
                  Waterfront
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium rounded-xl flex items-center gap-2">
                <Info className="h-4 w-4 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-5 py-3 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl transition-colors duration-150 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Submitting to Celery Queue…</span>
                </>
              ) : (
                <span>Calculate Market Valuation</span>
              )}
            </button>

          </form>
        </div>

        {/* Right Output / Worker Architecture Panel */}
        <div className={`space-y-6 ${displayResult ? 'lg:col-span-6' : 'lg:col-span-5'}`}>
          {activeTask && activeTask.status !== 'SUCCESS' && (
            <TaskTrackerCard
              task={activeTask}
              onDismiss={() => setActiveTask(null)}
              onRetry={async (taskToRetry) => {
                const newTask = await createAsyncTask(taskToRetry.payload);
                startPolling(newTask);
              }}
            />
          )}

          {displayResult ? (
            <PredictionResult result={displayResult} onReset={handleReset} />
          ) : (
            <div className="bg-slate-950 text-white rounded-2xl p-6 sm:p-7 border border-slate-800 shadow-sm flex flex-col justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 text-[10px] font-mono border border-slate-700">
                  Worker Architecture
                </span>
                <h3 className="font-display text-xl font-bold tracking-tight mt-4 text-white">
                  Asynchronous Job Queue
                </h3>
                <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                  Valuation jobs are submitted asynchronously via Redis memory broker to dedicated Python Celery workers.
                </p>
              </div>

              <div className="mt-6 space-y-2.5 border-t border-slate-800/80 pt-4 text-xs">
                <div className="flex gap-2.5 items-start text-slate-300">
                  <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-blue-400 text-[10px] mt-0.5">
                    <Check className="h-3 w-3" />
                  </div>
                  <p><strong className="text-white font-semibold">Redis Broker:</strong> Memory buffer queuing incoming requests.</p>
                </div>
                <div className="flex gap-2.5 items-start text-slate-300">
                  <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-blue-400 text-[10px] mt-0.5">
                    <Check className="h-3 w-3" />
                  </div>
                  <p><strong className="text-white font-semibold">Celery Workers:</strong> Isolated ML background task execution.</p>
                </div>
                <div className="flex gap-2.5 items-start text-slate-300">
                  <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-blue-400 text-[10px] mt-0.5">
                    <Check className="h-3 w-3" />
                  </div>
                  <p><strong className="text-white font-semibold">Non-blocking UI:</strong> Real-time status polling without UI freezing.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

