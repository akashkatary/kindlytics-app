import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Wrench, X, UserCheck, RefreshCw, Zap, CheckCircle2 } from 'lucide-react';

export const DevToolsModal: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isDevMode, setIsDevMode] = useState(false);
  const {
    currentUser,
    users,
    assignments,
    switchUser,
    resetAllToDefault,
    simulateFillAssessment,
  } = useApp();

  useEffect(() => {
    // Check if ?dev=1 is in URL query parameters
    const params = new URLSearchParams(window.location.search);
    if (params.get('dev') === '1') {
      setIsDevMode(true);
    }
  }, []);

  if (!isDevMode) return null;

  // Find current user's self assignment for quick fill
  const selfAssignment = assignments.find(
    a => a.respondentUserId === currentUser?.id && a.respondentType === 'SELF'
  );

  return (
    <>
      {/* Floating trigger button in bottom right corner */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 z-50 bg-[#0B1324] text-[#E3F2EF] border border-[#0F766E] px-3 py-2 rounded-lg text-xs font-mono flex items-center gap-2 shadow-lg hover:bg-[#1A2640] transition-colors"
      >
        <Wrench className="w-4 h-4 text-[#0F766E]" />
        <span>Dev Tools (?dev=1)</span>
      </button>

      {/* Dev Tools Drawer / Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E3E6EB] rounded-xl max-w-md w-full p-6 shadow-xl relative animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-[#E3E6EB]">
              <div className="flex items-center gap-2">
                <Wrench className="w-5 h-5 text-[#0F766E]" />
                <h3 className="text-base font-semibold text-[#0B1324]">Developer Tools</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-[#556070] hover:text-[#0B1324] p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-5">
              {/* Persona Switcher */}
              <div>
                <label className="text-xs font-semibold text-[#556070] uppercase tracking-wider block mb-2">
                  Persona Switcher
                </label>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {users.map(u => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        switchUser(u.id);
                        setIsOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between border transition-colors ${
                        currentUser?.id === u.id
                          ? 'bg-[#E3F2EF] border-[#0F766E] text-[#0F766E] font-medium'
                          : 'bg-white border-[#E3E6EB] text-[#0B1324] hover:bg-[#F5F6F8]'
                      }`}
                    >
                      <div>
                        <div className="font-medium">{u.firstName} {u.lastName}</div>
                        <div className="text-[11px] text-[#556070]">{u.email}</div>
                      </div>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                        {u.systemRole}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Assessment Autofill */}
              {selfAssignment && (
                <div>
                  <label className="text-xs font-semibold text-[#556070] uppercase tracking-wider block mb-2">
                    Quick Autofill (Self-Assessment)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        simulateFillAssessment(selfAssignment.assignmentId);
                        setIsOpen(false);
                      }}
                      className="h-9 px-3 bg-[#F5F6F8] hover:bg-[#E3F2EF] border border-[#E3E6EB] rounded-lg text-xs font-medium text-[#0B1324] flex items-center justify-center gap-1.5"
                    >
                      <Zap className="w-3.5 h-3.5 text-[#0F766E]" />
                      <span>Autofill 150</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        simulateFillAssessment(selfAssignment.assignmentId, 'YES');
                        setIsOpen(false);
                      }}
                      className="h-9 px-3 bg-[#F5F6F8] hover:bg-[#E3F2EF] border border-[#E3E6EB] rounded-lg text-xs font-medium text-[#0B1324] flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Fill All Yes</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Reset Prototype */}
              <div className="pt-3 border-t border-[#E3E6EB]">
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Reset all prototype state to defaults?')) {
                      resetAllToDefault();
                      setIsOpen(false);
                    }
                  }}
                  className="w-full h-9 px-3 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reset Prototype State</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
