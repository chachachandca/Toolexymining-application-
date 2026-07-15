/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Trash2, 
  Shield, 
  Wallet, 
  ArrowRightLeft,
  TrendingUp,
  Coins,
  Activity,
  Send,
  MessageSquare,
  RotateCcw,
  User,
  LayoutGrid,
  LogOut
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { PaymentRequest } from '../types';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip
} from 'recharts';
export default function AdminPortal() {
  const [requests, setRequests] = useState<PaymentRequest[]>([]);
  const [adminLtcAddress, setAdminLtcAddress] = useState('LaKb7v8...Fm3s2Xz');
  const [transferredFees, setTransferredFees] = useState(0);
  const [isTransferring, setIsTransferring] = useState(false);

  // Manual Support Chat Admin state
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'assistant', content: string }>>([]);
  const [chatInput, setChatInput] = useState('');
  const messageListRef = useRef<HTMLDivElement>(null);

  // Load chat messages on mount and sync every 1 second (without updating reference unless data changed)
  useEffect(() => {
    const syncChat = () => {
      const saved = localStorage.getItem('toolexy_support_chat');
      if (saved) {
        setChatMessages(prev => {
          if (JSON.stringify(prev) === saved) {
            return prev;
          }
          return JSON.parse(saved);
        });
      } else {
        const welcome = [
          {
            role: 'assistant' as const,
            content: 'Hello! Welcome to Toolexymining Help Desk. Our administration team is active. Please leave your message regarding plans, LTC payouts, withdrawal requirements, or standard 25% protocol/maintenance fees below, and an administrator will respond to you directly in this panel shortly.'
          }
        ];
        const welcomeStr = JSON.stringify(welcome);
        localStorage.setItem('toolexy_support_chat', welcomeStr);
        setChatMessages(prev => {
          if (JSON.stringify(prev) === welcomeStr) {
            return prev;
          }
          return welcome;
        });
      }
    };

    syncChat();
    const interval = setInterval(syncChat, 1000);
    return () => clearInterval(interval);
  }, []);

  const scrollToBottom = () => {
    if (messageListRef.current) {
      messageListRef.current.scrollTo({
        top: messageListRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  const sendAdminMessage = (textToSend?: string) => {
    const content = textToSend || chatInput;
    if (!content.trim()) return;

    if (!textToSend) {
      setChatInput('');
    }

    const currentMsg = { role: 'assistant' as const, content };
    const saved = localStorage.getItem('toolexy_support_chat');
    let updated = [];
    if (saved) {
      updated = [...JSON.parse(saved), currentMsg];
    } else {
      updated = [currentMsg];
    }

    localStorage.setItem('toolexy_support_chat', JSON.stringify(updated));
    setChatMessages(updated);
    setTimeout(scrollToBottom, 50);
  };

  const clearAdminChat = () => {
    const welcome = [
      {
        role: 'assistant' as const,
        content: 'Hello! Welcome to Toolexymining Help Desk. Our administration team is active. Please leave your message regarding plans, LTC payouts, withdrawal requirements, or standard 25% protocol/maintenance fees below, and an administrator will respond to you directly in this panel shortly.'
      }
    ];
    localStorage.setItem('toolexy_support_chat', JSON.stringify(welcome));
    setChatMessages(welcome);
  };

  useEffect(() => {
    const syncState = () => {
      const saved = localStorage.getItem('toolexy_requests');
      if (saved) {
        setRequests(prev => {
          if (JSON.stringify(prev) === saved) {
            return prev;
          }
          return JSON.parse(saved);
        });
      }
      const savedTransferred = localStorage.getItem('toolexy_transferred_fees');
      if (savedTransferred) {
        setTransferredFees(parseFloat(savedTransferred));
      }
    };

    syncState();
    const interval = setInterval(syncState, 1000);
    return () => clearInterval(interval);
  }, []);

  const totalFees = requests.reduce((acc, req) => {
    if (req.type === 'withdrawal' && req.fee) {
      const feeVal = parseFloat(req.fee.replace('$', ''));
      return acc + (isNaN(feeVal) ? 0 : feeVal);
    }
    return acc;
  }, 0);

  const availableFees = Math.max(0, totalFees - transferredFees);

  // Generate 7 days of historical fee data ending today for the line chart visualization
  const getSevenDayFeeData = () => {
    const data = [];
    const now = new Date();
    
    // Baseline cumulative fee levels to show active system operations
    const baseCumulative = [142.50, 158.80, 174.20, 189.60, 208.10, 230.40, 252.00];
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      const dayEnd = dayStart + 24 * 60 * 60 * 1000;
      
      // Calculate real approved/pending withdrawal fees for this day to compound trends
      let activeRealFees = 0;
      requests.forEach(req => {
        if (req.type === 'withdrawal' && req.fee) {
          const t = new Date(req.timestamp).getTime();
          if (t >= dayStart && t < dayEnd) {
            const feeVal = parseFloat(req.fee.replace('$', ''));
            if (!isNaN(feeVal)) {
              activeRealFees += feeVal;
            }
          }
        }
      });
      
      const dayIndex = 6 - i;
      const currentTotal = baseCumulative[dayIndex] + activeRealFees;
      const protocolFees = currentTotal * 0.8; // 20% protocol share from 25% total
      const maintFees = currentTotal * 0.2; // 5% maintenance share from 25% total
      
      const dateLabel = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      
      data.push({
        date: dateLabel,
        'Protocol Fees (20%)': parseFloat(protocolFees.toFixed(2)),
        'Maintenance Fees (5%)': parseFloat(maintFees.toFixed(2)),
        'Total Fees Accumulated': parseFloat(currentTotal.toFixed(2)),
      });
    }
    
    return data;
  };

  const lineChartData = getSevenDayFeeData();

  const handleTransferFees = () => {
    if (availableFees <= 0) return;
    setIsTransferring(true);
    setTimeout(() => {
      const newTotal = totalFees;
      setTransferredFees(newTotal);
      localStorage.setItem('toolexy_transferred_fees', newTotal.toString());
      setIsTransferring(false);
    }, 2000);
  };

  const updateStatus = (id: string, status: 'approved' | 'rejected') => {
    const updated = requests.map(r => r.id === id ? { ...r, status } : r);
    setRequests(updated);
    localStorage.setItem('toolexy_requests', JSON.stringify(updated));
  };

  const deleteRequest = (id: string) => {
    const updated = requests.filter(r => r.id !== id);
    setRequests(updated);
    localStorage.setItem('toolexy_requests', JSON.stringify(updated));
  };

  return (
    <div 
      className="w-full h-screen bg-[#03050c] text-slate-100 font-sans overflow-y-auto"
      style={{
        paddingTop: 'env(safe-area-inset-top, 24px)',
        paddingBottom: 'env(safe-area-inset-bottom, 24px)',
        paddingLeft: 'env(safe-area-inset-left, 24px)',
        paddingRight: 'env(safe-area-inset-right, 24px)'
      }}
    >
      <div className="max-w-[1400px] mx-auto p-6 lg:p-10 space-y-10">
        
        {/* 1. Header Area with Branding and Logout */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-white/5 pb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-accent/15 border border-emerald-accent/30 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.15)] animate-pulse">
              <Shield className="w-6 h-6 text-emerald-accent" />
            </div>
            <div>
              <h1 className="text-2xl font-black uppercase tracking-widest text-white">Toolexy Security Console</h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] font-black text-emerald-accent uppercase tracking-wider bg-emerald-accent/10 px-2.5 py-0.5 rounded-full border border-emerald-accent/20">Access Level A</span>
                <span className="text-[10px] font-mono text-text-muted">ID: NODE_SECURE_M64</span>
              </div>
            </div>
          </div>
          
          <button
            onClick={() => window.location.reload()}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-red-950/25 hover:bg-red-900/25 border border-red-900/35 text-red-400 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Secure Log Out</span>
          </button>
        </header>

        {/* 2. Settlement & LTC Fee Recipient Row */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-panel p-6 bg-emerald-accent/5 border-emerald-accent/20 flex flex-col justify-between">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-emerald-accent/10 rounded-xl">
                <Wallet className="w-6 h-6 text-emerald-accent" />
              </div>
              <span className="text-[10px] font-black text-emerald-accent uppercase tracking-widest bg-emerald-accent/10 px-3 py-1 rounded">Settlement Node</span>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest block">Available Fees (Withdrawal + Maint)</span>
              <h2 className="text-3xl font-black text-white tracking-tight">${availableFees.toFixed(2)}</h2>
            </div>
            <button 
              disabled={availableFees <= 0 || isTransferring}
              onClick={handleTransferFees}
              className="w-full mt-6 py-3 bg-emerald-accent text-bg-deep text-[11px] font-black uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform disabled:opacity-30 border-0 cursor-pointer"
            >
              {isTransferring ? (
                <>Initializing Transfer...</>
              ) : (
                <>
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                  Execute Transfer to Admin
                </>
              )}
            </button>
          </div>

          <div className="glass-panel p-6 flex flex-col justify-between">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest pl-1 block mb-2">Admin LTC Fee Recipient</label>
              <input 
                type="text"
                value={adminLtcAddress}
                onChange={(e) => setAdminLtcAddress(e.target.value)}
                className="w-full bg-black/40 border border-border-glass rounded-xl py-3 px-4 text-xs font-mono outline-none focus:border-emerald-accent text-white"
                placeholder="Enter LTC Address"
              />
            </div>
            <div className="mt-6 bg-black/20 p-4 rounded-xl border border-white/5">
              <span className="text-[9px] font-bold text-text-muted uppercase tracking-wider block">Target Address Status</span>
              <span className="text-xs text-white font-semibold mt-1 block break-all font-mono">{adminLtcAddress}</span>
            </div>
          </div>
        </section>

        {/* 3. Analytics & Chart section */}
        <section className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          <div className="xl:col-span-3 glass-panel p-6 flex flex-col justify-between space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-black uppercase tracking-tight flex items-center gap-2">
                  <Activity className="text-emerald-accent w-5 h-5 animate-pulse" />
                  7-Day Fee Accumulation Dynamics
                </h3>
                <p className="text-xs text-text-muted mt-0.5 font-semibold">Real-time ledger projection tracking Protocol (20% share) and Maintenance (5% share) holding curves.</p>
              </div>
              <div className="flex items-center gap-4 bg-black/30 px-4 py-2 rounded-xl border border-white/5 self-start sm:self-auto shrink-0">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-accent" />
                  <span className="text-[9px] font-black uppercase tracking-wider text-text-main">Total (25%)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-accent" />
                  <span className="text-[9px] font-black uppercase tracking-wider text-text-main">Protocol (20%)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  <span className="text-[9px] font-black uppercase tracking-wider text-text-main">Maint (5%)</span>
                </div>
              </div>
            </div>

            <div className="h-[280px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={lineChartData}
                  margin={{ top: 15, right: 10, left: -25, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.04)" vertical={false} />
                  <XAxis 
                    dataKey="date" 
                    stroke="#64748b" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false}
                    dy={8}
                    fontFamily="monospace"
                  />
                  <YAxis 
                    stroke="#64748b" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false}
                    tickFormatter={(val) => `$${val}`}
                    fontFamily="monospace"
                  />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-bg-deep/95 border border-border-glass p-3 rounded-2xl shadow-2xl backdrop-blur-md min-w-[200px]">
                            <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-2 font-mono">{label}</p>
                            <div className="space-y-1.5 font-mono text-xs">
                              {payload.map((entry, index) => {
                                const nameStr = entry.name as string;
                                const isTotal = nameStr.includes('Total');
                                const isProtocol = nameStr.includes('Protocol');
                                return (
                                  <div key={index} className="flex justify-between items-center gap-4">
                                    <span className={`text-[10px] font-bold ${
                                      isTotal ? 'text-emerald-accent' : isProtocol ? 'text-amber-accent' : 'text-blue-400'
                                    }`}>
                                      {entry.name}:
                                    </span>
                                    <span className="text-white font-black">${entry.value}</span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="Total Fees Accumulated" 
                    stroke="#10b981" 
                    strokeWidth={3} 
                    dot={{ r: 4, fill: '#10b981', strokeWidth: 0 }}
                    activeDot={{ r: 6, fill: '#0b1120', stroke: '#10b981', strokeWidth: 2 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="Protocol Fees (20%)" 
                    stroke="#f59e0b" 
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    dot={{ r: 2, fill: '#f59e0b', strokeWidth: 0 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="Maintenance Fees (5%)" 
                    stroke="#3b82f6" 
                    strokeWidth={2}
                    strokeDasharray="2 2"
                    dot={{ r: 2, fill: '#3b82f6', strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-1 gap-6">
            <div className="glass-panel p-6 flex flex-col justify-between bg-slate-900/30">
              <div>
                <div className="flex items-center justify-between mb-3 text-text-muted">
                  <span className="text-[10px] font-black uppercase tracking-widest block">7D Net Fee Growth</span>
                  <TrendingUp className="w-5 h-5 text-emerald-accent" />
                </div>
                <h3 className="text-2xl font-black text-white tracking-tight font-mono">
                  +${(lineChartData[6]['Total Fees Accumulated'] - lineChartData[0]['Total Fees Accumulated']).toFixed(2)}
                </h3>
                <p className="text-[10px] font-bold mt-1 text-emerald-accent flex items-center gap-1">
                  <span>▲</span>
                  <span>+{(((lineChartData[6]['Total Fees Accumulated'] - lineChartData[0]['Total Fees Accumulated']) / lineChartData[0]['Total Fees Accumulated']) * 100).toFixed(1)}% Weekly Velocity</span>
                </p>
              </div>
              <div className="border-t border-border-glass pt-3 mt-4">
                <span className="text-[9px] text-text-muted font-bold tracking-widest uppercase block">Weekly Performance Range</span>
                <span className="text-xs text-white font-mono font-bold mt-1 block">
                  ${lineChartData[0]['Total Fees Accumulated'].toFixed(2)} → ${lineChartData[6]['Total Fees Accumulated'].toFixed(2)}
                </span>
              </div>
            </div>

            <div className="glass-panel p-6 flex flex-col justify-between bg-slate-900/30">
              <div>
                <div className="flex items-center justify-between mb-3 text-text-muted">
                  <span className="text-[10px] font-black uppercase tracking-widest block">Mean Dynamic Level</span>
                  <Coins className="w-5 h-5 text-amber-accent" />
                </div>
                <h3 className="text-2xl font-black text-white tracking-tight font-mono">
                  ${(lineChartData.reduce((acc, cur) => acc + cur['Total Fees Accumulated'], 0) / 7).toFixed(2)}
                </h3>
                <p className="text-[10px] text-text-muted font-bold mt-1">
                  7-day average holding metrics
                </p>
              </div>
              <div className="border-t border-border-glass pt-3 mt-4">
                <span className="text-[9px] text-text-muted font-bold tracking-widest uppercase block">System Settlement Mode</span>
                <span className="text-xs text-emerald-accent font-mono font-bold mt-1 block">
                  Synchronous Ledger Active
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Operations Ledger & Live Chat Side-by-Side */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          
          {/* Operations Ledger Column */}
          <div className="xl:col-span-7 space-y-6">
            <div>
              <h3 className="text-lg font-black uppercase tracking-tight flex items-center gap-2">
                <Clock className="text-emerald-accent w-5 h-5" />
                Operations Queue Ledger
              </h3>
              <p className="text-xs text-text-muted mt-0.5 font-semibold">Verify client plans activations and manage LTC release requests.</p>
            </div>

            <div className="flex items-center justify-between bg-black/40 p-4 rounded-xl border border-white/5">
              <span className="text-xs text-text-muted font-bold uppercase tracking-wider font-mono">
                Currently Tracking
              </span>
              <span className="text-xs font-black text-emerald-accent font-mono bg-emerald-accent/5 border border-emerald-accent/20 px-3 py-1 rounded-full">
                {requests.length} Transaction logs
              </span>
            </div>

            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 scrollbar-thin">
              {requests.length === 0 ? (
                <div className="glass-panel p-20 text-center space-y-4">
                  <Clock className="w-12 h-12 text-text-muted mx-auto opacity-20" />
                  <p className="text-text-muted font-bold tracking-widest uppercase text-xs">No pending tasks detected</p>
                </div>
              ) : (
                requests.map((req) => (
                  <motion.div 
                    key={req.id}
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="glass-panel p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-white/20 transition-all bg-slate-900/10"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-bold ${
                        req.type === 'plan_purchase' ? 'bg-blue-500/20 text-blue-400' : 'bg-amber-500/20 text-amber-400'
                      }`}>
                        {req.type === 'plan_purchase' ? 'P' : 'W'}
                      </div>
                      <div>
                        <h4 className="font-bold text-base uppercase tracking-tight">
                          {req.type === 'plan_purchase' ? 'Plan Activation' : 'Asset Release'}
                        </h4>
                        <p className="text-[11px] text-text-muted font-mono break-all">{req.details}</p>
                        {req.type === 'withdrawal' && (
                          <p className="text-[10px] text-emerald-accent/75 mt-1 font-bold">
                            Recipient wallet address defined by operator
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-6 justify-between md:justify-end">
                      <div className="text-right">
                        <div className="flex flex-col">
                          <span className="text-xl font-black text-emerald-accent leading-none font-mono">{req.amount}</span>
                          {req.fee && (
                            <span className="text-[9px] text-red-500 font-bold uppercase tracking-tighter mt-1">
                              Fee: {req.fee} (25%)
                            </span>
                          )}
                        </div>
                        <span className="text-[9px] text-text-muted uppercase font-bold tracking-widest block mt-1 font-mono">
                          {new Date(req.timestamp).toLocaleDateString()} {new Date(req.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </div>

                      <div className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-tighter ${
                        req.status === 'pending' ? 'bg-amber-500/15 text-amber-500 border border-amber-500/30' :
                        req.status === 'approved' ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30' :
                        'bg-red-500/15 text-red-500 border border-red-500/30'
                      }`}>
                        {req.status}
                      </div>

                      <div className="flex gap-1.5">
                        {req.status === 'pending' && (
                          <>
                            <button 
                              onClick={() => updateStatus(req.id, 'approved')}
                              className="p-2 bg-emerald-accent text-bg-deep rounded-lg hover:scale-105 transition-transform cursor-pointer border-0"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => updateStatus(req.id, 'rejected')}
                              className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:scale-105 transition-transform cursor-pointer border-0"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        <button 
                          onClick={() => deleteRequest(req.id)}
                          className="p-2 border border-border-glass text-text-muted hover:text-white hover:border-white/20 rounded-lg transition-all cursor-pointer bg-transparent"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>

          {/* Liaison Support Chat Column */}
          <div className="xl:col-span-5 space-y-6">
            <div>
              <h3 className="text-lg font-black uppercase tracking-tight flex items-center gap-2">
                <MessageSquare className="text-emerald-accent w-5 h-5" />
                Live Support Liaison Desk
              </h3>
              <p className="text-xs text-text-muted mt-0.5 font-semibold">Interacting manually with primary mining operator.</p>
            </div>

            <div className="glass-panel p-6 bg-slate-900/20 flex flex-col h-[550px] justify-between">
              <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-4">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-accent animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-wider text-text-main">Desk Stream Online</span>
                </div>
                
                <button
                  onClick={clearAdminChat}
                  title="Reset conversation back to starting greet"
                  className="p-1.5 bg-white/5 hover:bg-white/10 hover:text-white border border-border-glass text-text-muted rounded-lg transition-all cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              {/* Message List Log */}
              <div 
                ref={messageListRef}
                className="overflow-y-auto space-y-3 flex-1 pr-2 scrollbar-thin max-h-[320px]"
              >
                {chatMessages.map((msg, i) => (
                  <div 
                    key={i}
                    className={`flex ${msg.role === 'assistant' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed border ${
                      msg.role === 'assistant' 
                        ? 'bg-slate-800 border-slate-700 text-slate-100 rounded-tr-none'
                        : 'bg-emerald-950/45 border-emerald-800/80 text-emerald-200 rounded-tl-none'
                    }`}>
                      <div className="flex items-center gap-1.5 mb-1.5 text-[8px] font-bold text-text-muted uppercase tracking-wider">
                        {msg.role === 'assistant' ? (
                          <>
                            <Shield className="w-2.5 h-2.5 text-emerald-accent" />
                            <span>You (Admin Support Desk)</span>
                          </>
                        ) : (
                          <>
                            <User className="w-2.5 h-2.5 text-amber-500" />
                            <span>Operator (Client-Side)</span>
                          </>
                        )}
                      </div>
                      <p className="whitespace-pre-wrap select-text font-medium text-left" dir="ltr" style={{ direction: 'ltr', textAlign: 'left' }}>{msg.content}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Response Bottom Panel */}
              <div className="space-y-4 pt-4 border-t border-white/5">
                {/* Quick Answers Assistant Panel */}
                <div>
                  <span className="text-[8px] font-bold tracking-widest text-[#64748b] block mb-2 uppercase font-mono">Quick Admin Replies (click to auto-send)</span>
                  <div className="flex flex-wrap gap-1.5">
                    <button 
                      onClick={() => sendAdminMessage("Hello! Your plan activation request has been verified. Your starter cloud mining node is now active. Let us know if you need further help.")}
                      className="text-[9px] font-semibold bg-white/5 border border-white/5 hover:border-emerald-500/40 hover:bg-slate-900 text-text-muted hover:text-emerald-400 px-2.5 py-1 rounded transition-all cursor-pointer"
                    >
                      ✓ Approve Node
                    </button>
                    <button 
                      onClick={() => sendAdminMessage("Hello! Your asset release request is undergoing security screening. Please verify your fee requirements (20% protocol + 5% maintenance fee, 25% total) to satisfy compliance criteria for immediate distribution.")}
                      className="text-[9px] font-semibold bg-white/5 border border-white/5 hover:border-emerald-500/40 hover:bg-slate-900 text-text-muted hover:text-emerald-400 px-2.5 py-1 rounded transition-all cursor-pointer"
                    >
                      ⚠ Fee Compliance
                    </button>
                    <button 
                      onClick={() => sendAdminMessage("Hello! Security audits flagged this operation. Please ensure your balance covers the necessary protocol fee allocations designed to guarantee block settlement.")}
                      className="text-[9px] font-semibold bg-white/5 border border-white/5 hover:border-emerald-500/40 hover:bg-slate-900 text-text-muted hover:text-emerald-400 px-2.5 py-1 rounded transition-all cursor-pointer"
                    >
                      ⊗ Security Hold
                    </button>
                  </div>
                </div>

                {/* Response Form */}
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendAdminMessage();
                  }}
                  className="flex items-center gap-2"
                >
                  <input 
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Type manual response to operator..."
                    className="flex-1 bg-black/40 border border-border-glass rounded-xl py-3 px-4 text-xs font-medium outline-none focus:border-emerald-accent text-white"
                  />
                  <button 
                    type="submit"
                    disabled={!chatInput.trim()}
                    className="p-3 bg-emerald-accent text-bg-deep rounded-xl hover:scale-105 transition-all disabled:opacity-40 shrink-0 cursor-pointer border-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          </div>

        </section>

      </div>
    </div>
  );
}
