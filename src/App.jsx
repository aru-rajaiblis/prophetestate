import Navbar from './components/Navbar';
import PricePredictor from './pages/PricePredictor';

export default function App() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans selection:bg-indigo-150 selection:text-indigo-900">
      {/* Navigation */}
      <Navbar />

      {/* Main Container */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <PricePredictor />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} ProphetEstate Inc. All rights reserved.
          </p>
          <div className="flex gap-4">
            <span className="text-xs text-slate-400">UNHAS Informatics Lab</span>
            <span className="text-xs text-slate-400">Pair-Programmed with Antigravity</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
