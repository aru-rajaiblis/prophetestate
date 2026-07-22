import { Link, NavLink } from 'react-router-dom';
import { Building2, Layers, Sparkles } from 'lucide-react';

export default function Navbar({ historyCount = 0 }) {
  return (
    <nav className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group cursor-pointer">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-200 transition-all duration-300 group-hover:bg-indigo-700 group-hover:scale-105">
              <Building2 className="h-5.5 w-5.5" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              Prophet<span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">Estate</span>
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-2">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`
              }
            >
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              <span>Predictor</span>
            </NavLink>

            <NavLink
              to="/history"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                    : 'bg-slate-100 hover:bg-slate-200/70 text-slate-700 border border-slate-200/80'
                }`
              }
            >
              <Layers className="h-4 w-4 text-indigo-600" />
              <span>Queue History</span>
              {historyCount > 0 && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white text-[10px] font-black">
                  {historyCount}
                </span>
              )}
            </NavLink>
          </div>
        </div>
      </div>
    </nav>
  );
}
