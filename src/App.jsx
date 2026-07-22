import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import PricePredictor from './pages/PricePredictor';
import { QueueHistoryPage } from './pages/QueueHistory';
import { getStoredTasks } from './api/taskApi';

export default function App() {
  const tasks = getStoredTasks();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Navigation */}
      <Navbar historyCount={tasks.length} />

      {/* Main Container Routes */}
      <main className="flex-1 mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        <Routes>
          <Route path="/" element={<PricePredictor />} />
          <Route path="/history" element={<QueueHistoryPage />} />
        </Routes>
      </main>

      {/* Ft2 Inline Single Line Footer */}
      <footer className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mt-auto">
        <div className="border-t border-slate-200/80 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-mono text-[11px] text-slate-600">Celery & Redis Worker Active</span>
          </div>
          <p className="tabular-nums text-slate-400">
            © {new Date().getFullYear()} ProphetEstate · Real Estate Valuation Engine
          </p>
        </div>
      </footer>
    </div>
  );
}

