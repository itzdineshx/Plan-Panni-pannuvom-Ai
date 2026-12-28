import React, { useState } from 'react';
import { GraduationCap, LogIn, UserPlus, AlertTriangle } from 'lucide-react';
import { AcademicLevel, AppUser } from '../types';
import { loginUser, signUpUser } from '../services/authService';
import pppLogo from '../ppp_logo.png';

interface Props {
  onAuthenticated: (user: AppUser) => void;
}

const AuthScreen: React.FC<Props> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(event.currentTarget);

    try {
      if (mode === 'login') {
        const user = loginUser(
          String(formData.get('email') || ''),
          String(formData.get('password') || '')
        );
        onAuthenticated(user);
      } else {
        const user = signUpUser({
          fullName: String(formData.get('fullName') || ''),
          email: String(formData.get('email') || ''),
          password: String(formData.get('password') || ''),
          department: String(formData.get('department') || ''),
          academicLevel: formData.get('academicLevel') as AcademicLevel,
          headline: String(formData.get('headline') || ''),
        });
        onAuthenticated(user);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl shadow-lg p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-1 rounded-xl bg-white flex items-center justify-center shrink-0">
            <img
              src={pppLogo}
              alt="Plan Panni Pannuvom"
              className="w-10 h-10 object-contain"
              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
            />
            <div className="bg-indigo-600 text-white p-2.5 rounded-xl hidden">
              <GraduationCap size={20} />
            </div>
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">Plan Panni Pannuvom</h1>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400">AI project workspace for student teams</p>
          </div>
        </div>

        <div className="flex gap-1.5 bg-slate-100 dark:bg-zinc-950 p-1 rounded-xl mb-4">
          {['login', 'signup'].map(tab => (
            <button
              key={tab}
              onClick={() => setMode(tab as 'login' | 'signup')}
              className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                mode === tab ? 'bg-white dark:bg-zinc-800 text-indigo-700 dark:text-white shadow-sm' : 'text-slate-500 dark:text-zinc-400'
              }`}
              type="button"
            >
              {tab === 'login' ? 'Login' : 'Sign Up'}
            </button>
          ))}
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-400 rounded-xl px-3 py-2 text-xs mb-3">
            <AlertTriangle size={14} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'signup' && (
            <>
              <input
                name="fullName"
                required
                placeholder="Full name"
                className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white dark:bg-zinc-950 text-slate-900 dark:text-zinc-100"
              />
              <input
                name="department"
                placeholder="Department (e.g., CSE)"
                className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white dark:bg-zinc-950 text-slate-900 dark:text-zinc-100"
              />
              <select
                name="academicLevel"
                aria-label="Academic level"
                defaultValue={AcademicLevel.UG}
                className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white dark:bg-zinc-950 text-slate-900 dark:text-zinc-100"
              >
                {Object.values(AcademicLevel).map(level => (
                  <option key={level} value={level}>{level}</option>
                ))}
              </select>
              <input
                name="headline"
                placeholder="Headline (e.g., UG - CSE Final Year)"
                className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white dark:bg-zinc-950 text-slate-900 dark:text-zinc-100"
              />
            </>
          )}

          <input
            name="email"
            type="email"
            required
            placeholder="Email"
            className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white dark:bg-zinc-950 text-slate-900 dark:text-zinc-100"
          />
          <input
            name="password"
            type="password"
            required
            placeholder="Password"
            className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white dark:bg-zinc-950 text-slate-900 dark:text-zinc-100"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white rounded-xl px-4 py-2.5 text-xs font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-70"
          >
            {mode === 'login' ? <LogIn size={14} /> : <UserPlus size={14} />}
            {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create account'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AuthScreen;
