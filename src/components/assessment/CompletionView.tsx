import React from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, Users, Home, ShieldCheck } from 'lucide-react';

interface CompletionViewProps {
  assignmentId: string;
  onViewReport: (assessmentId: string) => void;
  onManagePeers: (assessmentId: string) => void;
  onReturnHome: () => void;
}

export const CompletionView: React.FC<CompletionViewProps> = ({
  assignmentId,
  onManagePeers,
  onReturnHome,
}) => {
  const { assignments, assessments, responses } = useApp();

  const assignment = assignments.find(a => a.assignmentId === assignmentId);
  const assessment = assignment ? assessments.find(a => a.assessmentId === assignment.assessmentId) : null;

  if (!assignment || !assessment) {
    return (
      <div className="bg-white border border-[#E3E6EB] rounded-[12px] p-8 text-center text-[#556070]">
        Assignment record not found.
      </div>
    );
  }

  const isSelf = assignment.respondentType === 'SELF';
  const answeredCount = responses.filter(
    r => r.assignmentId === assignmentId && r.responseValue !== 'UNANSWERED'
  ).length;

  return (
    <div className="bg-white border border-[#E3E6EB] rounded-[12px] p-8 sm:p-10 text-center space-y-6">
      {/* Success Icon */}
      <div className="inline-flex w-14 h-14 rounded-full bg-[#E3F2EF] text-[#0F766E] items-center justify-center mx-auto">
        <CheckCircle2 className="w-8 h-8 stroke-[2.2]" />
      </div>

      {/* Title & Copy */}
      {isSelf ? (
        <div className="space-y-2">
          <div className="text-[12px] font-semibold text-[#0F766E] uppercase tracking-wider">
            Diagnostic Submitted
          </div>
          <h1 className="text-[26px] font-semibold text-[#0B1324] tracking-tight">
            Assessment complete
          </h1>
          <p className="text-[14px] text-[#556070] max-w-md mx-auto leading-relaxed">
            You've completed all 150 questions in your Kindlytics Leadership Diagnostic. Your responses have been securely submitted to the administrative scoring engine.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="text-[12px] font-semibold text-[#0F766E] uppercase tracking-wider">
            Feedback Submitted
          </div>
          <h1 className="text-[26px] font-semibold text-[#0B1324] tracking-tight">
            Peer feedback submitted
          </h1>
          <p className="text-[14px] text-[#556070] max-w-md mx-auto leading-relaxed">
            Thank you. Your leadership evaluation has been encrypted and submitted. Individual rater scores remain strictly confidential.
          </p>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3 bg-[#F5F6F8] border border-[#E3E6EB] rounded-lg p-4 text-center">
        <div>
          <div className="text-[22px] font-bold text-[#0B1324]">150</div>
          <div className="text-[12px] text-[#556070]">Total items</div>
        </div>
        <div className="border-x border-[#E3E6EB]">
          <div className="text-[22px] font-bold text-[#0F766E]">{answeredCount}</div>
          <div className="text-[12px] text-[#556070]">Answered</div>
        </div>
        <div>
          <div className="text-[22px] font-bold text-[#0B1324]">100%</div>
          <div className="text-[12px] text-[#556070]">Complete</div>
        </div>
      </div>

      {/* Action CTAs */}
      <div className="space-y-3 pt-2">
        <button
          type="button"
          onClick={onReturnHome}
          className="btn-primary w-full h-[44px]"
        >
          <Home className="w-4 h-4" />
          <span>Return to home</span>
        </button>

        {isSelf && (
          <button
            type="button"
            onClick={() => onManagePeers(assessment.assessmentId)}
            className="btn-secondary w-full h-[44px]"
          >
            <Users className="w-4 h-4 text-[#0F766E]" />
            <span>Manage peer evaluators</span>
          </button>
        )}

        {!isSelf && (
          <div className="text-[12px] text-[#556070] flex items-center justify-center gap-1.5 pt-1">
            <ShieldCheck className="w-4 h-4 text-[#0F766E]" />
            <span>Multi-rater anonymity strictly preserved</span>
          </div>
        )}
      </div>
    </div>
  );
};
