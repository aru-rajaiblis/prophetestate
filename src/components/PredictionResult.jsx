import { Sparkles, ShieldCheck, Ruler, Bed, Bath, Compass, Waves } from 'lucide-react';

export default function PredictionResult({ result, onReset }) {
  if (!result) return null;

  // Safely extract properties whether top-level or inside input_processed / payload
  const sqft_living = result.sqft_living ?? result.input_processed?.sqft_living ?? result.payload?.sqft_living ?? '---';
  const bedrooms = result.bedrooms ?? result.input_processed?.bedrooms ?? result.payload?.bedrooms ?? '---';
  const bathrooms = result.bathrooms ?? result.input_processed?.bathrooms ?? result.payload?.bathrooms ?? '---';
  const view = Number(result.view ?? result.input_processed?.view ?? result.payload?.view ?? 0);
  const waterfront = Number(result.waterfront ?? result.input_processed?.waterfront ?? result.payload?.waterfront ?? 0);
  const estimatedPrice = result.estimated_price ?? result.predicted_price ?? 0;

  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(estimatedPrice);

  const viewLabels = ['Poor', 'Fair', 'Average', 'Good', 'Excellent'];
  const viewText = viewLabels[view] || 'Standard';

  return (
    <div className="relative overflow-hidden rounded-2xl bg-white border border-indigo-100 shadow-xl shadow-indigo-100/30 p-6 sm:p-8 animate-fade-in transition-all">
      {/* Background Gradient Orbs */}
      <div className="absolute top-0 right-0 -mt-8 -mr-8 h-40 w-40 rounded-full bg-gradient-to-br from-indigo-300/20 to-violet-300/20 blur-2xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -mb-8 -ml-8 h-40 w-40 rounded-full bg-gradient-to-tr from-emerald-300/10 to-teal-300/10 blur-2xl pointer-events-none" />

      <div className="flex items-center gap-2 text-indigo-600 font-bold text-sm uppercase tracking-wider">
        <Sparkles className="h-4 w-4 animate-pulse" />
        AI Estimation Complete
      </div>

      <div className="mt-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-slate-100 pb-6">
        <div>
          <p className="text-xs text-slate-500 font-medium">Estimated Market Value</p>
          <h2 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight mt-1 bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-900 bg-clip-text text-transparent">
            {formattedPrice}
          </h2>
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-100">
          <ShieldCheck className="h-4 w-4" />
          High Confidence
        </div>
      </div>

      {/* Property specs overview */}
      <div className="mt-6">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Model Parameters Used</h4>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
            <Ruler className="h-4.5 w-4.5 text-indigo-500 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-400 leading-none">Living Area</p>
              <p className="text-xs font-bold text-slate-800 mt-0.5">{sqft_living} sqft</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
            <Bed className="h-4.5 w-4.5 text-indigo-500 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-400 leading-none">Bedrooms</p>
              <p className="text-xs font-bold text-slate-800 mt-0.5">{bedrooms}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
            <Bath className="h-4.5 w-4.5 text-indigo-500 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-400 leading-none">Bathrooms</p>
              <p className="text-xs font-bold text-slate-800 mt-0.5">{bathrooms}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
            <Compass className="h-4.5 w-4.5 text-indigo-500 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-400 leading-none">View Quality</p>
              <p className="text-xs font-bold text-slate-800 mt-0.5">{viewText}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded-xl col-span-2 sm:col-span-1 bg-slate-50 border border-slate-100">
            <Waves className="h-4.5 w-4.5 text-indigo-500 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-400 leading-none">Waterfront</p>
              <p className="text-xs font-bold text-slate-800 mt-0.5">{waterfront === 1 ? 'Yes' : 'No'}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-end gap-3">
        <button
          onClick={onReset}
          className="px-5 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 active:scale-95 rounded-xl transition-all cursor-pointer"
        >
          Calculate Another
        </button>
      </div>
    </div>
  );
}
