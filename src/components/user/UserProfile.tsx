import React from 'react';
import { useApp } from '../../context/AppContext';
import { ShieldCheck, LogOut, CheckCircle2 } from 'lucide-react';

export const UserProfile: React.FC = () => {
  const { currentUser, assignments, logout } = useApp();

  if (!currentUser) return null;

  const userAssignments = assignments.filter(a => a.respondentUserId === currentUser.id);
  const selfAsg = userAssignments.find(a => a.respondentType === 'SELF');
  const peerAsgs = userAssignments.filter(a => a.respondentType === 'PEER');
  const isAdmin = currentUser.systemRole === 'ADMIN';

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <div className="text-[12px] font-semibold text-[#0F766E] uppercase tracking-wider mb-1">
          Account Profile
        </div>
        <h1 className="text-[28px] font-semibold text-[#0B1324] tracking-tight leading-tight">
          Profile & Preferences
        </h1>
        <p className="text-[14px] text-[#556070] mt-1">
          Manage your participant profile, assigned leadership tracks, and account credentials.
        </p>
      </div>

      <div className="bg-white border border-[#E3E6EB] rounded-[12px] p-6 sm:p-8 space-y-6">
        {/* User Info Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E3E6EB]">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[#0B1324] text-white font-bold text-xl flex items-center justify-center shrink-0">
              {currentUser.firstName[0]}
              {currentUser.lastName[0]}
            </div>
            <div>
              <h2 className="text-[20px] font-semibold text-[#0B1324]">
                {currentUser.firstName} {currentUser.lastName}
              </h2>
              <p className="text-[14px] text-[#556070]">{currentUser.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="pill-completed">
                  {isAdmin ? 'Administrator' : 'Participant'}
                </span>
                <span className="pill-in-progress">
                  Active
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="btn-secondary h-[40px] text-[13px] text-red-600 hover:text-red-700"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        </div>

        {/* Diagnostic Track Status */}
        <div className="space-y-3">
          <h3 className="text-[16px] font-semibold text-[#0B1324]">
            Contextual diagnostic tracks
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-[#F5F6F8] border border-[#E3E6EB] space-y-1">
              <div className="text-[13px] text-[#556070]">Self-assessment track</div>
              <div className="font-semibold text-[#0B1324] text-[15px]">
                {selfAsg ? (
                  <span className="text-[#0F766E]">Active ({selfAsg.status === 'COMPLETED' ? 'Completed' : 'In progress'})</span>
                ) : (
                  <span className="text-[#7D8899]">None assigned</span>
                )}
              </div>
              <p className="text-[12px] text-[#556070]">
                150-statement executive behavioural diagnostic
              </p>
            </div>

            <div className="p-4 rounded-lg bg-[#F5F6F8] border border-[#E3E6EB] space-y-1">
              <div className="text-[13px] text-[#556070]">Peer feedback requests</div>
              <div className="font-semibold text-[#0B1324] text-[15px]">
                {peerAsgs.length} Peer evaluations assigned
              </div>
              <p className="text-[12px] text-[#556070]">
                Multi-rater evaluations requested by colleagues
              </p>
            </div>
          </div>
        </div>

        {/* Confidentiality Standard */}
        <div className="p-5 rounded-lg bg-[#E3F2EF] border border-[#0F766E]/20 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#0F766E] shrink-0 mt-0.5" />
          <div className="text-[13px] text-[#0B1324] leading-relaxed">
            <span className="font-semibold block mb-0.5">Enterprise confidentiality standard</span>
            All Kindlytics peer assessments are conducted under strict multi-rater protocols. Responses are aggregated anonymously into dimensional indices. Individual answer sheets are never exposed to assessment subjects.
          </div>
        </div>
      </div>
    </div>
  );
};
