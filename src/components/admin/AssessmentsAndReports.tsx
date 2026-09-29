import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Assessment, PeerRelationship } from '../../types';
import { ExecutiveReport } from '../report/ExecutiveReport';
import {
  FileCheck2,
  BarChart3,
  Users,
  CheckCircle2,
  Clock,
  ArrowLeft,
  ArrowRight,
  Search,
  Sparkles,
  Award,
  Compass,
  Download,
  ShieldCheck,
  ChevronDown,
  Plus,
  RefreshCw,
  X,
  Filter,
  Eye,
  Sliders,
} from 'lucide-react';

interface AssessmentsAndReportsProps {
  initialTab?: 'assessments' | 'reports';
  selectedAssessmentId: string | null;
  onSelectAssessment: (assessmentId: string | null) => void;
  onLaunchAssessment?: (assignmentId: string) => void;
}

export const AssessmentsAndReports: React.FC<AssessmentsAndReportsProps> = ({
  initialTab = 'assessments',
  selectedAssessmentId,
  onSelectAssessment,
}) => {
  const {
    users,
    assessments,
    assignments,
    responses,
    peerInvitations,
    getAssessmentReport,
    simulateFillAssessment,
    createAssessment,
    invitePeer,
    resendInvitation,
  } = useApp();

  // Active sub-tab when browsing list
  const [activeSubTab, setActiveSubTab] = useState<'assessments' | 'reports'>(initialTab);

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'COMPLETED' | 'IN_PROGRESS'>('ALL');

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newSubjectUserId, setNewSubjectUserId] = useState('');
  const [peerOversightAssessment, setPeerOversightAssessment] = useState<Assessment | null>(null);

  // Peer addition form state in oversight modal
  const [newPeerName, setNewPeerName] = useState('');
  const [newPeerEmail, setNewPeerEmail] = useState('');
  const [newPeerRel, setNewPeerRel] = useState<PeerRelationship>('Peer');

  // Build structured roster of all Self Assessment leaders
  const leaderItems = useMemo(() => {
    return assessments.map(asm => {
      const subject = users.find(u => u.id === asm.subjectUserId) || {
        id: asm.subjectUserId,
        firstName: 'Unknown',
        lastName: 'Leader',
        email: 'unknown@organization.com',
        systemRole: 'USER' as const,
        status: 'ACTIVE' as const,
        createdAt: '',
      };

      const asmAssignments = assignments.filter(a => a.assessmentId === asm.assessmentId);
      const selfAsg = asmAssignments.find(a => a.respondentType === 'SELF');
      const peerAsgs = asmAssignments.filter(a => a.respondentType === 'PEER');

      const selfResponses = selfAsg
        ? responses.filter(r => r.assignmentId === selfAsg.assignmentId && r.responseValue !== 'UNANSWERED')
        : [];
      const selfAnsweredCount = selfResponses.length;
      const selfPercent = Math.round((selfAnsweredCount / 150) * 100);
      const peerCompletedCount = peerAsgs.filter(p => p.status === 'COMPLETED').length;

      const report = getAssessmentReport(asm.assessmentId);
      const overallPercentile = report?.selfScores.overallPercentile ?? null;
      const isCompleted = selfPercent === 100 || asm.status === 'COMPLETED';

      return {
        assessment: asm,
        subject,
        selfAssignment: selfAsg,
        selfAnsweredCount,
        selfPercent,
        peerTotal: peerAsgs.length,
        peerCompleted: peerCompletedCount,
        overallPercentile,
        isCompleted,
        report,
      };
    });
  }, [assessments, users, assignments, responses, getAssessmentReport]);

  // Filtered leaders based on search and status
  const filteredLeaders = useMemo(() => {
    return leaderItems.filter(item => {
      const name = `${item.subject.firstName} ${item.subject.lastName}`.toLowerCase();
      const email = item.subject.email.toLowerCase();
      const query = searchQuery.toLowerCase();

      const matchesSearch = !query || name.includes(query) || email.includes(query);
      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'COMPLETED' && item.isCompleted) ||
        (statusFilter === 'IN_PROGRESS' && !item.isCompleted);

      return matchesSearch && matchesStatus;
    });
  }, [leaderItems, searchQuery, statusFilter]);

  // Overall metric counters
  const totalLeaders = leaderItems.length;
  const completedCount = leaderItems.filter(l => l.isCompleted).length;
  const inProgressCount = totalLeaders - completedCount;
  const totalPeersCompleted = leaderItems.reduce((acc, l) => acc + l.peerCompleted, 0);
  const totalPeersAssigned = leaderItems.reduce((acc, l) => acc + l.peerTotal, 0);

  // Active leader when inspecting an individual report
  const currentLeader = selectedAssessmentId
    ? leaderItems.find(l => l.assessment.assessmentId === selectedAssessmentId)
    : null;

  // Handlers
  const handleCreateAssessment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectUserId) return;
    createAssessment(newSubjectUserId);
    setNewSubjectUserId('');
    setIsCreateModalOpen(false);
  };

  const handleAddPeerFromAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!peerOversightAssessment || !newPeerName || !newPeerEmail) return;
    invitePeer(peerOversightAssessment.assessmentId, newPeerName, newPeerEmail, newPeerRel);
    setNewPeerName('');
    setNewPeerEmail('');
  };

  const handleAutoFill = (assignmentId?: string) => {
    if (assignmentId) {
      simulateFillAssessment(assignmentId);
    }
  };

  // ==========================================
  // VIEW 1: SINGLE LEADER EXECUTIVE REPORT
  // ==========================================
  if (selectedAssessmentId && currentLeader) {
    return (
      <div className="space-y-4">
        {/* Top Sticky Admin Leader Switcher Bar */}
        <div className="bg-white border-b border-slate-200 sticky top-14 sm:top-16 z-20 shadow-xs">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {/* Back to Hub & Leader Picker */}
              <div className="flex items-center space-x-3 min-w-0">
                <button
                  onClick={() => onSelectAssessment(null)}
                  className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition shrink-0 flex items-center space-x-1"
                  title="Back to Assessments & Reports"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span className="text-xs font-semibold hidden md:inline">Back</span>
                </button>

                <div className="flex items-center space-x-2 min-w-0">
                  <span className="text-xs font-semibold text-slate-500 hidden sm:inline uppercase tracking-wider font-mono">
                    Report:
                  </span>
                  {/* Dropdown to switch immediately between any evaluated leader */}
                  <div className="relative">
                    <select
                      value={selectedAssessmentId}
                      onChange={e => onSelectAssessment(e.target.value)}
                      className="text-xs sm:text-sm font-semibold bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 rounded-lg px-3 py-1.5 pr-8 appearance-none cursor-pointer transition truncate max-w-[240px] sm:max-w-[320px]"
                    >
                      {leaderItems.map(item => (
                        <option key={item.assessment.assessmentId} value={item.assessment.assessmentId}>
                          {item.subject.firstName} {item.subject.lastName} ({item.selfPercent}%)
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                {/* Progress / Status Tag */}
                <span
                  className={`hidden md:inline-flex text-[10px] font-semibold px-2 py-0.5 rounded border ${
                    currentLeader.isCompleted
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {currentLeader.isCompleted ? '100% Answered' : `${currentLeader.selfAnsweredCount}/150 Answered`}
                </span>
              </div>

              {/* Action shortcuts */}
              <div className="flex items-center space-x-2 shrink-0">
                {!currentLeader.isCompleted && currentLeader.selfAssignment && (
                  <button
                    onClick={() => handleAutoFill(currentLeader.selfAssignment?.assignmentId)}
                    className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 hover:bg-amber-100 text-xs font-medium transition"
                    title="Simulate all 150 answers for this user to inspect full report calculations"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>Auto-fill 150</span>
                  </button>
                )}

                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-700 bg-white hover:bg-slate-50 text-xs font-medium transition shadow-2xs"
                  title="Print or Export PDF"
                >
                  <Download className="w-3.5 h-3.5 text-slate-600" />
                  <span className="hidden sm:inline">Export PDF</span>
                </button>

                <button
                  onClick={() => onSelectAssessment(null)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 text-xs font-medium transition shadow-2xs"
                >
                  All Assessments & Reports
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* The Executive Report Container */}
        <div className="pt-2">
          <ExecutiveReport
            assessmentId={selectedAssessmentId}
            onBack={() => onSelectAssessment(null)}
          />
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW 2: UNIFIED ASSESSMENTS & REPORTS HUB
  // ==========================================
  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
        <div>
          <div className="flex items-center space-x-1.5 text-[11px] font-semibold uppercase tracking-wider text-teal-800 font-mono">
            <Compass className="w-3.5 h-3.5 text-teal-600" />
            <span>Governance & Diagnostics</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 tracking-tight">
            Assessments & Reports
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Supervise diagnostic cycles, monitor 360 peer feedback raters, and analyze comprehensive executive leadership reports.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center justify-center space-x-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition shadow-xs"
          >
            <Plus className="w-4 h-4 text-teal-400" />
            <span>Launch Assessment</span>
          </button>
        </div>
      </div>

      {/* 4 Summary Metric Counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
        <div className="bg-white rounded-xl border border-slate-200/90 p-3 sm:p-3.5 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">
              Evaluated Leaders
            </span>
            <Users className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-bold font-mono text-slate-900 tracking-tight">
              {totalLeaders}
            </span>
            <span className="text-[10px] text-teal-800 font-semibold bg-teal-50 border border-teal-200/60 px-1.5 py-0.5 rounded">
              Active Cohorts
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">Individual Diagnostic Profiles</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 p-3 sm:p-3.5 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">
              Reports Ready
            </span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-bold font-mono text-emerald-700 tracking-tight">
              {completedCount}
            </span>
            <span className="text-[10px] text-emerald-800 font-semibold bg-emerald-50 border border-emerald-200/60 px-1.5 py-0.5 rounded">
              {totalLeaders > 0 ? `${Math.round((completedCount / totalLeaders) * 100)}%` : '0%'}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">Fully completed assessments</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 p-3 sm:p-3.5 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">
              In Progress
            </span>
            <Clock className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-bold font-mono text-amber-700 tracking-tight">
              {inProgressCount}
            </span>
            <span className="text-[10px] text-amber-800 font-semibold bg-amber-50 border border-amber-200/60 px-1.5 py-0.5 rounded">
              Pending Items
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">Self diagnostic underway</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 p-3 sm:p-3.5 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">
              360 Peer Feedback
            </span>
            <Award className="w-3.5 h-3.5 text-indigo-500" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-bold font-mono text-indigo-700 tracking-tight">
              {totalPeersCompleted}
            </span>
            <span className="text-[10px] text-indigo-800 font-semibold bg-indigo-50 border border-indigo-200/60 px-1.5 py-0.5 rounded">
              of {totalPeersAssigned} Invited
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">Anonymous multi-rater input</p>
        </div>
      </div>

      {/* Sub-view Navigation Pills / Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center space-x-1.5 p-1 bg-slate-200/70 rounded-xl w-full sm:w-auto">
          <button
            onClick={() => setActiveSubTab('assessments')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-semibold transition flex items-center justify-center space-x-2 ${
              activeSubTab === 'assessments'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileCheck2 className={`w-3.5 h-3.5 ${activeSubTab === 'assessments' ? 'text-teal-600' : 'text-slate-500'}`} />
            <span>Assessment Cycles</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
              activeSubTab === 'assessments' ? 'bg-slate-100 text-slate-700' : 'bg-slate-300/60 text-slate-600'
            }`}>
              {assessments.length}
            </span>
          </button>

          <button
            onClick={() => setActiveSubTab('reports')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-semibold transition flex items-center justify-center space-x-2 ${
              activeSubTab === 'reports'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className={`w-3.5 h-3.5 ${activeSubTab === 'reports' ? 'text-teal-600' : 'text-slate-500'}`} />
            <span>Executive Reports & Analytics</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
              activeSubTab === 'reports' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-300/60 text-slate-600'
            }`}>
              {completedCount} Ready
            </span>
          </button>
        </div>

        {/* Search & Status Filters */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-60">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search executive..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
            />
          </div>

          <div className="flex items-center space-x-1 shrink-0">
            {(['ALL', 'COMPLETED', 'IN_PROGRESS'] as const).map(filter => (
              <button
                key={filter}
                onClick={() => setStatusFilter(filter)}
                className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-lg transition ${
                  statusFilter === filter
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {filter === 'ALL' ? 'All' : filter === 'COMPLETED' ? 'Done' : 'Active'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* SUB-TAB 1: ASSESSMENT CYCLES & MANAGEMENT TABLE         */}
      {/* ======================================================== */}
      {activeSubTab === 'assessments' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            {/* Desktop Table */}
            <div className="hidden md:block w-full">
              <table className="w-full text-left text-xs table-fixed">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold text-[11px]">
                  <tr>
                    <th className="w-[28%] px-4 py-3">Subject Executive</th>
                    <th className="w-[20%] px-3 py-3">Diagnostic Track</th>
                    <th className="w-[14%] px-3 py-3">SELF Progress</th>
                    <th className="w-[12%] px-3 py-3 text-center">360 Peers</th>
                    <th className="w-[12%] px-3 py-3">Cycle Status</th>
                    <th className="w-[14%] px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLeaders.map(item => {
                    const asm = item.assessment;
                    const subject = item.subject;

                    return (
                      <tr key={asm.assessmentId} className="hover:bg-slate-50/80 transition">
                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-slate-900 truncate">
                            {subject.firstName} {subject.lastName}
                          </div>
                          <div className="text-slate-500 font-mono text-[11px] truncate">{subject.email}</div>
                          <div className="text-slate-400 text-[10px] mt-0.5">
                            Created {new Date(asm.createdAt).toLocaleDateString()}
                          </div>
                        </td>

                        <td className="px-3 py-3.5">
                          <div className="font-medium text-slate-800 truncate" title={asm.title || 'Kindlytics CXO Diagnostic'}>
                            {asm.title || 'Kindlytics CXO Diagnostic'}
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono">
                            v{asm.version || asm.taxonomyVersion || 3} • 150 Items
                          </div>
                        </td>

                        <td className="px-3 py-3.5">
                          <div className="space-y-1">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold tracking-wide ${
                                item.isCompleted
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                  : 'bg-amber-50 text-amber-800 border border-amber-200'
                              }`}
                            >
                              {item.isCompleted ? 'COMPLETED' : `${item.selfAnsweredCount}/150 (${item.selfPercent}%)`}
                            </span>
                            <div className="w-24 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                              <div
                                className={`h-1.5 rounded-full ${item.isCompleted ? 'bg-emerald-600' : 'bg-amber-500'}`}
                                style={{ width: `${item.selfPercent}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        <td className="px-3 py-3.5 text-center">
                          <div className="font-mono font-bold text-slate-900 text-xs">
                            {item.peerCompleted} / {item.peerTotal}
                          </div>
                          <div className="text-[10px] text-slate-500">Completed</div>
                        </td>

                        <td className="px-3 py-3.5">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold tracking-wide ${
                              asm.status === 'COMPLETED'
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : asm.status === 'AWAITING_PEER_FEEDBACK'
                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                : 'bg-blue-50 text-blue-800 border border-blue-200'
                            }`}
                          >
                            {asm.status === 'AWAITING_PEER_FEEDBACK' ? 'Awaiting Peers' : asm.status}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setPeerOversightAssessment(asm)}
                              className="px-2.5 py-1 rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium text-[11px] transition whitespace-nowrap"
                              title="Manage peer invitations and status"
                            >
                              Peers
                            </button>
                            <button
                              onClick={() => onSelectAssessment(asm.assessmentId)}
                              className="px-2.5 py-1 rounded-md bg-slate-900 text-white hover:bg-slate-800 font-medium text-[11px] transition shadow-2xs whitespace-nowrap flex items-center space-x-1"
                              title="View executive diagnostic report"
                            >
                              <BarChart3 className="w-3 h-3 text-teal-400" />
                              <span>Report</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-slate-100">
              {filteredLeaders.map(item => {
                const asm = item.assessment;
                const subject = item.subject;

                return (
                  <div key={asm.assessmentId} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900 text-sm truncate">
                          {subject.firstName} {subject.lastName}
                        </div>
                        <div className="text-slate-500 font-mono text-[11px] truncate">
                          {subject.email}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold shrink-0 border ${
                          asm.status === 'COMPLETED'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : asm.status === 'AWAITING_PEER_FEEDBACK'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-blue-50 text-blue-800 border border-blue-200'
                        }`}
                      >
                        {asm.status === 'AWAITING_PEER_FEEDBACK' ? 'Awaiting Peers' : asm.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-xl text-[11px] border border-slate-100">
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-semibold">Self Status</span>
                        <span
                          className={`inline-block mt-0.5 px-2 py-0.5 rounded text-[10px] font-semibold ${
                            item.isCompleted
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {item.selfAnsweredCount}/150 ({item.selfPercent}%)
                        </span>
                      </div>

                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-semibold">Peer Feedback</span>
                        <span className="font-mono font-bold text-slate-900 mt-0.5 inline-block">
                          {item.peerCompleted} / {item.peerTotal} completed
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => setPeerOversightAssessment(asm)}
                        className="flex-1 py-1.5 px-3 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium text-xs text-center transition"
                      >
                        Peers & Details
                      </button>
                      <button
                        onClick={() => onSelectAssessment(asm.assessmentId)}
                        className="flex-1 py-1.5 px-3 rounded-lg bg-slate-900 text-white hover:bg-slate-800 font-medium text-xs text-center transition shadow-2xs flex items-center justify-center space-x-1"
                      >
                        <BarChart3 className="w-3.5 h-3.5 text-teal-400" />
                        <span>View Report</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* SUB-TAB 2: EXECUTIVE REPORTS & ANALYTICS ROSTER         */}
      {/* ======================================================== */}
      {activeSubTab === 'reports' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredLeaders.map(item => {
              const asm = item.assessment;
              const subject = item.subject;

              return (
                <div
                  key={asm.assessmentId}
                  className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs hover:border-slate-300 transition flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-serif font-bold text-slate-900 text-base leading-tight truncate">
                          {subject.firstName} {subject.lastName}
                        </h3>
                        <p className="text-[11px] text-slate-500 font-mono truncate">{subject.email}</p>
                      </div>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded border shrink-0 ${
                          item.isCompleted
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {item.isCompleted ? '100% Completed' : `${item.selfPercent}% Answered`}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>Items Answered</span>
                        <span className="font-semibold text-slate-700">{item.selfAnsweredCount} / 150</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            item.isCompleted ? 'bg-emerald-600' : 'bg-teal-600'
                          }`}
                          style={{ width: `${item.selfPercent}%` }}
                        />
                      </div>
                    </div>

                    {/* Metadata & Benchmarks */}
                    <div className="grid grid-cols-2 gap-2 p-2 bg-slate-50 rounded-lg text-[11px]">
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-semibold">Overall Percentile</span>
                        <span className="font-bold text-slate-900 font-mono">
                          {item.overallPercentile !== null ? `${item.overallPercentile}th %ile` : 'Pending'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-semibold">Peer Responses</span>
                        <span className="font-bold text-slate-900 font-mono">
                          {item.peerCompleted} / {item.peerTotal} rater(s)
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    {!item.isCompleted && item.selfAssignment ? (
                      <button
                        onClick={() => handleAutoFill(item.selfAssignment?.assignmentId)}
                        className="px-2.5 py-1.5 rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold transition flex items-center space-x-1"
                        title="Simulate all 150 answers for preview"
                      >
                        <Sparkles className="w-3 h-3 text-amber-600" />
                        <span>Auto-fill 150</span>
                      </button>
                    ) : (
                      <div className="text-[11px] text-emerald-700 font-semibold flex items-center space-x-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Ready for Review</span>
                      </div>
                    )}

                    <button
                      onClick={() => onSelectAssessment(asm.assessmentId)}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 text-xs font-semibold transition shadow-2xs flex items-center space-x-1.5"
                    >
                      <span>View Full Report</span>
                      <ArrowRight className="w-3.5 h-3.5 text-teal-400" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 1: LAUNCH NEW ASSESSMENT                           */}
      {/* ======================================================== */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-serif font-bold text-lg text-slate-900">Launch New Assessment</h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAssessment} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Select Subject Executive
                </label>
                <select
                  required
                  value={newSubjectUserId}
                  onChange={e => setNewSubjectUserId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-teal-500"
                >
                  <option value="">-- Choose User --</option>
                  {users.map(u => (
                    <option key={u.id} value={u.id}>
                      {u.firstName} {u.lastName} ({u.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-600 space-y-1">
                <div className="font-semibold text-slate-800">Diagnostic Configuration</div>
                <div>• Taxonomy: Version 3 Hierarchy</div>
                <div>• Statements: 150 Behavioural Indicators</div>
                <div>• Automatically generates SELF assignment and creates analytical report slot</div>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs"
                >
                  Launch Diagnostic
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: PEER OVERSIGHT & ROSTER                         */}
      {/* ======================================================== */}
      {peerOversightAssessment && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-serif font-bold text-lg text-slate-900">
                  Assessment Oversight & Peer Roster
                </h3>
                <p className="text-xs text-slate-500">
                  Subject:{' '}
                  <strong>
                    {users.find(u => u.id === peerOversightAssessment.subjectUserId)?.firstName}{' '}
                    {users.find(u => u.id === peerOversightAssessment.subjectUserId)?.lastName}
                  </strong>
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    const asmId = peerOversightAssessment.assessmentId;
                    setPeerOversightAssessment(null);
                    onSelectAssessment(asmId);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 text-xs font-semibold flex items-center space-x-1.5 transition shadow-2xs"
                >
                  <BarChart3 className="w-3.5 h-3.5 text-teal-400" />
                  <span>View Report</span>
                </button>
                <button
                  onClick={() => setPeerOversightAssessment(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Confidentiality Warning */}
            <div className="bg-teal-50 border border-teal-200 rounded-xl p-3 text-xs text-teal-900 flex items-start space-x-2">
              <ShieldCheck className="w-4 h-4 text-teal-700 mt-0.5 flex-shrink-0" />
              <div>
                <span className="font-semibold">Privacy Governance:</span> Confidential individual rater responses are strictly anonymized and aggregated into high-level composite indices.
              </div>
            </div>

            {/* Peer Assignments List */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                PEER Assignments
              </h4>

              <div className="space-y-2">
                {peerInvitations
                  .filter(p => p.assessmentId === peerOversightAssessment.assessmentId)
                  .map(peer => (
                    <div
                      key={peer.invitationId}
                      className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-slate-900">{peer.name}</span>
                        <span className="text-slate-500 ml-2">({peer.relationship})</span>
                        <div className="text-slate-500 font-mono text-[11px]">{peer.email}</div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                            peer.status === 'COMPLETED'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {peer.status}
                        </span>

                        {peer.status !== 'COMPLETED' && (
                          <button
                            onClick={() => resendInvitation(peer.invitationId)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition"
                            title="Resend Invitation Email"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Admin Add Peer Form */}
            <form onSubmit={handleAddPeerFromAdmin} className="border-t border-slate-200 pt-4 space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                Direct Administrator Peer Addition
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="Peer Name"
                  value={newPeerName}
                  onChange={e => setNewPeerName(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs text-slate-900"
                />
                <input
                  type="email"
                  placeholder="Peer Email"
                  value={newPeerEmail}
                  onChange={e => setNewPeerEmail(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs text-slate-900"
                />
                <select
                  value={newPeerRel}
                  onChange={e => setNewPeerRel(e.target.value as any)}
                  className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs text-slate-900"
                >
                  <option value="Manager">Manager</option>
                  <option value="Peer">Peer</option>
                  <option value="Direct Report">Direct Report</option>
                  <option value="Board Member">Board Member</option>
                  <option value="Colleague">Colleague</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
              >
                Assign Peer Assessor
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
