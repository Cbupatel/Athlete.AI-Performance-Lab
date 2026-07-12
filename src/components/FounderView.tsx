import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { motion } from 'motion/react';

// Import our beautiful generated assets
import founderPortrait from '../assets/images/founder_portrait_1783851890232.jpg';
import founderAction from '../assets/images/founder_action_1783851907637.jpg';
import founderPitch from '../assets/images/founder_pitch_1783851924044.jpg';

interface FounderData {
  name: string;
  designation: string;
  subtitle: string;
  biography: string;
  vision: string;
  education: string[];
  certifications: string[];
  experience: string[];
  skills: string[];
  contactEmail: string;
  linkedin: string;
  instagram: string;
  youtube: string;
  selectedImageKey: 'portrait' | 'pitch' | 'action' | 'custom';
  customImageUrl: string;
}

const defaultFounderData: FounderData = {
  name: 'SHIBU PATEL',
  designation: 'Founder & CEO',
  subtitle: 'Sports Performance Coach | Athlete Development Specialist',
  biography: 'Shibu Patel is a Sports Performance Coach and Athlete Development Specialist with experience in football and physical education. He has represented Delhi FC and is focused on athlete development, sports analytics, fitness assessment, and performance optimization. He founded ATHLETE.AI to bridge the gap between traditional coaching and AI-powered sports science.',
  vision: 'To empower every aspiring athlete through modern sports science, performance analytics, and AI-driven training systems that make elite coaching accessible to everyone.',
  education: [
    'Bachelor of Physical Education (B.P.Ed.)'
  ],
  certifications: [
    'Coaching Certificate – Lakshmibai National Institute of Physical Education (LNIPE)'
  ],
  experience: [
    'Founder & CEO, ATHLETE.AI',
    'Former Football Player – Delhi FC',
    'Sports Performance Coach'
  ],
  skills: [
    'Athlete Development',
    'Sports Analytics',
    'Sports Coaching'
  ],
  contactEmail: 'cbhujr@gmail.com',
  linkedin: 'https://linkedin.com/in/shibupatel',
  instagram: 'https://instagram.com/shibupatel',
  youtube: 'https://youtube.com/@shibupatel',
  selectedImageKey: 'portrait',
  customImageUrl: ''
};

