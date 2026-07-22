import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import PricePredictor from './pages/PricePredictor';
import { QueueHistoryPage } from './pages/QueueHistory';
import { getStoredTasks } from './api/taskApi';

export default function App() {
  const tasks = getStoredTasks();

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans selection:bg-indigo-150 selection:text-indigo-900">
      {/* Navigation */}
      <Navbar historyCount={tasks.length} />

      {/* Main Container Routes */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <Routes>
          <Route path="/" element={<PricePredictor />} />
          <Route path="/history" element={<QueueHistoryPage />} />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center justify-center">
          <p className="text-xs text-slate-500 text-center">
            © {new Date().getFullYear()} ProphetEstate Inc. Redis & Celery Job Queue Enabled.
          </p>
        </div>
      </footer>
    </div>
  );
}
