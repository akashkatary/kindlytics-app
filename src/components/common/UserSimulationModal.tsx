import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Users,
  X,
  Check,
  ArrowRight,
  ShieldCheck,
  UserCheck,
  FileText,
  Clock,
  Sparkles,
  Search,
  Sliders,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';

interface UserSimulationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate?: (tab: string) => void;
  onStartAssessment?: (assignmentId: string) => void;
}

export interface PersonaMetadata {
  userId: string;
  category: 'admin' | 'participant' | 'peer';
  flowTitle: string;
  flowDescription: string;
  badgeLabel: string;
  badgeStyle: string; // Tailwind class
  defaultTab: string;
  quickAction?: {
    label: string;
    actionType: 'tab' | 'assessment';
    targetId: string;
  };
}

export const PERSONA_METADATA_LIST: PersonaMetadata[] = [
  {
    userId: 'user-admin',
    category: 'admin',
    flowTitle: 'Admin Console & Executive Governance',
    flowDescription: 'Full governance access: KPI Dashboard (128 assessments), merged Assessments & Reports hub, User Management, 18 CB Weights & Calculated Values table.',
    badgeLabel: 'Administrator',
    badgeStyle: 'bg-[#1A2640] text-white',
    defaultTab: 'admin-dashboard',
    quickAction: {
      label: 'Open Dashboard',
      actionType: 'tab',
      targetId: 'admin-dashboard',
    },
  },
  {
    userId: 'user-sarah',
    category: 'participant',
    flowTitle: 'Dual Role: Active Self Diagnostic & Colleague Reviews',
    flowDescription: 'Self-assessment in progress (25/150 answered, Page 3 · 17%) PLUS 2 pending peer feedback requests to evaluate colleagues (Alex Morgan & David Johnson).',
    badgeLabel: 'Participant · Dual Role',
    badgeStyle: 'bg-[#EAF0FD] text-[#1E4FB8]',
    defaultTab: 'home',
    quickAction: {
      label: 'Review Alex Morgan',
      actionType: 'assessment',
      targetId: 'asg-sarah-for-alex',
    },
  },
  {
    userId: 'user-alex',
    category: 'participant',
    flowTitle: 'Active Diagnostic Subject (43% Complete)',
    flowDescription: 'Self-assessment at 43% (64/150 answered, Page 7) with 4 peer evaluators tracked (David Chen completed, Sarah in progress, Michelle not started).',
    badgeLabel: 'Participant · Subject',
    badgeStyle: 'bg-[#EAF0FD] text-[#1E4FB8]',
    defaultTab: 'home',
    quickAction: {
      label: 'Resume Assessment (Page 7)',
      actionType: 'assessment',
      targetId: 'asg-alex-self',
    },
  },
  {
    userId: 'user-elena',
    category: 'participant',
    flowTitle: 'Diagnostic Subject (65% Complete)',
    flowDescription: 'Advanced self-assessment (98/150 answered, Page 10) with peer evaluations underway. Ready to complete final questions.',
    badgeLabel: 'Participant · Subject',
    badgeStyle: 'bg-[#EAF0FD] text-[#1E4FB8]',
    defaultTab: 'home',
    quickAction: {
      label: 'Resume Assessment (Page 10)',
      actionType: 'assessment',
      targetId: 'asg-elena-self',
    },
  },
  {
    userId: 'user-david-zhao',
    category: 'participant',
    flowTitle: 'Completed Diagnostic (100% Completed)',
    flowDescription: 'Self-assessment 100% completed (150/150) plus completed peer reviews. Generates finalized status and completed diagnostic record.',
    badgeLabel: 'Completed Leader',
    badgeStyle: 'bg-[#E3F2EF] text-[#0F766E]',
    defaultTab: 'home',
    quickAction: {
      label: 'View Home Diagnostic',
      actionType: 'tab',
      targetId: 'home',
    },
  },
  {
    userId: 'user-david-chen',
    category: 'peer',
    flowTitle: 'Completed Peer Evaluator (Manager)',
    flowDescription: 'Completed all 150 questions evaluating Alex Morgan from a manager perspective. Participant home displays completed review history.',
    badgeLabel: 'Peer Evaluator · Completed',
    badgeStyle: 'bg-[#E3F2EF] text-[#0F766E]',
    defaultTab: 'home',
    quickAction: {
      label: 'Go to Home',
      actionType: 'tab',
      targetId: 'home',
    },
  },
  {
    userId: 'user-michelle-wong',
    category: 'peer',
    flowTitle: 'Pending Peer Evaluator (Direct Report)',
    flowDescription: 'Invited by Alex Morgan as a direct report reviewer. Evaluation has not been started (0/150 answered).',
    badgeLabel: 'Peer Evaluator · Pending',
    badgeStyle: 'bg-[#FDF1E3] text-[#8A4307]',
    defaultTab: 'home',
    quickAction: {
      label: 'Start Evaluating Alex',
      actionType: 'assessment',
      targetId: 'asg-michelle-for-alex',
    },
  },
  {
    userId: 'user-david-johnson',
    category: 'participant',
    flowTitle: 'New Diagnostic Participant (Not Started)',
    flowDescription: 'Fresh CXO 360 assessment assigned. Zero questions answered, clean slate ready to begin self-assessment from page 1.',
    badgeLabel: 'Participant · New',
    badgeStyle: 'bg-[#EEF0F3] text-[#4B5563]',
    defaultTab: 'home',
    quickAction: {
      label: 'Start Self Assessment',
      actionType: 'assessment',
      targetId: 'asg-davidj-self',
    },
  },
];

