import { ShieldCheck, Ruler, Bed, Bath, Compass, Waves } from 'lucide-react';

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
    <div className="rounded-2xl bg-white border border-slate-200/90 p-6 sm:p-7 shadow-xs">
      <div className="flex items-center gap-2 text-slate-500 font-bold text-[11px] uppercase tracking-wider">
        <span className="h-2 w-2 rounded-full bg-emerald-500" />
        <span>Valuation Calculation Ready</span>
      </div>

      <div className="mt-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 border-b border-slate-100 pb-5">
        <div>
          <p className="text-[11px] text-slate-500 font-medium">Estimated Market Value</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mt-1 tabular-nums">
            {formattedPrice}
          </h2>
        </div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200/60">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          <span>High Confidence</span>
        </div>
      </div>

      {/* Property specs overview */}
      <div className="mt-5">
        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">Evaluated Inputs</h4>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-100">
            <Ruler className="h-4 w-4 text-blue-600 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-400 leading-none">Living Area</p>
              <p className="text-xs font-bold text-slate-800 mt-0.5 tabular-nums">{sqft_living} sqft</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-100">
            <Bed className="h-4 w-4 text-blue-600 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-400 leading-none">Bedrooms</p>
              <p className="text-xs font-bold text-slate-800 mt-0.5 tabular-nums">{bedrooms}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-100">
            <Bath className="h-4 w-4 text-blue-600 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-400 leading-none">Bathrooms</p>
              <p className="text-xs font-bold text-slate-800 mt-0.5 tabular-nums">{bathrooms}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-100">
            <Compass className="h-4 w-4 text-blue-600 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-400 leading-none">View Quality</p>
              <p className="text-xs font-bold text-slate-800 mt-0.5">{viewText}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2 rounded-xl col-span-2 sm:col-span-1 bg-slate-50 border border-slate-100">
            <Waves className="h-4 w-4 text-blue-600 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-400 leading-none">Waterfront</p>
              <p className="text-xs font-bold text-slate-800 mt-0.5">{waterfront === 1 ? 'Yes' : 'No'}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button
          onClick={onReset}
          className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
        >
          Calculate Another
        </button>
      </div>
    </div>
  );
}

