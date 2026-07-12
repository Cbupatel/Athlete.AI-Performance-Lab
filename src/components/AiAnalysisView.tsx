import React, { useState, useMemo } from 'react';
import { Athlete, TestRecord } from '../types';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

interface AiAnalysisViewProps {
  athletes: Athlete[];
  records: TestRecord[];
  selectedAthleteId?: string;
  selectedRecord?: TestRecord;
}

export default function AiAnalysisView({
  athletes,
  records,
  selectedAthleteId: initialAthleteId,
  selectedRecord: initialRecord
}: AiAnalysisViewProps) {
  const [activeAthleteId, setActiveAthleteId] = useState(initialAthleteId || '');

  // Find latest record for chosen athlete if none is pinned
  const activeRecord = useMemo(() => {
    if (initialRecord && initialRecord.athleteId === activeAthleteId) return initialRecord;
    
    const athleteRecs = records
      .filter(r => r.athleteId === activeAthleteId && r.aiAnalysis)
      .sort((a, b) => b.testDate.localeCompare(a.testDate));
    return athleteRecs[0] || null;
  }, [records, activeAthleteId, initialRecord]);

  const activeAthlete = useMemo(() => {
    return athletes.find(a => a.id === activeAthleteId) || null;
  }, [athletes, activeAthleteId]);

  // Construct Radar chart data for fitness pillars
  const radarData = useMemo(() => {
    if (!activeRecord || !activeRecord.aiAnalysis) return [];
    const analysis = activeRecord.aiAnalysis;
    return [
      { subject: 'Speed', A: analysis.speedScore, fullMark: 100 },
      { subject: 'Endurance', A: analysis.enduranceScore, fullMark: 100 },
      { subject: 'Strength', A: analysis.strengthScore, fullMark: 100 },
      { subject: 'Power', A: analysis.powerScore, fullMark: 100 },
      { subject: 'Agility', A: analysis.agilityScore, fullMark: 100 },
      { subject: 'Flexibility', A: analysis.flexibilityScore, fullMark: 100 },
    ];
  }, [activeRecord]);

  return (
    <section className="space-y-6 max-w-7xl mx-auto w-full p-10 font-sans">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold text-on-surface">AI Performance Analysis</h2>
          <p className="text-on-surface-variant text-sm mt-1 font-medium">Physiological insights, athlete grades, strengths/weaknesses and injury warnings.</p>
        </div>
        <div className="w-64">
          <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1 font-semibold">Selected Athlete</label>
          <select
            value={activeAthleteId}
            onChange={(e) => setActiveAthleteId(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500 text-sm"
          >
            <option value="" className="bg-zinc-950">-- Choose Athlete --</option>
            {athletes.map(a => (
              <option key={a.id} value={a.id} className="bg-zinc-950 text-white">{a.name} ({a.sport})</option>
            ))}
          </select>
        </div>
      </div>

      {!activeAthlete ? (
        <div className="glass-panel p-16 text-center text-zinc-500 rounded-2xl">
          <span className="material-symbols-outlined text-5xl block mb-3 text-cyan-400 animate-pulse">psychology</span>
          <h3 className="text-lg font-bold text-white mb-1">No Athlete Selected</h3>
          <p className="text-xs max-w-md mx-auto">Please select an athlete from the dropdown above to review their latest Gemini sports-science assessment results.</p>
        </div>
      ) : !activeRecord ? (
        <div className="glass-panel p-16 text-center text-zinc-500 rounded-2xl">
          <span className="material-symbols-outlined text-5xl block mb-3 text-cyan-400">assignment_late</span>
          <h3 className="text-lg font-bold text-white mb-1">No Tests Logged</h3>
          <p className="text-xs max-w-md mx-auto">This athlete has no completed tests. Navigate to <strong>Upload Data</strong> or <strong>Tests</strong> to submit raw metrics for Gemini to analyze.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* PROFILE CARD SUMMARY */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
            {/* Left: Score block */}
            <div className="col-span-12 md:col-span-4 glass-panel p-6 rounded-2xl flex flex-col justify-between text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3">
                <span className="text-sm font-black tracking-wider text-cyan-400 bg-cyan-950/40 px-3 py-1 rounded-full border border-cyan-800/50">
                  GRADE {activeRecord.aiAnalysis?.athleteGrade || 'N/A'}
                </span>
              </div>

              <div>
                <h3 className="text-xs uppercase tracking-widest text-zinc-500 font-semibold mb-6">Overall Fitness</h3>
                <div className="relative w-40 h-40 mx-auto mb-4 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <circle className="stroke-zinc-800" cx="18" cy="18" fill="none" r="16" strokeWidth="3"></circle>
                    <circle
                      className="stroke-cyan-400"
                      cx="18"
                      cy="18"
                      fill="none"
                      r="16"
                      strokeDasharray={`${activeRecord.aiAnalysis?.overallFitnessScore || 0}, 100`}
                      strokeWidth="3"
                      strokeLinecap="round"
                    ></circle>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-black text-white text-glow-primary">{activeRecord.aiAnalysis?.overallFitnessScore || 0}%</span>
                    <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider mt-1">Ready to train</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-zinc-800 space-y-1">
                <p className="text-xs text-zinc-400">BMI Status: <span className="font-bold text-white">{activeRecord.aiAnalysis?.bmiStatus}</span></p>
                <p className="text-[10px] text-zinc-600">Calculated on {activeRecord.testDate}</p>
              </div>
            </div>

            {/* Middle: AI written summary */}
            <div className="col-span-12 md:col-span-5 glass-panel p-6 rounded-2xl flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-4 text-cyan-400">
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
                  <h3 className="text-sm uppercase tracking-widest font-bold">Coach Summary</h3>
                </div>
                <p className="text-sm leading-relaxed text-zinc-300 font-medium">
                  {activeRecord.aiAnalysis?.summary}
                </p>
              </div>

              {/* Strengths & Weaknesses */}
              <div className="grid grid-cols-2 gap-4 border-t border-zinc-800 pt-4">
                <div>
                  <p className="text-[10px] font-black uppercase text-emerald-400 tracking-wider flex items-center gap-1 mb-2">
                    <span className="material-symbols-outlined text-xs">thumb_up</span> Strengths
                  </p>
                  <ul className="text-xs space-y-1 text-white font-semibold list-disc list-inside">
                    {activeRecord.aiAnalysis?.strengths.map((s, idx) => (
                      <li key={idx} className="truncate">{s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase text-red-400 tracking-wider flex items-center gap-1 mb-2">
                    <span className="material-symbols-outlined text-xs">trending_down</span> Weaknesses
                  </p>
                  <ul className="text-xs space-y-1 text-white font-semibold list-disc list-inside">
                    {activeRecord.aiAnalysis?.weaknesses.map((w, idx) => (
                      <li key={idx} className="truncate">{w}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Right: Radar Chart Visualization */}
            <div className="col-span-12 md:col-span-3 glass-panel p-6 rounded-2xl flex flex-col justify-between relative overflow-hidden">
              <h3 className="text-xs uppercase tracking-widest text-zinc-500 font-semibold mb-4 text-center">Pillar Distribution</h3>
              <div className="flex-1 w-full min-h-[180px] flex items-center justify-center">
                {radarData.length > 0 && (
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                      <PolarGrid stroke="rgba(63, 63, 70, 0.2)" />
                      <PolarAngleAxis dataKey="subject" stroke="#a1a1aa" fontSize={10} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="rgba(63, 63, 70, 0.3)" fontSize={8} />
                      <Radar name={activeAthlete.name} dataKey="A" stroke="#22d3ee" fill="#22d3ee" fillOpacity={0.3} />
                    </RadarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          {/* TRAINING PRIORITIES & ADVISORY RECOVERY */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Training Priorities */}
            <div className="glass-panel p-6 rounded-2xl space-y-3">
              <div className="flex items-center gap-2 text-primary font-bold mb-2">
                <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>fitness_center</span>
                <h4 className="text-xs uppercase tracking-widest font-bold">Training Priorities</h4>
              </div>
              <ul className="space-y-2">
                {activeRecord.aiAnalysis?.trainingPriorities.map((item, idx) => (
                  <li key={idx} className="flex gap-2 items-start text-xs text-on-surface-variant font-medium">
                    <span className="text-primary mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Recovery Strategies */}
            <div className="glass-panel p-6 rounded-2xl space-y-3">
              <div className="flex items-center gap-2 text-primary font-bold mb-2">
                <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>hotel</span>
                <h4 className="text-xs uppercase tracking-widest font-bold">Recovery Strategies</h4>
              </div>
              <ul className="space-y-2">
                {activeRecord.aiAnalysis?.recoveryStrategies.map((item, idx) => (
                  <li key={idx} className="flex gap-2 items-start text-xs text-on-surface-variant font-medium">
                    <span className="text-primary mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Weekly focus */}
            <div className="glass-panel p-6 rounded-2xl space-y-3">
              <div className="flex items-center gap-2 text-primary font-bold mb-2">
                <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>calendar_today</span>
                <h4 className="text-xs uppercase tracking-widest font-bold">Weekly Training Focus</h4>
              </div>
              <ul className="space-y-2">
                {activeRecord.aiAnalysis?.weeklyFocus.map((item, idx) => (
                  <li key={idx} className="flex gap-2 items-start text-xs text-on-surface-variant font-medium">
                    <span className="text-primary mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* INJURY RISK WARNINGS PANEL */}
          {activeRecord.aiAnalysis?.injuryWarnings && activeRecord.aiAnalysis.injuryWarnings.length > 0 && (
            <div className="p-5 rounded-2xl bg-error-container/10 border-2 border-accent-critical/20 flex gap-4 items-start shadow-inner">
              <div className="p-2 rounded bg-accent-critical/20 text-accent-critical flex items-center justify-center">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>warning</span>
              </div>
              <div>
                <h4 className="text-sm font-bold text-accent-critical uppercase tracking-wider mb-1">Injury Risk Warnings & Advisory</h4>
                <ul className="space-y-1.5 text-xs text-on-surface font-medium list-disc list-inside">
                  {activeRecord.aiAnalysis.injuryWarnings.map((warning, idx) => (
                    <li key={idx}>{warning}</li>
                  ))}
                </ul>
                <p className="text-[10px] text-on-surface-variant/50 uppercase tracking-widest mt-3">
                  Advisory only. Consult a sports therapist or medical practitioner for formal physical diagnoses.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
