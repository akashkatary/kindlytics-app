import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Home,
  CheckSquare,
  MessageSquare,
  Users,
  History,
  User,
  LayoutDashboard,
  FileText,
  Sliders,
  LogOut,
  Bell,
  HelpCircle,
  Search,
} from 'lucide-react';
import { DevToolsModal } from './DevToolsModal';
import { UserSimulationModal } from './UserSimulationModal';

interface AppLayoutProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  onStartSelfAssessment?: () => void;
  onOpenPeerAssessors?: () => void;
  onStartAssessment?: (assignmentId: string) => void;
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  currentTab,
  onTabChange,
  onStartSelfAssessment,
  onOpenPeerAssessors,
  onStartAssessment,
  children,
}) => {
  const { currentUser, assignments, logout } = useApp();
  const [adminSearchQuery, setAdminSearchQuery] = useState('');
  const [isSimulationModalOpen, setIsSimulationModalOpen] = useState(false);

  if (!currentUser) return <>{children}</>;

  const isAdmin = currentUser.systemRole === 'ADMIN';

  // Count pending feedback requests assigned to currentUser (respondentType === 'PEER')
  const pendingFeedbackCount = assignments.filter(
    a => a.respondentUserId === currentUser.id && a.respondentType === 'PEER' && a.status !== 'COMPLETED'
  ).length;

  interface NavItem {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    action: () => void;
    badge?: number;
  }

  // Participant Navigation Items
  const participantNavItems: NavItem[] = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      action: () => {
        onTabChange('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    },
    {
      id: 'my-assessment',
      label: 'My assessment',
      icon: CheckSquare,
      action: () => {
        if (onStartSelfAssessment) {
          onStartSelfAssessment();
        } else {
          onTabChange('home');
        }
      },
    },
    {
      id: 'feedback-requests',
      label: 'Feedback requests',
      icon: MessageSquare,
      badge: pendingFeedbackCount > 0 ? pendingFeedbackCount : undefined,
      action: () => {
        onTabChange('home');
        setTimeout(() => {
          const el = document.getElementById('feedback-requests-section');
          el?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      },
    },
    {
      id: 'peer-assessors',
      label: 'Peer assessors',
      icon: Users,
      action: () => {
        if (onOpenPeerAssessors) {
          onOpenPeerAssessors();
        } else {
          onTabChange('home');
          setTimeout(() => {
            const el = document.getElementById('peer-feedback-section');
            el?.scrollIntoView({ behavior: 'smooth' });
          }, 80);
        }
      },
    },
    {
      id: 'history',
      label: 'History',
      icon: History,
      action: () => {
        onTabChange('home');
        setTimeout(() => {
          const el = document.getElementById('history-section');
          el?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      },
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: User,
      action: () => {
        onTabChange('profile');
      },
    },
  ];

  // Admin Navigation Items
  const adminNavItems: NavItem[] = [
    {
      id: 'admin-dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      action: () => onTabChange('admin-dashboard'),
    },
    {
      id: 'admin-assessments',
      label: 'Assessments & reports',
      icon: FileText,
      action: () => onTabChange('admin-assessments'),
    },
    {
      id: 'admin-users',
      label: 'Users',
      icon: Users,
      action: () => onTabChange('admin-users'),
    },
    {
      id: 'admin-weightings',
      label: 'Configuration',
      icon: Sliders,
      action: () => onTabChange('admin-weightings'),
    },
  ];

  const currentNavItems = isAdmin ? adminNavItems : participantNavItems;

  // Breadcrumb / Context title
  const getBreadcrumb = () => {
    if (isAdmin) {
      if (currentTab === 'admin-dashboard') return 'Dashboard';
      if (currentTab === 'admin-assessments' || currentTab === 'admin-reports' || currentTab === 'report') {
        return 'Assessments & reports';
      }
      if (currentTab === 'admin-users') return 'Users';
      if (
        currentTab === 'admin-weightings' ||
        currentTab === 'admin-weights' ||
        currentTab === 'admin-questions' ||
        currentTab === 'admin-weightings-weights'
      ) {
        return 'Configuration';
      }
      return 'Admin';
    } else {
      if (currentTab === 'home') return 'Home';
      if (currentTab === 'profile') return 'Profile';
      if (currentTab === 'my-assessment') return 'My assessment';
      return 'Kindlytics';
    }
  };

  const isNavActive = (id: string) => {
    if (isAdmin) {
      if (id === 'admin-assessments') {
        return currentTab === 'admin-assessments' || currentTab === 'admin-reports' || currentTab === 'report';
      }
      if (id === 'admin-weightings') {
        return (
          currentTab === 'admin-weightings' ||
          currentTab === 'admin-weights' ||
          currentTab === 'admin-questions' ||
          currentTab === 'admin-weightings-weights'
        );
      }
      return currentTab === id;
    } else {
      return currentTab === id;
    }
  };

  const handleSignOut = () => {
    logout();
  };

  return (
    <div className="min-h-screen bg-[#F5F6F8] flex flex-col md:flex-row font-sans text-[#0B1324] selection:bg-[#0F766E] selection:text-white">
      {/* ======================================================== */}
      {/* DESKTOP SIDEBAR (248px, #0B1324, fixed width)            */}
      {/* ======================================================== */}
      <aside className="hidden md:flex w-[248px] min-w-[248px] max-w-[248px] bg-[#0B1324] text-[#AAB3C2] flex-col justify-between border-r border-[#1A2640] shrink-0 sticky top-0 h-screen z-40 select-none">
        {/* Top: Brand Header & Navigation */}
        <div className="flex flex-col">
          {/* Brand header */}
          <div className="p-5 pb-6 border-b border-[#1A2640]/80">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#0F766E] text-white flex items-center justify-center font-bold text-base shadow-xs shrink-0">
                K
              </div>
              <div className="overflow-hidden">
                <div className="text-[16px] font-semibold text-white tracking-tight leading-tight">
                  Kindlytics
                </div>
                <div className="text-[12px] text-[#AAB3C2] truncate">
                  {isAdmin ? 'Admin console' : 'Leadership intelligence'}
                </div>
              </div>
            </div>
          </div>

          {/* Navigation List */}
          <nav className="p-3 space-y-1 mt-2">
            {currentNavItems.map(item => {
              const Icon = item.icon;
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.action}
                  className={`w-full h-[42px] px-3 rounded-lg text-[14px] font-medium flex items-center justify-between transition-colors ${
                    active
                      ? 'bg-[#1A2640] text-white font-semibold'
                      : 'text-[#AAB3C2] hover:text-white hover:bg-[#151F36]'
                  }`}
                >
                  <div className="flex items-center gap-3 truncate">
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#0F766E]' : 'text-[#7D8899]'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span className="h-5 px-1.5 min-w-[20px] rounded-full bg-[#0F766E] text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom: User avatar + name + role, and Sign out button */}
        <div className="p-3 border-t border-[#1A2640]/80 space-y-2">
          {/* Quick Persona Simulation Trigger Button */}
          <button
            type="button"
            onClick={() => setIsSimulationModalOpen(true)}
            className="w-full h-[36px] px-3 rounded-lg text-[13px] font-medium text-[#E3F2EF] bg-[#151F36] hover:bg-[#1A2640] border border-[#0F766E]/40 hover:border-[#0F766E] transition-colors flex items-center justify-between"
            title="Simulate all older users and diagnostic flows"
          >
            <div className="flex items-center gap-2 truncate">
              <Users className="w-4 h-4 text-[#0F766E] shrink-0" />
              <span className="truncate">Simulate Persona</span>
            </div>
            <span className="text-[11px] text-[#AAB3C2] bg-[#0B1324] px-1.5 py-0.5 rounded shrink-0">
              Switch
            </span>
          </button>

          {/* User profile capsule (clickable to simulate) */}
          <button
            type="button"
            onClick={() => setIsSimulationModalOpen(true)}
            className="w-full p-2.5 rounded-lg bg-[#151F36] hover:bg-[#1A2640] border border-transparent hover:border-[#2D3A54] transition-colors flex items-center gap-2.5 text-left"
            title="Click to switch simulated user persona"
          >
            <div className="w-8 h-8 rounded-full bg-[#1A2640] border border-[#2D3A54] text-white font-semibold text-xs flex items-center justify-center shrink-0">
              {currentUser.firstName[0]}
              {currentUser.lastName[0]}
            </div>
            <div className="overflow-hidden leading-tight flex-1">
              <div className="text-[13px] font-semibold text-white truncate">
                {currentUser.firstName} {currentUser.lastName}
              </div>
              <div className="text-[11px] text-[#AAB3C2] truncate capitalize">
                {isAdmin ? 'Administrator' : 'Participant'}
              </div>
            </div>
          </button>

          {/* Sign out button */}
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full h-[38px] px-3 rounded-lg text-[13px] font-medium text-[#AAB3C2] hover:text-white hover:bg-[#1A2640] transition-colors flex items-center gap-2.5"
          >
            <LogOut className="w-4 h-4 text-[#AAB3C2] shrink-0" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* ======================================================== */}
      {/* MOBILE TOP BAR & NAVIGATION (< 768px)                     */}
      {/* ======================================================== */}
      <header className="md:hidden sticky top-0 z-40 bg-[#0B1324] border-b border-[#1A2640] text-white">
        <div className="px-4 h-[56px] flex items-center justify-between">
          {/* Logo on the left */}
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-[#0F766E] text-white flex items-center justify-center font-bold text-sm">
              K
            </div>
            <div>
              <span className="font-semibold text-[15px] tracking-tight">Kindlytics</span>
              <span className="text-[11px] text-[#AAB3C2] ml-1.5 hidden sm:inline">
                {isAdmin ? 'Admin' : 'Leadership'}
              </span>
            </div>
          </div>

          {/* Persona switcher + Avatar + Sign-out icon button on the right */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsSimulationModalOpen(true)}
              className="p-1.5 rounded-md text-[#E3F2EF] hover:bg-[#1A2640] bg-[#151F36] border border-[#0F766E]/40 transition-colors flex items-center gap-1 text-[12px] px-2"
              title="Simulate user persona"
            >
              <Users className="w-3.5 h-3.5 text-[#0F766E]" />
              <span>Simulate</span>
            </button>
            <div className="w-7 h-7 rounded-full bg-[#1A2640] border border-[#2D3A54] text-xs font-semibold flex items-center justify-center text-white">
              {currentUser.firstName[0]}
              {currentUser.lastName[0]}
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="p-1.5 rounded-md text-[#AAB3C2] hover:text-white hover:bg-[#1A2640] transition-colors"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Horizontally scrollable row of tabs underneath */}
        <div className="px-3 py-1.5 border-t border-[#1A2640]/60 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {currentNavItems.map(item => {
            const Icon = item.icon;
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                className={`px-3 py-1.5 rounded-md text-[13px] font-medium whitespace-nowrap flex items-center gap-1.5 shrink-0 transition-colors ${
                  active
                    ? 'bg-[#1A2640] text-white font-semibold'
                    : 'text-[#AAB3C2] hover:text-white hover:bg-[#151F36]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#0F766E]' : 'text-[#7D8899]'}`} />
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span className="px-1.5 py-0.2 rounded-full bg-[#0F766E] text-white text-[10px] font-semibold">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* ======================================================== */}
      {/* MAIN LAYOUT TO THE RIGHT (Top Bar + Centered Content)    */}
      {/* ======================================================== */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Slim white top bar (64px, bottom border #E3E6EB) */}
        <div className="hidden md:flex h-[64px] bg-white border-b border-[#E3E6EB] px-8 items-center justify-between sticky top-0 z-30">
          {/* Breadcrumb / Page context on the left */}
          <div className="flex items-center gap-2 text-[14px]">
            <span className="text-[#556070]">Kindlytics</span>
            <span className="text-[#AAB3C2]">/</span>
            <span className="font-semibold text-[#0B1324]">{getBreadcrumb()}</span>
          </div>

          {/* Right items: Simulate Persona, Help, Notifications, (Admin search box) */}
          <div className="flex items-center gap-3">
            {isAdmin && (
              <div className="relative">
                <Search className="w-4 h-4 text-[#7D8899] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search leaders or cohorts..."
                  value={adminSearchQuery}
                  onChange={e => setAdminSearchQuery(e.target.value)}
                  className="h-[36px] w-[220px] pl-9 pr-3 bg-[#F5F6F8] border border-[#E3E6EB] rounded-lg text-[13px] text-[#0B1324] placeholder-[#7D8899] focus:outline-none focus:border-[#0F766E] focus:bg-white transition-colors"
                />
              </div>
            )}

            {/* Quick Simulate Persona button in top bar */}
            <button
              type="button"
              onClick={() => setIsSimulationModalOpen(true)}
              className="h-9 px-3 rounded-lg border border-[#E3E6EB] hover:border-[#0F766E] bg-[#F5F6F8] hover:bg-[#E3F2EF] text-[#0B1324] hover:text-[#0F766E] flex items-center gap-2 text-[13px] font-medium transition-colors"
              title="Simulate all older users and diagnostic flows"
            >
              <Users className="w-4 h-4 text-[#0F766E]" />
              <span>Simulate Persona</span>
            </button>

            <button
              type="button"
              className="w-9 h-9 rounded-lg border border-[#E3E6EB] text-[#556070] hover:text-[#0B1324] hover:bg-[#F5F6F8] flex items-center justify-center transition-colors"
              title="Help & documentation"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            <button
              type="button"
              className="w-9 h-9 rounded-lg border border-[#E3E6EB] text-[#556070] hover:text-[#0B1324] hover:bg-[#F5F6F8] flex items-center justify-center transition-colors relative"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {pendingFeedbackCount > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#0F766E]" />
              )}
            </button>
          </div>
        </div>

        {/* Content Area: Max-width 1120-1200px, centred, 40px padding on desktop, 16px on mobile */}
        <main className="flex-1 w-full max-w-[1160px] mx-auto p-4 sm:p-6 md:p-10">
          {children}
        </main>
      </div>

      {/* Hidden DevTools only opened with ?dev=1 in URL */}
      <DevToolsModal />

      {/* User Persona & Workflow Simulation Modal */}
      <UserSimulationModal
        isOpen={isSimulationModalOpen}
        onClose={() => setIsSimulationModalOpen(false)}
        onNavigate={onTabChange}
        onStartAssessment={onStartAssessment}
      />
    </div>
  );
};
