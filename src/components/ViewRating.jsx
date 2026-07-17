import { Star } from 'lucide-react';

export default function ViewRating({ value, onChange }) {
  const ratings = [
    { label: 'Poor', desc: 'No view / basement' },
    { label: 'Fair', desc: 'Street/limited view' },
    { label: 'Average', desc: 'Standard neighborhood' },
    { label: 'Good', desc: 'Park or partial city' },
    { label: 'Excellent', desc: 'Panoramic water/mountain' }
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1.5">
        {[1, 2, 3, 4].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => {
              if (value === star) {
                onChange(0); // toggle off to 0 (Poor)
              } else {
                onChange(star);
              }
            }}
            className="group relative p-1 rounded-md hover:bg-slate-100 transition-colors cursor-pointer focus:outline-none"
          >
            <Star
              className={`h-7 w-7 transition-all duration-150 ${
                star <= value
                  ? 'fill-amber-400 text-amber-400 scale-105'
                  : 'text-slate-300 group-hover:text-slate-400'
              }`}
            />
          </button>
        ))}
        <span className="ml-2.5 text-sm font-semibold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-full">
          {value}/4 ({ratings[value].label})
        </span>
      </div>
      
      {/* Visual Badge descriptions */}
      <div className="grid grid-cols-5 gap-1.5 pt-1">
        {ratings.map((item, index) => {
          const isSelected = index === value;
          return (
            <button
              key={index}
              type="button"
              onClick={() => onChange(index)}
              className={`text-left p-2 rounded-xl border transition-all duration-200 cursor-pointer ${
                isSelected
                  ? 'border-indigo-500 bg-indigo-50/50 shadow-sm shadow-indigo-50'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <p className={`text-xs font-bold ${isSelected ? 'text-indigo-700' : 'text-slate-700'}`}>
                {index} - {item.label}
              </p>
              <p className="text-[9px] text-slate-400 leading-tight mt-0.5 hidden sm:block">
                {item.desc}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
