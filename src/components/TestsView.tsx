import React, { useState } from 'react';
import { Athlete, FitnessMetrics } from '../types';

interface TestsViewProps {
  athletes: Athlete[];
  onSaveRecord: (athleteId: string, testDate: string, metrics: FitnessMetrics) => Promise<void>;
  onSelectTab: (tab: string) => void;
}

export default function TestsView({ athletes, onSaveRecord, onSelectTab }: TestsViewProps) {
  const [selectedAthleteId, setSelectedAthleteId] = useState('');
  const [testDate, setTestDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Metrics states
  const [sprint50m, setSprint50m] = useState('');
  const [run1km, setRun1km] = useState('');
  const [standingBroadJump, setStandingBroadJump] = useState('');
  const [medicineBallThrow, setMedicineBallThrow] = useState('');
  const [beepTest, setBeepTest] = useState('');
  const [cooperTest, setCooperTest] = useState('');
  const [sitUps, setSitUps] = useState('');
  const [pushUps, setPushUps] = useState('');
  const [pullUps, setPullUps] = useState('');
  const [verticalJump, setVerticalJump] = useState('');
  const [sitAndReach, setSitAndReach] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAthleteId) {
      setError('Please select an athlete.');
      return;
    }
    if (!height || !weight) {
      setError('Height and Weight are required to calculate BMI and index performance.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const metrics: FitnessMetrics = {
        height: Number(height),
        weight: Number(weight),
        sprint50m: sprint50m ? Number(sprint50m) : undefined,
        run1km: run1km ? Number(run1km) : undefined,
        standingBroadJump: standingBroadJump ? Number(standingBroadJump) : undefined,
        medicineBallThrow: medicineBallThrow ? Number(medicineBallThrow) : undefined,
        beepTest: beepTest ? Number(beepTest) : undefined,
        cooperTest: cooperTest ? Number(cooperTest) : undefined,
        sitUps: sitUps ? Number(sitUps) : undefined,
        pushUps: pushUps ? Number(pushUps) : undefined,
        pullUps: pullUps ? Number(pullUps) : undefined,
        verticalJump: verticalJump ? Number(verticalJump) : undefined,
        sitAndReach: sitAndReach ? Number(sitAndReach) : undefined,
      };

      // BMI calculation
      const heightM = metrics.height / 100;
      metrics.bmi = Number((metrics.weight / (heightM * heightM)).toFixed(1));

      await onSaveRecord(selectedAthleteId, testDate, metrics);
      onSelectTab('dashboard');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to submit test scores.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-6 max-w-7xl mx-auto w-full p-10">
      <div>
        <h2 className="text-2xl font-bold text-on-surface">Manual Test Entry</h2>
        <p className="text-on-surface-variant text-sm mt-1">
          Record fitness test metrics manually for any registered athlete to trigger instantaneous Gemini sports science assessments.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-error-container/20 border border-error/30 text-error text-sm text-center">
          {error}
        </div>
      )}

      {loading ? (
        <div className="glass-panel p-10 rounded-2xl flex flex-col items-center justify-center space-y-4">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-full border-4 border-cyan-500/20"></div>
            <div className="absolute inset-0 rounded-full border-4 border-cyan-400 border-t-transparent animate-spin"></div>
          </div>
          <p className="font-bold text-white text-glow-primary">Gemini is processing performance records...</p>
          <p className="text-xs text-zinc-500">Computing ratings, grades, and generating athletic coach summaries.</p>
        </div>
      ) : (
        <form onSubmit={handleManualSubmit} className="glass-panel p-6 rounded-2xl space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1 font-semibold">Select Athlete Profile</label>
              <select
                value={selectedAthleteId}
                onChange={(e) => setSelectedAthleteId(e.target.value)}
                required
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-cyan-500 text-sm"
              >
                <option value="" className="bg-zinc-950 text-white">-- Choose Athlete --</option>
                {athletes.map(a => (
                  <option key={a.id} value={a.id} className="bg-zinc-950 text-white">{a.name} ({a.sport})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1 font-semibold">Test Date</label>
              <input
                type="date"
                value={testDate}
                onChange={(e) => setTestDate(e.target.value)}
                required
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-cyan-500 text-sm font-mono"
              />
            </div>
          </div>

          <div className="border-t border-zinc-800 pt-4">
            <h3 className="text-sm uppercase font-bold text-cyan-400 tracking-wider mb-4">Biometrics (Required)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Height (cm)</label>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  required
                  placeholder="e.g. 175"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Weight (kg)</label>
                <input
                  type="number"
                  step="any"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  required
                  placeholder="e.g. 68.5"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500 text-sm font-mono"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-zinc-800 pt-4">
            <h3 className="text-sm uppercase font-bold text-cyan-400 tracking-wider mb-4">Physiological Tests</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">50m Sprint (s)</label>
                <input
                  type="number"
                  step="any"
                  value={sprint50m}
                  onChange={(e) => setSprint50m(e.target.value)}
                  placeholder="e.g. 6.42"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">1km Run (seconds)</label>
                <input
                  type="number"
                  value={run1km}
                  onChange={(e) => setRun1km(e.target.value)}
                  placeholder="e.g. 210"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Broad Jump (m)</label>
                <input
                  type="number"
                  step="any"
                  value={standingBroadJump}
                  onChange={(e) => setStandingBroadJump(e.target.value)}
                  placeholder="e.g. 2.85"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Med Ball Throw (m)</label>
                <input
                  type="number"
                  step="any"
                  value={medicineBallThrow}
                  onChange={(e) => setMedicineBallThrow(e.target.value)}
                  placeholder="e.g. 12.5"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Beep Test Level</label>
                <input
                  type="number"
                  step="any"
                  value={beepTest}
                  onChange={(e) => setBeepTest(e.target.value)}
                  placeholder="e.g. 11.4"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Cooper Test (m)</label>
                <input
                  type="number"
                  value={cooperTest}
                  onChange={(e) => setCooperTest(e.target.value)}
                  placeholder="e.g. 3000"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Sit-ups (reps)</label>
                <input
                  type="number"
                  value={sitUps}
                  onChange={(e) => setSitUps(e.target.value)}
                  placeholder="e.g. 55"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Push-ups (reps)</label>
                <input
                  type="number"
                  value={pushUps}
                  onChange={(e) => setPushUps(e.target.value)}
                  placeholder="e.g. 48"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Pull-ups (reps)</label>
                <input
                  type="number"
                  value={pullUps}
                  onChange={(e) => setPullUps(e.target.value)}
                  placeholder="e.g. 15"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Vertical Jump (cm)</label>
                <input
                  type="number"
                  value={verticalJump}
                  onChange={(e) => setVerticalJump(e.target.value)}
                  placeholder="e.g. 68"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Sit & Reach (cm)</label>
                <input
                  type="number"
                  value={sitAndReach}
                  onChange={(e) => setSitAndReach(e.target.value)}
                  placeholder="e.g. 24"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500 text-sm font-mono"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-cyan-500 text-black font-black py-3.5 rounded-lg hover:bg-cyan-400 active:scale-[0.98] transition-all text-sm flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.3)]"
          >
            <span className="material-symbols-outlined font-bold">auto_awesome</span>
            Analyze Performance with Gemini AI
          </button>
        </form>
      )}
    </section>
  );
}
