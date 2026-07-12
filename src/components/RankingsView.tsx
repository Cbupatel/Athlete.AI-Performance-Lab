import React, { useState, useMemo } from 'react';
import { Athlete, TestRecord } from '../types';

interface RankingsViewProps {
  athletes: Athlete[];
  records: TestRecord[];
  onSelectAthlete: (athleteId: string) => void;
  onSelectTab: (tab: string) => void;
}

type PillarKey = 'overallFitnessScore' | 'speedScore' | 'enduranceScore' | 'strengthScore' | 'powerScore' | 'agilityScore' | 'flexibilityScore';

export default function RankingsView({ athletes, records, onSelectAthlete, onSelectTab }: RankingsViewProps) {
  const [activePillar, setActivePillar] = useState<PillarKey>('overallFitnessScore');
  const [sportFilter, setSportFilter] = useState('');
  const [teamFilter, setTeamFilter] = useState('');
  const [ageGroupFilter, setAgeGroupFilter] = useState('');
  const [genderFilter, setGenderFilter] = useState('');
  const [coachFilter, setCoachFilter] = useState('');

  const pillars = [
    { key: 'overallFitnessScore', label: 'Overall Fitness' },
    { key: 'speedScore', label: 'Speed' },
    { key: 'enduranceScore', label: 'Endurance' },
    { key: 'strengthScore', label: 'Strength' },
    { key: 'powerScore', label: 'Power' },
    { key: 'agilityScore', label: 'Agility' },
    { key: 'flexibilityScore', label: 'Flexibility' },
  ];

  // Unique filter lists
  const sports = useMemo(() => Array.from(new Set(athletes.map(a => a.sport).filter(Boolean))), [athletes]);
  const teams = useMemo(() => Array.from(new Set(athletes.map(a => a.team).filter(Boolean))), [athletes]);
  const coaches = useMemo(() => Array.from(new Set(athletes.map(a => a.coach).filter(Boolean))), [athletes]);

  // Compute live rankings
  const rankings = useMemo(() => {
    // 1. Get latest test record for each athlete
    const latestRecordMap: { [key: string]: TestRecord } = {};
    records.forEach(rec => {
      if (!rec.aiAnalysis) return;
      if (!latestRecordMap[rec.athleteId] || latestRecordMap[rec.athleteId].testDate < rec.testDate) {
        latestRecordMap[rec.athleteId] = rec;
      }
    });

    // 2. Map athlete profile and latest score
    const mapped = athletes.map(athlete => {
      const latestRec = latestRecordMap[athlete.id];
      const score = latestRec?.aiAnalysis?.[activePillar] || 0;
      const overallScore = latestRec?.aiAnalysis?.overallFitnessScore || 0;
      
      // Determine Age Group
      let ageGroup = 'Open';
      if (athlete.age < 18) ageGroup = 'U18';
      else if (athlete.age <= 22) ageGroup = 'U23';
      else if (athlete.age > 35) ageGroup = 'Masters';

      return {
        athlete,
        score,
        overallScore,
        ageGroup,
        latestRec
      };
    });

    // 3. Filter list
    const filtered = mapped.filter(item => {
      const matchSport = sportFilter ? item.athlete.sport === sportFilter : true;
      const matchTeam = teamFilter ? item.athlete.team === teamFilter : true;
      const matchGender = genderFilter ? item.athlete.gender === genderFilter : true;
      const matchCoach = coachFilter ? item.athlete.coach === coachFilter : true;
      
      const matchAgeGroup = ageGroupFilter ? (
        ageGroupFilter === 'U18' ? item.athlete.age < 18 :
        ageGroupFilter === 'U23' ? (item.athlete.age >= 18 && item.athlete.age <= 22) :
        ageGroupFilter === 'Open' ? (item.athlete.age > 22 && item.athlete.age <= 35) :
        item.athlete.age > 35 // Masters
      ) : true;

      return matchSport && matchTeam && matchGender && matchCoach && matchAgeGroup;
    });

    // 4. Sort descending
    return filtered.sort((a, b) => b.score - a.score);
  }, [athletes, records, activePillar, sportFilter, teamFilter, ageGroupFilter, genderFilter, coachFilter]);

  return (
    <section className="space-y-6 max-w-7xl mx-auto w-full p-10 font-sans">
      <div>
        <h2 className="text-2xl font-bold text-white">Leaderboards & Rankings</h2>
        <p className="text-zinc-400 text-sm mt-1 font-medium">Live, filtered rankings by fitness scores and specific physiological pillars.</p>
      </div>

      {/* PILLAR CHIPS */}
      <div className="flex flex-wrap gap-2 border-b border-zinc-800 pb-4">
        {pillars.map(p => {
          const isActive = activePillar === p.key;
          return (
            <button
              key={p.key}
              onClick={() => setActivePillar(p.key as PillarKey)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                isActive
                  ? 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                  : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white border border-zinc-800'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      {/* FILTER PANEL */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 bg-zinc-900/30 p-4 rounded-xl border border-zinc-800">
        <div>
          <label className="block text-[10px] uppercase font-bold text-zinc-500 mb-1">Sport</label>
          <select
            value={sportFilter}
            onChange={(e) => setSportFilter(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500"
          >
            <option value="" className="bg-zinc-950 text-white">All Sports</option>
            {sports.map(s => <option key={s} value={s} className="bg-zinc-950 text-white">{s}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-[10px] uppercase font-bold text-zinc-500 mb-1">Squad / Team</label>
          <select
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500"
          >
            <option value="" className="bg-zinc-950 text-white">All Teams</option>
            {teams.map(t => <option key={t} value={t} className="bg-zinc-950 text-white">{t}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-[10px] uppercase font-bold text-zinc-500 mb-1">Age Group</label>
          <select
            value={ageGroupFilter}
            onChange={(e) => setAgeGroupFilter(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500"
          >
            <option value="" className="bg-zinc-950 text-white">All Ages</option>
            <option value="U18" className="bg-zinc-950 text-white">Under 18</option>
            <option value="U23" className="bg-zinc-950 text-white">Under 23</option>
            <option value="Open" className="bg-zinc-950 text-white">Open (23-35)</option>
            <option value="Masters" className="bg-zinc-950 text-white">Masters (35+)</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] uppercase font-bold text-zinc-500 mb-1">Gender</label>
          <select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500"
          >
            <option value="" className="bg-zinc-950 text-white">All Genders</option>
            <option value="Male" className="bg-zinc-950 text-white">Male</option>
            <option value="Female" className="bg-zinc-950 text-white">Female</option>
            <option value="Other" className="bg-zinc-950 text-white">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] uppercase font-bold text-zinc-500 mb-1">Coach</label>
          <select
            value={coachFilter}
            onChange={(e) => setCoachFilter(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500"
          >
            <option value="" className="bg-zinc-950 text-white">All Coaches</option>
            {coaches.map(c => <option key={c} value={c} className="bg-zinc-950 text-white">{c}</option>)}
          </select>
        </div>
      </div>

      {/* LEADERBOARD TABLE */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        {rankings.length === 0 ? (
          <div className="p-12 text-center text-zinc-500 text-sm">
            <span className="material-symbols-outlined text-4xl block mb-2 text-zinc-600">hourglass_empty</span>
            No athletes match these filter criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-950/80 border-b border-zinc-800 text-zinc-500 text-[10px] uppercase tracking-widest font-black">
                  <th className="py-4 pl-6 text-center w-20">Rank</th>
                  <th className="py-4 px-4">Athlete Profile</th>
                  <th className="py-4 px-4">Sport / Discipline</th>
                  <th className="py-4 px-4">Squad / Team</th>
                  <th className="py-4 px-4 text-center">Pillar Score</th>
                  <th className="py-4 px-4 text-center">Overall Fitness</th>
                  <th className="py-4 pr-6 text-right">View AI Info</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {rankings.map((item, index) => {
                  const rank = index + 1;
                  let rankVisual = <span className="font-mono font-bold text-zinc-500">{rank}</span>;
                  if (rank === 1) {
                    rankVisual = <span className="w-6 h-6 rounded-full bg-yellow-500/20 text-yellow-500 flex items-center justify-center font-bold text-xs mx-auto shadow-[0_0_8px_rgba(234,179,8,0.2)]">1</span>;
                  } else if (rank === 2) {
                    rankVisual = <span className="w-6 h-6 rounded-full bg-slate-300/20 text-slate-300 flex items-center justify-center font-bold text-xs mx-auto">2</span>;
                  } else if (rank === 3) {
                    rankVisual = <span className="w-6 h-6 rounded-full bg-amber-700/20 text-amber-700 flex items-center justify-center font-bold text-xs mx-auto">3</span>;
                  }

                  return (
                    <tr
                      key={item.athlete.id}
                      className="border-b border-zinc-800/60 hover:bg-zinc-900/40 transition-colors group"
                    >
                      <td className="py-4 pl-6 text-center">{rankVisual}</td>
                      <td className="py-4 px-4 flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full overflow-hidden border border-zinc-800">
                          <img
                            src={item.athlete.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${item.athlete.name}`}
                            alt={item.athlete.name}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <span className="font-bold text-white group-hover:text-cyan-400 transition-colors">{item.athlete.name}</span>
                      </td>
                      <td className="py-4 px-4 text-zinc-400 font-medium">{item.athlete.sport}</td>
                      <td className="py-4 px-4 text-zinc-400 font-medium">{item.athlete.team}</td>
                      <td className="py-4 px-4 text-center font-black text-glow-primary text-cyan-400 font-mono text-base">{item.score || 'N/A'}%</td>
                      <td className="py-4 px-4 text-center font-bold text-zinc-400 font-mono">{item.overallScore || 'N/A'}%</td>
                      <td className="py-4 pr-6 text-right">
                        <button
                          onClick={() => {
                            onSelectAthlete(item.athlete.id);
                            if (item.latestRec) {
                              onSelectAthlete(item.athlete.id);
                            }
                            onSelectTab('ai-analysis');
                          }}
                          className="px-3 py-1.5 bg-zinc-900 text-xs text-white rounded hover:bg-cyan-950 hover:text-cyan-400 border border-zinc-800 hover:border-cyan-500/40 transition-all cursor-pointer"
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
