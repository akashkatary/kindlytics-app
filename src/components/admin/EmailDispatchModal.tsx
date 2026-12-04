import React, { useState } from 'react';
import { DispatchedEmail } from '../../types';
import {
  X,
  Mail,
  Check,
  Copy,
  ExternalLink,
  Key,
  Globe,
  User as UserIcon,
  Send,
  ShieldCheck,
  Calendar,
} from 'lucide-react';

interface EmailDispatchModalProps {
  email: DispatchedEmail | null;
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  isOutboxView?: boolean;
}

export const EmailDispatchModal: React.FC<EmailDispatchModalProps> = ({
  email,
  isOpen,
  onClose,
  title = 'Access Credentials Email Dispatched',
  isOutboxView = false,
}) => {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  if (!isOpen || !email) return null;

  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => {
      setCopiedField(null);
    }, 2000);
  };

  const handleCopyAll = () => {
    const fullText = `Kindlytics Leadership Intelligence\nWeb App Link: ${email.webAppUrl}\nUsername: ${email.username}\nPassword: ${email.password}\n\nRecipient: ${email.recipientName} (${email.toEmail})`;
    handleCopy(fullText, 'all');
  };

  const formattedDate = new Date(email.dispatchedAt).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl border border-[#E3E6EB] w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E3E6EB] flex items-center justify-between bg-slate-50/50 rounded-t-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#E3F2EF] text-[#0F766E] flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-[#0B1324]">{title}</h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <ShieldCheck className="w-3 h-3" />
                  Sent & Delivered
                </span>
              </div>
              <p className="text-xs text-[#556070]">
                Recipient: <strong className="text-[#0B1324]">{email.recipientName}</strong> &lt;{email.toEmail}&gt;
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Key Credentials Highlight Box */}
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-semibold text-[#556070] uppercase tracking-wider flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-[#0F766E]" />
                Generated User Credentials
              </h4>
              <button
                onClick={handleCopyAll}
                className="text-xs text-[#0F766E] hover:text-[#0B5D56] font-medium flex items-center gap-1 px-2 py-1 rounded bg-[#E3F2EF] hover:bg-[#d2ebe6] transition-colors"
              >
                {copiedField === 'all' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Copied Credentials
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy All
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Web App Link */}
              <div className="bg-white border border-[#E3E6EB] rounded-lg p-3 relative group">
                <div className="flex items-center justify-between text-xs text-[#556070] mb-1">
                  <span className="flex items-center gap-1 font-medium">
                    <Globe className="w-3.5 h-3.5 text-slate-400" />
                    Web App URL
                  </span>
                  <button
                    onClick={() => handleCopy(email.webAppUrl, 'url')}
                    className="text-slate-400 hover:text-[#0F766E]"
                    title="Copy URL"
                  >
                    {copiedField === 'url' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <div className="text-xs font-medium text-[#0B1324] truncate" title={email.webAppUrl}>
                  {email.webAppUrl}
                </div>
              </div>

              {/* Username */}
              <div className="bg-white border border-[#E3E6EB] rounded-lg p-3 relative group">
                <div className="flex items-center justify-between text-xs text-[#556070] mb-1">
                  <span className="flex items-center gap-1 font-medium">
                    <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                    Username
                  </span>
                  <button
                    onClick={() => handleCopy(email.username, 'username')}
                    className="text-slate-400 hover:text-[#0F766E]"
                    title="Copy Username"
                  >
                    {copiedField === 'username' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <div className="text-xs font-medium text-[#0B1324] truncate" title={email.username}>
                  {email.username}
                </div>
              </div>

              {/* Temporary Password */}
              <div className="bg-white border border-[#0F766E]/30 bg-teal-50/20 rounded-lg p-3 relative group">
                <div className="flex items-center justify-between text-xs text-[#0F766E] mb-1">
                  <span className="flex items-center gap-1 font-semibold">
                    <Key className="w-3.5 h-3.5" />
                    Autogenerated Password
                  </span>
                  <button
                    onClick={() => handleCopy(email.password, 'password')}
                    className="text-[#0F766E] hover:text-[#0B5D56]"
                    title="Copy Password"
                  >
                    {copiedField === 'password' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <div className="text-sm font-mono font-bold text-[#0B1324] tracking-wider truncate">
                  {email.password}
                </div>
              </div>
            </div>
          </div>

          {/* Email Preview Layout */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#556070] uppercase tracking-wider">
                Delivered Email Content
              </span>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {formattedDate}
              </span>
            </div>

            <div className="border border-[#E3E6EB] rounded-xl overflow-hidden bg-white shadow-xs">
              {/* Fake Email Client Header */}
              <div className="bg-slate-50 border-b border-[#E3E6EB] px-4 py-3 space-y-1.5 text-xs">
                <div className="flex">
                  <span className="w-16 font-medium text-[#556070]">From:</span>
                  <span className="text-[#0B1324]">Kindlytics System &lt;invitations@kindlytics.app&gt;</span>
                </div>
                <div className="flex">
                  <span className="w-16 font-medium text-[#556070]">To:</span>
                  <span className="text-[#0B1324]">{email.recipientName} &lt;{email.toEmail}&gt;</span>
                </div>
                <div className="flex">
                  <span className="w-16 font-medium text-[#556070]">Subject:</span>
                  <span className="font-semibold text-[#0B1324]">{email.subject}</span>
                </div>
              </div>

              {/* Rendered Email Body */}
              <div className="p-6 space-y-4 text-sm text-[#0B1324]">
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
                  <div className="w-7 h-7 rounded bg-[#0F766E] flex items-center justify-center text-white font-bold text-xs">
                    K
                  </div>
                  <span className="font-bold text-base tracking-tight text-[#0B1324]">Kindlytics</span>
                  <span className="text-xs text-slate-400 ml-auto">Executive Intelligence</span>
                </div>

                <p>Hello <strong>{email.recipientName}</strong>,</p>

                <p className="text-slate-600 leading-relaxed">
                  Your Kindlytics leadership profile and diagnostic account has been established. You can sign in immediately with your temporary credentials to begin your self-assessment or respond to peer feedback requests.
                </p>

                {/* Email Callout Card */}
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 my-4 space-y-2">
                  <div className="text-xs font-semibold uppercase text-slate-500 tracking-wider">
                    Your Access Credentials
                  </div>
                  <div className="text-xs space-y-1">
                    <div>
                      <span className="text-slate-500 font-medium">Link: </span>
                      <a
                        href={email.webAppUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#0F766E] font-medium underline inline-flex items-center gap-1"
                      >
                        {email.webAppUrl}
                        <ExternalLink className="w-3 h-3 inline" />
                      </a>
                    </div>
                    <div>
                      <span className="text-slate-500 font-medium">Username: </span>
                      <strong className="text-slate-800 font-mono">{email.username}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 font-medium">Autogenerated Password: </span>
                      <strong className="text-[#0F766E] font-mono bg-[#E3F2EF] px-1.5 py-0.5 rounded">
                        {email.password}
                      </strong>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-500">
                  For security, we recommend keeping this password safe or updating it after your initial assessment.
                </p>

                <div className="pt-2">
                  <a
                    href={email.webAppUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F766E] text-white text-sm font-medium hover:bg-[#0B5D56] transition-colors shadow-xs"
                  >
                    Open Kindlytics Web App
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>

                <div className="pt-6 border-t border-slate-100 text-xs text-slate-400">
                  Kindlytics Leadership Intelligence • Automated Access System
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#E3E6EB] flex items-center justify-between bg-slate-50/50 rounded-b-xl">
          <div className="text-xs text-[#556070] flex items-center gap-1.5">
            <Send className="w-3.5 h-3.5 text-[#0F766E]" />
            Dispatched via automated platform service
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleCopyAll}
              className="px-4 py-2 border border-[#D5DAE1] bg-white hover:bg-slate-50 rounded-lg text-xs font-medium text-[#0B1324] transition-colors flex items-center gap-1.5"
            >
              {copiedField === 'all' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  Copied Details
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy Details
                </>
              )}
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-[#0F766E] hover:bg-[#0B5D56] text-white rounded-lg text-xs font-medium transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
