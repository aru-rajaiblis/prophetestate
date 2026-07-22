import { Zap, Layers } from 'lucide-react';

export default function ModeToggle({ mode, onChange }) {
  return (
    <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 border border-slate-200/80">
      <button
        type="button"
        onClick={() => onChange('direct')}
        className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
          mode === 'direct'
            ? 'bg-white text-indigo-700 shadow-xs border border-slate-200/60'
            : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/40'
        }`}
      >
        <Zap className={`h-3.5 w-3.5 ${mode === 'direct' ? 'text-indigo-600 fill-indigo-100' : 'text-slate-400'}`} />
        <span>Direct Instant</span>
      </button>

      <button
        type="button"
        onClick={() => onChange('queue')}
        className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
          mode === 'queue'
            ? 'bg-white text-indigo-700 shadow-xs border border-slate-200/60'
            : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/40'
        }`}
      >
        <Layers className={`h-3.5 w-3.5 ${mode === 'queue' ? 'text-indigo-600' : 'text-slate-400'}`} />
        <span className="flex items-center gap-1">
          Celery Queue
          <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-700 font-extrabold border border-amber-200">
            Async
          </span>
        </span>
      </button>
    </div>
  );
}
