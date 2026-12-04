import React, { useState } from 'react';
import { CompositeBehaviourScore } from '../../types';
import { COMPOSITE_BEHAVIOURS, SUMMARY_CHARACTERISTICS, KEY_CHARACTERISTICS } from '../../data/taxonomy';

interface DrilldownBehaviorsProps {
  cbScores: CompositeBehaviourScore[];
  peerCBScores?: CompositeBehaviourScore[];
}

export const DrilldownBehaviors: React.FC<DrilldownBehaviorsProps> = ({
  cbScores,
  peerCBScores,
}) => {
  const [filterKC, setFilterKC] = useState<string>('ALL');

  const formatOrdinal = (n: number) => {
    const j = n % 10;
    const k = n % 100;
    if (j === 1 && k !== 11) return `${n}st`;
    if (j === 2 && k !== 12) return `${n}nd`;
    if (j === 3 && k !== 13) return `${n}rd`;
    return `${n}th`;
  };

  const filteredCBs = cbScores.filter(cb => {
    if (filterKC === 'ALL') return true;
    const meta = COMPOSITE_BEHAVIOURS.find(c => c.id === cb.id);
    const sc = SUMMARY_CHARACTERISTICS.find(s => s.id === meta?.parentId);
    return sc?.parentId === filterKC;
  });

  return (
    <div className="space-y-5">
      {/* Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold text-[18px] text-[#0B1324]">
            18 Composite behaviour dimensions
          </h3>
          <p className="text-[13px] text-[#556070] mt-0.5">
            Granular behavioural indicators measured through 150 diagnostic statements.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-[#F5F6F8] p-1 rounded-lg border border-[#E3E6EB] text-[13px] font-medium overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setFilterKC('ALL')}
            className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${
              filterKC === 'ALL' ? 'bg-white text-[#0B1324] font-semibold border border-[#E3E6EB]' : 'text-[#556070] hover:text-[#0B1324]'
            }`}
          >
            All 18
          </button>
          {KEY_CHARACTERISTICS.map(kc => (
            <button
              key={kc.id}
              type="button"
              onClick={() => setFilterKC(kc.id)}
              className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${
                filterKC === kc.id ? 'bg-white text-[#0B1324] font-semibold border border-[#E3E6EB]' : 'text-[#556070] hover:text-[#0B1324]'
              }`}
            >
              {kc.name.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of 18 Composite Behaviours */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCBs.map(cb => {
          const meta = COMPOSITE_BEHAVIOURS.find(c => c.id === cb.id);
          const sc = SUMMARY_CHARACTERISTICS.find(s => s.id === meta?.parentId);
          const peerCB = peerCBScores?.find(p => p.id === cb.id);

          return (
            <div
              key={cb.id}
              className="bg-white rounded-[12px] border border-[#E3E6EB] p-5 hover:border-[#C2C8D2] transition-colors flex flex-col justify-between"
            >
              <div className="space-y-2">
                {/* Header tags */}
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium uppercase px-2 py-0.5 rounded bg-[#F5F6F8] text-[#556070]">
                    {sc?.name}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="pill-completed">
                      {formatOrdinal(cb.percentile)}
                    </span>
                    {peerCB && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                        Peer: {formatOrdinal(peerCB.percentile)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Name */}
                <h4 className="font-semibold text-[16px] text-[#0B1324] pt-1">
                  {cb.name}
                </h4>

                <p className="text-[13px] text-[#556070] line-clamp-2 leading-relaxed">
                  {meta?.description}
                </p>

                {/* Progress bar */}
                <div className="space-y-1 pt-1.5">
                  <div className="w-full bg-[#EEF0F3] rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-[#0F766E] h-1.5 rounded-full"
                      style={{ width: `${cb.percentile}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Bottom Details & Counts */}
              <div className="mt-4 pt-3 border-t border-[#E3E6EB] flex items-center justify-between text-[12px] text-[#556070]">
                <div className="flex items-center gap-2">
                  <span className="text-[#0F766E] font-medium">{cb.yesCount} YES</span>
                  <span>•</span>
                  <span className="text-[#556070]">{cb.noCount} NO</span>
                </div>
                <span>
                  {cb.answeredCount} / {cb.totalQuestions} items
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
