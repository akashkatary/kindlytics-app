import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ArrowRight,
  Clock,
  CheckCircle2,
  Users,
  UserPlus,
  Send,
  History as HistoryIcon,
  FileCheck,
  ChevronRight,
  Check,
} from 'lucide-react';

interface UserHomeProps {
  onStartAssessment: (assignmentId: string) => void;
  onOpenPeerModal: (assessmentId: string) => void;
  onViewReport: (assessmentId: string) => void;
}

export const UserHome: React.FC<UserHomeProps> = ({
  onStartAssessment,
  onOpenPeerModal,
  onViewReport,
}) => {
  const {
    currentUser,
    assessments,
    assignments,
    responses,
    peerInvitations,
    users,
    resendInvitation,
  } = useApp();

  const [resentId, setResentId] = useState<string | null>(null);

  if (!currentUser) return null;

  const isAdmin = currentUser.systemRole === 'ADMIN';

  // Time-of-day greeting
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  // 1. Self-assessment details
  const selfAssignment = assignments.find(
    a => a.respondentUserId === currentUser.id && a.respondentType === 'SELF'
  );
  const selfAssessment = selfAssignment
    ? assessments.find(a => a.assessmentId === selfAssignment.assessmentId)
    : null;

  const selfAnsweredCount = selfAssignment
    ? responses.filter(r => r.assignmentId === selfAssignment.assignmentId && r.responseValue !== 'UNANSWERED').length
    : 0;

  const totalQuestions = 150;
  const selfPercent = Math.min(100, Math.round((selfAnsweredCount / totalQuestions) * 100));
  const isSelfComplete = selfAssignment?.status === 'COMPLETED' || selfPercent === 100;
  const currentPage = selfAssignment?.currentPage || Math.min(15, Math.floor(selfAnsweredCount / 10) + 1);
  const remainingQuestions = Math.max(0, totalQuestions - selfAnsweredCount);
  const minutesLeft = Math.max(1, Math.round((remainingQuestions * 18) / 60));

  // 2. Peer Feedback on currentUser
  const myInvitedPeers = selfAssessment
    ? peerInvitations.filter(i => i.assessmentId === selfAssessment.assessmentId)
    : [];
  const completedPeersCount = myInvitedPeers.filter(p => p.status === 'COMPLETED').length;
  const awaitingPeersCount = myInvitedPeers.length - completedPeersCount;
  const isPeerStageComplete = completedPeersCount >= 3;

  // 3. Feedback requests (colleague assessments assigned to currentUser as PEER)
  const peerRequests = assignments.filter(
    a => a.respondentUserId === currentUser.id && a.respondentType === 'PEER'
  );

  // 4. History (completed past assessments or self if completed)
  const pastCompletedReviews = peerRequests.filter(a => a.status === 'COMPLETED');

  const handleResend = (invitationId: string) => {
    resendInvitation(invitationId);
    setResentId(invitationId);
    setTimeout(() => setResentId(null), 2500);
  };

  return (
    <div className="space-y-8">
      {/* ======================================================== */}
      {/* HEADER: Greeting & Summary                               */}
      {/* ======================================================== */}
      <div>
        <div className="text-[12px] font-semibold text-[#0F766E] uppercase tracking-wider mb-1">
          Executive Leadership Diagnostic
        </div>
        <h1 className="text-[28px] font-semibold text-[#0B1324] tracking-tight leading-tight">
          {greeting}, {currentUser.firstName}
        </h1>
        <p className="text-[14px] text-[#556070] mt-1">
          Track your personal diagnostic progress, manage peer feedback requests, and view diagnostic milestones.
        </p>
      </div>

      {/* ======================================================== */}
      {/* ROW 1: Self-Assessment Card + Leadership Cycle Card      */}
      {/* ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Step 1 · Self-assessment (lg:col-span-7) */}
        <div className="lg:col-span-7 bg-white border border-[#E3E6EB] rounded-[12px] p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-[12px] font-semibold text-[#556070] uppercase tracking-wider">
                Step 1 · Self-assessment
              </span>
              <span
                className={
                  isSelfComplete
                    ? 'pill-completed'
                    : selfAnsweredCount > 0
                    ? 'pill-in-progress'
                    : 'pill-not-started'
                }
              >
                {isSelfComplete ? 'Completed' : selfAnsweredCount > 0 ? 'In progress' : 'Not started'}
              </span>
            </div>

            <div className="flex items-baseline gap-3 mb-2">
              <span className="text-[38px] font-bold text-[#0B1324] tracking-tight">
                {selfPercent}%
              </span>
              <span className="text-[14px] text-[#556070]">
                {selfAnsweredCount} of {totalQuestions} answered
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-2.5 bg-[#EEF0F3] rounded-full overflow-hidden mb-5">
              <div
                className="h-full bg-[#0F766E] rounded-full transition-all duration-300"
                style={{ width: `${selfPercent}%` }}
              />
            </div>

            {/* Assessment metadata */}
            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[#E3E6EB] text-[13px]">
              <div>
                <span className="text-[#556070] block">Estimated time left:</span>
                <span className="font-semibold text-[#0B1324]">
                  {isSelfComplete ? '0 min' : `~${minutesLeft} min remaining`}
                </span>
              </div>
              <div>
                <span className="text-[#556070] block">Current position:</span>
                <span className="font-semibold text-[#0B1324]">
                  {isSelfComplete ? 'Diagnostic complete' : `Page ${currentPage} of 15`}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4">
            {selfAssignment && (
              <button
                type="button"
                onClick={() => onStartAssessment(selfAssignment.assignmentId)}
                className="btn-primary w-full sm:w-auto h-[44px]"
              >
                <span>{isSelfComplete ? 'Review self-assessment' : selfAnsweredCount > 0 ? 'Continue assessment' : 'Start self-assessment'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Your leadership cycle (lg:col-span-5) */}
        <div className="lg:col-span-5 bg-white border border-[#E3E6EB] rounded-[12px] p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="text-[12px] font-semibold text-[#556070] uppercase tracking-wider mb-2">
              Your leadership cycle
            </div>
            <h2 className="text-[18px] font-semibold text-[#0B1324] mb-4">
              Diagnostic progression
            </h2>

            <div className="space-y-4">
              {/* Step 1 */}
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-[13px] font-semibold shrink-0 mt-0.5 ${
                    isSelfComplete
                      ? 'bg-[#E3F2EF] text-[#0F766E]'
                      : 'bg-[#0B1324] text-white'
                  }`}
                >
                  {isSelfComplete ? <Check className="w-4 h-4 stroke-[2.5]" /> : '1'}
                </div>
                <div className="flex-1">
                  <div className="text-[14px] font-semibold text-[#0B1324]">
                    Self-assessment
                  </div>
                  <div className="text-[13px] text-[#556070]">
                    {isSelfComplete ? '150 of 150 questions completed' : `${selfAnsweredCount} of 150 answered`}
                  </div>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-[13px] font-semibold shrink-0 mt-0.5 ${
                    isPeerStageComplete
                      ? 'bg-[#E3F2EF] text-[#0F766E]'
                      : 'bg-[#EEF0F3] text-[#556070]'
                  }`}
                >
                  {isPeerStageComplete ? <Check className="w-4 h-4 stroke-[2.5]" /> : '2'}
                </div>
                <div className="flex-1">
                  <div className="text-[14px] font-semibold text-[#0B1324]">
                    Peer feedback
                  </div>
                  <div className="text-[13px] text-[#556070]">
                    {completedPeersCount} completed · {awaitingPeersCount} awaiting
                  </div>
                </div>
              </div>

              {/* Step 3 - Visible exclusively to Administrators */}
              {isAdmin && (
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-[13px] font-semibold shrink-0 mt-0.5 ${
                      isSelfComplete
                        ? 'bg-[#E3F2EF] text-[#0F766E]'
                        : 'bg-[#EEF0F3] text-[#556070]'
                    }`}
                  >
                    {isSelfComplete ? <Check className="w-4 h-4 stroke-[2.5]" /> : '3'}
                  </div>
                  <div className="flex-1">
                    <div className="text-[14px] font-semibold text-[#0B1324]">
                      Leadership report
                    </div>
                    <div className="text-[13px] text-[#556070]">
                      {isSelfComplete
                        ? 'Executive brief generated & calibrated'
                        : 'Awaiting diagnostic completion'}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-[#E3E6EB] text-[12px] text-[#556070]">
            All responses are encrypted and processed through Kindlytics normative calibration.
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* SECTION 2: Feedback on your leadership                    */}
      {/* ======================================================== */}
      <div id="peer-feedback-section" className="bg-white border border-[#E3E6EB] rounded-[12px] p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-[18px] font-semibold text-[#0B1324]">
              Feedback on your leadership
            </h2>
            <p className="text-[14px] text-[#556070] mt-0.5">
              360 peer perspectives calibrate and ground your executive behavioural index.
            </p>
          </div>
          {selfAssessment && (
            <button
              type="button"
              onClick={() => onOpenPeerModal(selfAssessment.assessmentId)}
              className="btn-secondary h-[42px] shrink-0"
            >
              <UserPlus className="w-4 h-4 text-[#0F766E]" />
              <span>Invite colleagues</span>
            </button>
          )}
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-3 sm:gap-6 p-4 rounded-xl bg-[#F5F6F8] border border-[#E3E6EB] mb-6">
          <div className="text-center sm:text-left">
            <div className="text-[24px] font-bold text-[#0B1324]">{myInvitedPeers.length}</div>
            <div className="text-[13px] text-[#556070]">Invited</div>
          </div>
          <div className="text-center sm:text-left border-x border-[#E3E6EB] px-3 sm:px-6">
            <div className="text-[24px] font-bold text-[#0F766E]">{completedPeersCount}</div>
            <div className="text-[13px] text-[#556070]">Completed</div>
          </div>
          <div className="text-center sm:text-left">
            <div className="text-[24px] font-bold text-[#8A4307]">{awaitingPeersCount}</div>
            <div className="text-[13px] text-[#556070]">Awaiting</div>
          </div>
        </div>

        {/* List or Empty State */}
        {myInvitedPeers.length === 0 ? (
          <div className="text-center py-8 px-4 rounded-lg border border-dashed border-[#D5DAE1]">
            <Users className="w-10 h-10 text-[#AAB3C2] mx-auto mb-2.5" />
            <h3 className="text-[15px] font-semibold text-[#0B1324]">
              No peer evaluators invited yet
            </h3>
            <p className="text-[13px] text-[#556070] max-w-sm mx-auto mt-1 mb-4">
              Invite 3 to 5 colleagues (manager, direct reports, peers) to give you multi-rater leadership feedback.
            </p>
            {selfAssessment && (
              <button
                type="button"
                onClick={() => onOpenPeerModal(selfAssessment.assessmentId)}
                className="btn-primary h-[40px]"
              >
                <UserPlus className="w-4 h-4" />
                <span>Invite colleagues</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto no-scrollbar">
            <div className="space-y-2.5 min-w-[500px]">
              {myInvitedPeers.map(peer => {
                const isComplete = peer.status === 'COMPLETED';
                return (
                  <div
                    key={peer.invitationId}
                    className="p-3.5 rounded-lg border border-[#E3E6EB] bg-white flex items-center justify-between hover:border-[#C2C8D2] transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#F5F6F8] border border-[#E3E6EB] text-[#0B1324] font-semibold text-xs flex items-center justify-center shrink-0">
                        {peer.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                      <div>
                        <div className="text-[14px] font-medium text-[#0B1324]">{peer.name}</div>
                        <div className="text-[12px] text-[#556070]">
                          {peer.relationship} · {peer.email}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={isComplete ? 'pill-completed' : 'pill-warning'}>
                        {isComplete ? 'Completed' : 'Pending response'}
                      </span>
                      {!isComplete && (
                        <button
                          type="button"
                          onClick={() => handleResend(peer.invitationId)}
                          disabled={resentId === peer.invitationId}
                          className="h-[34px] px-3 rounded-lg border border-[#D5DAE1] bg-white text-[12px] font-medium text-[#0B1324] hover:bg-[#F5F6F8] transition-colors flex items-center gap-1.5"
                        >
                          <Send className="w-3 h-3 text-[#556070]" />
                          <span>{resentId === peer.invitationId ? 'Sent!' : 'Resend'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* SECTION 3: Feedback requests                             */}
      {/* ======================================================== */}
      <div id="feedback-requests-section" className="bg-white border border-[#E3E6EB] rounded-[12px] p-6 sm:p-7">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-[18px] font-semibold text-[#0B1324]">
              Feedback requests
            </h2>
            <p className="text-[14px] text-[#556070] mt-0.5">
              Leadership evaluations requested by your colleagues.
            </p>
          </div>
          {peerRequests.length > 0 && (
            <span className="text-[13px] font-medium text-[#556070]">
              {peerRequests.length} assigned
            </span>
          )}
        </div>

        {peerRequests.length === 0 ? (
          <div className="text-center py-8 px-4 rounded-lg border border-dashed border-[#D5DAE1]">
            <FileCheck className="w-10 h-10 text-[#AAB3C2] mx-auto mb-2" />
            <h3 className="text-[15px] font-semibold text-[#0B1324]">
              No pending feedback requests
            </h3>
            <p className="text-[13px] text-[#556070] mt-1">
              When colleagues request your 360 feedback, they will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto no-scrollbar">
            <div className="space-y-3 min-w-[540px]">
              {peerRequests.map(req => {
                const targetAssessment = assessments.find(a => a.assessmentId === req.assessmentId);
                const targetLeader = targetAssessment
                  ? users.find(u => u.id === targetAssessment.subjectUserId)
                  : null;

                const reqResponses = responses.filter(
                  r => r.assignmentId === req.assignmentId && r.responseValue !== 'UNANSWERED'
                );
                const reqAnsweredCount = reqResponses.length;
                const reqPercent = Math.round((reqAnsweredCount / totalQuestions) * 100);
                const isComplete = req.status === 'COMPLETED' || reqPercent === 100;

                const leaderName = targetLeader
                  ? `${targetLeader.firstName} ${targetLeader.lastName}`
                  : targetAssessment?.title || 'Colleague Leader';

                const initials = targetLeader
                  ? `${targetLeader.firstName[0]}${targetLeader.lastName[0]}`
                  : 'CL';

                return (
                  <div
                    key={req.assignmentId}
                    className="p-4 rounded-lg border border-[#E3E6EB] bg-white flex items-center justify-between gap-4 hover:border-[#C2C8D2] transition-colors"
                  >
                    {/* Left: Avatar initials, Name, Relationship */}
                    <div className="flex items-center gap-3.5 min-w-[200px]">
                      <div className="w-10 h-10 rounded-full bg-[#1A2640] text-white font-semibold text-xs flex items-center justify-center shrink-0">
                        {initials}
                      </div>
                      <div>
                        <div className="text-[14px] font-semibold text-[#0B1324]">
                          {leaderName}
                        </div>
                        <div className="text-[12px] text-[#556070]">
                          Peer feedback · {req.relationship || 'Colleague'}
                        </div>
                      </div>
                    </div>

                    {/* Middle: Progress Bar */}
                    <div className="flex-1 max-w-[220px]">
                      <div className="flex items-center justify-between text-[12px] text-[#556070] mb-1">
                        <span>{reqAnsweredCount} of {totalQuestions} answered</span>
                        <span className="font-semibold text-[#0B1324]">{reqPercent}%</span>
                      </div>
                      <div className="w-full h-2 bg-[#EEF0F3] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#0F766E] rounded-full"
                          style={{ width: `${reqPercent}%` }}
                        />
                      </div>
                    </div>

                    {/* Right: Status Pill & Action Button */}
                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={
                          isComplete
                            ? 'pill-completed'
                            : reqAnsweredCount > 0
                            ? 'pill-in-progress'
                            : 'pill-not-started'
                        }
                      >
                        {isComplete ? 'Completed' : reqAnsweredCount > 0 ? 'In progress' : 'Not started'}
                      </span>

                      <button
                        type="button"
                        onClick={() => onStartAssessment(req.assignmentId)}
                        className={`h-[38px] px-3.5 rounded-lg text-[13px] font-medium transition-colors flex items-center gap-1.5 ${
                          isComplete
                            ? 'btn-secondary text-[#556070]'
                            : 'btn-primary'
                        }`}
                      >
                        <span>{isComplete ? 'Review' : reqAnsweredCount > 0 ? 'Continue' : 'Start'}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* SECTION 4: Assessment History                            */}
      {/* ======================================================== */}
      <div id="history-section" className="bg-white border border-[#E3E6EB] rounded-[12px] p-6 sm:p-7">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-[18px] font-semibold text-[#0B1324]">
              Assessment history
            </h2>
            <p className="text-[14px] text-[#556070] mt-0.5">
              Archived diagnostic evaluations and completed peer feedback history.
            </p>
          </div>
        </div>

        {pastCompletedReviews.length === 0 && !isSelfComplete ? (
          <div className="text-center py-8 px-4 rounded-lg border border-dashed border-[#D5DAE1]">
            <HistoryIcon className="w-10 h-10 text-[#AAB3C2] mx-auto mb-2" />
            <h3 className="text-[15px] font-semibold text-[#0B1324]">
              No assessment history yet
            </h3>
            <p className="text-[13px] text-[#556070] max-w-md mx-auto mt-1">
              Your historical diagnostic evaluations and completed peer contributions will be archived here once finalised.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto no-scrollbar">
            <div className="space-y-2.5 min-w-[500px]">
              {isSelfComplete && selfAssessment && (
                <div className="p-3.5 rounded-lg border border-[#E3E6EB] bg-white flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#E3F2EF] text-[#0F766E] flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[14px] font-semibold text-[#0B1324]">
                        {selfAssessment.title} (Self Diagnostic)
                      </div>
                      <div className="text-[12px] text-[#556070]">
                        Completed · 150 questions evaluated
                      </div>
                    </div>
                  </div>
                  <span className="pill-completed">Finalised</span>
                </div>
              )}

              {pastCompletedReviews.map(r => (
                <div
                  key={r.assignmentId}
                  className="p-3.5 rounded-lg border border-[#E3E6EB] bg-white flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#E3F2EF] text-[#0F766E] flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[14px] font-semibold text-[#0B1324]">
                        Peer Review for Colleague
                      </div>
                      <div className="text-[12px] text-[#556070]">
                        Completed · 150 questions evaluated
                      </div>
                    </div>
                  </div>
                  <span className="pill-completed">Submitted</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