export const UserSimulationModal: React.FC<UserSimulationModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onStartAssessment,
}) => {
  const { currentUser, users, switchUser, assignments } = useApp();
  const [filterCategory, setFilterCategory] = useState<'all' | 'admin' | 'participant' | 'peer'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Combine user details with persona metadata - must run unconditionally before any early returns
  const personaCards = useMemo(() => {
    if (!isOpen) return [];

    // Predefined persona metadata
    const standardCards = PERSONA_METADATA_LIST.map(meta => {
      const user = users.find(u => u.id === meta.userId);
      return {
        ...meta,
        user: user || {
          id: meta.userId,
          firstName: meta.userId.replace('user-', ''),
          lastName: 'User',
          email: `${meta.userId}@kindlytics.com`,
          systemRole: meta.category === 'admin' ? ('ADMIN' as const) : ('USER' as const),
          status: 'ACTIVE' as const,
          createdAt: '',
        },
      };
    });

    // Dynamically added users (created via User Management)
    const customUsers = users
      .filter(u => u.id !== 'user-marcus' && !PERSONA_METADATA_LIST.some(p => p.userId === u.id))
      .map(u => ({
        userId: u.id,
        category: (u.systemRole === 'ADMIN' ? 'admin' : 'participant') as 'admin' | 'participant' | 'peer',
        flowTitle: `${u.firstName} ${u.lastName} (Created User)`,
        flowDescription: `Account provisioned with password: ${u.temporaryPassword || 'Auto-generated'}. Direct login and assessment workflow ready.`,
        badgeLabel: u.systemRole === 'ADMIN' ? 'Administrator' : 'Created Participant',
        badgeStyle: u.systemRole === 'ADMIN' ? 'bg-[#1A2640] text-white' : 'bg-[#E3F2EF] text-[#0F766E]',
        defaultTab: u.systemRole === 'ADMIN' ? 'dashboard' : 'home',
        user: u,
        quickAction: {
          label: u.systemRole === 'ADMIN' ? 'Go to Dashboard' : 'Open Home',
          actionType: 'tab' as const,
          targetId: u.systemRole === 'ADMIN' ? 'dashboard' : 'home',
        },
      }));

    const allCards = [...standardCards, ...customUsers];

    return allCards.filter(item => {
      if (filterCategory !== 'all' && item.category !== filterCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = `${item.user.firstName} ${item.user.lastName}`.toLowerCase().includes(q);
        const matchesEmail = item.user.email.toLowerCase().includes(q);
        const matchesFlow = item.flowTitle.toLowerCase().includes(q) || item.flowDescription.toLowerCase().includes(q);
        const matchesRole = item.badgeLabel.toLowerCase().includes(q);
        return matchesName || matchesEmail || matchesFlow || matchesRole;
      }
      return true;
    });
  }, [users, filterCategory, searchQuery, isOpen]);

  // Early return after all hooks are executed
  if (!isOpen) return null;

  const handleSelectUser = (meta: PersonaMetadata) => {
    switchUser(meta.userId);
    if (onNavigate) {
      onNavigate(meta.defaultTab);
    }
    onClose();
  };

  const handleQuickAction = (meta: PersonaMetadata, e: React.MouseEvent) => {
    e.stopPropagation();
    switchUser(meta.userId);
    if (meta.quickAction?.actionType === 'assessment' && onStartAssessment) {
      // Verify assignment exists or fallback
      onStartAssessment(meta.quickAction.targetId);
    } else if (onNavigate) {
      onNavigate(meta.quickAction?.targetId || meta.defaultTab);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white border border-[#E3E6EB] rounded-xl max-w-3xl w-full p-5 sm:p-7 shadow-xl relative my-auto animate-in fade-in zoom-in-95 max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-start justify-between pb-4 border-b border-[#E3E6EB] shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="h-6 px-2 rounded-md bg-[#E3F2EF] text-[#0F766E] text-[12px] font-semibold flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                <span>Persona Simulation</span>
              </span>
              <span className="text-[12px] text-[#556070]">
                {PERSONA_METADATA_LIST.length} configured flows
              </span>
            </div>
            <h2 className="text-[20px] font-semibold text-[#0B1324] tracking-tight">
              Simulate User Persona & Diagnostic Workflow
            </h2>
            <p className="text-[13px] text-[#556070] mt-0.5">
              Switch seamlessly between administrators, assessment subjects, and peer reviewers to test their dedicated flows.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-[#E3E6EB] text-[#556070] hover:text-[#0B1324] hover:bg-[#F5F6F8] flex items-center justify-center transition-colors shrink-0"
            title="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Tabs & Search Bar */}
        <div className="py-3 border-b border-[#E3E6EB] flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between shrink-0">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
            <button
              type="button"
              onClick={() => setFilterCategory('all')}
              className={`px-3 py-1.5 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors ${
                filterCategory === 'all'
                  ? 'bg-[#0F766E] text-white font-semibold'
                  : 'bg-[#F5F6F8] text-[#556070] hover:text-[#0B1324]'
              }`}
            >
              All Users ({PERSONA_METADATA_LIST.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterCategory('admin')}
              className={`px-3 py-1.5 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors ${
                filterCategory === 'admin'
                  ? 'bg-[#0F766E] text-white font-semibold'
                  : 'bg-[#F5F6F8] text-[#556070] hover:text-[#0B1324]'
              }`}
            >
              Administrators ({PERSONA_METADATA_LIST.filter(p => p.category === 'admin').length})
            </button>
            <button
              type="button"
              onClick={() => setFilterCategory('participant')}
              className={`px-3 py-1.5 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors ${
                filterCategory === 'participant'
                  ? 'bg-[#0F766E] text-white font-semibold'
                  : 'bg-[#F5F6F8] text-[#556070] hover:text-[#0B1324]'
              }`}
            >
              Subjects ({PERSONA_METADATA_LIST.filter(p => p.category === 'participant').length})
            </button>
            <button
              type="button"
              onClick={() => setFilterCategory('peer')}
              className={`px-3 py-1.5 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors ${
                filterCategory === 'peer'
                  ? 'bg-[#0F766E] text-white font-semibold'
                  : 'bg-[#F5F6F8] text-[#556070] hover:text-[#0B1324]'
              }`}
            >
              Peer Raters ({PERSONA_METADATA_LIST.filter(p => p.category === 'peer').length})
            </button>
          </div>

          <div className="relative min-w-[200px]">
            <Search className="w-4 h-4 text-[#7D8899] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search persona or role..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full h-[36px] pl-9 pr-3 bg-[#F5F6F8] border border-[#E3E6EB] rounded-lg text-[13px] text-[#0B1324] placeholder-[#7D8899] focus:outline-none focus:border-[#0F766E] focus:bg-white transition-colors"
            />
          </div>
        </div>

        {/* Persona Roster List */}
        <div className="flex-1 overflow-y-auto py-3 space-y-2.5 pr-1">
          {personaCards.map(item => {
            const isCurrent = currentUser?.id === item.userId;
            return (
              <div
                key={item.userId}
                onClick={() => handleSelectUser(item)}
                className={`p-3.5 sm:p-4 rounded-xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isCurrent
                    ? 'bg-[#E3F2EF]/40 border-[#0F766E] shadow-xs'
                    : 'bg-white border-[#E3E6EB] hover:border-[#0F766E]/60 hover:bg-[#F5F6F8]/60'
                }`}
              >
                {/* Left: Avatar + Details */}
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-full font-semibold text-xs flex items-center justify-center shrink-0 border ${
                      item.category === 'admin'
                        ? 'bg-[#0B1324] text-white border-[#1A2640]'
                        : item.category === 'peer'
                        ? 'bg-[#0F766E] text-white border-[#0F766E]'
                        : 'bg-[#EAF0FD] text-[#1E4FB8] border-[#1E4FB8]/30'
                    }`}
                  >
                    {item.user.firstName[0]}
                    {item.user.lastName[0]}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-[15px] text-[#0B1324] truncate">
                        {item.user.firstName} {item.user.lastName}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${item.badgeStyle}`}>
                        {item.badgeLabel}
                      </span>
                      {isCurrent && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-medium flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          <span>Active Now</span>
                        </span>
                      )}
                    </div>

                    <div className="text-[12px] text-[#556070] mt-0.5">
                      {item.user.email}
                    </div>

                    <div className="mt-1.5 text-[13px] font-medium text-[#0B1324]">
                      {item.flowTitle}
                    </div>
                    <p className="text-[12px] text-[#556070] line-clamp-2 mt-0.5 leading-relaxed">
                      {item.flowDescription}
                    </p>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E3E6EB]">
                  {item.quickAction && (
                    <button
                      type="button"
                      onClick={e => handleQuickAction(item, e)}
                      className="h-[34px] px-3 bg-[#E3F2EF] hover:bg-[#0F766E] text-[#0F766E] hover:text-white rounded-lg text-[12px] font-medium transition-colors flex items-center gap-1.5 border border-[#0F766E]/20"
                      title={item.quickAction.label}
                    >
                      <span>{item.quickAction.label}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleSelectUser(item)}
                    className={`h-[34px] px-3.5 rounded-lg text-[12px] font-medium transition-colors flex items-center gap-1.5 ${
                      isCurrent
                        ? 'bg-[#0B1324] text-white hover:bg-[#1A2640]'
                        : 'bg-[#F5F6F8] hover:bg-[#E3E6EB] text-[#0B1324] border border-[#E3E6EB]'
                    }`}
                  >
                    <span>{isCurrent ? 'Current Session' : 'Simulate User'}</span>
                  </button>
                </div>
              </div>
            );
          })}

          {personaCards.length === 0 && (
            <div className="text-center py-8 text-[#556070] text-[13px]">
              No personas match your search query "{searchQuery}".
            </div>
          )}
        </div>

        {/* Modal Footer Note */}
        <div className="pt-3 border-t border-[#E3E6EB] flex flex-col sm:flex-row items-center justify-between text-[12px] text-[#556070] gap-2 shrink-0">
          <div>
            Switching personas preserves all response state, weight calibration, and 150 diagnostic items.
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary h-[34px] px-3 text-[12px]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
