/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import { User, Zap, X, Copy, CheckCircle2, QrCode } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { PaymentRequest } from '../types';
import Footer from './Footer';

interface Plan {
  name: string;
  price: string;
  speed: string;
  yield: string;
  duration: string;
  lockTime: number; // in seconds
  minWithdrawal: number;
  recommended?: boolean;
}

const MINING_PLANS: Plan[] = [
  { 
    name: 'Starter Unit', 
    price: '$20.99', 
    speed: '25 MH/s', 
    yield: '+$0.05',
    duration: '45 Days',
    lockTime: 86400, // 24 hours
    minWithdrawal: 10,
    recommended: false
  },
  { 
    name: 'Pro Infrastructure', 
    price: '$60.99', 
    speed: '110 MH/s', 
    yield: '+$0.20',
    duration: '60 Days',
    lockTime: 86400, // 24 hours
    minWithdrawal: 20,
    recommended: true
  },
  { 
    name: 'Enterprise Cloud', 
    price: '$120.99', 
    speed: '550 MH/s', 
    yield: '+$0.60',
    duration: '90 Days',
    lockTime: 86400, // 24 hours
    minWithdrawal: 50,
    recommended: false
  }
];

export default function DashboardView() {
  const [balance, setBalance] = useState(0.00000000); // Total mined (Visual)
  const [walletBalanceUSD, setWalletBalanceUSD] = useState(0.00); // Withdrawable balance
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(3600); // Default for free plan
  const [currentPlan, setCurrentPlan] = useState({
    name: 'Cloud Starter (Free)',
    speed: '2 MH/s',
    yield: 0.02,
    lockTime: 3600,
    minWithdrawal: 10
  });

  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [ltcAddress, setLtcAddress] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasPaid, setHasPaid] = useState(false);
  const [copied, setCopied] = useState(false);
  const [withdrawalSubmitted, setWithdrawalSubmitted] = useState(false);

  const LTC_PRICE = 60; // Mock price for calculations
  const minThreshold = currentPlan.minWithdrawal;
  const MAX_WITHDRAWAL = 1000; // Increased max to accommodate Enterprise plan logic if needed
  const WITHDRAWAL_FEE_PERCENT = 0.20;
  const MAINTENANCE_FEE_PERCENT = 0.05;

  const saveRequest = (type: 'plan_purchase' | 'withdrawal', amount: string, details: string, fee?: string, net?: string) => {
    const newReq: PaymentRequest = {
      id: Math.random().toString(36).substring(7),
      type,
      amount,
      fee,
      netAmount: net,
      details,
      status: 'pending',
      timestamp: Date.now()
    };
    const saved = localStorage.getItem('toolexy_requests');
    const requests = saved ? JSON.parse(saved) : [];
    localStorage.setItem('toolexy_requests', JSON.stringify([newReq, ...requests]));
  };

  // Live Balance Simulation (Total Mined Visual)
  useEffect(() => {
    const interval = setInterval(() => {
      const increment = currentPlan.name === 'Cloud Starter (Free)' ? 0.000000001 : 0.00000001;
      setBalance(prev => prev + increment);
    }, 3000);
    return () => clearInterval(interval);
  }, [currentPlan.name]);

  // Countdown Timer & Auto-payout to wallet
  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev > 1) return prev - 1;
        // Timer reached 0: Release payout to wallet
        setWalletBalanceUSD(w => w + currentPlan.yield);
        setBalance(b => b + (currentPlan.yield / LTC_PRICE));
        return currentPlan.lockTime; // Reset timer
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [currentPlan]);

  const formatTime = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText('LS3uR4y7P9zX2mN8kL5qW1vT6bH4jE2gS1');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const simulatePayment = () => {
    setIsProcessing(true);
    setTimeout(() => {
      if (selectedPlan) {
        saveRequest('plan_purchase', selectedPlan.price, `Purchase: ${selectedPlan.name}`);
        const yieldVal = parseFloat(selectedPlan.yield.replace('+$', ''));
        setCurrentPlan({
          name: selectedPlan.name,
          speed: selectedPlan.speed,
          yield: yieldVal,
          lockTime: selectedPlan.lockTime,
          minWithdrawal: selectedPlan.minWithdrawal
        });
        setSecondsLeft(selectedPlan.lockTime);
      }
      setIsProcessing(false);
      setHasPaid(true);
      setTimeout(() => {
        setHasPaid(false);
        setSelectedPlan(null);
      }, 2500);
    }, 2500);
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount < minThreshold || amount > MAX_WITHDRAWAL) return;
    if (amount > walletBalanceUSD) return;

    setIsProcessing(true);
    const withdrawFee = amount * WITHDRAWAL_FEE_PERCENT;
    const maintenanceFee = amount * MAINTENANCE_FEE_PERCENT;
    const totalFee = withdrawFee + maintenanceFee;
    const net = amount - totalFee;
    const ltcAmount = (net / LTC_PRICE).toFixed(8);

    setTimeout(() => {
      saveRequest(
        'withdrawal', 
        `$${amount.toFixed(2)}`, 
        `LTC: ${ltcAddress} (${ltcAmount} LTC)`,
        `$${totalFee.toFixed(2)}`,
        `$${net.toFixed(2)}`
      );
      setWalletBalanceUSD(prev => prev - amount);
      setIsProcessing(false);
      setWithdrawalSubmitted(true);
      setTimeout(() => {
        setWithdrawalSubmitted(false);
        setShowWithdrawModal(false);
        setLtcAddress('');
        setWithdrawAmount('');
      }, 2500);
    }, 2000);
  };

  const currentMinWithdrawal = currentPlan.minWithdrawal;

  return (
    <main className="flex-1 w-full max-w-[1400px] mx-auto p-6 md:p-10 space-y-12 pb-32 pt-8 md:pt-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <motion.div
           initial={{ opacity: 0, x: -20 }}
           animate={{ opacity: 1, x: 0 }}
        >
          <h1 className="text-3xl font-bold">Toolexy Dashboard Overview</h1>
          <p className="text-sm text-text-muted mt-1">
            Status: <span className="text-emerald-accent">● Encrypted Connection</span>
          </p>
        </motion.div>
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3 bg-card-glass border border-border-glass px-4 py-2 rounded-full self-start"
        >
          <User className="w-5 h-5 text-text-muted" />
          <span className="font-semibold">UID: 1000199</span>
        </motion.div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Assets Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-panel p-8 md:p-10"
        >
          <div className="flex flex-col gap-6">
            <div>
              <span className="text-xs font-bold text-text-muted uppercase tracking-widest">Total Mined Assets</span>
              <h2 className="text-4xl md:text-5xl font-black mt-2 tracking-tight">
                {balance.toFixed(8)} <small className="text-lg text-emerald-accent font-bold uppercase">Ltc</small>
              </h2>
            </div>
            <div className="pt-6 border-t border-white/5">
              <span className="text-xs font-bold text-text-muted uppercase tracking-widest block">Withdrawable Wallet</span>
              <h2 className="text-3xl font-black mt-1 text-emerald-accent tracking-tight">
                ${walletBalanceUSD.toFixed(2)}
              </h2>
            </div>
          </div>

          <div className="bg-black/20 rounded-2xl p-6 my-6">
            <div className="flex justify-between font-bold text-xs mb-3">
              <span className="text-amber-accent">NEXT YIELD RELEASE</span>
              <span className="font-mono text-sm">{formatTime(secondsLeft)}</span>
            </div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <motion.div 
                key={secondsLeft}
                initial={{ width: `${(1 - secondsLeft / currentPlan.lockTime) * 100}%` }}
                animate={{ width: `${(1 - secondsLeft / currentPlan.lockTime) * 100}%` }}
                className="h-full bg-linear-to-r from-emerald-accent to-[#34d399] shadow-[0_0_15px_rgba(16,185,129,0.2)]"
              />
            </div>
            <div className="mt-4 flex justify-between items-center text-[10px] text-text-muted font-bold uppercase tracking-widest">
               <span>Plan Lock: {currentPlan.lockTime / 3600}H</span>
               <span>Est. Reward: +${currentPlan.yield.toFixed(2)}</span>
            </div>
          </div>

          <div className="space-y-4">
            <button 
              disabled={walletBalanceUSD < currentMinWithdrawal}
              onClick={() => setShowWithdrawModal(true)}
              className="w-full py-4 bg-emerald-accent text-bg-deep font-black rounded-xl hover:-translate-y-0.5 transition-transform cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed uppercase tracking-tighter shadow-lg"
            >
              {walletBalanceUSD < currentMinWithdrawal ? `Min. Withdrawal $${currentMinWithdrawal}` : 'Execute Withdrawal'}
            </button>
            <p className="text-[10px] text-text-muted text-center uppercase font-bold tracking-widest">
              Standard Network Fee: 20% Protocol Charge Applied
            </p>
          </div>
        </motion.div>

        {/* Infrastructure Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-panel p-8 md:p-10"
        >
          <div className="flex items-center gap-3 mb-8">
            <Zap className="text-emerald-accent w-6 h-6 fill-current" />
            <h3 className="text-xl font-bold italic uppercase tracking-tight">Mining Infrastructure</h3>
          </div>

          <div className="space-y-5">
            {[
              { label: 'Active Unit', value: currentPlan.name, highlight: false },
              { label: 'Hardware Speed', value: currentPlan.speed, highlight: true },
              { label: 'Projected Daily Reward', value: `+$${currentPlan.yield.toFixed(2)}`, highlight: true },
            ].map((item, i) => (
              <div key={i} className="flex justify-between items-center border-b border-border-glass pb-4 group">
                <span className="text-text-muted group-hover:text-text-main transition-colors">{item.label}</span>
                <span className={`font-bold transition-all ${item.highlight ? 'text-emerald-accent' : ''}`}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>
          {currentPlan.name === 'Cloud Starter (Free)' && (
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               className="mt-6 p-3 bg-white/5 border border-white/10 rounded-xl"
             >
                <p className="text-[10px] text-text-muted uppercase tracking-widest font-bold text-center">
                  Upgrade your infrastructure to increase hashing speed
                </p>
             </motion.div>
          )}
        </motion.div>
      </div>

      {/* Mining Plans Section */}
      <section className="space-y-8 pt-8">
        <div className="text-left">
          <h2 className="text-2xl font-bold">Mining Infrastructure Plans</h2>
          <p className="text-text-muted mt-2 text-sm max-w-2xl">
            Choose a plan that fits your goals. Transparent estimates based on current network difficulty. No unrealistic promises.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {MINING_PLANS.map((plan, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + (i * 0.1) }}
              className={`glass-panel p-8 border-2 ${plan.recommended ? 'border-emerald-accent/50 md:scale-[1.02] relative' : 'border-border-glass'}`}
            >
              {plan.recommended && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-accent text-bg-deep text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-tighter shadow-lg">
                  Most Efficient
                </div>
              )}
              
              <div className="space-y-6">
                <div>
                  <h4 className="text-lg font-bold text-text-muted uppercase tracking-tight">{plan.name}</h4>
                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-3xl font-black">{plan.price}</span>
                    <span className="text-xs text-text-muted lowercase">/ unit</span>
                  </div>
                </div>

                <div className="space-y-3 py-6 border-y border-border-glass">
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted">Hardware Speed</span>
                    <span className="font-bold">{plan.speed}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted">Node Duration</span>
                    <span className="font-bold">{plan.duration}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted">Projected Daily Reward</span>
                    <span className="font-bold text-emerald-accent">{plan.yield}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted">Min. Withdrawal</span>
                    <span className="font-bold">${plan.minWithdrawal}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted">Maintenance Fee</span>
                    <span className="font-bold">5% Monthly</span>
                  </div>
                </div>

                <button 
                  onClick={() => setSelectedPlan(plan)}
                  className={`w-full py-3 rounded-xl font-bold transition-all cursor-pointer ${
                  plan.recommended 
                    ? 'bg-emerald-accent text-bg-deep hover:shadow-[0_0_20px_rgba(16,185,129,0.3)]' 
                    : 'bg-white/5 border border-border-glass hover:bg-white/10'
                }`}>
                  Select Plan
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <Footer />

      {/* Withdrawal Modal */}
      <AnimatePresence mode="wait">
        {showWithdrawModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isProcessing && setShowWithdrawModal(false)}
              className="absolute inset-0 bg-black/90 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-[480px] glass-panel p-8 md:p-10 overflow-hidden"
            >
              {withdrawalSubmitted ? (
                <div className="text-center py-12 space-y-6">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-20 h-20 bg-emerald-accent/20 rounded-full flex items-center justify-center mx-auto"
                  >
                    <CheckCircle2 className="w-12 h-12 text-emerald-accent" />
                  </motion.div>
                  <div>
                    <h2 className="text-2xl font-bold uppercase tracking-tight">Withdrawal Initiated</h2>
                    <p className="text-text-muted mt-2 text-sm leading-relaxed">
                      Your request has been queued for infrastructure verification. 
                      Funds will be released after approval by the <span className="text-emerald-accent font-bold">Control Center</span>.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <button 
                    onClick={() => setShowWithdrawModal(false)}
                    className="absolute top-6 left-6 text-text-muted hover:text-text-main transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>

                  <div className="mb-8 pl-8">
                    <span className="text-[10px] font-black text-emerald-accent uppercase tracking-[0.2em]">Asset Release</span>
                    <h2 className="text-2xl font-black mt-1 uppercase italic tracking-tight">Withdrawal Console</h2>
                    <p className="text-text-muted text-sm mt-1">Available: <span className="text-emerald-accent font-bold italic tracking-tighter">${walletBalanceUSD.toFixed(2)}</span></p>
                  </div>

                  <form onSubmit={handleWithdrawSubmit} className="space-y-6">
                    <div className="space-y-4">
                       <div className="space-y-2">
                          <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest pl-1">Amount to Withdraw (USD)</label>
                          <input 
                            required
                            type="number"
                            min={currentMinWithdrawal}
                            max={Math.max(walletBalanceUSD, currentMinWithdrawal)}
                            step="0.01"
                            placeholder={`Min $${currentMinWithdrawal} / Max $${MAX_WITHDRAWAL}`}
                            value={withdrawAmount}
                            onChange={(e) => setWithdrawAmount(e.target.value)}
                            className="w-full bg-black/40 border border-border-glass rounded-xl py-4 px-4 text-sm font-bold placeholder:text-text-muted/30 outline-none focus:border-emerald-accent transition-colors"
                          />
                       </div>

                       <div className="space-y-2">
                          <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest pl-1">Recipient Litecoin (LTC) Address</label>
                          <input 
                            required
                            type="text"
                            placeholder="Enter your LTC address"
                            value={ltcAddress}
                            onChange={(e) => setLtcAddress(e.target.value)}
                            className="w-full bg-black/40 border border-border-glass rounded-xl py-4 px-4 text-xs font-mono placeholder:text-text-muted/30 outline-none focus:border-emerald-accent transition-colors"
                          />
                       </div>
                    </div>

                    {withdrawAmount && !isNaN(parseFloat(withdrawAmount)) && (
                      <div className="bg-white/5 rounded-xl p-4 space-y-2 text-xs font-bold border border-white/5">
                        <div className="flex justify-between text-text-muted">
                          <span>Requested Amount:</span>
                          <span>${parseFloat(withdrawAmount).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-red-400">
                          <span>Withdrawal Fee (20%):</span>
                          <span>-${(parseFloat(withdrawAmount) * WITHDRAWAL_FEE_PERCENT).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-red-400">
                          <span>Maintenance Fee (5%):</span>
                          <span>-${(parseFloat(withdrawAmount) * MAINTENANCE_FEE_PERCENT).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-emerald-accent pt-2 border-t border-white/5">
                          <span>Net Payout:</span>
                          <span>${(parseFloat(withdrawAmount) * (1 - (WITHDRAWAL_FEE_PERCENT + MAINTENANCE_FEE_PERCENT))).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-text-muted font-normal text-[10px]">
                           <span>Est. LTC Value:</span>
                           <span>≈ {((parseFloat(withdrawAmount) * (1 - WITHDRAWAL_FEE_PERCENT)) / LTC_PRICE).toFixed(6)} LTC</span>
                        </div>
                      </div>
                    )}

                    <div className="flex items-start gap-3 p-4 bg-emerald-accent/5 border border-emerald-accent/20 rounded-xl">
                       <p className="text-[10px] leading-relaxed text-text-muted">
                         Verification protocol enforced. Withdrawals are processed manually by the administration to ensure network integrity.
                       </p>
                    </div>

                    <button 
                      disabled={isProcessing || !ltcAddress || !withdrawAmount || parseFloat(withdrawAmount) < currentMinWithdrawal || parseFloat(withdrawAmount) > walletBalanceUSD}
                      type="submit"
                      className="w-full py-4 bg-emerald-accent text-bg-deep font-black rounded-xl hover:-translate-y-0.5 transition-all shadow-[0_10px_30px_rgba(16,185,129,0.2)] disabled:opacity-50 cursor-pointer"
                    >
                      {isProcessing ? 'Initializing Release...' : 'Submit Withdrawal Request'}
                    </button>
                  </form>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Checkout Modal */}
      <AnimatePresence mode="wait">
        {selectedPlan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPlan(null)}
              className="absolute inset-0 bg-black/90 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-[480px] glass-panel p-8 md:p-10 overflow-hidden"
            >
              {hasPaid ? (
                <div className="text-center py-12 space-y-6">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-20 h-20 bg-emerald-accent/20 rounded-full flex items-center justify-center mx-auto"
                  >
                    <CheckCircle2 className="w-12 h-12 text-emerald-accent" />
                  </motion.div>
                  <div>
                    <h2 className="text-2xl font-bold uppercase tracking-tight">Payment Verified</h2>
                    <p className="text-text-muted mt-2">Node installation complete. Infrastructure is now active.</p>
                  </div>
                </div>
              ) : (
                <>
                  <button 
                    onClick={() => setSelectedPlan(null)}
                    className="absolute top-6 left-6 text-text-muted hover:text-text-main transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>

                  <div className="mb-8 pl-8">
                    <span className="text-[10px] font-black text-emerald-accent uppercase tracking-[0.2em]">Deployment Checkout</span>
                    <h2 className="text-2xl font-black mt-1 uppercase italic tracking-tight">{selectedPlan.name}</h2>
                    <p className="text-text-muted text-sm mt-1">Plan Total: <span className="text-text-main font-bold">{selectedPlan.price}</span></p>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-white p-4 rounded-2xl w-48 h-48 mx-auto shadow-[0_0_40px_rgba(255,255,255,0.05)] border border-white/10 flex items-center justify-center">
                      <QRCodeCanvas 
                        value="LS3uR4y7P9zX2mN8kL5qW1vT6bH4jE2gS1" 
                        size={160}
                        level="H"
                        includeMargin={false}
                      />
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest pl-1">Payment Method: Litecoin (LTC)</label>
                        <div className="flex items-center gap-2 bg-black/40 border border-border-glass p-1.5 rounded-xl">
                          <input 
                            readOnly 
                            value="LS3uR4y7P9zX2mN8kL5qW1vT6bH4jE2gS1"
                            className="bg-transparent border-none text-[10px] font-mono flex-1 outline-none px-3"
                          />
                          <button 
                            onClick={handleCopy}
                            className="p-2.5 hover:bg-white/5 rounded-lg transition-colors flex items-center gap-2"
                          >
                            {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-accent" /> : <Copy className="w-4 h-4 text-text-muted" />}
                          </button>
                        </div>
                      </div>

                      <div className="flex items-start gap-3 p-3 bg-amber-accent/5 border border-amber-accent/20 rounded-xl">
                         <p className="text-[10px] leading-relaxed text-text-muted">
                           Please send the LTC equivalent of <span className="text-text-main font-bold">{selectedPlan.price}</span> to the address above. Activation occurs automatically after 1 network confirmation.
                         </p>
                      </div>
                    </div>

                    <button 
                      disabled={isProcessing}
                      onClick={simulatePayment}
                      className="w-full py-4 bg-emerald-accent text-bg-deep font-black rounded-xl hover:-translate-y-0.5 transition-all shadow-[0_10px_30px_rgba(16,185,129,0.2)] disabled:opacity-50 cursor-pointer"
                    >
                      {isProcessing ? 'Waiting for Confirmation...' : 'I have Sent LTC'}
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </main>
  );
}

