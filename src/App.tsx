import React, { useState, useEffect } from 'react';
import { auth, db } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, onSnapshot, setDoc, doc, serverTimestamp } from 'firebase/firestore';
import { Athlete, TestRecord, FitnessMetrics, AiAnalysis } from './types';
import { mockAthletes, mockTestRecords } from './mockData';

// Component imports
import LoginView from './components/LoginView';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardView from './components/DashboardView';
import AthletesView from './components/AthletesView';
import UploadView from './components/UploadView';
import TestsView from './components/TestsView';
import AiAnalysisView from './components/AiAnalysisView';
import RankingsView from './components/RankingsView';
import ReportsView from './components/ReportsView';
import FounderView from './components/FounderView';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  // Athlete & Records Firestore data
  const [athletes, setAthletes] = useState<Athlete[]>([]);
  const [records, setRecords] = useState<TestRecord[]>([]);

  // Navigation state helpers
  const [selectedAthleteId, setSelectedAthleteId] = useState<string>('');
  const [selectedRecord, setSelectedRecord] = useState<TestRecord | undefined>(undefined);

  // Directly trigger add athlete modal
  const [showAddAthleteModal, setShowAddAthleteModal] = useState(false);

  // Listen for Firebase Auth
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currUser) => {
      setUser(currUser);
      setAuthLoading(false);
    });
    return unsubscribe;
  }, []);

  // Listen to Firestore real-time collections once user is authenticated
  useEffect(() => {
    if (!user) return;

    if (user.isDemoBypass) {
      setAthletes(mockAthletes);
      setRecords(mockTestRecords);
      return;
    }

    // Listen to Athletes
    const unsubAthletes = onSnapshot(collection(db, 'athletes'), (snapshot) => {
      const list: Athlete[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as Athlete);
      });

      // If empty, seed the collection with mock athletes
      if (list.length === 0) {
        seedInitialCollections();
      } else {
        setAthletes(list);
      }
    }, (error) => {
      console.error("Firestore athletes listener error:", error);
    });

    // Listen to Test Records
    const unsubRecords = onSnapshot(collection(db, 'testRecords'), (snapshot) => {
      const list: TestRecord[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as TestRecord);
      });
      setRecords(list);
    }, (error) => {
      console.error("Firestore records listener error:", error);
    });

    return () => {
      unsubAthletes();
      unsubRecords();
    };
  }, [user]);

  // Seed Helper function
  const seedInitialCollections = async () => {
    try {
      console.log('Seeding mock elite athlete profiles...');
      for (const athlete of mockAthletes) {
        await setDoc(doc(db, 'athletes', athlete.id), {
          name: athlete.name,
          sport: athlete.sport,
          team: athlete.team,
          age: athlete.age,
          gender: athlete.gender,
          coach: athlete.coach,
          avatar: athlete.avatar,
          createdAt: serverTimestamp()
        });
      }

      console.log('Seeding mock performance test records...');
      for (const rec of mockTestRecords) {
        await setDoc(doc(db, 'testRecords', rec.id), {
          athleteId: rec.athleteId,
          athleteName: rec.athleteName,
          testDate: rec.testDate,
          metrics: rec.metrics,
          aiAnalysis: rec.aiAnalysis,
          createdAt: serverTimestamp()
        });
      }
    } catch (err) {
      console.error('Failed to seed collections:', err);
    }
  };

  // Add Athlete function
  const handleAddAthlete = async (newAthlete: Omit<Athlete, 'id' | 'createdAt'>) => {
    try {
      const newId = `ath_${Date.now()}`;
      if (user?.isDemoBypass) {
        const created: Athlete = { id: newId, ...newAthlete, createdAt: new Date().toISOString() };
        setAthletes(prev => [...prev, created]);
        return;
      }
      await setDoc(doc(db, 'athletes', newId), {
        ...newAthlete,
        createdAt: serverTimestamp()
      });
    } catch (err) {
      console.error('Error creating athlete:', err);
      throw err;
    }
  };

  // Save Record & Trigger server-side AI Analysis
  const handleSaveRecord = async (athleteId: string, testDate: string, metrics: FitnessMetrics) => {
    const athlete = athletes.find(a => a.id === athleteId);
    if (!athlete) throw new Error('Selected athlete profile not found.');

    // Find previous records of this athlete for comparison
    const history = records
      .filter(r => r.athleteId === athleteId)
      .map(r => ({
        testDate: r.testDate,
        metrics: r.metrics,
        overallScore: r.aiAnalysis?.overallFitnessScore
      }));

    // 1. Fetch AI Analysis from Express Gemini endpoint
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ athlete, metrics, history })
    });

    if (!response.ok) {
      const errJson = await response.json();
      throw new Error(errJson.error || 'Gemini analysis failed.');
    }

    const aiAnalysis: AiAnalysis = await response.json();

    const newRecordId = `rec_${Date.now()}`;

    if (user?.isDemoBypass) {
      const newRec: TestRecord = {
        id: newRecordId,
        athleteId,
        athleteName: athlete.name,
        testDate,
        metrics,
        aiAnalysis,
        createdAt: new Date().toISOString()
      };
      setRecords(prev => [...prev, newRec]);
      
      setSelectedAthleteId(athleteId);
      setSelectedRecord(newRec);
      setCurrentTab('ai-analysis');
      return;
    }

    // 2. Persist record & analysis in Firestore
    await setDoc(doc(db, 'testRecords', newRecordId), {
      athleteId,
      athleteName: athlete.name,
      testDate,
      metrics,
      aiAnalysis,
      createdAt: serverTimestamp()
    });

    // Automatically navigate to show the detailed analysis of the newly saved record
    setSelectedAthleteId(athleteId);
    setSelectedRecord({
      id: newRecordId,
      athleteId,
      athleteName: athlete.name,
      testDate,
      metrics,
      aiAnalysis,
      createdAt: new Date().toISOString()
    });
    setCurrentTab('ai-analysis');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-primary/20"></div>
          <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
        </div>
      </div>
    );
  }

  // If not authenticated, render Login Page
  if (!user) {
    return (
      <LoginView
        onLoginSuccess={(bypassUser) => {
          if (bypassUser) {
            setUser(bypassUser);
          }
          setCurrentTab('dashboard');
        }}
      />
    );
  }

  // Filter athletes globally if searching in top header
  const searchedAthletes = searchQuery
    ? athletes.filter(a => a.name.toLowerCase().includes(searchQuery.toLowerCase()) || a.sport.toLowerCase().includes(searchQuery.toLowerCase()))
    : athletes;

  return (
    <div className="bg-background min-h-screen flex text-on-background">
      {/* PERSISTENT SIDE NAVIGATION BAR */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onNewAthleteClick={() => {
          setCurrentTab('athletes');
          setShowAddAthleteModal(true);
        }}
        onLogout={() => {
          if (user?.isDemoBypass) {
            setUser(null);
          } else {
            auth.signOut().then(() => setUser(null)).catch(() => setUser(null));
          }
        }}
      />

      {/* CORE FRAMEWORK AREA */}
      <div className="flex-1 ml-72 flex flex-col min-h-screen">
        {/* PERSISTENT TOP HEADER BAR */}
        <Header searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

        {/* CURRENT TAB SWITCHER */}
        <main className="flex-grow pb-16">
          {currentTab === 'dashboard' && (
            <DashboardView
              athletes={searchedAthletes}
              records={records}
              onSelectTab={setCurrentTab}
              onSelectAthlete={setSelectedAthleteId}
              onSelectRecord={(rec) => setSelectedRecord(rec)}
            />
          )}

          {currentTab === 'athletes' && (
            <AthletesView
              athletes={searchedAthletes}
              records={records}
              onAddAthlete={handleAddAthlete}
              onSelectAthlete={setSelectedAthleteId}
              onSelectTab={setCurrentTab}
              showAddModalDirectly={showAddAthleteModal}
              onCloseAddModalDirectly={() => setShowAddAthleteModal(false)}
            />
          )}

          {currentTab === 'upload' && (
            <UploadView
              athletes={searchedAthletes}
              onSaveRecord={handleSaveRecord}
              onSelectTab={setCurrentTab}
            />
          )}

          {currentTab === 'tests' && (
            <TestsView
              athletes={searchedAthletes}
              onSaveRecord={handleSaveRecord}
              onSelectTab={setCurrentTab}
            />
          )}

          {currentTab === 'ai-analysis' && (
            <AiAnalysisView
              athletes={searchedAthletes}
              records={records}
              selectedAthleteId={selectedAthleteId}
              selectedRecord={selectedRecord}
            />
          )}

          {currentTab === 'rankings' && (
            <RankingsView
              athletes={searchedAthletes}
              records={records}
              onSelectAthlete={setSelectedAthleteId}
              onSelectTab={setCurrentTab}
            />
          )}

          {currentTab === 'reports' && (
            <ReportsView
              athletes={searchedAthletes}
              records={records}
            />
          )}

          {currentTab === 'founder' && (
            <FounderView />
          )}

          {currentTab === 'help' && (
            <div className="p-10 max-w-4xl mx-auto space-y-6">
              <h2 className="text-2xl font-bold text-on-surface">Help & Methodology</h2>
              <div className="glass-panel p-6 rounded-2xl space-y-4">
                <h3 className="font-bold text-primary">Gemini Sports Science AI</h3>
                <p className="text-sm leading-relaxed text-on-surface-variant">
                  Athlete.AI integrates Google Gemini to parse multi-format reports and generate personalized physical indexes. Metrics are benchmarked against national collegiate and professional standards for age, gender, and sport.
                </p>
                <h3 className="font-bold text-primary">Uploading Data</h3>
                <p className="text-sm leading-relaxed text-on-surface-variant">
                  When dragging PDF, CSV, or Excel files into the <strong>Upload</strong> panel, Google Gemini parses and extracts metrics using vision or text processing, auto-filling the verification form to minimize typing overhead.
                </p>
              </div>
            </div>
          )}
        </main>

        {/* PERSISTENT FOOTER */}
        <footer className="w-full py-4 px-10 flex justify-between items-center border-t border-white/5 mt-auto bg-transparent print:hidden">
          <p className="text-on-surface-variant text-xs">© 2026 Athlete.AI Performance Systems v2.4.0</p>
          <div className="flex gap-6 text-xs text-on-surface-variant">
            <a className="hover:text-primary transition-colors hover:underline" href="#">Privacy Policy</a>
            <a className="hover:text-primary transition-colors hover:underline" href="#">Support Center</a>
            <a className="hover:text-primary transition-colors hover:underline" href="#">API Docs</a>
          </div>
        </footer>
      </div>

      {/* FLOATING ACTION BUTTON */}
      <button
        onClick={() => setCurrentTab('tests')}
        className="fixed bottom-8 right-8 w-14 h-14 bg-primary text-on-primary rounded-full shadow-2xl shadow-primary/40 flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-50 group cursor-pointer print:hidden"
      >
        <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>bolt</span>
        <span className="absolute right-full mr-4 bg-surface-container text-on-surface px-3 py-1.5 rounded-lg text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-xl border border-white/10">
          Quick Test
        </span>
      </button>
    </div>
  );
}
