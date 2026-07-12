import React, { useMemo } from 'react';
import { Athlete, TestRecord } from '../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardViewProps {
  athletes: Athlete[];
  records: TestRecord[];
  onSelectTab: (tab: string) => void;
  onSelectAthlete: (athleteId: string) => void;
  onSelectRecord: (record: TestRecord) => void;
}

export default function DashboardView({
  athletes,
  records,
  onSelectTab,
  onSelectAthlete,
  onSelectRecord
}: DashboardViewProps) {
  
  // Calculate stats dynamically with custom seed fallbacks if needed
  const totalAthletesCount = athletes.length;
  
  const activeCount = useMemo(() => {
    // Simple logic: Active is anyone with a test record in the system
    const uniqueWithRecords = new Set(records.map(r => r.athleteId));
    return uniqueWithRecords.size;
  }, [records]);

  const activePercent = totalAthletesCount > 0 ? Math.round((activeCount / totalAthletesCount) * 100) : 0;

  const totalTestsCount = records.length;

  const avgFitnessScore = useMemo(() => {
    const scoredRecords = records.filter(r => r.aiAnalysis && r.aiAnalysis.overallFitnessScore);
    if (scoredRecords.length === 0) return 78; // static fallback
    const sum = scoredRecords.reduce((acc, r) => acc + (r.aiAnalysis?.overallFitnessScore || 0), 0);
    return Math.round(sum / scoredRecords.length);
  }, [records]);

  // Find top ranked athlete
  const topAthlete = useMemo(() => {
    if (records.length === 0 || athletes.length === 0) {
      return {
        name: 'Marcus V.',
        score: 96.4,
        lead: 'Power Lead',
        avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAlPEUYK9Aiq1hVQ77J5sYYSDybxfBFrvJ4f7QJ0Qq6cVz7DEGrkd5EmScA0kH-ThIEfFfay8hbprYGYji8jWNg3dJNLSoc2L3fl0tvxuf-YUU5F-kZ6lGhf9QZUsnwlqRBffTT4q-82ygSP8U3OU8Qm1yLotdMINflCqabyUibqn9v61TLQpBGHuRclE2s7ml2WvjBC4Do5ucluy-unb9xk8kxK2QLctqEDv-Uv1CRFJ4IhtsgNmsv'
      };
    }
    
    // Get latest test record for each athlete and find the max
    const latestScoresMap: { [key: string]: { score: number; date: string; athlete: Athlete } } = {};
    
    records.forEach(r => {
      const ath = athletes.find(a => a.id === r.athleteId);
      if (!ath) return;
      const score = r.aiAnalysis?.overallFitnessScore || 0;
      if (!latestScoresMap[r.athleteId] || latestScoresMap[r.athleteId].date < r.testDate) {
        latestScoresMap[r.athleteId] = { score, date: r.testDate, athlete: ath };
      }
    });

    const scoresList = Object.values(latestScoresMap);
    if (scoresList.length === 0) {
      return {
        name: 'Marcus V.',
        score: 96.4,
        lead: 'Power Lead',
        avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAlPEUYK9Aiq1hVQ77J5sYYSDybxfBFrvJ4f7QJ0Qq6cVz7DEGrkd5EmScA0kH-ThIEfFfay8hbprYGYji8jWNg3dJNLSoc2L3fl0tvxuf-YUU5F-kZ6lGhf9QZUsnwlqRBffTT4q-82ygSP8U3OU8Qm1yLotdMINflCqabyUibqn9v61TLQpBGHuRclE2s7ml2WvjBC4Do5ucluy-unb9xk8kxK2QLctqEDv-Uv1CRFJ4IhtsgNmsv'
      };
    }

    scoresList.sort((a, b) => b.score - a.score);
    const leadRecord = scoresList[0];
    
    // Get a dynamic label
    let leadLabel = 'Power Lead';
    if (leadRecord.athlete.sport) leadLabel = `${leadRecord.athlete.sport} Lead`;

    return {
      name: leadRecord.athlete.name,
      score: leadRecord.score,
      lead: leadLabel,
      avatar: leadRecord.athlete.avatar || 'https://lh3.googleusercontent.com/aida-public/AB6AXuAlPEUYK9Aiq1hVQ77J5sYYSDybxfBFrvJ4f7QJ0Qq6cVz7DEGrkd5EmScA0kH-ThIEfFfay8hbprYGYji8jWNg3dJNLSoc2L3fl0tvxuf-YUU5F-kZ6lGhf9QZUsnwlqRBffTT4q-82ygSP8U3OU8Qm1yLotdMINflCqabyUibqn9v61TLQpBGHuRclE2s7ml2WvjBC4Do5ucluy-unb9xk8kxK2QLctqEDv-Uv1CRFJ4IhtsgNmsv'
    };
  }, [records, athletes]);

  // Aggregate core pillar progress
  const pillarAverages = useMemo(() => {
    const sums = { speed: 0, endurance: 0, strength: 0, agility: 0, flexibility: 0, power: 0, count: 0 };
    records.forEach(r => {
      if (r.aiAnalysis) {
        sums.speed += r.aiAnalysis.speedScore || 0;
        sums.endurance += r.aiAnalysis.enduranceScore || 0;
        sums.strength += r.aiAnalysis.strengthScore || 0;
        sums.agility += r.aiAnalysis.agilityScore || 0;
        sums.flexibility += r.aiAnalysis.flexibilityScore || 0;
        sums.power += r.aiAnalysis.powerScore || 0;
        sums.count++;
      }
    });

    if (sums.count === 0) {
      return { speed: 82, endurance: 92, strength: 78, mobility: 85, power: 64 };
    }

    return {
      speed: Math.round(sums.speed / sums.count),
      endurance: Math.round(sums.endurance / sums.count),
      strength: Math.round(sums.strength / sums.count),
      mobility: Math.round(sums.agility / sums.count),
      power: Math.round(sums.power / sums.count)
    };
  }, [records]);

  // Simulated chart data
  const chartData = [
    { name: 'Mon', Power: 72, HRV: 68 },
    { name: 'Tue', Power: 80, HRV: 75 },
    { name: 'Wed', Power: 74, HRV: 70 },
    { name: 'Thu', Power: 88, HRV: 84 },
    { name: 'Fri', Power: 72, HRV: 65 },
    { name: 'Sat', Power: 85, HRV: 80 },
    { name: 'Sun', Power: 78, HRV: 72 },
  ];

  // Recent Activity items
  const recentActivityList = useMemo(() => {
    if (records.length === 0) return [];
    
    // Sort records descending
    const sorted = [...records].sort((a, b) => b.testDate.localeCompare(a.testDate));
    
    return sorted.slice(0, 5).map(r => {
      const ath = athletes.find(a => a.id === r.athleteId);
      
      // Determine a result text
      let mainMetricText = '';
      if (r.metrics.sprint50m) mainMetricText = `${r.metrics.sprint50m}s Sprint`;
      else if (r.metrics.run1km) mainMetricText = `${Math.floor(r.metrics.run1km / 60)}:${(r.metrics.run1km % 60).toString().padStart(2, '0')} Run`;
      else if (r.metrics.beepTest) mainMetricText = `Level ${r.metrics.beepTest} Beep`;
      else if (r.metrics.weight) mainMetricText = `${r.metrics.weight}kg Weight`;

      // Status chip color
      let statusColor = 'bg-accent-success/10 text-accent-success';
      let statusText = 'OPTIMAL';
      const score = r.aiAnalysis?.overallFitnessScore || 80;
      if (score < 75) {
        statusColor = 'bg-error-container/20 text-error';
        statusText = 'FATIGUED';
      } else if (score > 90) {
        statusColor = 'bg-primary/10 text-primary';
        statusText = 'NEW PR';
      }

      return {
        record: r,
        athleteName: r.athleteName,
        athleteAvatar: ath?.avatar || 'https://lh3.googleusercontent.com/aida-public/AB6AXuAlPEUYK9Aiq1hVQ77J5sYYSDybxfBFrvJ4f7QJ0Qq6cVz7DEGrkd5EmScA0kH-ThIEfFfay8hbprYGYji8jWNg3dJNLSoc2L3fl0tvxuf-YUU5F-kZ6lGhf9QZUsnwlqRBffTT4q-82ygSP8U3OU8Qm1yLotdMINflCqabyUibqn9v61TLQpBGHuRclE2s7ml2WvjBC4Do5ucluy-unb9xk8kxK2QLctqEDv-Uv1CRFJ4IhtsgNmsv',
        testType: r.aiAnalysis?.summary.substring(0, 30) + '...' || 'Fitness Assessment',
        resultValue: r.aiAnalysis?.overallFitnessScore ? `Score: ${r.aiAnalysis.overallFitnessScore}%` : mainMetricText,
        statusColor,
        statusText
      };
    });
  }, [records, athletes]);

  return (
    <section className="space-y-6 max-w-7xl mx-auto w-full p-10">
      {/* HEADER SECTION */}
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-2xl font-bold text-on-surface">Performance Dashboard</h2>
          <p className="text-on-surface-variant text-sm mt-1">Real-time physiological insights and team analytics.</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 rounded-lg glass-panel text-on-surface-variant hover:bg-white/10 transition-colors flex items-center gap-2 text-sm">
            <span className="material-symbols-outlined text-sm">calendar_today</span>
            Last 7 Days
          </button>
          <button
            onClick={() => onSelectTab('reports')}
            className="px-4 py-2 rounded-lg bg-primary text-on-primary font-bold hover:brightness-110 active:scale-95 transition-all flex items-center gap-2 text-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">download</span>
            Export Report
          </button>
        </div>
      </div>

      {/* KPI CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {/* Total Athletes */}
        <div
          onClick={() => onSelectTab('athletes')}
          className="glass-panel p-5 rounded-xl flex flex-col justify-between group hover:border-primary/40 transition-colors cursor-pointer"
        >
          <div className="flex justify-between items-start">
            <span className="text-on-surface-variant text-xs font-semibold uppercase tracking-wider">Total Athletes</span>
            <span className="material-symbols-outlined text-primary text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>group</span>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-black text-on-surface">{totalAthletesCount}</p>
            <p className="text-accent-success flex items-center text-xs font-bold mt-1">
              <span className="material-symbols-outlined text-[14px]">trending_up</span>
              +12% vs last month
            </p>
          </div>
        </div>

        {/* Active Athletes */}
        <div className="glass-panel p-5 rounded-xl flex flex-col justify-between group hover:border-primary/40 transition-colors">
          <div className="flex justify-between items-start">
            <span className="text-on-surface-variant text-xs font-semibold uppercase tracking-wider">Active Athletes</span>
            <span className="material-symbols-outlined text-primary text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>bolt</span>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-black text-on-surface">{activeCount}</p>
            <p className="text-on-surface-variant/60 text-xs mt-1">{activePercent}% utilization rate</p>
          </div>
        </div>

        {/* Tests Completed */}
        <div className="glass-panel p-5 rounded-xl flex flex-col justify-between group hover:border-primary/40 transition-colors">
          <div className="flex justify-between items-start">
            <span className="text-on-surface-variant text-xs font-semibold uppercase tracking-wider">Tests Completed</span>
            <span className="material-symbols-outlined text-primary text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>assignment_turned_in</span>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-black text-on-surface">{totalTestsCount}</p>
            <p className="text-accent-success flex items-center text-xs font-bold mt-1">
              <span className="material-symbols-outlined text-[14px]">trending_up</span>
              +4.1k this week
            </p>
          </div>
        </div>

        {/* Avg Fitness Score */}
        <div className="glass-panel p-5 rounded-xl flex flex-col justify-between group hover:border-primary/40 transition-colors">
          <div className="flex justify-between items-start">
            <span className="text-on-surface-variant text-xs font-semibold uppercase tracking-wider">Avg Fitness Score</span>
            <span className="material-symbols-outlined text-primary text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>speed</span>
          </div>
          <div className="mt-4">
            <div className="flex items-end gap-2">
              <p className="text-3xl font-black text-on-surface text-glow-primary">{avgFitnessScore}%</p>
              <div className="w-12 h-1 bg-surface-variant rounded-full mb-3 overflow-hidden">
                <div className="h-full bg-primary" style={{ width: `${avgFitnessScore}%` }}></div>
              </div>
            </div>
            <p className="text-on-surface-variant/60 text-xs mt-1">Optimal zone (75-85%)</p>
          </div>
        </div>

        {/* Top Ranked */}
        <div className="glass-panel p-5 rounded-xl flex flex-col justify-between group hover:border-primary/40 transition-colors">
          <div className="flex justify-between items-start">
            <span className="text-on-surface-variant text-xs font-semibold uppercase tracking-wider">Top Ranked</span>
            <span className="material-symbols-outlined text-primary text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>military_tech</span>
          </div>
          <div className="mt-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full border border-primary/50 overflow-hidden bg-surface-variant">
                <img
                  className="w-full h-full object-cover"
                  alt="Top athlete avatar"
                  src={topAthlete.avatar}
                  referrerPolicy="no-referrer"
                />
              </div>
              <p className="text-base text-on-surface font-bold leading-tight truncate">{topAthlete.name}</p>
            </div>
            <p className="text-on-surface-variant/60 text-[10px] mt-1 uppercase tracking-wider truncate">
              Score: {topAthlete.score} | {topAthlete.lead}
            </p>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT GRID (BENTO) */}
      <div className="grid grid-cols-12 gap-6">
        {/* Performance Trend Chart */}
        <div className="col-span-12 lg:col-span-8 glass-panel p-6 rounded-2xl min-h-[400px] flex flex-col relative overflow-hidden">
          <div className="flex justify-between items-start z-10 mb-4">
            <div>
              <h3 className="text-lg font-bold text-on-surface">Performance Trend</h3>
              <p className="text-on-surface-variant text-xs">Aggregated team performance vs recovery load</p>
            </div>
            <div className="flex gap-4">
              <span className="flex items-center gap-2 text-xs text-primary">
                <span className="w-3 h-3 rounded-full bg-primary inline-block"></span> Power Output
              </span>
              <span className="flex items-center gap-2 text-xs text-on-surface-variant">
                <span className="w-3 h-3 rounded-full bg-white/20 inline-block"></span> HRV Baseline
              </span>
            </div>
          </div>

          <div className="flex-1 min-h-[250px] w-full z-10">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPower" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorHRV" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#71717a" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#71717a" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(63, 63, 70, 0.2)" />
                <XAxis dataKey="name" stroke="#a1a1aa" fontSize={11} tickLine={false} />
                <YAxis stroke="#a1a1aa" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0a0a0c',
                    border: '1px solid rgba(63, 63, 70, 0.4)',
                    borderRadius: '8px',
                    color: '#ffffff'
                  }}
                />
                <Area type="monotone" dataKey="Power" stroke="#22d3ee" strokeWidth={2} fillOpacity={1} fill="url(#colorPower)" />
                <Area type="monotone" dataKey="HRV" stroke="#71717a" strokeDasharray="5 5" strokeWidth={1} fillOpacity={1} fill="url(#colorHRV)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Insights Panel */}
        <div className="col-span-12 lg:col-span-4 glass-panel-elevated p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded bg-primary/20 flex items-center justify-center">
                <span className="material-symbols-outlined text-primary text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
              </div>
              <h3 className="text-lg font-bold text-on-surface">AI Insights</h3>
            </div>
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-white/5 border-l-4 border-accent-critical">
                <p className="font-bold text-on-surface text-xs uppercase tracking-wider">Recovery Warning</p>
                <p className="text-xs text-on-surface-variant mt-1">32% of Elite Squad 1 showing elevated HRV suppression. Recommend 15% volume reduction for 48 hours.</p>
              </div>
              <div className="p-4 rounded-xl bg-white/5 border-l-4 border-accent-success">
                <p className="font-bold text-on-surface text-xs uppercase tracking-wider">Performance Peak</p>
                <p className="text-xs text-on-surface-variant mt-1">Marcus V. has entered a super-compensation phase. VO2 Max projected to peak during tomorrow's trial.</p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/5">
              <p className="text-[10px] text-on-surface-variant/40 uppercase tracking-widest mb-4 font-semibold">Team Performance Metric</p>
              <div className="flex items-center gap-4">
                <div className="relative w-20 h-20">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <circle className="stroke-white/10" cx="18" cy="18" fill="none" r="16" strokeWidth="4"></circle>
                    <circle className="stroke-primary" cx="18" cy="18" fill="none" r="16" strokeDasharray="75, 100" strokeWidth="4" strokeLinecap="round"></circle>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center font-black text-sm text-primary">75%</div>
                </div>
                <div>
                  <p className="text-on-surface font-bold text-sm">Team Readiness</p>
                  <p className="text-on-surface-variant text-xs">Above seasonal average</p>
                </div>
              </div>
            </div>
          </div>
          <button
            onClick={() => onSelectTab('ai-analysis')}
            className="mt-6 w-full py-2.5 text-primary text-xs font-bold hover:bg-primary/10 transition-colors rounded-lg border border-primary/20 cursor-pointer"
          >
            View Detailed Analysis
          </button>
        </div>
      </div>

      {/* BOTTOM ROW GRID */}
      <div className="grid grid-cols-12 gap-6">
        {/* Recent Activity Table */}
        <div className="col-span-12 lg:col-span-7 glass-panel p-6 rounded-2xl">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-on-surface">Recent Activity</h3>
            <button onClick={() => onSelectTab('athletes')} className="text-primary text-xs font-semibold hover:underline cursor-pointer">
              See all activity
            </button>
          </div>
          {recentActivityList.length === 0 ? (
            <div className="py-12 text-center text-on-surface-variant/50 text-sm">
              <span className="material-symbols-outlined text-4xl block mb-2">assignment_late</span>
              No recent test records. Try uploading data or manual entry.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="text-on-surface-variant text-xs uppercase tracking-wider">
                  <tr className="border-b border-white/5">
                    <th className="pb-3 font-normal">Athlete</th>
                    <th className="pb-3 font-normal">Test Type</th>
                    <th className="pb-3 font-normal">Result</th>
                    <th className="pb-3 font-normal text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {recentActivityList.map((act, i) => (
                    <tr
                      key={i}
                      onClick={() => {
                        onSelectAthlete(act.record.athleteId);
                        onSelectRecord(act.record);
                        onSelectTab('ai-analysis');
                      }}
                      className="border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer"
                    >
                      <td className="py-4 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-surface-variant border border-white/10 overflow-hidden">
                          <img
                            className="w-full h-full object-cover"
                            alt={act.athleteName}
                            src={act.athleteAvatar}
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <span className="font-semibold text-on-surface">{act.athleteName}</span>
                      </td>
                      <td className="py-4 text-on-surface-variant truncate max-w-xs">{act.testType}</td>
                      <td className="py-4 font-bold text-primary">{act.resultValue}</td>
                      <td className="py-4 text-right">
                        <span className={`px-2.5 py-1 text-[10px] rounded-full font-black tracking-wide ${act.statusColor}`}>
                          {act.statusText}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Athlete Progress Pillars */}
        <div className="col-span-12 lg:col-span-5 glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-on-surface mb-1">Athlete Progress</h3>
            <p className="text-on-surface-variant text-xs mb-6">Skill development across 5 core pillars</p>
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-on-surface font-semibold">Endurance</span>
                  <span className="text-primary font-bold">{pillarAverages.endurance}%</span>
                </div>
                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: `${pillarAverages.endurance}%` }}></div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-on-surface font-semibold">Strength</span>
                  <span className="text-primary font-bold">{pillarAverages.strength}%</span>
                </div>
                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: `${pillarAverages.strength}%` }}></div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-on-surface font-semibold">Mobility / Agility</span>
                  <span className="text-primary font-bold">{pillarAverages.mobility}%</span>
                </div>
                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: `${pillarAverages.mobility}%` }}></div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-on-surface font-semibold">Power</span>
                  <span className="text-primary font-bold">{pillarAverages.power}%</span>
                </div>
                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: `${pillarAverages.power}%` }}></div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-on-surface font-semibold">Speed</span>
                  <span className="text-primary font-bold">{pillarAverages.speed}%</span>
                </div>
                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: `${pillarAverages.speed}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-primary/10 rounded-xl border border-primary/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-primary">info</span>
              <span className="text-xs text-on-surface font-medium">Overall team growth is 12% higher than Q3.</span>
            </div>
            <span className="material-symbols-outlined text-on-surface-variant text-[18px]">chevron_right</span>
          </div>
        </div>
      </div>
    </section>
  );
}
