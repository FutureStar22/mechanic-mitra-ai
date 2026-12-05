import React from 'react';
import {
  Wrench,
  Sun,
  Moon,
  Languages,
  User,
  Home,
  ShieldCheck,
  Sparkles,
  Info
} from 'lucide-react';
import { useWorkshop } from '../context/WorkshopContext';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const { language, setLanguage, isDark, setIsDark, currentUser, setCurrentUserRole, t } = useWorkshop();

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-workshop-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3 transition-colors shadow-xs">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
        {/* Brand Logo & Name */}
        <div
          onClick={() => setActiveTab('home')}
          className="flex items-center space-x-2.5 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-2xl bg-mitra-500 text-white flex items-center justify-center shadow-md shadow-mitra-500/25 group-hover:scale-105 transition-transform">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white tracking-tight">
                Mechanic Mitra
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-md bg-mitra-500/10 text-mitra-600 dark:text-mitra-300 border border-mitra-500/20">
                AI
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium hidden sm:block">
              {t.tagline}
            </p>
          </div>
        </div>

        {/* Center / Right controls */}
        <div className="flex items-center space-x-1.5 sm:space-x-3">
          {/* Home Button if not on home */}
          {activeTab !== 'home' && (
            <button
              onClick={() => setActiveTab('home')}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-workshop-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Home className="w-4 h-4 text-mitra-500" />
              <span className="hidden sm:inline">{t.home}</span>
            </button>
          )}

          {/* Simple Language Selector: English / हिंदी / Hinglish */}
          <div className="flex items-center bg-slate-100 dark:bg-workshop-800 p-1 rounded-xl text-xs">
            <Languages className="w-3.5 h-3.5 text-mitra-500 ml-1.5 mr-1 hidden sm:block" />
            <button
              onClick={() => setLanguage('english')}
              className={`px-2 py-1 rounded-lg font-medium transition-all ${
                language === 'english'
                  ? 'bg-white dark:bg-slate-700 text-mitra-600 dark:text-white shadow-xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLanguage('hindi')}
              className={`px-2 py-1 rounded-lg font-medium transition-all ${
                language === 'hindi'
                  ? 'bg-white dark:bg-slate-700 text-mitra-600 dark:text-white shadow-xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              हिंदी
            </button>
            <button
              onClick={() => setLanguage('hinglish')}
              className={`px-2 py-1 rounded-lg font-medium transition-all ${
                language === 'hinglish'
                  ? 'bg-white dark:bg-slate-700 text-mitra-600 dark:text-white shadow-xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Hinglish
            </button>
          </div>

          {/* Role Toggle: Trainee vs Supervisor */}
          <div className="hidden md:flex items-center text-xs bg-slate-100 dark:bg-workshop-800 p-1 rounded-xl">
            <span className="text-[10px] uppercase font-bold text-slate-400 px-1.5 flex items-center gap-1">
              <User className="w-3 h-3 text-mitra-500" /> Role:
            </span>
            <button
              onClick={() => setCurrentUserRole('trainee')}
              className={`px-2 py-1 rounded-lg font-medium transition-all ${
                currentUser.role === 'trainee'
                  ? 'bg-mitra-500 text-white font-bold shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Trainee
            </button>
            <button
              onClick={() => setCurrentUserRole('supervisor')}
              className={`px-2 py-1 rounded-lg font-medium transition-all ${
                currentUser.role === 'supervisor'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Supervisor
            </button>
          </div>

          {/* Dark / Light Toggle */}
          <button
            onClick={() => setIsDark(!isDark)}
            className="p-2 rounded-xl text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white bg-slate-100 dark:bg-workshop-800 transition-colors"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          {/* About Creator Link */}
          <button
            onClick={() => setActiveTab('about')}
            className="p-2 rounded-xl text-slate-600 hover:text-mitra-500 dark:text-slate-300 dark:hover:text-mitra-400 bg-slate-100 dark:bg-workshop-800 transition-colors flex items-center"
            title="About Creator"
          >
            <Info className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
