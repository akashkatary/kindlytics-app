import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { BinaryResponse } from '../../types';

interface AssessmentEngineProps {
  assignmentId: string;
  onBack: () => void;
  onComplete: (assignmentId: string) => void;
  onOpenPeerInviteModal: (assessmentId: string) => void;
}

export const AssessmentEngine: React.FC<AssessmentEngineProps> = ({
  assignmentId,
  onBack,
  onComplete,
}) => {
  const {
    currentUser,
    assignments,
    assessments,
    questions,
    responses,
    saveResponse,
    setAssignmentPage,
    users,
  } = useApp();

  const assignment = assignments.find(a => a.assignmentId === assignmentId);
  const assessment = assignment ? assessments.find(a => a.assessmentId === assignment.assessmentId) : null;
  const subjectUser = assessment ? users.find(u => u.id === assessment.subjectUserId) : null;

  const [currentPage, setCurrentPage] = useState<number>(assignment?.currentPage || 1);
  const [saveIndicator, setSaveIndicator] = useState(false);

  useEffect(() => {
    if (assignment?.currentPage) {
      setCurrentPage(assignment.currentPage);
    }
  }, [assignment?.currentPage]);

  if (!assignment || !assessment || !currentUser) {
    return (
      <div className="min-h-screen bg-[#F5F6F8] flex items-center justify-center p-6 text-center">
        <div className="bg-white border border-[#E3E6EB] rounded-[12px] p-8 max-w-md w-full">
          <p className="text-[#0B1324] font-semibold mb-4">Assessment assignment not found.</p>
          <button type="button" onClick={onBack} className="btn-secondary">
            Return to home
          </button>
        </div>
      </div>
    );
  }

  const isSelf = assignment.respondentType === 'SELF';
  const totalQuestions = 150;
  const questionsPerPage = 10;
  const totalPages = Math.ceil(totalQuestions / questionsPerPage); // 15 pages

  // Slice questions for current page (1-indexed)
  const startIndex = (currentPage - 1) * questionsPerPage;
  const endIndex = Math.min(startIndex + questionsPerPage, totalQuestions);
  const pageQuestions = questions.slice(startIndex, endIndex);

  // Response map for this specific assignment
  const responseMap = useMemo(() => {
    const map = new Map<string, BinaryResponse>();
    responses
      .filter(r => r.assignmentId === assignmentId)
      .forEach(r => map.set(r.questionId, r.responseValue));
    return map;
  }, [responses, assignmentId]);

  // Overall answered stats
  const answeredCount = questions.filter(q => {
    if (!q) return false;
    const val = responseMap.get(q.questionId);
    return val === 'YES' || val === 'NO';
  }).length;

  const percentComplete = Math.min(100, Math.round((answeredCount / totalQuestions) * 100));

  // Current page answered count
  const pageAnsweredCount = pageQuestions.filter(q => {
    if (!q) return false;
    const val = responseMap.get(q.questionId);
    return val === 'YES' || val === 'NO';
  }).length;

  // Handle immediate autosave on Yes/No click
  const handleSelectResponse = (questionId: string, value: 'YES' | 'NO') => {
    const currentVal = responseMap.get(questionId);
    const nextVal = currentVal === value ? 'UNANSWERED' : value;
    saveResponse(assessment.assessmentId, assignmentId, questionId, nextVal);

    setSaveIndicator(true);
    setTimeout(() => setSaveIndicator(false), 1000);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      const next = currentPage + 1;
      setCurrentPage(next);
      setAssignmentPage(assignmentId, next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      const prev = currentPage - 1;
      setCurrentPage(prev);
      setAssignmentPage(assignmentId, prev);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleJumpToPage = (pageNum: number) => {
    setCurrentPage(pageNum);
    setAssignmentPage(assignmentId, pageNum);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = () => {
    onComplete(assignmentId);
  };

  const assessmentDisplayName = isSelf
    ? 'Leadership Diagnostic · Self-assessment'
    : `Leadership Diagnostic · Peer feedback for ${subjectUser?.firstName || 'Colleague'} ${subjectUser?.lastName || ''}`;

  return (
    <div className="min-h-screen bg-[#F5F6F8] flex flex-col font-sans text-[#0B1324]">
      {/* ======================================================== */}
      {/* TOP BAR: Exit, Assessment Name, Saved State & Progress   */}
      {/* ======================================================== */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E3E6EB]">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 h-[56px] lg:h-[52px] flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="h-[36px] px-3 rounded-lg border border-[#D5DAE1] bg-white text-[13px] font-medium text-[#0B1324] hover:bg-[#F5F6F8] transition-colors flex items-center gap-1.5 shrink-0"
            >
              <ArrowLeft className="w-4 h-4 text-[#556070]" />
              <span>Exit</span>
            </button>
            <div className="hidden sm:block h-5 w-[1px] bg-[#E3E6EB] shrink-0" />
            <h1 className="text-[14px] sm:text-[15px] font-semibold text-[#0B1324] truncate max-w-[200px] sm:max-w-md">
              {assessmentDisplayName}
            </h1>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#556070]">
              <span className="w-2 h-2 rounded-full bg-[#0F766E]" />
              <span className="hidden sm:inline">All changes saved</span>
              <span className="sm:hidden">Saved</span>
            </div>
          </div>
        </div>

        {/* Thin full-width progress bar directly beneath top bar */}
        <div className="w-full h-1 bg-[#EEF0F3]">
          <div
            className="h-full bg-[#0F766E] transition-all duration-300"
            style={{ width: `${percentComplete}%` }}
          />
        </div>
      </header>

      {/* ======================================================== */}
      {/* MAIN CONTAINER: Main column + Right navigation column    */}
      {/* ======================================================== */}
      <div className="max-w-[1260px] w-full mx-auto px-4 sm:px-6 py-4 lg:py-4 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Main Column (lg:col-span-9) */}
          <div className="lg:col-span-9 space-y-3">
            {/* Compact Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1">
              <div>
                <div className="text-[11px] font-semibold text-[#0F766E] uppercase tracking-wider">
                  Page {currentPage} of {totalPages} · Questions {startIndex + 1}–{endIndex}
                </div>
                <h2 className="text-[18px] sm:text-[20px] font-semibold text-[#0B1324] tracking-tight leading-snug">
                  Behavioural diagnostic traits
                </h2>
              </div>
              <p className="text-[13px] text-[#556070] sm:text-right">
                {isSelf
                  ? 'Select Yes if the trait describes you, or No if it does not.'
                  : `Select Yes if the trait describes ${subjectUser?.firstName || 'this colleague'}, or No if it does not.`}
              </p>
            </div>

            {/* Questions Grid: 1 column on mobile, 2 columns (5 rows) on tablet/laptop/desktop */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {pageQuestions.map((q, idx) => {
                if (!q) return null;
                const globalIndex = startIndex + idx + 1;
                const currentVal = responseMap.get(q.questionId);
                const isYes = currentVal === 'YES';
                const isNo = currentVal === 'NO';
                const questionLabel = q.questionName || `Ques${q.sequence}`;

                return (
                  <div
                    key={q.questionId}
                    className="bg-white border border-[#E3E6EB] rounded-[10px] px-4 py-3 md:py-2.5 md:min-h-[60px] flex flex-col md:flex-row md:items-center justify-between gap-2.5 transition-colors hover:border-[#C2C8D2]"
                  >
                    {/* Question Word/Phrase and Question Number */}
                    <div className="flex items-center gap-2.5 flex-1 min-w-0">
                      {/* Geist Mono ONLY for question number */}
                      <span className="font-mono text-[13px] font-semibold text-[#7D8899] shrink-0 min-w-[24px]">
                        {String(globalIndex).padStart(2, '0')}.
                      </span>
                      <p className="text-[14px] sm:text-[15px] font-medium text-[#0B1324] leading-snug">
                        {questionLabel}
                      </p>
                    </div>

                    {/* Yes / No Toggle Buttons: Full width 44px on mobile, compact inline on desktop */}
                    <div className="grid grid-cols-2 md:flex md:items-center gap-1.5 shrink-0 w-full md:w-auto">
                      <button
                        type="button"
                        onClick={() => handleSelectResponse(q.questionId, 'YES')}
                        className={`h-[44px] md:h-[36px] px-3.5 rounded-lg text-[13px] font-medium transition-all flex items-center justify-center gap-1 min-w-[58px] ${
                          isYes
                            ? 'bg-[#0F766E] text-white shadow-xs'
                            : 'bg-white border border-[#D5DAE1] text-[#0B1324] hover:bg-[#F5F6F8]'
                        }`}
                      >
                        {isYes && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                        <span>Yes</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSelectResponse(q.questionId, 'NO')}
                        className={`h-[44px] md:h-[36px] px-3.5 rounded-lg text-[13px] font-medium transition-all flex items-center justify-center gap-1 min-w-[58px] ${
                          isNo
                            ? 'bg-[#0F766E] text-white shadow-xs'
                            : 'bg-white border border-[#D5DAE1] text-[#0B1324] hover:bg-[#F5F6F8]'
                        }`}
                      >
                        {isNo && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                        <span>No</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer Pagination & Submit Controls */}
            <div className="bg-white border border-[#E3E6EB] rounded-[12px] px-4 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-3">
              <button
                type="button"
                onClick={handlePrevPage}
                disabled={currentPage === 1}
                className="btn-secondary h-[44px] md:h-[40px] w-full sm:w-auto disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous page</span>
              </button>

              <div className="text-[13px] font-medium text-[#556070] text-center">
                <span className="font-semibold text-[#0B1324]">{pageAnsweredCount}</span> of 10 answered on this page
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
                {currentPage < totalPages && (
                  <button
                    type="button"
                    onClick={handleNextPage}
                    className="btn-primary h-[44px] md:h-[40px] w-full sm:w-auto"
                  >
                    <span>Next page</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}

                {(currentPage === totalPages || answeredCount === totalQuestions) && (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className={`${
                      currentPage === totalPages ? 'btn-primary' : 'btn-secondary'
                    } h-[44px] md:h-[40px] w-full sm:w-auto`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Submit assessment</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Column (lg:col-span-3, stacks below on mobile) */}
          <div className="lg:col-span-3 space-y-3">
            {/* Overall Progress Card */}
            <div className="bg-white border border-[#E3E6EB] rounded-[12px] p-4">
              <div className="text-[11px] font-semibold text-[#556070] uppercase tracking-wider mb-1">
                Overall progress
              </div>

              <div className="flex items-baseline justify-between mb-2">
                <span className="text-[26px] font-bold text-[#0B1324] leading-none">
                  {percentComplete}%
                </span>
                <span className="text-[12px] text-[#556070]">
                  {answeredCount} of {totalQuestions} answered
                </span>
              </div>

              <div className="w-full h-1.5 bg-[#EEF0F3] rounded-full overflow-hidden mb-3.5">
                <div
                  className="h-full bg-[#0F766E] rounded-full transition-all duration-300"
                  style={{ width: `${percentComplete}%` }}
                />
              </div>

              {/* 5x3 Grid of Page Buttons */}
              <div>
                <div className="text-[12px] font-semibold text-[#0B1324] mb-2">
                  Assessment pages
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {Array.from({ length: totalPages }).map((_, i) => {
                    const pageNum = i + 1;
                    const pStart = i * questionsPerPage;
                    const pQuestions = questions.slice(pStart, pStart + questionsPerPage);
                    const isPageComplete =
                      pQuestions.length > 0 &&
                      pQuestions.every(q => {
                        const val = responseMap.get(q.questionId);
                        return val === 'YES' || val === 'NO';
                      });

                    const isCurrent = currentPage === pageNum;

                    let buttonClass = 'border border-[#E3E6EB] text-[#556070] hover:bg-[#F5F6F8]';
                    if (isCurrent) {
                      buttonClass = 'bg-[#0B1324] text-white font-semibold border border-[#0B1324]';
                    } else if (isPageComplete) {
                      buttonClass = 'bg-[#E3F2EF] text-[#0F766E] border border-[#0F766E]/30 font-medium';
                    }

                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => handleJumpToPage(pageNum)}
                        className={`h-[34px] rounded-lg text-[12px] transition-colors flex items-center justify-center ${buttonClass}`}
                        title={`Go to page ${pageNum} (${isPageComplete ? 'Completed' : 'Pending'})`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-[#E3E6EB] flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] text-[#556070]">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded bg-[#0B1324]" /> Current
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded bg-[#E3F2EF] border border-[#0F766E]/40" /> Complete
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded border border-[#E3E6EB]" /> To do
                </span>
              </div>
            </div>

            {/* Confidentiality Card */}
            <div className="bg-white border border-[#E3E6EB] rounded-[12px] p-4">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                <div className="text-[12px] text-[#556070] leading-relaxed">
                  <span className="font-semibold text-[#0B1324] block mb-0.5">
                    Confidential & calibrated
                  </span>
                  Responses are processed through Kindlytics normative scoring. Individual ratings remain private and protected under enterprise evaluation guidelines.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
