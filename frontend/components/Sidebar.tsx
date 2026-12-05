import React from 'react';
import {
  LayoutDashboard,
  Mic,
  Wrench,
  Camera,
  FileText,
  CheckCircle,
  GraduationCap,
  Award,
  Settings,
  ShieldCheck,
  User,
  Info,
  Sparkles
} from 'lucide-react';
import { useWorkshop } from '../context/WorkshopContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, isOpen, setIsOpen }) => {
  const { currentUser, setCurrentUserRole, jobCards } = useWorkshop();

  const pendingSupervisorCount = jobCards.filter(
    (c) => c.status === 'SUBMITTED'
  ).length;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'live-assistant', label: 'Live Assistant', icon: Mic, badge: 'Voice 3.8' },
    { id: 'guided-diagnosis', label: 'Guided Diagnosis', icon: Wrench },
    { id: 'component-analysis', label: 'Component Analysis', icon: Camera },
    { id: 'job-cards', label: 'Job Cards', icon: FileText, count: jobCards.length },
    {
      id: 'supervisor-review',
      label: 'Supervisor Review',
      icon: CheckCircle,
      badgeCount: pendingSupervisorCount
    },
    { id: 'learn-mode', label: 'Learn Mode', icon: GraduationCap },
    { id: 'skill-progress', label: 'Skill Progress', icon: Award },
    { id: 'settings', label: 'Settings & Cloud', icon: Settings },
    { id: 'about', label: 'About & Creator', icon: Info, badge: 'Sudhir' }
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-navy-900 border-r border-steel-800 flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-4 border-b border-steel-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-electric-500 to-electric-300 flex items-center justify-center shadow-lg shadow-electric-500/20">
              <Wrench className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-white text-base tracking-wide flex items-center gap-1.5">
                Mechanic Mitra <span className="text-xs px-1.5 py-0.5 rounded bg-electric-500/20 text-electric-300 font-semibold border border-electric-500/30">AI</span>
              </h1>
              <p className="text-[11px] text-steel-400 font-medium">Learn Smart. Repair Right.</p>
            </div>
          </div>
        </div>

        {/* Current User Role Pill (Demonstration Personas) */}
        <div className="p-3 mx-3 my-2 rounded-xl bg-navy-800/80 border border-steel-700/60">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-steel-400 flex items-center gap-1">
              <User className="w-3 h-3 text-electric-400" /> Active Role
            </span>
            <span className="text-[10px] text-electric-300 font-semibold bg-electric-500/10 px-1.5 py-0.5 rounded border border-electric-500/20">
              {currentUser.role.toUpperCase()}
            </span>
          </div>
          <p className="text-xs font-semibold text-white truncate">{currentUser.name}</p>
          <p className="text-[11px] text-steel-400 truncate">{currentUser.badge}</p>

          <div className="mt-2 pt-2 border-t border-steel-700/50 flex gap-1">
            <button
              onClick={() => setCurrentUserRole('trainee')}
              className={`flex-1 text-[10px] py-1 rounded font-medium transition-colors ${
                currentUser.role === 'trainee'
                  ? 'bg-electric-500 text-white font-bold'
                  : 'bg-steel-800 text-steel-400 hover:text-white'
              }`}
            >
              Trainee
            </button>
            <button
              onClick={() => setCurrentUserRole('technician')}
              className={`flex-1 text-[10px] py-1 rounded font-medium transition-colors ${
                currentUser.role === 'technician'
                  ? 'bg-electric-500 text-white font-bold'
                  : 'bg-steel-800 text-steel-400 hover:text-white'
              }`}
            >
              Tech
            </button>
            <button
              onClick={() => setCurrentUserRole('supervisor')}
              className={`flex-1 text-[10px] py-1 rounded font-medium transition-colors ${
                currentUser.role === 'supervisor'
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'bg-steel-800 text-steel-400 hover:text-white'
              }`}
            >
              Supervisor
            </button>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 overflow-y-auto px-3 py-1 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-electric-500 text-white shadow-md shadow-electric-500/25 font-semibold'
                    : 'text-steel-400 hover:bg-steel-800/60 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-steel-400'}`} />
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-electric-500/20 text-electric-300'
                  }`}>
                    {item.badge}
                  </span>
                )}

                {item.badgeCount !== undefined && item.badgeCount > 0 && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-500 text-slate-950 animate-pulse">
                    {item.badgeCount}
                  </span>
                )}

                {item.count !== undefined && !item.badgeCount && (
                  <span className="text-[10px] text-steel-400">{item.count}</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Creator Attribution & Safety Footer */}
        <div className="p-3 mx-3 mb-3 space-y-2">
          {/* Creator Attribution Box */}
          <div
            onClick={() => {
              setActiveTab('about');
              setIsOpen(false);
            }}
            className="p-2.5 rounded-xl bg-navy-950/90 border border-steel-800 hover:border-electric-500/60 cursor-pointer transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-white">Created by Sudhir Chouhan</span>
              <Sparkles className="w-3 h-3 text-electric-400" />
            </div>
            <p className="text-[10px] text-steel-400 mt-0.5 leading-tight">
              B.Tech Mechanical • CITS MMV (NSTI Jodhpur)
            </p>
            <div className="mt-1.5 pt-1.5 border-t border-steel-800/80 flex items-center justify-between text-[10px]">
              <span className="text-electric-300 font-semibold">Built with Gemini Enterprise</span>
              <span className="text-steel-400 hover:text-white">Profile →</span>
            </div>
          </div>

          {/* Safety Notice */}
          <div className="p-2 rounded-xl bg-navy-950/60 border border-steel-800/60">
            <div className="flex items-center space-x-1.5 text-emerald-400 text-[11px] font-semibold">
              <ShieldCheck className="w-3 h-3" />
              <span>Workshop Safety First</span>
            </div>
            <p className="text-[10px] text-steel-400 leading-tight mt-0.5">
              AI recommendations assist diagnosis. Human supervisor verification mandatory.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};
