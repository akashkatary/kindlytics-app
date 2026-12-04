import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { RadarChart } from './RadarChart';
import { SelfVsPeerComparison } from './SelfVsPeerComparison';
import { DrilldownBehaviors } from './DrilldownBehaviors';
import {
  Download,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  Lightbulb,
  ArrowRight,
  ChevronDown,
  Layers,
  ArrowLeft,
} from 'lucide-react';

interface ExecutiveReportProps {
  assessmentId: string;
  onBack?: () => void;
  onSelectAssessment?: (assessmentId: string) => void;
}

export const ExecutiveReport: React.FC<ExecutiveReportProps> = ({
  assessmentId,
  onBack,
  onSelectAssessment,
}) => {
  const {
    getAssessmentReport,
    assessments,
    users,
    assignments,
    responses,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'PROFILE' | 'PEER' | 'DETAILS'>('OVERVIEW');

  const reportData = getAssessmentReport(assessmentId);

  // Ordinal percentile helper (51st, 52nd, 53rd, etc.)
  const formatPercentile = (n: number) => {
    const j = n % 10;
    const k = n % 100;
    if (j === 1 && k !== 11) return `${n}st`;
    if (j === 2 && k !== 12) return `${n}nd`;
    if (j === 3 && k !== 13) return `${n}rd`;
    return `${n}th`;
  };

  // Score band label helper (never show Top Decile for 53)
  const getCompositeBandLabel = (score: number) => {
    if (score >= 90) return 'Top Decile Executive';
    if (score >= 75) return 'Upper Quartile Executive';
    if (score >= 50) return 'Core Norm Benchmark';
    if (score >= 25) return 'Developing Practice';
    return 'Emerging Practice';
  };

  if (!reportData) {
    return (
      <div className="bg-white border border-[#E3E6EB] rounded-[12px] p-8 text-center text-[#556070] max-w-lg mx-auto">
        <p className="font-semibold text-[#0B1324] mb-2">Report Data Not Available</p>
        <p className="text-[13px] mb-4">No diagnostic responses recorded for this assessment ID.</p>
        {onBack && (
          <button type="button" onClick={onBack} className="btn-secondary">
            Return to assessments
          </button>
        )}
      </div>
    );
  }

  const { subject, assessment, selfScores, peerScores, peerThresholdMet } = reportData;

  // Calculate completeness for preliminary banner
  const selfAsg = assignments.find(
    a => a.assessmentId === assessment.assessmentId && a.respondentType === 'SELF'
  );
  const selfAnsweredCount = selfAsg
    ? responses.filter(r => r.assignmentId === selfAsg.assignmentId && r.responseValue !== 'UNANSWERED').length
    : 0;

  const peerAsgs = assignments.filter(
    a => a.assessmentId === assessment.assessmentId && a.respondentType === 'PEER'
  );
  const peersCompletedCount = peerAsgs.filter(p => p.status === 'COMPLETED').length;
  const isComplete = assessment.status === 'COMPLETED' || selfAnsweredCount === 150;

  const compositeScore = selfScores.overallPercentile;
  const compositeBand = getCompositeBandLabel(compositeScore);

  // Radar data for radar tab
  const radarData = selfScores.summaryCharacteristics.map(sc => {
    const peerSC = peerScores?.summaryCharacteristics.find(p => p.id === sc.id);
    return {
      label: sc.name,
      selfScore: sc.percentile,
      peerScore: peerSC?.percentile,
    };
  });

  return (
    <div className="space-y-6">
      {/* ======================================================== */}
      {/* TOP BAR: Breadcrumb, Leader Picker & Export PDF          */}
      {/* ======================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E3E6EB]">
        {/* Breadcrumb on left */}
        <div className="flex items-center gap-2 text-[14px]">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="p-1 rounded-md text-[#556070] hover:text-[#0B1324] hover:bg-[#F5F6F8] mr-1"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <span className="text-[#556070]">Assessments & reports</span>
          <span className="text-[#AAB3C2]">/</span>
          <span className="font-semibold text-[#0B1324]">
            {subject.firstName} {subject.lastName}
          </span>
        </div>

        {/* Right: Leader picker and Export PDF button */}
        <div className="flex items-center gap-3">
          {assessments.length > 1 && onSelectAssessment && (
            <div className="relative">
              <select
                value={assessment.assessmentId}
                onChange={e => onSelectAssessment(e.target.value)}
                className="h-[38px] pl-3 pr-8 bg-white border border-[#D5DAE1] rounded-lg text-[13px] font-medium text-[#0B1324] focus:outline-none focus:border-[#0F766E] appearance-none cursor-pointer"
              >
                {assessments.map(asm => {
                  const sUser = users.find(u => u.id === asm.subjectUserId);
                  const name = sUser ? `${sUser.firstName} ${sUser.lastName}` : asm.title;
                  return (
                    <option key={asm.assessmentId} value={asm.assessmentId}>
                      {name}
                    </option>
                  );
                })}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#556070] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            className="btn-secondary h-[38px] px-3.5 text-[13px]"
          >
            <Download className="w-4 h-4 text-[#556070]" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* HEADER: Avatar, Name, Email, Role                        */}
      {/* ======================================================== */}
      <div className="bg-white border border-[#E3E6EB] rounded-[12px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#0B1324] text-white font-bold text-lg flex items-center justify-center shrink-0">
            {subject.firstName[0]}
            {subject.lastName[0]}
          </div>
          <div>
            <div className="text-[12px] font-semibold text-[#0F766E] uppercase tracking-wider">
              Executive Leadership Report
            </div>
            <h1 className="text-[22px] font-semibold text-[#0B1324] tracking-tight">
              {subject.firstName} {subject.lastName}
            </h1>
            <p className="text-[13px] text-[#556070] mt-0.5">
              {subject.email} · Executive Participant
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={isComplete ? 'pill-completed' : 'pill-warning'}>
            {isComplete ? 'Fully calibrated' : 'Preliminary review'}
          </span>
        </div>
      </div>

      {/* ======================================================== */}
      {/* AMBER PRELIMINARY REPORT BANNER (if not complete)        */}
      {/* ======================================================== */}
      {!isComplete && (
        <div className="p-4 rounded-[12px] bg-[#FDF1E3] border border-[#8A4307]/20 flex items-start gap-3 text-[#8A4307]">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-[#8A4307]" />
          <div className="text-[13px] leading-relaxed">
            <span className="font-semibold block mb-0.5">
              Preliminary report
            </span>
            This report is currently based on {selfAnsweredCount} of 150 self-assessment responses and {peersCompletedCount} peer {peersCompletedCount === 1 ? 'response' : 'responses'}. Benchmarks and percentiles will calibrate dynamically once all 150 items and full peer evaluations are submitted.
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* UNDERLINE-STYLE TABS                                     */}
      {/* ======================================================== */}
      <div className="border-b border-[#E3E6EB] flex space-x-8 overflow-x-auto no-scrollbar">
        {[
          { id: 'OVERVIEW', label: 'Overview' },
          { id: 'PROFILE', label: 'Leadership profile' },
          { id: 'PEER', label: 'Peer feedback' },
          { id: 'DETAILS', label: 'Assessment details' },
        ].map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-3 text-[14px] font-medium transition-colors whitespace-nowrap border-b-2 -mb-[1px] ${
                isActive
                  ? 'border-[#0F766E] text-[#0B1324] font-semibold'
                  : 'border-transparent text-[#556070] hover:text-[#0B1324] hover:border-[#D5DAE1]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ======================================================== */}
      {/* TAB CONTENT: OVERVIEW                                    */}
      {/* ======================================================== */}
      {activeTab === 'OVERVIEW' && (
        <div className="space-y-6">
          {/* Row: Dark composite index card next to Leadership archetype card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Dark composite index card ("53 / 100") */}
            <div className="lg:col-span-5 bg-[#0B1324] border border-[#1A2640] rounded-[12px] p-6 sm:p-7 text-white flex flex-col justify-between">
              <div>
                <div className="text-[12px] font-semibold text-[#0F766E] uppercase tracking-wider mb-2">
                  Composite behavioural index
                </div>
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-[44px] font-bold text-white tracking-tight leading-none">
                    {compositeScore}
                  </span>
                  <span className="text-[20px] font-medium text-[#7D8899]">
                    / 100
                  </span>
                </div>
                <div className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#1A2640] border border-[#2D3A54] text-[13px] font-medium text-[#E3F2EF] mb-4">
                  {compositeBand}
                </div>
                <p className="text-[13px] text-[#AAB3C2] leading-relaxed">
                  Calibrated against the Kindlytics executive norm benchmark across 150 behavioural diagnostics.
                </p>
              </div>

              <div className="pt-4 border-t border-[#1A2640] text-[12px] text-[#7D8899] mt-4">
                Normative calibration: Version 3 Model
              </div>
            </div>

            {/* Leadership archetype card */}
            <div className="lg:col-span-7 bg-white border border-[#E3E6EB] rounded-[12px] p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <div className="text-[12px] font-semibold text-[#0F766E] uppercase tracking-wider mb-1">
                  Evaluated archetype
                </div>
                <h3 className="text-[20px] font-semibold text-[#0B1324] mb-2">
                  Strategic Architect & Catalyst
                </h3>
                <p className="text-[14px] text-[#556070] leading-relaxed">
                  Demonstrates clear north-star conviction, rapid pattern recognition under uncertainty, and decisive execution cadence. Highly effective at aligning cross-functional teams toward overarching strategic imperatives.
                </p>
              </div>

              <div className="pt-4 border-t border-[#E3E6EB] mt-4 flex items-center justify-between text-[13px]">
                <span className="text-[#556070]">Primary focus:</span>
                <span className="font-semibold text-[#0B1324]">Directional Clarity & Operational Momentum</span>
              </div>
            </div>
          </div>

          {/* 3 Key Characteristic Cards with Percentile + Bar */}
          <div>
            <div className="text-[12px] font-semibold text-[#556070] uppercase tracking-wider mb-3">
              Primary leadership pillars
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {selfScores.keyCharacteristics.map((kc, idx) => (
                <div
                  key={kc.id}
                  className="bg-white border border-[#E3E6EB] rounded-[12px] p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-medium text-[#556070]">
                      Characteristic {idx + 1}
                    </span>
                    <span className="pill-completed">
                      {formatPercentile(kc.percentile)} percentile
                    </span>
                  </div>

                  <h4 className="text-[16px] font-semibold text-[#0B1324]">
                    {kc.name}
                  </h4>

                  {/* Visual Bar */}
                  <div className="w-full h-2 bg-[#EEF0F3] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0F766E] rounded-full"
                      style={{ width: `${kc.percentile}%` }}
                    />
                  </div>

                  <div className="text-[12px] text-[#556070] flex items-center justify-between pt-1">
                    <span>Dimension score</span>
                    <span className="font-semibold text-[#0B1324]">{kc.percentile} / 100</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Summary Characteristics: Horizontal Bars (0–100) with 50th-percentile marker and Legend */}
          <div className="bg-white border border-[#E3E6EB] rounded-[12px] p-6 sm:p-7">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h3 className="text-[18px] font-semibold text-[#0B1324]">
                  Summary characteristics
                </h3>
                <p className="text-[13px] text-[#556070] mt-0.5">
                  Normative distribution across 6 executive behavioural dimensions.
                </p>
              </div>

              {/* Legend: Self, Norm, Peers */}
              <div className="flex items-center gap-4 text-[12px] font-medium text-[#556070]">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-[#0F766E]" />
                  <span>Self</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-[10px] border-r-2 border-[#7D8899]" />
                  <span>50th norm</span>
                </div>
                {peerThresholdMet && (
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#4F46E5]" />
                    <span>Peers</span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-5">
              {selfScores.summaryCharacteristics.map(sc => {
                const peerSC = peerScores?.summaryCharacteristics.find(p => p.id === sc.id);

                return (
                  <div key={sc.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="font-medium text-[#0B1324]">{sc.name}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-[#556070]">
                          Self: <strong className="text-[#0B1324]">{formatPercentile(sc.percentile)}</strong>
                        </span>
                        {peerThresholdMet && peerSC && (
                          <span className="text-[#4F46E5] font-medium">
                            Peers: {formatPercentile(peerSC.percentile)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Horizontal Bar (0 to 100) with 50th marker */}
                    <div className="relative w-full h-3 bg-[#EEF0F3] rounded-full overflow-visible">
                      {/* Self bar */}
                      <div
                        className="h-full bg-[#0F766E] rounded-full transition-all duration-300"
                        style={{ width: `${sc.percentile}%` }}
                      />

                      {/* 50th percentile vertical norm marker */}
                      <div
                        className="absolute left-1/2 -top-1 -bottom-1 w-[2px] bg-[#7D8899] z-10"
                        title="50th Percentile Norm"
                      />

                      {/* Peer dot marker if available */}
                      {peerThresholdMet && peerSC && (
                        <div
                          className="absolute -top-0.5 w-4 h-4 rounded-full bg-[#4F46E5] border-2 border-white shadow-xs z-20 -translate-x-1/2"
                          style={{ left: `${peerSC.percentile}%` }}
                          title={`Peer Average: ${peerSC.percentile}th percentile`}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Strengths & Development Opportunities Side by Side */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Strengths */}
            <div className="bg-white border border-[#E3E6EB] rounded-[12px] p-6 space-y-3">
              <h3 className="text-[16px] font-semibold text-[#0B1324]">
                Leadership strengths
              </h3>
              <ul className="text-[13px] text-[#556070] space-y-2.5">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#0B1324]">Vision & Direction:</strong> Articulates lucid long-range priorities that align cross-functional initiatives.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#0B1324]">Execution Cadence:</strong> Maintains institutional velocity through consistent milestones and clear accountability.
                  </span>
                </li>
              </ul>
            </div>

            {/* Development Opportunities */}
            <div className="bg-white border border-[#E3E6EB] rounded-[12px] p-6 space-y-3">
              <h3 className="text-[16px] font-semibold text-[#0B1324]">
                Development opportunities
              </h3>
              <ul className="text-[13px] text-[#556070] space-y-2.5">
                <li className="flex items-start gap-2.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#8A4307] mt-2 shrink-0" />
                  <span>
                    <strong className="text-[#0B1324]">Active Listening Intervals:</strong> Increase structured inquiry sessions prior to finalizing strategic decisions.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#8A4307] mt-2 shrink-0" />
                  <span>
                    <strong className="text-[#0B1324]">Grassroots Visibility:</strong> Formalize direct feedback touchpoints with operational and front-line contributors.
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* Teal-tinted Recommended Action Box */}
          <div className="p-6 rounded-[12px] bg-[#E3F2EF] border border-[#0F766E]/20 text-[#0B1324] space-y-2">
            <div className="text-[12px] font-semibold text-[#0F766E] uppercase tracking-wider">
              Recommended action
            </div>
            <h4 className="text-[16px] font-semibold text-[#0B1324]">
              Institutionalise Cross-Functional Perception Audits
            </h4>
            <p className="text-[13px] text-[#556070] leading-relaxed">
              Schedule bi-monthly 360 alignment touchpoints with adjacent functional leaders to evaluate operational friction, validate communication clarity, and accelerate collaborative velocity.
            </p>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB CONTENT: LEADERSHIP PROFILE (18 CBs)                 */}
      {/* ======================================================== */}
      {activeTab === 'PROFILE' && (
        <DrilldownBehaviors
          cbScores={selfScores.compositeBehaviours}
          peerCBScores={peerScores?.compositeBehaviours}
        />
      )}

      {/* ======================================================== */}
      {/* TAB CONTENT: PEER FEEDBACK (Self vs Peer Comparison)     */}
      {/* ======================================================== */}
      {activeTab === 'PEER' && <SelfVsPeerComparison reportData={reportData} />}

      {/* ======================================================== */}
      {/* TAB CONTENT: ASSESSMENT DETAILS                          */}
      {/* ======================================================== */}
      {activeTab === 'DETAILS' && (
        <div className="bg-white border border-[#E3E6EB] rounded-[12px] p-6 space-y-6">
          <div>
            <h3 className="text-[18px] font-semibold text-[#0B1324]">
              Diagnostic administration metadata
            </h3>
            <p className="text-[13px] text-[#556070] mt-0.5">
              Taxonomy configuration, versioning, and mathematical audit trail.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-[13px]">
            <div className="p-4 bg-[#F5F6F8] rounded-lg border border-[#E3E6EB]">
              <div className="text-[#556070]">Taxonomy version</div>
              <div className="font-semibold text-[#0B1324] text-[14px] mt-1">Version 3 Diagnostic</div>
            </div>
            <div className="p-4 bg-[#F5F6F8] rounded-lg border border-[#E3E6EB]">
              <div className="text-[#556070]">Total statements</div>
              <div className="font-semibold text-[#0B1324] text-[14px] mt-1">150 Diagnostic items</div>
            </div>
            <div className="p-4 bg-[#F5F6F8] rounded-lg border border-[#E3E6EB]">
              <div className="text-[#556070]">Response architecture</div>
              <div className="font-semibold text-[#0B1324] text-[14px] mt-1">Binary (Yes / No)</div>
            </div>
            <div className="p-4 bg-[#F5F6F8] rounded-lg border border-[#E3E6EB]">
              <div className="text-[#556070]">Scoring methodology</div>
              <div className="font-semibold text-[#0B1324] text-[14px] mt-1">Normative matrix calibration</div>
            </div>
            <div className="p-4 bg-[#F5F6F8] rounded-lg border border-[#E3E6EB]">
              <div className="text-[#556070]">Peer reporting threshold</div>
              <div className="font-semibold text-[#0B1324] text-[14px] mt-1">Min 2 completed reviews</div>
            </div>
            <div className="p-4 bg-[#F5F6F8] rounded-lg border border-[#E3E6EB]">
              <div className="text-[#556070]">Anonymity standard</div>
              <div className="font-semibold text-[#0B1324] text-[14px] mt-1">Aggregated multi-rater</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
