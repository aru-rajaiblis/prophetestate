import { Link, NavLink } from 'react-router-dom';
import { Building2, Layers } from 'lucide-react';

export default function Navbar({ historyCount = 0 }) {
  return (
    <header className="sticky top-3 z-40 w-full px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto pointer-events-none">
      <nav className="pointer-events-auto flex h-14 items-center justify-between px-4 sm:px-5 rounded-full border border-slate-200/90 bg-white/90 backdrop-blur-md shadow-xs shadow-slate-200/50">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group cursor-pointer">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white transition-colors duration-150 group-hover:bg-blue-700">
            <Building2 className="h-4.5 w-4.5" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900">
            Prophet<span className="text-blue-600">Estate</span>
          </span>
        </Link>

        {/* Navigation Links (N5 Floating Pill) */}
        <div className="flex items-center gap-1.5">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors duration-150 ${
                isActive
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`
            }
          >
            Predictor
          </NavLink>

          <NavLink
            to="/history"
            className={({ isActive }) =>
              `flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors duration-150 ${
                isActive
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`
            }
          >
            <Layers className="h-3.5 w-3.5 opacity-70" />
            <span>Queue</span>
            {historyCount > 0 && (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-white text-[10px] font-bold tabular-nums">
                {historyCount}
              </span>
            )}
          </NavLink>
        </div>
      </nav>
    </header>
  );
}

