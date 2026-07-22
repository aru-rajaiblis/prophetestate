import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Loader2, Info, Check, Plus, Minus, Ruler, Waves, Layers } from 'lucide-react';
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
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <Sparkles className="h-7 w-7 text-indigo-600" />
            Prophet House Price Predictor
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Estimate market valuation powered by Celery & Redis job queue pipeline.
          </p>
        </div>

        <Link
          to="/history"
          className="sm:hidden flex items-center justify-center gap-2 py-2 px-3 bg-slate-100 rounded-xl text-xs font-bold text-slate-700 border border-slate-200"
        >
          <Layers className="h-4 w-4 text-indigo-600" />
          Queue History ({taskHistory.length})
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Container */}
        <div className={`bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 transition-all ${displayResult ? 'lg:col-span-6' : 'lg:col-span-7'}`}>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Sqft Input */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>Living Area (sqft)</span>
                <span className="text-[10px] text-slate-400 font-normal">Min 250 - Max 15,000</span>
              </label>
              <div className="relative">
                <Ruler className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                <input
                  type="number"
                  name="sqft_living"
                  value={formData.sqft_living}
                  onChange={(e) => setFormData(prev => ({ ...prev, sqft_living: e.target.value }))}
                  placeholder="e.g., 2000"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
                />
              </div>
            </div>

            {/* Rooms Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Bedrooms Stepper */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Bedrooms
                </label>
                <div className="flex items-center justify-between border border-slate-200 rounded-xl p-1 bg-slate-50/50">
                  <button
                    type="button"
                    onClick={() => adjustBedrooms(-1)}
                    disabled={formData.bedrooms <= 1}
                    className="flex h-10 w-10 items-center justify-center rounded-lg bg-white border border-slate-200 shadow-xs text-slate-600 hover:bg-slate-50 active:scale-95 disabled:opacity-40 transition-all cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="text-sm font-bold text-slate-800">
                    {formData.bedrooms >= 6 ? '6+ Beds' : `${formData.bedrooms} Beds`}
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustBedrooms(1)}
                    disabled={formData.bedrooms >= 8}
                    className="flex h-10 w-10 items-center justify-center rounded-lg bg-white border border-slate-200 shadow-xs text-slate-600 hover:bg-slate-50 active:scale-95 disabled:opacity-40 transition-all cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Bathrooms Stepper */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Bathrooms
                </label>
                <div className="flex items-center justify-between border border-slate-200 rounded-xl p-1 bg-slate-50/50">
                  <button
                    type="button"
                    onClick={() => adjustBathrooms(-0.5)}
                    disabled={formData.bathrooms <= 1}
                    className="flex h-10 w-10 items-center justify-center rounded-lg bg-white border border-slate-200 shadow-xs text-slate-600 hover:bg-slate-50 active:scale-95 disabled:opacity-40 transition-all cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="text-sm font-bold text-slate-800">
                    {formData.bathrooms} Baths
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustBathrooms(0.5)}
                    disabled={formData.bathrooms >= 6}
                    className="flex h-10 w-10 items-center justify-center rounded-lg bg-white border border-slate-200 shadow-xs text-slate-600 hover:bg-slate-50 active:scale-95 disabled:opacity-40 transition-all cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* View Rating Select */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                View Quality Rating
              </label>
              <ViewRating
                value={formData.view}
                onChange={(rating) => setFormData(prev => ({ ...prev, view: rating }))}
              />
            </div>

            {/* Waterfront Property Button Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Waterfront Property
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, waterfront: 0 }))}
                  className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                    formData.waterfront === 0
                      ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                  }`}
                >
                  Inland / Standard
                </button>
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, waterfront: 1 }))}
                  className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                    formData.waterfront === 1
                      ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <Waves className="h-4 w-4 shrink-0" />
                  Waterfront
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-700 text-xs font-semibold rounded-xl flex items-center gap-2">
                <Info className="h-4.5 w-4.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 active:scale-99 rounded-xl shadow-lg shadow-indigo-100 transition-all cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                  Sending Job to Queue...
                </>
              ) : (
                <>
                  <Sparkles className="h-4.5 w-4.5" />
                  Estimate Market Value
                </>
              )}
            </button>

          </form>
        </div>

        {/* Active Task Live Progress Banner or Prediction Results */}
        <div className={`space-y-6 transition-all duration-300 ${displayResult ? 'lg:col-span-6' : 'lg:col-span-5'}`}>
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
            <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-xl flex flex-col">
              <div className="absolute top-0 right-0 h-64 w-64 rounded-full bg-gradient-to-bl from-indigo-500/25 to-violet-500/25 blur-3xl pointer-events-none" />
              
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-bold border border-indigo-500/10">
                  <Sparkles className="h-3 w-3 text-indigo-400" />
                  Async Celery Worker Architecture
                </span>
                <h3 className="text-2xl font-extrabold tracking-tight mt-4 leading-tight">
                  Redis Broker + Celery Worker
                </h3>
                <p className="text-slate-350 text-xs mt-3 leading-relaxed">
                  Evaluation requests are processed asynchronously through Redis & Celery, ensuring smooth performance even under peak server load.
                </p>
              </div>

              <div className="mt-4 space-y-3 border-t border-slate-800 pt-4">
                <div className="flex gap-2.5 items-start">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-400 text-xs">
                    <Check className="h-3 w-3" />
                  </div>
                  <p className="text-xs text-slate-350"><strong className="text-white">Redis Message Queue:</strong> High-throughput memory broker buffering requests.</p>
                </div>
                <div className="flex gap-2.5 items-start">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-400 text-xs">
                    <Check className="h-3 w-3" />
                  </div>
                  <p className="text-xs text-slate-350"><strong className="text-white">Celery Workers:</strong> Dedicated background Python workers executing ML inference.</p>
                </div>
                <div className="flex gap-2.5 items-start">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-400 text-xs">
                    <Check className="h-3 w-3" />
                  </div>
                  <p className="text-xs text-slate-350"><strong className="text-white">Non-Blocking UI:</strong> Smooth user experience without browser page freezing.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
