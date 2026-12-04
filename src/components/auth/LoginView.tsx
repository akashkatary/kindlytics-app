import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, Lock, Mail, ArrowRight, Users, Sparkles } from 'lucide-react';
import { UserSimulationModal } from '../common/UserSimulationModal';

interface LoginViewProps {
  onLoginSuccess: () => void;
  showSignedOutNotice?: boolean;
}

export const LoginView: React.FC<LoginViewProps> = ({
  onLoginSuccess,
  showSignedOutNotice = true,
}) => {
  const { login, verifyOtp, dispatchedEmails } = useApp();
  const [email, setEmail] = useState('admin@kindlytics.com');
  const [password, setPassword] = useState('••••••••••••');
  const [error, setError] = useState<string | null>(null);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [isSimModalOpen, setIsSimModalOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter your work email.');
      return;
    }
    setError(null);
    login(email.trim());
    verifyOtp('123456');
    onLoginSuccess();
  };

  const handleSimulateUser = (userEmail: string) => {
    login(userEmail);
    verifyOtp('123456');
    onLoginSuccess();
  };

  return (
    <div className="min-h-screen bg-[#F5F6F8] flex flex-col justify-center items-center py-10 px-4 sm:px-6">
      {/* Centred card */}
      <div className="w-full max-w-[460px] bg-white border border-[#E3E6EB] rounded-[12px] p-6 sm:p-8">
        {/* Brand header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-11 h-11 rounded-lg bg-[#0F766E] flex items-center justify-center text-white font-bold text-xl mb-3 shadow-xs">
            K
          </div>
          <h1 className="text-[22px] font-semibold text-[#0B1324] tracking-tight">
            Kindlytics
          </h1>
          <p className="text-[13px] text-[#556070] mt-0.5">
            Leadership intelligence platform
          </p>
        </div>

        {/* Signed out success banner */}
        {showSignedOutNotice && (
          <div className="mb-5 p-3 rounded-lg bg-[#E3F2EF] border border-[#0F766E]/20 flex items-center gap-2.5 text-[#0F766E] text-[13px] font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#0F766E]" />
            <span>You've been signed out.</span>
          </div>
        )}

        {/* Recently Dispatched Credential Quick-Use Banner */}
        {dispatchedEmails && dispatchedEmails.length > 0 && (
          <div className="mb-4 p-2.5 rounded-lg bg-teal-50/60 border border-[#0F766E]/20 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#0B1324] font-medium flex items-center gap-1.5 truncate">
                <Mail className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                <span className="truncate">Recent invite: <strong>{dispatchedEmails[0].recipientName}</strong></span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setEmail(dispatchedEmails[0].username);
                  setPassword(dispatchedEmails[0].password);
                }}
                className="text-[#0F766E] hover:text-[#0B5D56] font-semibold underline text-[11px] shrink-0 ml-2"
              >
                Use credentials
              </button>
            </div>
          </div>
        )}

        {isForgotPassword ? (
          <div>
            <h2 className="text-[16px] font-semibold text-[#0B1324] mb-1">Reset password</h2>
            <p className="text-[13px] text-[#556070] mb-4">
              Enter your work email address to receive password reset instructions.
            </p>
            {forgotSent ? (
              <div className="p-3 bg-[#E3F2EF] text-[#0F766E] text-[13px] rounded-lg mb-4">
                Password reset link has been sent to your work email.
              </div>
            ) : null}
            <div className="space-y-4">
              <div>
                <label className="block text-[13px] font-medium text-[#0B1324] mb-1.5">
                  Work email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full h-[42px] px-3.5 bg-white border border-[#E3E6EB] rounded-lg text-[14px] text-[#0B1324] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                  placeholder="name@company.com"
                />
              </div>
              <button
                type="button"
                onClick={() => setForgotSent(true)}
                className="w-full h-[42px] bg-[#0F766E] hover:bg-[#0B5D56] text-white rounded-lg text-[14px] font-medium transition-colors"
              >
                Send reset link
              </button>
              <button
                type="button"
                onClick={() => setIsForgotPassword(false)}
                className="w-full text-center text-[13px] text-[#556070] hover:text-[#0B1324] pt-2"
              >
                Back to sign in
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[13px]">
                {error}
              </div>
            )}

            <div>
              <label className="block text-[13px] font-medium text-[#0B1324] mb-1.5">
                Work email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full h-[42px] px-3.5 bg-white border border-[#E3E6EB] rounded-lg text-[14px] text-[#0B1324] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                placeholder="name@company.com"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[13px] font-medium text-[#0B1324]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setIsForgotPassword(true)}
                  className="text-[13px] text-[#0F766E] hover:text-[#0B5D56] font-medium"
                >
                  Forgot password?
                </button>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full h-[42px] px-3.5 bg-white border border-[#E3E6EB] rounded-lg text-[14px] text-[#0B1324] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                placeholder="••••••••••••"
              />
            </div>

            <button
              type="submit"
              className="w-full h-[42px] bg-[#0F766E] hover:bg-[#0B5D56] text-white rounded-lg text-[14px] font-medium transition-colors flex items-center justify-center gap-2 mt-2"
            >
              <span>Sign in</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* Enhanced Simulation of Older Users & Respective Flows */}
        <div className="mt-6 pt-5 border-t border-[#E3E6EB]">
          <div className="flex items-center justify-between mb-2.5">
            <div className="text-[12px] font-semibold text-[#0B1324] flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#0F766E]" />
              <span>Simulate User Persona & Workflow</span>
            </div>
            <button
              type="button"
              onClick={() => setIsSimModalOpen(true)}
              className="text-[12px] text-[#0F766E] hover:text-[#0B5D56] font-medium hover:underline"
            >
              View all
            </button>
          </div>

          <div className="space-y-2">
            {/* Administrator */}
            <div>
              <button
                type="button"
                onClick={() => handleSimulateUser('admin@kindlytics.com')}
                className="w-full h-[48px] p-2.5 bg-[#F5F6F8] hover:bg-[#1A2640] hover:text-white border border-[#E3E6EB] rounded-lg text-left transition-all group flex items-center justify-between"
                title="Admin flow: Dashboard, Reports oversight, 18 CB weights & calculated values"
              >
                <div>
                  <div className="text-[12px] font-semibold text-[#0B1324] group-hover:text-white truncate">
                    Kindlytics Admin
                  </div>
                  <div className="text-[10px] text-[#556070] group-hover:text-[#AAB3C2] truncate">
                    Executive Governance, KPI Dashboard & Reports Hub
                  </div>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded bg-[#1A2640] text-white group-hover:bg-[#0F766E] font-medium shrink-0">
                  Administrator
                </span>
              </button>
            </div>

            {/* Diagnostic Subjects */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleSimulateUser('sarah@kindlytics.com')}
                className="h-[48px] p-2 bg-[#F5F6F8] hover:bg-[#EAF0FD] border border-[#E3E6EB] hover:border-[#1E4FB8]/40 rounded-lg text-left transition-all group"
                title="Dual Role: Self-assessment at 17% + 2 colleague feedback requests"
              >
                <div className="text-[12px] font-semibold text-[#0B1324] truncate">
                  Sarah Ahmed
                </div>
                <div className="text-[10px] text-[#1E4FB8] font-medium truncate">
                  Dual Role (17% + 2 Reviews)
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSimulateUser('alex@kindlytics.com')}
                className="h-[48px] p-2 bg-[#F5F6F8] hover:bg-[#EAF0FD] border border-[#E3E6EB] hover:border-[#1E4FB8]/40 rounded-lg text-left transition-all group"
                title="Subject flow: 43% complete self assessment with 4 peer invites"
              >
                <div className="text-[12px] font-semibold text-[#0B1324] truncate">
                  Alex Morgan
                </div>
                <div className="text-[10px] text-[#1E4FB8] font-medium truncate">
                  Subject Flow (43% Page 7)
                </div>
              </button>
            </div>

            {/* Completed Leader & Peer Rater */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleSimulateUser('david.zhao@kindlytics.com')}
                className="h-[48px] p-2 bg-[#F5F6F8] hover:bg-[#E3F2EF] border border-[#E3E6EB] hover:border-[#0F766E]/40 rounded-lg text-left transition-all group"
                title="Completed diagnostic: 100% finished with finalized assessment record"
              >
                <div className="text-[12px] font-semibold text-[#0B1324] truncate">
                  David Zhao
                </div>
                <div className="text-[10px] text-[#0F766E] font-medium truncate">
                  100% Completed Diagnostic
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSimulateUser('david@company.com')}
                className="h-[48px] p-2 bg-[#F5F6F8] hover:bg-[#E3F2EF] border border-[#E3E6EB] hover:border-[#0F766E]/40 rounded-lg text-left transition-all group"
                title="Peer Evaluator: Manager review submitted for Alex Morgan"
              >
                <div className="text-[12px] font-semibold text-[#0B1324] truncate">
                  David Chen
                </div>
                <div className="text-[10px] text-[#0F766E] font-medium truncate">
                  Peer Evaluator (Manager)
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      <p className="text-[12px] text-[#556070] mt-6 text-center">
        Kindlytics Leadership Intelligence Diagnostic · Enterprise SaaS
      </p>

      {/* User Simulation Modal */}
      <UserSimulationModal
        isOpen={isSimModalOpen}
        onClose={() => setIsSimModalOpen(false)}
        onNavigate={() => onLoginSuccess()}
      />
    </div>
  );
};
