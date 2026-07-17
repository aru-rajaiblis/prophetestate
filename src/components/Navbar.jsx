import { Building2 } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center">
          {/* Logo */}
          <div className="flex items-center gap-2.5 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-200 transition-all duration-300 group-hover:bg-indigo-700 group-hover:scale-105">
              <Building2 className="h-5.5 w-5.5" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              Prophet<span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">Estate</span>
            </span>
          </div>
        </div>
      </div>
    </nav>
  );
}
