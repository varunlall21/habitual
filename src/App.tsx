import { HashRouter, Routes, Route } from 'react-router-dom';
import { HabitProvider } from './context/HabitContext';
import { ThemeProvider } from './context/ThemeContext';
import Header from './components/layout/Header';
import DashboardPage from './pages/DashboardPage';
import HabitProfilePage from './pages/HabitProfilePage';

export default function App() {
  return (
    <HashRouter>
      <ThemeProvider>
        <HabitProvider>
          <div className="min-h-screen bg-gray-50 dark:bg-[#000000] transition-colors duration-300">
            <Header />
            <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
              <Routes>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/habit/:id" element={<HabitProfilePage />} />
              </Routes>
            </main>
          </div>
        </HabitProvider>
      </ThemeProvider>
    </HashRouter>
  );
}
