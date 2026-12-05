import React, { useState } from 'react';
import { WorkshopProvider, useWorkshop } from './context/WorkshopContext';
import { Navbar } from './components/Navbar';
import { HomeDashboard } from './components/HomeDashboard';
import { LiveAssistant } from './components/LiveAssistant';
import { GuidedDiagnosis } from './components/GuidedDiagnosis';
import { ComponentAnalysis } from './components/ComponentAnalysis';
import { JobCards } from './components/JobCards';
import { SupervisorReview } from './components/SupervisorReview';
import { LearnMode } from './components/LearnMode';
import { SkillProgress } from './components/SkillProgress';
import { About } from './components/About';
import { Sparkles, Heart } from 'lucide-react';

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('home');

  return (
    <div className="min-h-screen flex flex-col bg-workshop-50 dark:bg-workshop-950 text-slate-800 dark:text-slate-100 transition-colors">
      {/* Top Navbar */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Module Content */}
      <main className="flex-1 pb-10">
        {activeTab === 'home' && <HomeDashboard setActiveTab={setActiveTab} />}
        {activeTab === 'live-assistant' && <LiveAssistant setActiveTab={setActiveTab} />}
        {activeTab === 'guided-diagnosis' && <GuidedDiagnosis setActiveTab={setActiveTab} />}
        {activeTab === 'component-analysis' && <ComponentAnalysis setActiveTab={setActiveTab} />}
        {activeTab === 'job-cards' && <JobCards setActiveTab={setActiveTab} />}
        {activeTab === 'supervisor-review' && <SupervisorReview setActiveTab={setActiveTab} />}
        {activeTab === 'learn-mode' && <LearnMode setActiveTab={setActiveTab} />}
        {activeTab === 'skill-progress' && <SkillProgress setActiveTab={setActiveTab} />}
        {activeTab === 'about' && <About setActiveTab={setActiveTab} />}
      </main>

      {/* Clean ELI15 Footer with Creator & Technology Attribution */}
      <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-workshop-900/80 backdrop-blur-xs px-4 sm:px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div>
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              © 2026 Mechanic Mitra AI | Created by Sudhir Chouhan
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              B.Tech Mechanical Engineering • Pursuing CITS in MMV at NSTI Jodhpur
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded-full bg-mitra-50 text-mitra-600 dark:bg-mitra-900/40 dark:text-mitra-300 border border-mitra-200 dark:border-mitra-800 font-semibold text-[11px] flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Built with Gemini Enterprise
            </span>
            <button
              onClick={() => setActiveTab('about')}
              className="text-mitra-600 dark:text-mitra-400 hover:underline font-semibold"
            >
              About Project
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <WorkshopProvider>
      <AppContent />
    </WorkshopProvider>
  );
}
