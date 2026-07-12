import React, { useState, useMemo } from 'react';
import { Athlete, TestRecord } from '../types';

interface ReportsViewProps {
  athletes: Athlete[];
  records: TestRecord[];
}

export default function ReportsView({ athletes, records }: ReportsViewProps) {
  const [selectedAthleteId, setSelectedAthleteId] = useState('');
  const [coachNotes, setCoachNotes] = useState('');

  const activeAthlete = useMemo(() => {
    return athletes.find(a => a.id === selectedAthleteId) || null;
  }, [athletes, selectedAthleteId]);

  const latestRecord = useMemo(() => {
    if (!selectedAthleteId) return null;
    const athleteRecs = records
      .filter(r => r.athleteId === selectedAthleteId && r.aiAnalysis)
      .sort((a, b) => b.testDate.localeCompare(a.testDate));
    return athleteRecs[0] || null;
  }, [records, selectedAthleteId]);

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    if (!activeAthlete || !latestRecord) return;
    
    // Generate CSV content of report card
    const metrics = latestRecord.metrics;
    const analysis = latestRecord.aiAnalysis;
    
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += `ATHLETE PERFORMANCE ANALYSIS REPORT\n`;
    csvContent += `Athlete Name,${activeAthlete.name}\n`;
    csvContent += `Sport Discipline,${activeAthlete.sport}\n`;
    csvContent += `Squad Team,${activeAthlete.team}\n`;
    csvContent += `Age,${activeAthlete.age}\n`;
    csvContent += `Gender,${activeAthlete.gender}\n`;
    csvContent += `Coach,${activeAthlete.coach}\n`;
    csvContent += `Report Assessment Date,${latestRecord.testDate}\n\n`;
    
    csvContent += `METRIC RATINGS & CORES\n`;
    csvContent += `Overall Fitness,${analysis?.overallFitnessScore || 'N/A'}%\n`;
    csvContent += `Speed rating,${analysis?.speedScore || 'N/A'}%\n`;
    csvContent += `Endurance rating,${analysis?.enduranceScore || 'N/A'}%\n`;
    csvContent += `Strength rating,${analysis?.strengthScore || 'N/A'}%\n`;
    csvContent += `Power rating,${analysis?.powerScore || 'N/A'}%\n`;
    csvContent += `Agility rating,${analysis?.agilityScore || 'N/A'}%\n`;
    csvContent += `Flexibility rating,${analysis?.flexibilityScore || 'N/A'}%\n`;
    csvContent += `Performance Grade,${analysis?.athleteGrade || 'N/A'}\n\n`;
    
    csvContent += `RAW TEST SCORES\n`;
    Object.entries(metrics).forEach(([key, val]) => {
      if (val !== undefined) {
        csvContent += `${key},${val}\n`;
      }
    });
    
    csvContent += `\nCOACH NOTES & ADVISORIES\n`;
    csvContent += `Coach Written Notes,"${coachNotes.replace(/"/g, '""')}"\n`;
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${activeAthlete.name.replace(/\s+/g, '_')}_performance_report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section className="space-y-6 max-w-7xl mx-auto w-full p-10 font-sans print:p-0">
      {/* HEADER SECTION (HIDDEN IN PRINT) */}
      <div className="flex justify-between items-center mb-8 print:hidden">
        <div>
          <h2 className="text-2xl font-bold text-white">Physiological Reports</h2>
          <p className="text-zinc-400 text-sm mt-1 font-medium">Generate, add custom notes, and export professional sports-science report cards.</p>
        </div>
        
        {activeAthlete && latestRecord && (
          <div className="flex gap-3">
            <button
              onClick={handleExportCSV}
              className="px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white font-semibold hover:bg-zinc-800 transition-colors flex items-center gap-2 text-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">grid_on</span>
              Export Excel / CSV
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-lg bg-cyan-500 text-black font-black hover:bg-cyan-400 active:scale-95 transition-all flex items-center gap-2 text-sm cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.3)]"
            >
              <span className="material-symbols-outlined text-sm font-bold">print</span>
              Print / Save PDF
            </button>
          </div>
        )}
      </div>

      {/* ATHLETE SELECTOR (HIDDEN IN PRINT) */}
      <div className="glass-panel p-6 rounded-xl flex gap-6 items-end print:hidden">
        <div className="flex-1">
          <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1 font-semibold">Select Target Athlete</label>
          <select
            value={selectedAthleteId}
            onChange={(e) => setSelectedAthleteId(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500 text-sm font-semibold"
          >
            <option value="" className="bg-zinc-950 text-white">-- Choose Athlete --</option>
            {athletes.map(a => (
              <option key={a.id} value={a.id} className="bg-zinc-950 text-white">{a.name} ({a.sport})</option>
            ))}
          </select>
        </div>
        <div className="flex-1">
          <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1 font-semibold">Custom Coach Assessment Notes</label>
          <input
            type="text"
            value={coachNotes}
            onChange={(e) => setCoachNotes(e.target.value)}
            placeholder="Add dynamic summary comments to report..."
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500 text-sm font-medium"
          />
        </div>
      </div>

      {/* REPORT CONTENT STAGE */}
      {!activeAthlete ? (
        <div className="glass-panel p-16 text-center text-zinc-500 rounded-2xl print:hidden">
          <span className="material-symbols-outlined text-5xl block mb-3 text-cyan-400">analytics</span>
          <h3 className="text-lg font-bold text-white mb-1">Select Athlete to Generate Report</h3>
          <p className="text-xs max-w-md mx-auto">Generate a printable athletic progress profile detailing physiological grades, training directives, and manual metrics.</p>
        </div>
      ) : !latestRecord ? (
        <div className="glass-panel p-16 text-center text-zinc-500 rounded-2xl print:hidden">
          <span className="material-symbols-outlined text-5xl block mb-3 text-zinc-600">assignment_late</span>
          <h3 className="text-lg font-bold text-white mb-1">No Physiological Test Records Found</h3>
          <p className="text-xs max-w-md mx-auto">This athlete profile has no completed assessments. Add manual metrics to create a sports science report card.</p>
        </div>
      ) : (
        <div className="glass-panel-elevated bg-zinc-950 border border-zinc-800 rounded-3xl p-10 space-y-8 shadow-2xl print:bg-white print:text-black print:border-none print:shadow-none print:p-0">
          
          {/* Print Header */}
          <div className="flex justify-between items-start border-b border-zinc-800 pb-6 print:border-black/10">
            <div>
              <h3 className="text-2xl font-black text-white print:text-black tracking-tight uppercase">Athlete Performance Profile</h3>
              <p className="text-cyan-400 font-bold uppercase tracking-widest text-xs print:text-blue-600 mt-1">APEX Sports Science Lab • Verified</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-zinc-500 print:text-black/60 uppercase tracking-wider font-semibold">Assessment Date</p>
              <p className="text-lg font-black text-white print:text-black font-mono mt-1">{latestRecord.testDate}</p>
            </div>
          </div>

          {/* Profile Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-zinc-900/40 border border-zinc-850 p-6 rounded-2xl print:bg-black/5 print:rounded-xl">
            <div className="space-y-1">
              <p className="text-[10px] uppercase font-bold text-zinc-500 print:text-black/60 tracking-wider">Athlete Name</p>
              <p className="text-base font-black text-white print:text-black">{activeAthlete.name}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-bold text-zinc-500 print:text-black/60 tracking-wider">Sport</p>
                <p className="text-sm font-bold text-white print:text-black">{activeAthlete.sport}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-bold text-zinc-500 print:text-black/60 tracking-wider">Squad / Team</p>
                <p className="text-sm font-bold text-white print:text-black">{activeAthlete.team}</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-bold text-zinc-500 print:text-black/60 tracking-wider">Age</p>
                <p className="text-sm font-bold text-white print:text-black font-mono">{activeAthlete.age}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-bold text-zinc-500 print:text-black/60 tracking-wider">Gender</p>
                <p className="text-sm font-bold text-white print:text-black">{activeAthlete.gender}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-bold text-zinc-500 print:text-black/60 tracking-wider">Coach</p>
                <p className="text-sm font-bold text-white print:text-black">{activeAthlete.coach}</p>
              </div>
            </div>
          </div>

          {/* Scores Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="glass-panel p-5 rounded-2xl text-center print:border print:border-black/10">
              <p className="text-xs text-zinc-500 print:text-black/60 uppercase font-bold tracking-wider">Overall Rating</p>
              <p className="text-4xl font-black text-cyan-400 print:text-blue-600 mt-2 font-mono text-glow-primary">{latestRecord.aiAnalysis?.overallFitnessScore}%</p>
            </div>
            <div className="glass-panel p-5 rounded-2xl text-center print:border print:border-black/10">
              <p className="text-xs text-zinc-500 print:text-black/60 uppercase font-bold tracking-wider">Performance Grade</p>
              <p className="text-4xl font-black text-cyan-400 print:text-blue-600 mt-2 font-mono text-glow-primary">{latestRecord.aiAnalysis?.athleteGrade}</p>
            </div>
            <div className="glass-panel p-5 rounded-2xl text-center print:border print:border-black/10">
              <p className="text-xs text-zinc-500 print:text-black/60 uppercase font-bold tracking-wider">BMI Status</p>
              <p className="text-xl font-bold text-white print:text-black mt-4">{latestRecord.aiAnalysis?.bmiStatus} ({latestRecord.metrics.bmi})</p>
            </div>
            <div className="glass-panel p-5 rounded-2xl text-center print:border print:border-black/10">
              <p className="text-xs text-zinc-500 print:text-black/60 uppercase font-bold tracking-wider">Completion Status</p>
              <p className="text-xl font-bold text-emerald-400 print:text-green-600 mt-4">VERIFIED</p>
            </div>
          </div>

          {/* Metrics list & AI summary */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="col-span-12 md:col-span-7 space-y-4">
              <h4 className="text-sm uppercase font-black text-cyan-400 print:text-blue-600 tracking-widest border-b border-zinc-800 pb-2 print:border-black/10">Physiological Scores</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex justify-between border-b border-zinc-800 pb-2 print:border-black/10 text-xs">
                  <span className="text-zinc-400 print:text-black/60">Speed Pillar</span>
                  <span className="font-bold font-mono text-white print:text-black">{latestRecord.aiAnalysis?.speedScore}%</span>
                </div>
                <div className="flex justify-between border-b border-zinc-800 pb-2 print:border-black/10 text-xs">
                  <span className="text-zinc-400 print:text-black/60">Endurance Pillar</span>
                  <span className="font-bold font-mono text-white print:text-black">{latestRecord.aiAnalysis?.enduranceScore}%</span>
                </div>
                <div className="flex justify-between border-b border-zinc-800 pb-2 print:border-black/10 text-xs">
                  <span className="text-zinc-400 print:text-black/60">Strength Pillar</span>
                  <span className="font-bold font-mono text-white print:text-black">{latestRecord.aiAnalysis?.strengthScore}%</span>
                </div>
                <div className="flex justify-between border-b border-zinc-800 pb-2 print:border-black/10 text-xs">
                  <span className="text-zinc-400 print:text-black/60">Power Pillar</span>
                  <span className="font-bold font-mono text-white print:text-black">{latestRecord.aiAnalysis?.powerScore}%</span>
                </div>
                <div className="flex justify-between border-b border-zinc-800 pb-2 print:border-black/10 text-xs">
                  <span className="text-zinc-400 print:text-black/60">Agility Pillar</span>
                  <span className="font-bold font-mono text-white print:text-black">{latestRecord.aiAnalysis?.agilityScore}%</span>
                </div>
                <div className="flex justify-between border-b border-zinc-800 pb-2 print:border-black/10 text-xs">
                  <span className="text-zinc-400 print:text-black/60">Flexibility Pillar</span>
                  <span className="font-bold font-mono text-white print:text-black">{latestRecord.aiAnalysis?.flexibilityScore}%</span>
                </div>
              </div>

              {coachNotes && (
                <div className="mt-6 p-4 rounded-xl bg-cyan-950/20 border border-cyan-800/30 print:bg-black/5 print:border-black/10">
                  <h5 className="text-xs uppercase font-bold text-cyan-400 print:text-blue-600 mb-1">Coach Notes</h5>
                  <p className="text-xs text-white print:text-black leading-relaxed font-semibold">{coachNotes}</p>
                </div>
              )}
            </div>

            <div className="col-span-12 md:col-span-5 space-y-4">
              <h4 className="text-sm uppercase font-black text-cyan-400 print:text-blue-600 tracking-widest border-b border-zinc-800 pb-2 print:border-black/10">Sports-Science Assessment</h4>
              <p className="text-xs leading-relaxed text-zinc-400 print:text-black/80 font-medium">
                {latestRecord.aiAnalysis?.summary}
              </p>
              
              <div className="pt-4 space-y-1.5">
                <p className="text-[10px] uppercase font-bold text-zinc-500 print:text-black/60 tracking-wider">Injury Warning Advisory</p>
                <p className="text-xs text-red-400 print:text-red-600 font-bold leading-normal">
                  {latestRecord.aiAnalysis?.injuryWarnings?.[0] || 'No current elevated injury advisories.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
