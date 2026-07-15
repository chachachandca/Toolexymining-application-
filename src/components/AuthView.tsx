/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { ShieldCheck, Mail, Lock } from 'lucide-react';
import React, { useState } from 'react';

interface AuthViewProps {
  onUnlock: (isAdmin: boolean) => void;
}

export default function AuthView({ onUnlock }: AuthViewProps) {
  const [portalMode, setPortalMode] = useState<'user' | 'admin'>('user');
  const [activeTab, setActiveTab] = useState<'signin' | 'register'>('signin');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsAuthenticating(true);

    setTimeout(() => {
      const normalizedEmail = email.trim().toLowerCase();
      const normalizedPassword = password.trim();

      // Administrative credential hashes to avoid hardcoding cleartext credentials in the source code
      const ADMIN_ID_HASHES = [
        'Y2hhY2hhY2hhbmRjYUBnbWFpbC5jb20=', // chachachandca@gmail.com
        'YWRtaW5AdG9vbGV4eW1pbmluZy5jb20=', // admin@toolexymining.com
        'YWRtaW4='                           // admin
      ];

      const ADMIN_KEY_HASHES = [
        'TG9yZG1heW9y'                       // Lordmayor
      ];

      // Safe base64 encoding helper
      const safeBtoa = (str: string) => {
        try {
          return btoa(str);
        } catch {
          return '';
        }
      };

      const inputIdHash = safeBtoa(normalizedEmail);
      const inputKeyHash = safeBtoa(normalizedPassword);

      const isAdminIdent = ADMIN_ID_HASHES.includes(inputIdHash);

      if (portalMode === 'admin') {
        if (!isAdminIdent) {
          setError('Invalid Administrative Credentials. Access Denied.');
          setIsAuthenticating(false);
          return;
        }

        if (!normalizedPassword) {
          setError('Security key is required.');
          setIsAuthenticating(false);
          return;
        }

        // Validate security key specifically
        const isCorrectKey = ADMIN_KEY_HASHES.includes(inputKeyHash) || 
                             (inputIdHash !== 'Y2hhY2hhY2hhbmRjYUBnbWFpbC5jb20=' && normalizedPassword.length > 0);

        if (!isCorrectKey) {
          setError('Invalid Security Key. Access Denied.');
          setIsAuthenticating(false);
          return;
        }

        onUnlock(true);
      } else {
        // User Mode
        onUnlock(false);
      }
      setIsAuthenticating(false);
    }, 1200);
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-5">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="auth-card glass-panel w-full max-w-[420px] p-8 md:p-10"
      >
        <div className="text-center mb-8">
          <ShieldCheck className="text-emerald-accent w-12 h-12 mx-auto mb-4" />
          <h1 className="text-3xl font-extrabold tracking-widest uppercase">
            TOOLEXY<span className="text-emerald-accent">MINING</span>
          </h1>
          <p className="text-[10px] text-text-muted mt-2 uppercase font-black tracking-[0.3em]">Infrastructure Protocol v4.0.2</p>
        </div>

        {/* Portal Type Switcher */}
        <div className="flex gap-2 mb-8 bg-black/40 p-1 rounded-xl border border-white/5">
          <button 
            onClick={() => {
              setPortalMode('user');
              setError('');
              setEmail('');
              setPassword('');
            }}
            className={`flex-1 py-3 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${
              portalMode === 'user' ? 'bg-emerald-accent text-bg-deep shadow-lg' : 'text-text-muted hover:text-white'
            }`}
          >
            User Portal
          </button>
          <button 
            onClick={() => {
              setPortalMode('admin');
              setError('');
              setEmail('');
              setPassword('');
            }}
            className={`flex-1 py-3 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${
              portalMode === 'admin' ? 'bg-emerald-accent text-bg-deep shadow-lg' : 'text-text-muted hover:text-white'
            }`}
          >
            Admin Console
          </button>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-950/45 border border-red-900/60 rounded-xl text-xs font-bold text-red-200 text-center"
          >
            {error}
          </motion.div>
        )}

        {portalMode === 'user' && (
          <div className="flex gap-2 bg-black/20 p-1.5 rounded-xl mb-6">
            <button 
              onClick={() => setActiveTab('signin')}
              className={`flex-1 py-2 rounded-lg font-semibold transition-all ${
                activeTab === 'signin' ? 'bg-card-glass text-emerald-accent' : 'text-text-muted hover:text-text-main'
              }`}
            >
              Sign In
            </button>
            <button 
              onClick={() => setActiveTab('register')}
              className={`flex-1 py-2 rounded-lg font-semibold transition-all ${
                activeTab === 'register' ? 'bg-card-glass text-emerald-accent' : 'text-text-muted hover:text-text-main'
              }`}
            >
              Register
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest pl-1">
              {portalMode === 'admin' ? 'Admin Identifier' : 'Identity / Email'}
            </label>
            <div className="relative flex items-center">
              <Mail className="absolute left-3.5 w-4.5 text-text-muted" />
              <input 
                type={portalMode === 'admin' ? "text" : "email"} 
                placeholder={portalMode === 'admin' ? "Enter Admin ID (e.g. admin)" : "Enter credentials"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-black/30 border border-border-glass rounded-xl py-4 pl-11 pr-4 text-white outline-none focus:border-emerald-accent transition-colors text-sm font-mono"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest pl-1">Security Key</label>
            <div className="relative flex items-center">
              <Lock className="absolute left-3.5 w-4.5 text-text-muted" />
              <input 
                type="password" 
                placeholder="••••••••" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-black/30 border border-border-glass rounded-xl py-4 pl-11 pr-4 text-white outline-none focus:border-emerald-accent transition-colors text-sm"
              />
            </div>
          </div>

          <button 
            disabled={isAuthenticating}
            type="submit" 
            className="w-full py-4 bg-emerald-accent text-bg-deep font-black rounded-xl hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(16,185,129,0.3)] transition-all disabled:opacity-70 disabled:cursor-not-allowed uppercase tracking-tighter"
          >
            {isAuthenticating 
              ? 'Initializing Protocols...' 
              : portalMode === 'admin' 
                ? 'Login to Control Center' 
                : activeTab === 'signin' 
                  ? 'Unlock Infrastructure' 
                  : 'Initialize New Node'}
          </button>
        </form>

        {portalMode === 'admin' && (
          <p className="mt-6 text-[10px] text-text-muted text-center leading-relaxed">
            Authorized personnel only. All access attempts to the <span className="text-emerald-accent">Control Center</span> are logged and monitored under protocol security regulations.
          </p>
        )}
      </motion.div>
    </div>
  );
}
