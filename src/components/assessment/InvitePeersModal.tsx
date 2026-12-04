import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PeerRelationship } from '../../types';
import { X, Users, Mail, CheckCircle2, AlertCircle, RefreshCw, Send, UserPlus } from 'lucide-react';

interface InvitePeersModalProps {
  assessmentId: string;
  isOpen: boolean;
  onClose: () => void;
}

const RELATIONSHIP_OPTIONS: PeerRelationship[] = [
  'Manager',
  'Peer',
  'Direct Report',
  'Board Member',
  'Colleague',
  'Other',
];

export const InvitePeersModal: React.FC<InvitePeersModalProps> = ({
  assessmentId,
  isOpen,
  onClose,
}) => {
  const { peerInvitations, invitePeer, resendInvitation, simulatePeerCompletion } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [relationship, setRelationship] = useState<PeerRelationship>('Peer');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  if (!isOpen) return null;

  const currentPeers = peerInvitations.filter(i => i.assessmentId === assessmentId);
  const maxPeers = 5;
  const isMaxReached = currentPeers.length >= maxPeers;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setFeedback({ type: 'error', message: 'Please enter both the assessor name and email.' });
      return;
    }

    const res = invitePeer(assessmentId, name, email, relationship);
    if (res.success) {
      setFeedback({ type: 'success', message: res.message });
      setName('');
      setEmail('');
      setRelationship('Peer');
      setTimeout(() => setFeedback(null), 3000);
    } else {
      setFeedback({ type: 'error', message: res.message });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <span className="pill-completed">Completed</span>;
      case 'IN_PROGRESS':
        return <span className="pill-in-progress">In progress</span>;
      case 'NOT_STARTED':
      default:
        return <span className="pill-warning">Pending</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-[12px] max-w-lg w-full p-6 sm:p-7 border border-[#E3E6EB] relative animate-in fade-in zoom-in-95">
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-lg text-[#556070] hover:text-[#0B1324] hover:bg-[#F5F6F8] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="pr-8 mb-4">
          <div className="text-[12px] font-semibold text-[#0F766E] uppercase tracking-wider mb-1">
            360 Multi-Rater Network
          </div>
          <h2 className="text-[20px] font-semibold text-[#0B1324]">
            Invite peer assessors
          </h2>
          <p className="text-[13px] text-[#556070] mt-1">
            Invite up to 5 colleagues (manager, direct reports, peers) to contribute multi-rater feedback.
          </p>
        </div>

        {/* Counter Pill */}
        <div className="flex items-center justify-between bg-[#F5F6F8] border border-[#E3E6EB] rounded-lg px-4 py-2.5 mb-5 text-[13px]">
          <span className="font-medium text-[#556070]">Assessor capacity</span>
          <span className="font-semibold text-[#0B1324]">
            {currentPeers.length} of {maxPeers} invited
          </span>
        </div>

        {/* Invitation Form */}
        {!isMaxReached ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[13px] font-medium text-[#0B1324] mb-1">
                  Full name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. David Chen"
                  className="w-full h-[40px] px-3 bg-white border border-[#D5DAE1] rounded-lg text-[13px] text-[#0B1324] focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#0B1324] mb-1">
                  Work email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="e.g. david@company.com"
                  className="w-full h-[40px] px-3 bg-white border border-[#D5DAE1] rounded-lg text-[13px] text-[#0B1324] focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#0B1324] mb-1">
                Relationship
              </label>
              <select
                value={relationship}
                onChange={e => setRelationship(e.target.value as PeerRelationship)}
                className="w-full h-[40px] px-3 bg-white border border-[#D5DAE1] rounded-lg text-[13px] text-[#0B1324] focus:outline-none focus:border-[#0F766E]"
              >
                {RELATIONSHIP_OPTIONS.map(opt => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            {feedback && (
              <div
                className={`p-3 rounded-lg text-[13px] flex items-center gap-2 ${
                  feedback.type === 'success'
                    ? 'bg-[#E3F2EF] text-[#0F766E] border border-[#0F766E]/20'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {feedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-[#0F766E]" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                )}
                <span>{feedback.message}</span>
              </div>
            )}

            <button
              type="submit"
              className="btn-primary w-full h-[42px]"
            >
              <Send className="w-4 h-4" />
              <span>Send invitation</span>
            </button>
          </form>
        ) : (
          <div className="p-3 bg-[#FDF1E3] border border-[#8A4307]/20 rounded-lg text-[13px] text-[#8A4307]">
            Maximum limit of 5 peer assessors reached for this evaluation cycle.
          </div>
        )}

        {/* Current Peer Assessors Roster */}
        {currentPeers.length > 0 && (
          <div className="mt-6 pt-5 border-t border-[#E3E6EB] space-y-3">
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-semibold text-[#0B1324]">
                Assessor roster ({currentPeers.length})
              </span>
              <button
                type="button"
                onClick={() => simulatePeerCompletion(assessmentId)}
                className="text-[12px] text-[#0F766E] hover:text-[#0B5D56] font-medium"
                title="Simulate all peers completing their reviews"
              >
                Simulate peer completions
              </button>
            </div>

            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {currentPeers.map(peer => (
                <div
                  key={peer.invitationId}
                  className="bg-[#F5F6F8] border border-[#E3E6EB] rounded-lg p-3 flex items-center justify-between gap-3 text-[13px]"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-[#0B1324] truncate">
                      {peer.name} <span className="font-normal text-[#556070]">({peer.relationship})</span>
                    </div>
                    <div className="text-[12px] text-[#556070] truncate">{peer.email}</div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {getStatusBadge(peer.status)}
                    {peer.status !== 'COMPLETED' && (
                      <button
                        type="button"
                        onClick={() => resendInvitation(peer.invitationId)}
                        className="p-1.5 text-[#556070] hover:text-[#0B1324] hover:bg-white rounded transition-colors"
                        title="Resend invitation email"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