export default function FounderView() {
  const [data, setData] = useState<FounderData>(defaultFounderData);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<FounderData>(defaultFounderData);
  const [saveLoading, setSaveLoading] = useState(false);

  // Read current user
  const user = auth.currentUser;

  useEffect(() => {
    // Listen to the founder details in Firestore
    const unsub = onSnapshot(doc(db, 'founder', 'details'), (docSnap) => {
      if (docSnap.exists()) {
        const loadedData = docSnap.data() as FounderData;
        // If Firestore contains the old Chandra Bhushan template, auto-migrate to Shibu Patel
        if (loadedData.name === 'Chandra Bhushan') {
          setDoc(doc(db, 'founder', 'details'), defaultFounderData).catch(err => {
            console.error("Error migrating old founder profile to Shibu Patel:", err);
          });
          setData(defaultFounderData);
          return;
        }
        setData({
          ...defaultFounderData,
          ...loadedData,
          // Ensure arrays are preserved
          education: loadedData.education || defaultFounderData.education,
          certifications: loadedData.certifications || defaultFounderData.certifications,
          experience: loadedData.experience || defaultFounderData.experience,
          skills: loadedData.skills || defaultFounderData.skills,
        });
      } else {
        // Doc doesn't exist, set default document in Firestore for consistency
        setDoc(doc(db, 'founder', 'details'), defaultFounderData).catch(err => {
          console.error("Error setting initial founder doc:", err);
        });
      }
    });

    return () => unsub();
  }, []);

  const handleStartEdit = () => {
    setEditForm({ ...data });
    setIsEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveLoading(true);
    try {
      await setDoc(doc(db, 'founder', 'details'), editForm);
      setIsEditing(false);
    } catch (err) {
      console.error("Failed to save founder details:", err);
      alert("Failed to save to database. Please check your Firestore permissions.");
    } finally {
      setSaveLoading(false);
    }
  };

  // Get current active profile image path or URL
  const getProfileImageSrc = () => {
    switch (data.selectedImageKey) {
      case 'portrait':
        return founderPortrait;
      case 'pitch':
        return founderPitch;
      case 'action':
        return founderAction;
      case 'custom':
        return data.customImageUrl || founderPortrait;
      default:
        return founderPortrait;
    }
  };

  return (
    <section className="space-y-12 max-w-7xl mx-auto w-full p-10 font-sans relative">
      {/* Background radial highlight */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-cyan-500/10 blur-[150px] rounded-full pointer-events-none"></div>

      {/* Header section with layout controls */}
      <div className="flex justify-between items-center relative z-10 border-b border-zinc-800 pb-6">
        <div>
          <h2 className="text-3xl font-black text-white tracking-tight uppercase">Founder & CEO</h2>
          <p className="text-zinc-400 text-sm mt-1 font-medium">The vision, athletic heritage, and sports-science background behind ATHLETE.AI.</p>
        </div>
        {user && (
          <button
            onClick={handleStartEdit}
            className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-cyan-500/40 text-cyan-400 hover:text-cyan-300 rounded-xl text-sm font-bold transition-all flex items-center gap-2 cursor-pointer shadow-lg"
          >
            <span className="material-symbols-outlined text-base">edit</span>
            Edit Founder Profile
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start relative z-10">
        
        {/* LEFT COLUMN: HERO AVATAR CARD */}
        <div className="lg:col-span-5 space-y-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="glass-panel-elevated rounded-3xl p-8 border border-zinc-800/80 text-center relative overflow-hidden group shadow-2xl bg-zinc-950/40 backdrop-blur-md"
          >
            {/* Visual decorative accents */}
            <div className="absolute top-0 left-0 w-32 h-32 bg-cyan-500/5 blur-2xl rounded-full"></div>
            <div className="absolute bottom-0 right-0 w-32 h-32 bg-cyan-500/5 blur-2xl rounded-full"></div>
            
            {/* Circular Avatar Frame */}
            <div className="relative w-56 h-56 mx-auto mb-6">
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-cyan-500 to-transparent p-[3px] animate-spin-slow">
                <div className="w-full h-full bg-zinc-950 rounded-full"></div>
              </div>
              <div className="absolute inset-[6px] rounded-full overflow-hidden border border-zinc-800 shadow-[0_0_20px_rgba(6,182,212,0.15)] bg-zinc-900">
                <img
                  src={getProfileImageSrc()}
                  alt={data.name}
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            <h3 className="text-2xl font-black text-white tracking-tight uppercase">{data.name}</h3>
            <p className="text-cyan-400 text-xs font-bold uppercase tracking-widest mt-1">{data.designation}</p>
            <p className="text-zinc-400 text-[11px] font-semibold tracking-wider mt-1.5">{data.subtitle}</p>

            {/* Social Icons row */}
            <div className="flex items-center justify-center gap-4 mt-6 pt-6 border-t border-zinc-900">
              {data.linkedin && (
                <a
                  href={data.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-cyan-400 hover:border-cyan-500/30 flex items-center justify-center transition-all hover:scale-105 shadow-md"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
                  </svg>
                </a>
              )}
              {data.instagram && (
                <a
                  href={data.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-cyan-400 hover:border-cyan-500/30 flex items-center justify-center transition-all hover:scale-105 shadow-md"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8A3.6 3.6 0 0 0 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6A3.6 3.6 0 0 0 16.4 4H7.6m8.4 1.5a1 1 0 1 1 0 2 1 1 0 0 1 0-2M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10m0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>
                  </svg>
                </a>
              )}
              {data.youtube && (
                <a
                  href={data.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-cyan-400 hover:border-cyan-500/30 flex items-center justify-center transition-all hover:scale-105 shadow-md"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M23.498 6.163a3.003 3.003 0 0 0-2.11-2.11C19.517 3.545 12 3.545 12 3.545s-7.517 0-9.388.507a3.003 3.003 0 0 0-2.11 2.11C0 8.033 0 12 0 12s0 3.967.502 5.837a3.003 3.003 0 0 0 2.11 2.11c1.871.507 9.388.507 9.388.507s7.517 0 9.388-.507a3.003 3.003 0 0 0 2.11-2.11C24 15.967 24 12 24 12s0-3.967-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                  </svg>
                </a>
              )}
              {data.contactEmail && (
                <a
                  href={`mailto:${data.contactEmail}`}
                  className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-cyan-400 hover:border-cyan-500/30 flex items-center justify-center transition-all hover:scale-105 shadow-md"
                >
                  <span className="material-symbols-outlined text-xl">mail</span>
                </a>
              )}
            </div>
          </motion.div>

          {/* ATHLETIC PROWESS CALLOUT (SHOWING PHOTO GALLERY OF THE OTHER GENERATED IMAGES) */}
          <div className="glass-panel p-6 rounded-3xl border border-zinc-800/60 bg-zinc-900/10 space-y-4">
            <h4 className="text-xs uppercase font-black text-cyan-400 tracking-widest flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">sports_soccer</span>
              Athletic Performance Heritage
            </h4>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="relative rounded-2xl overflow-hidden border border-zinc-800 group h-32 bg-zinc-950">
                <img 
                  src={founderPitch} 
                  alt="Founder on Pitch" 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-2.5">
                  <span className="text-[10px] font-bold text-white tracking-tight uppercase">Delhi FC Field Pitch</span>
                </div>
              </div>
              <div className="relative rounded-2xl overflow-hidden border border-zinc-800 group h-32 bg-zinc-950">
                <img 
                  src={founderAction} 
                  alt="Founder soccer action bicycle kick" 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-2.5">
                  <span className="text-[10px] font-bold text-white tracking-tight uppercase">In-Action Acrobatics</span>
                </div>
              </div>
            </div>
            
            <p className="text-[11px] text-zinc-500 leading-relaxed font-medium">
              Designed for competitive coaches and elite sports laboratories because the founder has spent years on the pitch testing biological load constraints and training directives.
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN: PROFESSIONAL BACKGROUND AND VISION */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* VISION STATEMENT CARD */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="glass-panel-elevated bg-cyan-950/5 border border-cyan-500/20 rounded-3xl p-8 relative overflow-hidden"
          >
            {/* Quote marks background */}
            <span className="absolute -right-4 -bottom-10 text-[180px] font-serif text-cyan-500/5 select-none font-black leading-none">”</span>
            <div className="absolute top-0 left-0 w-2 h-full bg-cyan-500"></div>
            
            <h4 className="text-xs uppercase font-black text-cyan-400 tracking-widest mb-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">visibility</span>
              Vision Statement
            </h4>
            <blockquote className="text-lg font-medium text-zinc-100 leading-relaxed italic">
              "{data.vision}"
            </blockquote>
            <div className="mt-4 flex items-center gap-2">
              <div className="w-6 h-[1px] bg-cyan-500"></div>
              <p className="text-xs font-bold text-cyan-400 uppercase tracking-wider">{data.name}</p>
            </div>
          </motion.div>

          {/* DETAILED BIOGRAPHY CARD */}
          <div className="glass-panel rounded-3xl p-8 border border-zinc-800 space-y-6">
            <div className="space-y-3">
              <h4 className="text-xs uppercase font-black text-cyan-400 tracking-widest flex items-center gap-2">
                <span className="material-symbols-outlined text-sm font-bold">assignment</span>
                Executive Biography
              </h4>
              <p className="text-sm text-zinc-300 leading-relaxed font-medium text-justify">
                {data.biography}
              </p>
            </div>

            {/* GRID OF DETAILS (Skills, Education, Certifications) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-zinc-900">
              
              {/* SKILLS & EXPERTISE */}
              <div className="space-y-3">
                <h5 className="text-xs uppercase font-black text-white tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-base text-cyan-400">workspace_premium</span>
                  Expertise & Core Competencies
                </h5>
                <div className="flex flex-wrap gap-2">
                  {data.skills.map((skill, idx) => (
                    <span 
                      key={idx} 
                      className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800/80 text-zinc-400 text-xs font-bold transition-all hover:bg-zinc-850 hover:text-white"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* EDUCATION */}
              <div className="space-y-3">
                <h5 className="text-xs uppercase font-black text-white tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-base text-cyan-400">school</span>
                  Academic Education
                </h5>
                <ul className="space-y-2.5">
                  {data.education.map((edu, idx) => (
                    <li key={idx} className="flex gap-2.5 items-start text-xs text-zinc-400 font-semibold leading-relaxed">
                      <span className="material-symbols-outlined text-xs text-cyan-400 mt-0.5">school</span>
                      <span>{edu}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>

            {/* EXPERIENCES & CERTIFICATIONS GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-zinc-900">
              
              {/* EXPERIENCE PROFILE */}
              <div className="space-y-3">
                <h5 className="text-xs uppercase font-black text-white tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-base text-cyan-400">explore</span>
                  Professional Track Record
                </h5>
                <ul className="space-y-3">
                  {data.experience.map((exp, idx) => (
                    <li key={idx} className="flex gap-2.5 items-start text-xs text-zinc-400 font-semibold leading-relaxed">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-2 flex-shrink-0"></span>
                      <span>{exp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* CERTIFICATIONS */}
              <div className="space-y-3">
                <h5 className="text-xs uppercase font-black text-white tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-base text-cyan-400">verified_user</span>
                  Verified Certifications
                </h5>
                <ul className="space-y-2.5">
                  {data.certifications.map((cert, idx) => (
                    <li key={idx} className="flex gap-2.5 items-start text-xs text-zinc-400 font-semibold leading-relaxed">
                      <span className="material-symbols-outlined text-sm text-cyan-400 flex-shrink-0">verified</span>
                      <span>{cert}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* EDIT MODAL DIALOG */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-zinc-950 border border-zinc-800 rounded-3xl p-8 max-w-2xl w-full space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
              <h3 className="text-xl font-black text-white uppercase tracking-tight">Edit Founder Profile</h3>
              <button 
                onClick={() => setIsEditing(false)}
                className="text-zinc-500 hover:text-white transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5 text-sm">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs uppercase text-zinc-500 font-bold mb-1">Founder Name</label>
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    required
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-cyan-500 font-medium text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase text-zinc-500 font-bold mb-1">Designation</label>
                  <input
                    type="text"
                    value={editForm.designation}
                    onChange={(e) => setEditForm({ ...editForm, designation: e.target.value })}
                    required
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-cyan-500 font-medium text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase text-zinc-500 font-bold mb-1">Subtitle</label>
                  <input
                    type="text"
                    value={editForm.subtitle}
                    onChange={(e) => setEditForm({ ...editForm, subtitle: e.target.value })}
                    required
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-cyan-500 font-medium text-xs"
                  />
                </div>
              </div>

              {/* IMAGE SELECTOR */}
              <div className="space-y-2">
                <label className="block text-xs uppercase text-zinc-500 font-bold">Choose Profile Image</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <button
                    type="button"
                    onClick={() => setEditForm({ ...editForm, selectedImageKey: 'portrait' })}
                    className={`p-2 rounded-xl border text-center transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                      editForm.selectedImageKey === 'portrait'
                        ? 'border-cyan-500 bg-cyan-950/20 text-cyan-400 font-bold'
                        : 'border-zinc-850 bg-zinc-900 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <img src={founderPortrait} className="w-10 h-10 rounded-lg object-cover" referrerPolicy="no-referrer" />
                    <span className="text-[10px]">Studio Portrait</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditForm({ ...editForm, selectedImageKey: 'pitch' })}
                    className={`p-2 rounded-xl border text-center transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                      editForm.selectedImageKey === 'pitch'
                        ? 'border-cyan-500 bg-cyan-950/20 text-cyan-400 font-bold'
                        : 'border-zinc-850 bg-zinc-900 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <img src={founderPitch} className="w-10 h-10 rounded-lg object-cover" referrerPolicy="no-referrer" />
                    <span className="text-[10px]">Pitch Pose</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditForm({ ...editForm, selectedImageKey: 'action' })}
                    className={`p-2 rounded-xl border text-center transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                      editForm.selectedImageKey === 'action'
                        ? 'border-cyan-500 bg-cyan-950/20 text-cyan-400 font-bold'
                        : 'border-zinc-850 bg-zinc-900 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <img src={founderAction} className="w-10 h-10 rounded-lg object-cover" referrerPolicy="no-referrer" />
                    <span className="text-[10px]">Action Shot</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditForm({ ...editForm, selectedImageKey: 'custom' })}
                    className={`p-2 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                      editForm.selectedImageKey === 'custom'
                        ? 'border-cyan-500 bg-cyan-950/20 text-cyan-400 font-bold'
                        : 'border-zinc-850 bg-zinc-900 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span className="material-symbols-outlined text-xl">link</span>
                    <span className="text-[10px]">Custom URL</span>
                  </button>
                </div>

                {editForm.selectedImageKey === 'custom' && (
                  <div className="pt-2">
                    <label className="block text-[10px] uppercase text-zinc-500 font-bold mb-1">Custom Photo URL</label>
                    <input
                      type="url"
                      value={editForm.customImageUrl}
                      onChange={(e) => setEditForm({ ...editForm, customImageUrl: e.target.value })}
                      placeholder="https://example.com/your-photo.jpg"
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-cyan-500 font-medium"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs uppercase text-zinc-500 font-bold mb-1">Vision Statement</label>
                <textarea
                  value={editForm.vision}
                  onChange={(e) => setEditForm({ ...editForm, vision: e.target.value })}
                  required
                  rows={2}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-cyan-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs uppercase text-zinc-500 font-bold mb-1">Biography</label>
                <textarea
                  value={editForm.biography}
                  onChange={(e) => setEditForm({ ...editForm, biography: e.target.value })}
                  required
                  rows={4}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-cyan-500 font-medium text-xs leading-relaxed"
                />
              </div>

              {/* ARRAY INPUTS (Comma separated) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase text-zinc-500 font-bold mb-1">Skills (comma-separated)</label>
                  <input
                    type="text"
                    value={editForm.skills.join(', ')}
                    onChange={(e) => setEditForm({ ...editForm, skills: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-cyan-500 font-medium text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase text-zinc-500 font-bold mb-1">Education (comma-separated)</label>
                  <input
                    type="text"
                    value={editForm.education.join(', ')}
                    onChange={(e) => setEditForm({ ...editForm, education: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-cyan-500 font-medium text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase text-zinc-500 font-bold mb-1">Experience (comma-separated)</label>
                  <textarea
                    rows={2}
                    value={editForm.experience.join(', ')}
                    onChange={(e) => setEditForm({ ...editForm, experience: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-cyan-500 font-medium text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase text-zinc-500 font-bold mb-1">Certifications (comma-separated)</label>
                  <textarea
                    rows={2}
                    value={editForm.certifications.join(', ')}
                    onChange={(e) => setEditForm({ ...editForm, certifications: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-cyan-500 font-medium text-xs"
                  />
                </div>
              </div>

              {/* SOCIAL MEDIA LINKS */}
              <div className="grid grid-cols-2 gap-4 border-t border-zinc-900 pt-4">
                <div>
                  <label className="block text-[10px] uppercase text-zinc-500 font-bold mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={editForm.contactEmail}
                    onChange={(e) => setEditForm({ ...editForm, contactEmail: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-cyan-500 text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-zinc-500 font-bold mb-1">LinkedIn URL</label>
                  <input
                    type="url"
                    value={editForm.linkedin}
                    onChange={(e) => setEditForm({ ...editForm, linkedin: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-cyan-500 text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-zinc-500 font-bold mb-1">Instagram URL</label>
                  <input
                    type="url"
                    value={editForm.instagram}
                    onChange={(e) => setEditForm({ ...editForm, instagram: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-cyan-500 text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-zinc-500 font-bold mb-1">YouTube URL</label>
                  <input
                    type="url"
                    value={editForm.youtube}
                    onChange={(e) => setEditForm({ ...editForm, youtube: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-cyan-500 text-xs font-medium"
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4 border-t border-zinc-900">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="flex-1 py-3 border border-zinc-800 hover:bg-zinc-900 text-zinc-400 hover:text-white rounded-xl font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveLoading}
                  className="flex-1 py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-black rounded-xl transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)] cursor-pointer"
                >
                  {saveLoading ? 'Saving...' : 'Save Profile Details'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </section>
  );
}
