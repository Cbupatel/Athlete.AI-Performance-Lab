import React, { useState, useMemo } from 'react';
import { Athlete, TestRecord } from '../types';

interface AthletesViewProps {
  athletes: Athlete[];
  records: TestRecord[];
  onAddAthlete: (athlete: Omit<Athlete, 'id' | 'createdAt'>) => Promise<void>;
  onSelectAthlete: (athleteId: string) => void;
  onSelectTab: (tab: string) => void;
  showAddModalDirectly?: boolean;
  onCloseAddModalDirectly?: () => void;
}

export default function AthletesView({
  athletes,
  records,
  onAddAthlete,
  onSelectAthlete,
  onSelectTab,
  showAddModalDirectly = false,
  onCloseAddModalDirectly
}: AthletesViewProps) {
  const [search, setSearch] = useState('');
  const [sportFilter, setSportFilter] = useState('');
  const [teamFilter, setTeamFilter] = useState('');
  const [showAddModal, setShowAddModal] = useState(showAddModalDirectly);

  // New athlete form states
  const [newName, setNewName] = useState('');
  const [newSport, setNewSport] = useState('');
  const [newTeam, setNewTeam] = useState('');
  const [newAge, setNewAge] = useState(21);
  const [newGender, setNewGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [newCoach, setNewCoach] = useState('Coach Carter');
  const [loading, setLoading] = useState(false);

  // Selected athlete detail view state
  const [selectedAthleteId, setSelectedAthleteId] = useState<string | null>(null);

  const selectedAthlete = useMemo(() => {
    return athletes.find(a => a.id === selectedAthleteId);
  }, [athletes, selectedAthleteId]);

  const selectedAthleteRecords = useMemo(() => {
    if (!selectedAthleteId) return [];
    return records
      .filter(r => r.athleteId === selectedAthleteId)
      .sort((a, b) => b.testDate.localeCompare(a.testDate));
  }, [records, selectedAthleteId]);

  // Unique sports and teams for filters
  const sportsList = useMemo(() => {
    return Array.from(new Set(athletes.map(a => a.sport).filter(Boolean)));
  }, [athletes]);

  const teamsList = useMemo(() => {
    return Array.from(new Set(athletes.map(a => a.team).filter(Boolean)));
  }, [athletes]);

  const filteredAthletes = useMemo(() => {
    return athletes.filter(a => {
      const matchSearch = a.name.toLowerCase().includes(search.toLowerCase()) ||
        a.sport?.toLowerCase().includes(search.toLowerCase()) ||
        a.team?.toLowerCase().includes(search.toLowerCase());
      const matchSport = sportFilter ? a.sport === sportFilter : true;
      const matchTeam = teamFilter ? a.team === teamFilter : true;
      return matchSearch && matchSport && matchTeam;
    });
  }, [athletes, search, sportFilter, teamFilter]);

  const handleCreateAthlete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newSport || !newTeam) return;

    setLoading(true);
    try {
      await onAddAthlete({
        name: newName,
        sport: newSport,
        team: newTeam,
        age: Number(newAge),
        gender: newGender,
        coach: newCoach,
        avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(newName)}`
      });
      // Reset
      setNewName('');
      setNewSport('');
      setNewTeam('');
      setNewAge(21);
      setShowAddModal(false);
      if (onCloseAddModalDirectly) onCloseAddModalDirectly();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    setShowAddModal(false);
    if (onCloseAddModalDirectly) onCloseAddModalDirectly();
  };

  return (
    <section className="space-y-6 max-w-7xl mx-auto w-full p-10">
      {/* HEADER ROW */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold text-white">Athlete Management</h2>
          <p className="text-zinc-400 text-sm mt-1">Manage, filter, and review athletes and their historical tests.</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 rounded-lg bg-cyan-500 text-black font-bold hover:bg-cyan-400 active:scale-95 transition-all flex items-center gap-2 text-sm cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.3)]"
        >
          <span className="material-symbols-outlined text-sm font-bold">person_add</span>
          Add Athlete
        </button>
      </div>

      {/* FILTERS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1 font-semibold">Search Athletes</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-zinc-500 text-base">search</span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:border-cyan-500 text-sm"
              placeholder="Search by name, sport, or team..."
            />
          </div>
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1 font-semibold">Filter by Sport</label>
          <select
            value={sportFilter}
            onChange={(e) => setSportFilter(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500 text-sm"
          >
            <option value="" className="bg-zinc-950">All Sports</option>
            {sportsList.map(sport => (
              <option key={sport} value={sport} className="bg-zinc-950 text-white">{sport}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1 font-semibold">Filter by Team</label>
          <select
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500 text-sm"
          >
            <option value="" className="bg-zinc-950">All Teams</option>
            {teamsList.map(team => (
              <option key={team} value={team} className="bg-zinc-950 text-white">{team}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ATHLETES LIST GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredAthletes.map(athlete => {
          // Get count of completed tests
          const athleteTests = records.filter(r => r.athleteId === athlete.id);
          const latestTest = athleteTests.sort((a, b) => b.testDate.localeCompare(a.testDate))[0];
          const latestScore = latestTest?.aiAnalysis?.overallFitnessScore;

          return (
            <div
              key={athlete.id}
              onClick={() => setSelectedAthleteId(athlete.id)}
              className="glass-panel p-5 rounded-xl flex flex-col justify-between group hover:border-cyan-500/40 transition-all cursor-pointer relative overflow-hidden"
            >
              <div className="flex gap-4 items-center">
                <div className="w-14 h-14 rounded-full border border-cyan-500/20 bg-zinc-900 overflow-hidden">
                  <img
                    className="w-full h-full object-cover"
                    src={athlete.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${athlete.name}`}
                    alt={athlete.name}
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white group-hover:text-cyan-400 transition-colors">{athlete.name}</h3>
                  <p className="text-xs text-zinc-400">{athlete.sport}</p>
                </div>
              </div>

              <div className="mt-6 border-t border-zinc-800 pt-4 space-y-2">
                <div className="flex justify-between text-xs text-zinc-400">
                  <span>Team</span>
                  <span className="font-semibold text-white">{athlete.team}</span>
                </div>
                <div className="flex justify-between text-xs text-zinc-400">
                  <span>Coach</span>
                  <span className="font-semibold text-white">{athlete.coach}</span>
                </div>
                <div className="flex justify-between text-xs text-zinc-400">
                  <span>Tests Completed</span>
                  <span className="font-semibold text-white font-mono">{athleteTests.length}</span>
                </div>
                {latestScore && (
                  <div className="flex justify-between text-xs text-zinc-400 items-center">
                    <span>Overall Rating</span>
                    <span className="text-glow-primary font-black text-cyan-400 text-sm font-mono">{latestScore}%</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ATHLETE DETAIL MODAL */}
      {selectedAthlete && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-6 animate-fade-in">
          <div className="glass-panel-elevated w-full max-w-4xl max-h-[85vh] rounded-2xl flex flex-col overflow-hidden relative shadow-2xl border border-zinc-800 bg-black">
            {/* Header */}
            <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-950/50">
              <div className="flex gap-4 items-center">
                <div className="w-16 h-16 rounded-full border border-cyan-500/30 overflow-hidden">
                  <img
                    className="w-full h-full object-cover"
                    src={selectedAthlete.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${selectedAthlete.name}`}
                    alt={selectedAthlete.name}
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{selectedAthlete.name}</h3>
                  <p className="text-xs text-cyan-400 font-bold">{selectedAthlete.sport} • {selectedAthlete.team}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedAthleteId(null)}
                className="text-zinc-400 hover:text-white bg-zinc-900 hover:bg-zinc-800 p-2 rounded-full transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            {/* Content Area */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-zinc-950/80 border border-zinc-800/80 p-4 rounded-xl text-center">
                <div>
                  <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Age</p>
                  <p className="text-lg font-bold text-white font-mono mt-1">{selectedAthlete.age}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Gender</p>
                  <p className="text-lg font-bold text-white mt-1">{selectedAthlete.gender}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Coach</p>
                  <p className="text-lg font-bold text-white mt-1">{selectedAthlete.coach}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Baseline Tests</p>
                  <p className="text-lg font-bold text-white font-mono mt-1">{selectedAthleteRecords.length}</p>
                </div>
              </div>

              {/* History list */}
              <div>
                <h4 className="text-xs uppercase font-bold text-cyan-400 tracking-widest mb-3 border-b border-zinc-900 pb-2">Assessment History</h4>
                {selectedAthleteRecords.length === 0 ? (
                  <div className="text-center py-8 text-xs text-zinc-500">
                    No assessments recorded for this athlete.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedAthleteRecords.map(rec => (
                      <div
                        key={rec.id}
                        className="p-4 bg-zinc-900/30 rounded-xl border border-zinc-800 flex justify-between items-center hover:border-cyan-500/20 transition-all cursor-pointer"
                        onClick={() => {
                          onSelectAthlete(selectedAthlete.id);
                          onSelectTab('ai-analysis');
                          setSelectedAthleteId(null);
                        }}
                      >
                        <div>
                          <p className="text-sm font-bold text-white">Test Date: {rec.testDate}</p>
                          <p className="text-xs text-zinc-400 mt-1 line-clamp-1">{rec.aiAnalysis?.summary || 'Metrics uploaded, pending manual details.'}</p>
                        </div>
                        <div className="text-right flex items-center gap-4">
                          <div>
                            <p className="text-[10px] text-zinc-500 uppercase font-bold">Grade</p>
                            <p className="text-base font-bold text-cyan-400 font-mono">{rec.aiAnalysis?.athleteGrade || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-zinc-500 uppercase font-bold">Rating</p>
                            <p className="text-base font-black text-glow-primary text-cyan-400 font-mono">{rec.aiAnalysis?.overallFitnessScore ? `${rec.aiAnalysis.overallFitnessScore}%` : 'N/A'}</p>
                          </div>
                          <span className="material-symbols-outlined text-cyan-400 text-[20px]">chevron_right</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADD ATHLETE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-6 animate-fade-in">
          <div className="glass-panel-elevated w-full max-w-md rounded-2xl p-6 relative shadow-2xl border border-zinc-800 bg-black">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-white">Create New Athlete Profile</h3>
              <button
                onClick={closeModal}
                className="text-zinc-400 hover:text-white bg-zinc-900 hover:bg-zinc-800 p-1.5 rounded-full transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateAthlete} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1 font-semibold">Full Name</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  required
                  placeholder="e.g. David Alaba"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-cyan-500 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1 font-semibold">Age</label>
                  <input
                    type="number"
                    value={newAge}
                    onChange={(e) => setNewAge(Number(e.target.value))}
                    required
                    min={5}
                    max={100}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-cyan-500 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1 font-semibold">Gender</label>
                  <select
                    value={newGender}
                    onChange={(e) => setNewGender(e.target.value as any)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-cyan-500 text-sm"
                  >
                    <option value="Male" className="bg-zinc-950 text-white">Male</option>
                    <option value="Female" className="bg-zinc-950 text-white">Female</option>
                    <option value="Other" className="bg-zinc-950 text-white">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1 font-semibold">Sport Specialty</label>
                <input
                  type="text"
                  value={newSport}
                  onChange={(e) => setNewSport(e.target.value)}
                  required
                  placeholder="e.g. Sprinting, Basketball, Soccer"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-cyan-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1 font-semibold">Squad / Team</label>
                <input
                  type="text"
                  value={newTeam}
                  onChange={(e) => setNewTeam(e.target.value)}
                  required
                  placeholder="e.g. Elite Squad 1"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-cyan-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1 font-semibold">Coach</label>
                <input
                  type="text"
                  value={newCoach}
                  onChange={(e) => setNewCoach(e.target.value)}
                  required
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-cyan-500 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-cyan-500 text-black font-black py-3 rounded-lg hover:bg-cyan-400 active:scale-[0.98] transition-all text-sm flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.3)]"
              >
                {loading ? (
                  <span className="animate-spin border-2 border-black border-t-transparent rounded-full w-5 h-5"></span>
                ) : (
                  'Create Athlete Profile'
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
