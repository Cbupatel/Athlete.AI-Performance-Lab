import React, { useState } from 'react';
import { auth } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';

interface LoginViewProps {
  onLoginSuccess: (bypassUser?: any) => void;
}

export default function LoginView({ onLoginSuccess }: LoginViewProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      onLoginSuccess();
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/operation-not-allowed') {
        setError('Firebase auth/operation-not-allowed: Email/Password sign-in provider is disabled in the Firebase Console.');
      } else {
        setError(err.message || 'Authentication failed. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setLoading(true);
    const demoEmail = 'coach.carter@athlete.ai';
    const demoPass = 'coachcarter123';
    
    try {
      try {
        await signInWithEmailAndPassword(auth, demoEmail, demoPass);
        onLoginSuccess();
      } catch (e: any) {
        if (e.code === 'auth/operation-not-allowed') {
          console.warn("Firebase Email/Password disabled. Logging in with Local Demo Mode.");
          onLoginSuccess({
            uid: 'demo-bypass',
            email: demoEmail,
            displayName: 'Coach Carter',
            isDemoBypass: true
          });
        } else {
          // Try sign up if user-not-found
          try {
            await createUserWithEmailAndPassword(auth, demoEmail, demoPass);
            onLoginSuccess();
          } catch (createErr: any) {
            if (createErr.code === 'auth/operation-not-allowed') {
              onLoginSuccess({
                uid: 'demo-bypass',
                email: demoEmail,
                displayName: 'Coach Carter',
                isDemoBypass: true
              });
            } else {
              throw createErr;
            }
          }
        }
      }
    } catch (err: any) {
      console.error("Firebase Demo login error, continuing with Local Demo Mode:", err);
      onLoginSuccess({
        uid: 'demo-bypass',
        email: demoEmail,
        displayName: 'Coach Carter',
        isDemoBypass: true
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      onLoginSuccess();
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/operation-not-allowed') {
        setError('Firebase auth/operation-not-allowed: Google Sign-In is disabled in the Firebase Console.');
      } else {
        setError(err.message || 'Google Sign-In failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#050505] p-6 relative overflow-hidden">
      {/* Background visual glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-cyan-600/5 blur-3xl"></div>

      <div className="w-full max-w-md glass-panel p-8 rounded-2xl relative z-10 shadow-2xl">
        <div className="flex items-center gap-3 justify-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center text-cyan-400">
            <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>fitness_center</span>
          </div>
          <div>
            <h1 className="font-headline-md text-2xl font-black text-white tracking-tight">Performance Lab</h1>
            <p className="text-[10px] uppercase tracking-widest text-cyan-400/80 font-bold">Elite Athlete Analytics</p>
          </div>
        </div>

        <h2 className="text-xl font-bold text-center text-white mb-6">
          {isSignUp ? 'Create Coach Account' : 'Sign In as Coach'}
        </h2>

        {error && (
          <div className="mb-4 p-4 rounded bg-red-950/40 border border-red-800/40 text-red-200 text-sm space-y-2">
            <p className="font-bold text-red-400">Authentication Alert</p>
            {error.includes('auth/operation-not-allowed') ? (
              <div className="text-xs space-y-2">
                <p>
                  Firebase **Email/Password Authentication** is currently disabled in your Firebase console.
                </p>
                <div className="bg-zinc-950 p-2 rounded border border-zinc-800 text-zinc-400 font-mono text-[10px] break-all">
                  To enable: Firebase Console &rarr; Build &rarr; Authentication &rarr; Sign-in method &rarr; Enable "Email/Password"
                </div>
                <button
                  type="button"
                  onClick={() => onLoginSuccess({
                    uid: 'demo-bypass',
                    email: 'coach.carter@athlete.ai',
                    displayName: 'Coach Carter',
                    isDemoBypass: true
                  })}
                  className="w-full bg-cyan-500 hover:bg-cyan-400 text-black font-black py-1.5 px-3 rounded text-xs transition-all mt-2 cursor-pointer text-center shadow-[0_0_10px_rgba(6,182,212,0.2)]"
                >
                  Bypass with Local Demo Mode
                </button>
              </div>
            ) : (
              <p className="text-xs font-medium">{error}</p>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1 font-semibold">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-white placeholder-zinc-600 focus:outline-none focus:border-cyan-500 text-sm font-medium"
              placeholder="coach@team.com"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1 font-semibold">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-white placeholder-zinc-600 focus:outline-none focus:border-cyan-500 text-sm font-medium"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-cyan-500 text-black font-black py-3 rounded-lg hover:bg-cyan-400 active:scale-95 transition-all text-sm flex items-center justify-center gap-2 mt-2 shadow-[0_0_15px_rgba(6,182,212,0.3)] cursor-pointer"
          >
            {loading ? (
              <span className="animate-spin border-2 border-black border-t-transparent rounded-full w-5 h-5"></span>
            ) : (
              isSignUp ? 'Create Account' : 'Sign In'
            )}
          </button>
        </form>

        <div className="relative flex py-4 items-center">
          <div className="flex-grow border-t border-zinc-800"></div>
          <span className="flex-shrink mx-4 text-xs text-zinc-500 font-bold">OR</span>
          <div className="flex-grow border-t border-zinc-800"></div>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            type="button"
            className="w-full bg-zinc-900 border border-zinc-800 hover:border-cyan-500/40 text-white hover:text-cyan-400 font-bold py-2.5 rounded-lg hover:bg-zinc-800/80 transition-all text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <svg className="w-4 h-4 mr-1" viewBox="0 0 24 24">
              <path fill="#EA4335" d="M12 5.04c1.61 0 3.06.56 4.19 1.64l3.13-3.13C17.43 1.8 14.93 1 12 1 7.37 1 3.44 3.67 1.56 7.56l3.69 2.86C6.12 7.42 8.82 5.04 12 5.04z" />
              <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.34H12v4.44h6.43c-.28 1.48-1.11 2.73-2.37 3.58l3.69 2.86c2.16-1.99 3.44-4.91 3.44-8.54z" />
              <path fill="#FBBC05" d="M5.25 14.42c-.25-.76-.39-1.57-.39-2.42s.14-1.66.39-2.42L1.56 6.72C.56 8.72 0 10.97 0 13.33s.56 4.61 1.56 6.61l3.69-2.86c-.25-.76-.39-1.57-.39-2.42z" />
              <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.69-2.86c-1.12.75-2.54 1.19-4.27 1.19-3.18 0-5.88-2.38-6.75-5.38L1.56 15.9c1.88 3.89 5.81 6.56 10.44 6.56z" />
            </svg>
            Sign In with Google
          </button>

          <button
            onClick={handleDemoLogin}
            disabled={loading}
            type="button"
            className="w-full bg-zinc-900 border border-zinc-800 hover:border-cyan-500/40 text-white hover:text-cyan-400 font-bold py-2.5 rounded-lg hover:bg-zinc-800/80 transition-all text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined">account_circle</span>
            Use Demo Coach Account
          </button>
        </div>

        <p className="text-xs text-center text-zinc-500 mt-6 font-medium">
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            type="button"
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-cyan-400 hover:underline font-bold"
          >
            {isSignUp ? 'Sign In' : 'Sign Up'}
          </button>
        </p>
      </div>
    </div>
  );
}
