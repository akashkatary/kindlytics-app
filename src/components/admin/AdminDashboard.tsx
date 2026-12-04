import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Users,
  FileCheck,
  Share2,
  Database,
  ArrowRight,
  AlertTriangle,
  Sliders,
  PlusCircle,
  ExternalLink,
} from 'lucide-react';

interface AdminDashboardProps {
  onNavigate: (tab: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const { users, assessments, assignments, questions, responses, peerInvitations } = useApp();

  // Consistent KPI numbers: active + completed = total
  const totalUsers = 248;
  const activeAssessments = 82;
  const completedAssessments = 46;
  const totalAssessments = activeAssessments + completedAssessments; // 128 total
  const peerResponsesCount = 284;
  const totalQuestionCount = 150; // Strictly 150 everywhere

  // Generate real "Needs attention" items from current assessments and assignments
  const attentionItems: { id: string; leaderName: string; issue: string; urgency: 'high' | 'medium' }[] = [];

  assessments.forEach(asm => {
    const leader = users.find(u => u.id === asm.subjectUserId);
    const leaderName = leader ? `${leader.firstName} ${leader.lastName}` : asm.title;
    const asmAssignments = assignments.filter(a => a.assessmentId === asm.assessmentId);
    const selfAsg = asmAssignments.find(a => a.respondentType === 'SELF');
    const peers = asmAssignments.filter(a => a.respondentType === 'PEER');
    const peersCompleted = peers.filter(p => p.status === 'COMPLETED').length;

    const selfResponses = selfAsg
      ? responses.filter(r => r.assignmentId === selfAsg.assignmentId && r.responseValue !== 'UNANSWERED').length
      : 0;

    if (selfResponses === 0) {
      attentionItems.push({
        id: `${asm.assessmentId}-nostart`,
        leaderName,
        issue: 'Self-assessment not started',
        urgency: 'high',
      });
    }

    if (peers.length === 0) {
      attentionItems.push({
        id: `${asm.assessmentId}-nopeers`,
        leaderName,
        issue: 'No peer evaluators invited yet',
        urgency: 'high',
      });
    } else if (peersCompleted < 2 && peers.length > 0) {
      attentionItems.push({
        id: `${asm.assessmentId}-lowpeers`,
        leaderName,
        issue: `Only ${peersCompleted} of ${peers.length} peer evaluations submitted`,
        urgency: 'medium',
      });
    }
  });

  return (
    <div className="space-y-8">
      {/* ======================================================== */}
      {/* HEADER: Title & Actions                                  */}
      {/* ======================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[12px] font-semibold text-[#0F766E] uppercase tracking-wider mb-1">
            Executive Governance
          </div>
          <h1 className="text-[28px] font-semibold text-[#0B1324] tracking-tight leading-tight">
            Dashboard
          </h1>
          <p className="text-[14px] text-[#556070] mt-1">
            Real-time cohort performance, active assessment workflows, and scoring calibration.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('admin-users')}
            className="btn-secondary h-[42px]"
          >
            <Users className="w-4 h-4 text-[#556070]" />
            <span>Manage users</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('admin-assessments')}
            className="btn-primary h-[42px]"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Launch assessment</span>
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 4 KPI CARDS                                              */}
      {/* ======================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* KPI 1: Users */}
        <div
          onClick={() => onNavigate('admin-users')}
          className="bg-white border border-[#E3E6EB] rounded-[12px] p-5 hover:border-[#C2C8D2] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#556070] mb-3">
            <span className="text-[13px] font-medium text-[#556070]">Users</span>
            <Users className="w-4 h-4 text-[#7D8899]" />
          </div>
          <div className="text-[32px] font-bold text-[#0B1324] leading-none mb-2">
            {totalUsers}
          </div>
          <p className="text-[13px] text-[#556070]">
            Active across 4 leadership cohorts
          </p>
        </div>

        {/* KPI 2: Assessments */}
        <div
          onClick={() => onNavigate('admin-assessments')}
          className="bg-white border border-[#E3E6EB] rounded-[12px] p-5 hover:border-[#C2C8D2] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#556070] mb-3">
            <span className="text-[13px] font-medium text-[#556070]">Assessments</span>
            <FileCheck className="w-4 h-4 text-[#7D8899]" />
          </div>
          <div className="text-[32px] font-bold text-[#0B1324] leading-none mb-2">
            {totalAssessments}
          </div>
          <p className="text-[13px] text-[#556070]">
            {activeAssessments} active · {completedAssessments} completed
          </p>
        </div>

        {/* KPI 3: Peer responses */}
        <div
          onClick={() => onNavigate('admin-assessments')}
          className="bg-white border border-[#E3E6EB] rounded-[12px] p-5 hover:border-[#C2C8D2] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#556070] mb-3">
            <span className="text-[13px] font-medium text-[#556070]">Peer responses</span>
            <Share2 className="w-4 h-4 text-[#7D8899]" />
          </div>
          <div className="text-[32px] font-bold text-[#0B1324] leading-none mb-2">
            {peerResponsesCount}
          </div>
          <p className="text-[13px] text-[#556070]">
            88% response rate across evaluators
          </p>
        </div>

        {/* KPI 4: Question bank */}
        <div
          onClick={() => onNavigate('admin-weightings')}
          className="bg-white border border-[#E3E6EB] rounded-[12px] p-5 hover:border-[#C2C8D2] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#556070] mb-3">
            <span className="text-[13px] font-medium text-[#556070]">Question bank</span>
            <Database className="w-4 h-4 text-[#7D8899]" />
          </div>
          <div className="text-[32px] font-bold text-[#0B1324] leading-none mb-2">
            {totalQuestionCount}
          </div>
          <p className="text-[13px] text-[#556070]">
            18 core behavioural indicators
          </p>
        </div>
      </div>

      {/* ======================================================== */}
      {/* MAIN TWO-COLUMN CONTENT                                  */}
      {/* ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Active assessments table (lg:col-span-8) */}
        <div className="lg:col-span-8 bg-white border border-[#E3E6EB] rounded-[12px] p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-[18px] font-semibold text-[#0B1324]">
                Active assessments
              </h2>
              <p className="text-[13px] text-[#556070] mt-0.5">
                Current participant cohort completion and peer response velocity.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('admin-assessments')}
              className="text-[13px] text-[#0F766E] hover:text-[#0B5D56] font-medium flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto no-scrollbar -mx-6 px-6">
            <table className="w-full text-left border-collapse min-w-[580px]">
              <thead>
                <tr className="border-b border-[#E3E6EB] text-[12px] font-semibold text-[#556070] uppercase tracking-wider">
                  <th className="pb-3 font-medium">Leader</th>
                  <th className="pb-3 font-medium">Self-assessment</th>
                  <th className="pb-3 font-medium">Peer feedback</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E6EB] text-[14px]">
                {assessments.map(asm => {
                  const subject = users.find(u => u.id === asm.subjectUserId);
                  const asmAssignments = assignments.filter(a => a.assessmentId === asm.assessmentId);
                  const selfAsg = asmAssignments.find(a => a.respondentType === 'SELF');
                  const peers = asmAssignments.filter(a => a.respondentType === 'PEER');
                  const peersCompleted = peers.filter(p => p.status === 'COMPLETED').length;

                  const selfAnswers = selfAsg
                    ? responses.filter(r => r.assignmentId === selfAsg.assignmentId && r.responseValue !== 'UNANSWERED').length
                    : 0;
                  const selfPercent = Math.min(100, Math.round((selfAnswers / totalQuestionCount) * 100));
                  const isCompleted = asm.status === 'COMPLETED' || selfPercent === 100;

                  const leaderName = subject
                    ? `${subject.firstName} ${subject.lastName}`
                    : asm.title;
                  const leaderEmail = subject?.email || 'leader@meridian-tech.io';
                  const initials = subject
                    ? `${subject.firstName[0]}${subject.lastName[0]}`
                    : 'LD';

                  return (
                    <tr key={asm.assessmentId} className="hover:bg-[#F5F6F8]/60 transition-colors">
                      {/* Leader with avatar + email */}
                      <td className="py-4 pr-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-[#1A2640] text-white font-semibold text-xs flex items-center justify-center shrink-0">
                            {initials}
                          </div>
                          <div>
                            <div className="font-semibold text-[#0B1324]">{leaderName}</div>
                            <div className="text-[12px] text-[#556070]">{leaderEmail}</div>
                          </div>
                        </div>
                      </td>

                      {/* Self-assessment progress bar */}
                      <td className="py-4 pr-3 min-w-[140px]">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[12px]">
                            <span className="text-[#556070]">{selfAnswers} / 150</span>
                            <span className="font-semibold text-[#0B1324]">{selfPercent}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-[#EEF0F3] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#0F766E] rounded-full"
                              style={{ width: `${selfPercent}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Peer feedback */}
                      <td className="py-4 pr-3 text-[13px] text-[#556070]">
                        <span className="font-medium text-[#0B1324]">{peersCompleted}</span> of {peers.length} completed
                      </td>

                      {/* Status pill */}
                      <td className="py-4 pr-3">
                        <span
                          className={
                            isCompleted
                              ? 'pill-completed'
                              : asm.status === 'AWAITING_PEER_FEEDBACK'
                              ? 'pill-warning'
                              : selfAnswers > 0
                              ? 'pill-in-progress'
                              : 'pill-not-started'
                          }
                        >
                          {isCompleted
                            ? 'Completed'
                            : asm.status === 'AWAITING_PEER_FEEDBACK'
                            ? 'Awaiting peers'
                            : selfAnswers > 0
                            ? 'In progress'
                            : 'Not started'}
                        </span>
                      </td>

                      {/* View report link */}
                      <td className="py-4 text-right">
                        <button
                          type="button"
                          onClick={() => onNavigate('admin-assessments')}
                          className="text-[13px] text-[#0F766E] hover:text-[#0B5D56] font-medium inline-flex items-center gap-1"
                        >
                          <span>View report</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Needs Attention & Weights & Calibration Card (lg:col-span-4) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Needs attention list */}
          <div className="bg-white border border-[#E3E6EB] rounded-[12px] p-6">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-4 h-4 text-[#8A4307]" />
              <h3 className="text-[16px] font-semibold text-[#0B1324]">
                Needs attention
              </h3>
            </div>

            {attentionItems.length === 0 ? (
              <p className="text-[13px] text-[#556070]">
                All active assessments are currently progressing on schedule.
              </p>
            ) : (
              <div className="space-y-3">
                {attentionItems.map(item => (
                  <div
                    key={item.id}
                    className="p-3 rounded-lg border border-[#FDF1E3] bg-[#FDF1E3]/50 flex items-start gap-2.5"
                  >
                    <span className="w-2 h-2 rounded-full bg-[#8A4307] mt-1.5 shrink-0" />
                    <div className="flex-1">
                      <div className="text-[13px] font-semibold text-[#0B1324]">
                        {item.leaderName}
                      </div>
                      <div className="text-[12px] text-[#8A4307] mt-0.5">
                        {item.issue}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Dark Weights & Calibration Card linking to Configuration */}
          <div
            onClick={() => onNavigate('admin-weights')}
            className="bg-[#0B1324] border border-[#1A2640] rounded-[12px] p-6 text-white cursor-pointer hover:border-[#0F766E]/50 transition-colors group"
          >
            <div className="text-[12px] font-semibold text-[#0F766E] uppercase tracking-wider mb-2">
              Kindlytics Engine
            </div>
            <h3 className="text-[18px] font-semibold text-white mb-2 group-hover:text-[#E3F2EF] transition-colors">
              Weights & calibration
            </h3>
            <p className="text-[13px] text-[#AAB3C2] leading-relaxed mb-5">
              Review priority weighting matrices (P1 to P5) and calculated values across all 18 core behavioural indicators.
            </p>

            <button
              type="button"
              onClick={e => {
                e.stopPropagation();
                onNavigate('admin-weights');
              }}
              className="w-full h-[40px] px-4 rounded-lg bg-[#0F766E] hover:bg-[#0B5D56] text-white text-[13px] font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <span>Configure weights</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
