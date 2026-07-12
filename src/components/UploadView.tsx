import React, { useState, useRef } from 'react';
import { Athlete, FitnessMetrics } from '../types';

interface UploadViewProps {
  athletes: Athlete[];
  onSaveRecord: (athleteId: string, testDate: string, metrics: FitnessMetrics) => Promise<void>;
  onSelectTab: (tab: string) => void;
}

export default function UploadView({ athletes, onSaveRecord, onSelectTab }: UploadViewProps) {
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // States for previewing & confirming parsed data
  const [parsedData, setParsedData] = useState<{
    athleteName?: string;
    testDate?: string;
    metrics?: Partial<FitnessMetrics>;
  } | null>(null);

  const [selectedAthleteId, setSelectedAthleteId] = useState('');
  const [testDate, setTestDate] = useState(new Date().toISOString().split('T')[0]);
  const [metricsForm, setMetricsForm] = useState<Partial<FitnessMetrics>>({});

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await processFile(e.target.files[0]);
    }
  };

  const processFile = async (file: File) => {
    setError('');
    setSuccess(false);
    setParsedData(null);
    setLoading(true);

    const allowedTypes = [
      'text/csv',
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // xlsx
      'application/vnd.ms-excel', // xls
    ];

    // Some systems may not resolve xlsx mime type properly
    const fileExt = file.name.split('.').pop()?.toLowerCase();
    const isAllowedExt = ['csv', 'pdf', 'xlsx', 'xls'].includes(fileExt || '');

    if (!allowedTypes.includes(file.type) && !isAllowedExt) {
      setError('Unsupported file type. Please upload a CSV, Excel (.xlsx), or PDF file.');
      setLoading(false);
      return;
    }

    try {
      // 1. Convert file to Base64
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
          const raw = reader.result as string;
          const base64 = raw.split(',')[1];
          resolve(base64);
        };
        reader.onerror = reject;
      });

      // Map common MIME types to be reliable for Gemini
      let mimeType = file.type;
      if (fileExt === 'csv') mimeType = 'text/csv';
      if (fileExt === 'xlsx') mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      if (fileExt === 'pdf') mimeType = 'application/pdf';

      // 2. Upload and parse using our backend route
      const response = await fetch('/api/parse-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileBase64: base64Data, mimeType })
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || 'Failed to parse file metrics using Gemini.');
      }

      const result = await response.json();
      setParsedData(result);

      // Try to pre-match athlete by name
      if (result.athleteName) {
        const matched = athletes.find(a => a.name.toLowerCase().includes(result.athleteName.toLowerCase()) || result.athleteName.toLowerCase().includes(a.name.toLowerCase()));
        if (matched) {
          setSelectedAthleteId(matched.id);
        }
      }

      if (result.testDate) {
        setTestDate(result.testDate);
      }

      setMetricsForm(result.metrics || {});
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred while parsing the file. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAthleteId) {
      setError('Please select an athlete to associate this fitness data with.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Structure the metrics
      const cleanedMetrics: FitnessMetrics = {
        height: Number(metricsForm.height || 0),
        weight: Number(metricsForm.weight || 0),
        sprint50m: metricsForm.sprint50m ? Number(metricsForm.sprint50m) : undefined,
        run1km: metricsForm.run1km ? Number(metricsForm.run1km) : undefined,
        standingBroadJump: metricsForm.standingBroadJump ? Number(metricsForm.standingBroadJump) : undefined,
        medicineBallThrow: metricsForm.medicineBallThrow ? Number(metricsForm.medicineBallThrow) : undefined,
        beepTest: metricsForm.beepTest ? Number(metricsForm.beepTest) : undefined,
        cooperTest: metricsForm.cooperTest ? Number(metricsForm.cooperTest) : undefined,
        sitUps: metricsForm.sitUps ? Number(metricsForm.sitUps) : undefined,
        pushUps: metricsForm.pushUps ? Number(metricsForm.pushUps) : undefined,
        pullUps: metricsForm.pullUps ? Number(metricsForm.pullUps) : undefined,
        verticalJump: metricsForm.verticalJump ? Number(metricsForm.verticalJump) : undefined,
        sitAndReach: metricsForm.sitAndReach ? Number(metricsForm.sitAndReach) : undefined,
      };

      // Calculate BMI
      if (cleanedMetrics.height && cleanedMetrics.weight) {
        const heightM = cleanedMetrics.height / 100;
        cleanedMetrics.bmi = Number((cleanedMetrics.weight / (heightM * heightM)).toFixed(1));
      }

      await onSaveRecord(selectedAthleteId, testDate, cleanedMetrics);
      setSuccess(true);
      setParsedData(null);
    } catch (err: any) {
      setError(err.message || 'Failed to save parsed record.');
    } finally {
      setLoading(false);
    }
  };

  const metricsFields = [
    { key: 'height', label: 'Height (cm)' },
    { key: 'weight', label: 'Weight (kg)' },
    { key: 'sprint50m', label: '50m Sprint (s)' },
    { key: 'run1km', label: '1km Run (s)' },
    { key: 'standingBroadJump', label: 'Broad Jump (m)' },
    { key: 'medicineBallThrow', label: 'Med Ball Throw (m)' },
    { key: 'beepTest', label: 'Beep Test Level' },
    { key: 'cooperTest', label: 'Cooper Test (m)' },
    { key: 'sitUps', label: 'Sit-ups (reps)' },
    { key: 'pushUps', label: 'Push-ups (reps)' },
    { key: 'pullUps', label: 'Pull-ups (reps)' },
    { key: 'verticalJump', label: 'Vertical Jump (cm)' },
    { key: 'sitAndReach', label: 'Sit and Reach (cm)' },
  ];

  return (
    <section className="space-y-6 max-w-7xl mx-auto w-full p-10">
      <div>
        <h2 className="text-2xl font-bold text-on-surface">Upload Fitness Data</h2>
        <p className="text-on-surface-variant text-sm mt-1">
          Upload athlete records using standard CSV, Excel (.xlsx), or PDF test report sheets. Google Gemini will automatically extract values.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-error-container/20 border border-error/30 text-error text-sm text-center">
          {error}
        </div>
      )}

      {success && (
        <div className="p-6 rounded-xl bg-emerald-950/20 border border-emerald-800/40 text-emerald-400 text-sm text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-4xl text-emerald-400">check_circle</span>
          <span className="font-semibold text-white">Fitness record and Gemini sports-science analysis saved successfully!</span>
          <button
            onClick={() => onSelectTab('dashboard')}
            className="mt-2 bg-cyan-500 text-black hover:bg-cyan-400 active:scale-95 transition-transform font-bold px-5 py-2.5 rounded-lg text-xs shadow-[0_0_15px_rgba(6,182,212,0.3)] cursor-pointer"
          >
            Go to Dashboard
          </button>
        </div>
      )}

      {loading && (
        <div className="glass-panel p-10 rounded-2xl flex flex-col items-center justify-center space-y-4">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-full border-4 border-cyan-500/20"></div>
            <div className="absolute inset-0 rounded-full border-4 border-cyan-400 border-t-transparent animate-spin"></div>
          </div>
          <p className="font-bold text-white text-glow-primary">Gemini AI is parsing and extracting fitness scores...</p>
          <p className="text-xs text-zinc-500">Reading document structures, tables, and raw athlete data.</p>
        </div>
      )}

      {!loading && !success && !parsedData && (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`glass-panel border-2 border-dashed rounded-2xl p-12 text-center flex flex-col items-center justify-center cursor-pointer transition-all ${
            dragActive ? 'border-cyan-400 bg-cyan-950/20 shadow-[0_0_15px_rgba(6,182,212,0.1)]' : 'border-zinc-800 hover:border-cyan-500/40'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".csv, .pdf, .xlsx, .xls"
            className="hidden"
          />
          <div className="w-16 h-16 rounded-full bg-cyan-950/40 flex items-center justify-center text-cyan-400 mb-4 border border-cyan-800/30">
            <span className="material-symbols-outlined text-3xl">upload_file</span>
          </div>
          <h3 className="text-lg font-bold text-white">Drag & Drop file here</h3>
          <p className="text-xs text-zinc-400 mt-1">or click to browse from folder (CSV, Excel, or PDF)</p>
          <div className="mt-6 flex gap-3 text-[10px] text-zinc-500 uppercase tracking-wider font-semibold bg-zinc-900 px-4 py-2 rounded-full border border-zinc-800">
            <span>CSV</span>
            <span>•</span>
            <span>XLSX</span>
            <span>•</span>
            <span>PDF</span>
          </div>
        </div>
      )}

      {/* CONFIRMATION / PREVIEW FORM */}
      {!loading && parsedData && (
        <div className="glass-panel p-6 rounded-2xl space-y-6">
          <div className="border-b border-zinc-800 pb-4 flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold text-white">Verify Extracted Fitness Metrics</h3>
              <p className="text-xs text-zinc-400 mt-1">We found these scores inside the document. Please verify and map to an athlete profile.</p>
            </div>
            <button
              onClick={() => setParsedData(null)}
              className="px-4 py-2 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-white transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleSaveConfirm} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1 font-semibold">Select Athlete</label>
                <select
                  value={selectedAthleteId}
                  onChange={(e) => setSelectedAthleteId(e.target.value)}
                  required
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-cyan-500 text-sm"
                >
                  <option value="" className="bg-zinc-950">-- Choose Athlete --</option>
                  {athletes.map(a => (
                    <option key={a.id} value={a.id} className="bg-zinc-950 text-white">{a.name} ({a.sport})</option>
                  ))}
                </select>
                {parsedData.athleteName && (
                  <p className="text-[10px] text-cyan-400 mt-1">Suggested Name found in file: <strong>{parsedData.athleteName}</strong></p>
                )}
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
              <h4 className="text-sm font-bold text-white mb-4">Fitness Test Scores</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {metricsFields.map(field => {
                  const val = metricsForm[field.key as keyof FitnessMetrics];
                  return (
                    <div key={field.key}>
                      <label className="block text-xs text-zinc-400 mb-1">{field.label}</label>
                      <input
                        type="number"
                        step="any"
                        value={val !== undefined ? val : ''}
                        onChange={(e) => {
                          const num = e.target.value === '' ? undefined : Number(e.target.value);
                          setMetricsForm(prev => ({ ...prev, [field.key]: num }));
                        }}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500 text-sm font-mono"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-cyan-500 text-black font-black py-3 rounded-lg hover:bg-cyan-400 active:scale-[0.98] transition-all text-sm flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.3)]"
            >
              <span className="material-symbols-outlined">analytics</span>
              Confirm & Run AI Analysis
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
