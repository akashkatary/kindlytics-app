import React, { useState } from 'react';
import { DispatchedEmail } from '../../types';
import {
  X,
  Mail,
  Search,
  ExternalLink,
  Copy,
  Check,
  Send,
  Calendar,
  ShieldCheck,
  Key,
  Globe,
  Trash2,
} from 'lucide-react';

interface EmailOutboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  emails: DispatchedEmail[];
  onSelectEmail: (email: DispatchedEmail) => void;
  onClearAll?: () => void;
}

export const EmailOutboxModal: React.FC<EmailOutboxModalProps> = ({
  isOpen,
  onClose,
  emails,
  onSelectEmail,
  onClearAll,
}) => {
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const filtered = emails.filter(
    e =>
      e.recipientName.toLowerCase().includes(search.toLowerCase()) ||
      e.toEmail.toLowerCase().includes(search.toLowerCase()) ||
      e.username.toLowerCase().includes(search.toLowerCase())
  );

  const handleCopyPassword = (pwd: string, id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(pwd);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl border border-[#E3E6EB] w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E3E6EB] flex items-center justify-between bg-slate-50/50 rounded-t-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#E3F2EF] text-[#0F766E] flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-[#0B1324]">System Email Outbox</h3>
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-teal-50 text-[#0F766E] border border-teal-200">
                  {emails.length} Dispatched
                </span>
              </div>
              <p className="text-xs text-[#556070]">
                All automated welcome emails with access credentials and web app links
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Actions Bar */}
        <div className="px-6 py-3 border-b border-[#E3E6EB] bg-white flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by recipient or email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-[#D5DAE1] focus:outline-none focus:border-[#0F766E]"
            />
          </div>
          {onClearAll && emails.length > 0 && (
            <button
              onClick={onClearAll}
              className="text-xs text-rose-600 hover:text-rose-700 flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 transition-colors ml-auto"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Outbox History
            </button>
          )}
        </div>

        {/* Email List */}
        <div className="p-6 overflow-y-auto flex-1 space-y-3">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-[#556070]">
              <Mail className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              <p className="text-sm font-medium">No dispatched emails found</p>
              <p className="text-xs text-slate-400">
                When new users are created, their automated welcome emails will appear here.
              </p>
            </div>
          ) : (
            filtered.map(email => (
              <div
                key={email.id}
                onClick={() => onSelectEmail(email)}
                className="border border-[#E3E6EB] rounded-xl p-4 hover:border-[#0F766E] hover:bg-teal-50/10 cursor-pointer transition-all duration-150 group"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-[#0B1324] group-hover:text-[#0F766E] transition-colors">
                      {email.recipientName}
                    </span>
                    <span className="text-xs text-[#556070] font-mono">
                      &lt;{email.toEmail}&gt;
                    </span>
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <ShieldCheck className="w-3 h-3" />
                      Delivered
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Calendar className="w-3 h-3" />
                    {new Date(email.dispatchedAt).toLocaleString('en-US', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </div>
                </div>

                <div className="text-xs text-[#556070] font-medium mb-3">
                  Subject: <span className="text-[#0B1324]">{email.subject}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-2.5 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-600 truncate">
                    <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{email.webAppUrl}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-600 truncate">
                    <span className="text-slate-400 font-medium">User:</span>
                    <span className="font-mono truncate">{email.username}</span>
                  </div>
                  <div className="flex items-center justify-between gap-1.5 text-slate-800">
                    <div className="flex items-center gap-1 truncate">
                      <Key className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                      <span className="font-mono font-semibold text-[#0F766E]">{email.password}</span>
                    </div>
                    <button
                      onClick={e => handleCopyPassword(email.password, email.id, e)}
                      className="text-slate-400 hover:text-[#0F766E] p-1 rounded"
                      title="Copy password"
                    >
                      {copiedId === email.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-[#0F766E] pt-2 border-t border-slate-100">
                  <span className="flex items-center gap-1 group-hover:underline">
                    View Complete Delivered Email
                    <ExternalLink className="w-3 h-3" />
                  </span>
                  <span className="text-slate-400 text-[11px]">Click row to open preview</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#E3E6EB] flex items-center justify-between bg-slate-50/50 rounded-b-xl">
          <span className="text-xs text-[#556070]">
            Showing {filtered.length} of {emails.length} emails
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#0F766E] hover:bg-[#0B5D56] text-white rounded-lg text-xs font-medium transition-colors"
          >
            Close Outbox
          </button>
        </div>
      </div>
    </div>
  );
};
