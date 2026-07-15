/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, ReactNode, FormEvent, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, X, FileText, ChevronRight, Scale, ShieldAlert, Eye, Cookie, 
  MessageSquare, Mail, Send, RefreshCw, HelpCircle, CheckCircle2 
} from 'lucide-react';

interface LegalDoc {
  id: string;
  title: string;
  subtitle: string;
  icon: any;
  content: ReactNode;
}

interface TypewriterTextProps {
  text: string;
  onComplete?: () => void;
  onType?: () => void;
}

function TypewriterText({ text, onComplete, onType }: TypewriterTextProps) {
  const [displayedText, setDisplayedText] = useState('');
  const onTypeRef = useRef(onType);
  const onCompleteRef = useRef(onComplete);

  // Keep refs up to date to prevent effect re-runs
  useEffect(() => {
    onTypeRef.current = onType;
  }, [onType]);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    setDisplayedText('');
    let i = 0;
    let timeoutId: any;

    function typeChar() {
      if (i < text.length) {
        setDisplayedText(text.slice(0, i + 1));
        onTypeRef.current?.();
        i++;

        // Calculate a variable speed for extra realism
        const currentChar = text[i - 1];
        let delay = Math.random() * 12 + 6; // base word typing delay (6ms to 18ms per character)

        // Realistic punctuations pause
        if (['.', '!', '?'].includes(currentChar)) {
          delay = Math.random() * 120 + 100; // longer chunk pauses (100ms - 220ms)
        } else if ([',', ';', ':'].includes(currentChar)) {
          delay = Math.random() * 60 + 50; // brief pauses (50ms - 110ms)
        } else if ([' ', '\n'].includes(currentChar)) {
          delay = Math.random() * 20 + 10; // word space delays
        }

        timeoutId = setTimeout(typeChar, delay);
      } else {
        onCompleteRef.current?.();
      }
    }

    // Small delay before starting to type to make it feel natural
    timeoutId = setTimeout(typeChar, 150);

    return () => clearTimeout(timeoutId);
  }, [text]);

  return (
    <span className="relative inline">
      <span className="whitespace-pre-wrap select-text inline">
        {displayedText}
      </span>
      {displayedText.length < text.length && (
        <span className="inline-block w-1.5 h-3.5 ml-1 bg-emerald-400 animate-pulse rounded-sm align-middle" />
      )}
    </span>
  );
}

export default function Footer() {
  const [activeDocId, setActiveDocId] = useState<string | null>(null);
  
  // Support state
  const [supportActive, setSupportActive] = useState<'contact' | null>(null);

  // Contact Support Ticket State
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [contactSuccess, setContactSuccess] = useState<string | null>(null);
  const [contactLoading, setContactLoading] = useState(false);
  const [contactError, setContactError] = useState('');

  // Submit contact message handler
  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.subject || !contactForm.message) {
      setContactError('Please fill out all the fields.');
      return;
    }

    setContactLoading(true);
    setContactError('');
    setContactSuccess(null);

    try {
      const response = await fetch('/api/support/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm),
      });

      if (!response.ok) {
        throw new Error('Support SMTP server is currently offline. Please try again.');
      }

      const data = await response.json();
      setContactSuccess(data.message);
      setContactForm({
        name: '',
        email: '',
        subject: '',
        message: ''
      });
    } catch (err: any) {
      setContactError(err.message || 'Failed to route message directly. Please write to toolifylab@gmail.com.');
    } finally {
      setContactLoading(false);
    }
  };

  const legalDocs: LegalDoc[] = [
    {
      id: 'terms',
      title: 'Terms of Service',
      subtitle: 'Rules and conditions governing the use of the platform',
      icon: Scale,
      content: (
        <div className="space-y-6 text-[#1e293b] leading-relaxed text-sm">
          <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl mb-6">
            <h4 className="font-extrabold text-[#0f172a] uppercase tracking-wide text-xs mb-2">Introduction & Agreement</h4>
            <p className="font-medium text-slate-600 mb-2">
              These Terms of Service ("Agreement") outline the rules and conditions governing the use of the Toolexymining platform and related services.
            </p>
            <p className="font-bold text-emerald-600">
              By accessing or using our platform, you confirm that you have read, understood, and agreed to comply with these terms.
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <h5 className="font-extrabold text-[#0f172a] text-sm flex items-center gap-2 mb-2">
                <span className="flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-lg w-6 h-6 text-xs font-black">1</span>
                User Eligibility & Regulatory Compliance
              </h5>
              <p className="text-slate-500 pl-8 font-medium">
                All users must comply with applicable laws and regulatory requirements, including identity verification, anti-money laundering regulations, and international sanctions policies. Toolexymining reserves the right to refuse, limit, or terminate access where compliance concerns arise.
              </p>
            </div>

            <div>
              <h5 className="font-extrabold text-[#0f172a] text-sm flex items-center gap-2 mb-2">
                <span className="flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-lg w-6 h-6 text-xs font-black">2</span>
                Account Security & User Obligations
              </h5>
              <p className="text-slate-500 pl-8 font-medium">
                Users are responsible for safeguarding their account credentials and ensuring that all submitted information remains accurate, complete, and lawful. Multiple accounts created by the same individual without authorization may result in account restrictions.
              </p>
            </div>

            <div>
              <h5 className="font-extrabold text-[#0f172a] text-sm flex items-center gap-2 mb-2">
                <span className="flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-lg w-6 h-6 text-xs font-black">3</span>
                Withdrawal Requests & Verification
              </h5>
              <p className="text-slate-500 pl-8 font-medium">
                Withdrawal transactions may undergo security screening, verification procedures, and compliance reviews before approval. Processing durations may vary depending on operational and security requirements.
              </p>
            </div>

            <div>
              <h5 className="font-extrabold text-[#0f172a] text-sm flex items-center gap-2 mb-2">
                <span className="flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-lg w-6 h-6 text-xs font-black">4</span>
                Complimentary Features & Services
              </h5>
              <p className="text-slate-500 pl-8 font-medium">
                Any free tools, bonuses, or complimentary services provided on the platform are offered without guarantees and may be modified, suspended, or discontinued at any time without prior notice.
              </p>
            </div>

            <div>
              <h5 className="font-extrabold text-[#0f172a] text-sm flex items-center gap-2 mb-2">
                <span className="flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-lg w-6 h-6 text-xs font-black">5</span>
                Platform Enforcement Rights
              </h5>
              <p className="text-slate-500 pl-8 font-medium">
                Toolexymining reserves the authority to investigate violations of these terms and may suspend, restrict, or permanently terminate accounts involved in unauthorized or unlawful activities. All enforcement decisions made by the platform shall be considered final.
              </p>
            </div>

            <div>
              <h5 className="font-extrabold text-[#0f172a] text-sm flex items-center gap-2 mb-2">
                <span className="flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-lg w-6 h-6 text-xs font-black">6</span>
                Limitation of Liability
              </h5>
              <p className="text-slate-500 pl-8 font-medium">
                To the fullest extent permitted under applicable law, Toolexymining shall not be held responsible for indirect, incidental, special, or consequential damages arising from the use of the platform.
              </p>
            </div>

            <div>
              <h5 className="font-extrabold text-[#0f172a] text-sm flex items-center gap-2 mb-2">
                <span className="flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-lg w-6 h-6 text-xs font-black">7</span>
                Applicable Law & Jurisdiction
              </h5>
              <p className="text-slate-500 pl-8 font-medium">
                These Terms shall be interpreted and governed in accordance with the laws and regulations applicable within the user's jurisdiction.
              </p>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'privacy',
      title: 'Privacy Policy',
      subtitle: 'How information is gathered, managed, and safeguarded',
      icon: Eye,
      content: (
        <div className="space-y-6 text-[#1e293b] leading-relaxed text-sm">
          <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl mb-6">
            <h4 className="font-extrabold text-[#0f172a] uppercase tracking-wide text-xs mb-2">Information Processing Overview</h4>
            <p className="font-medium text-slate-600 mb-2">
              This Privacy Policy outlines how Toolexymining ("we," "our," or "the Platform") gathers, manages, stores, and protects user information while providing access to our services and digital infrastructure.
            </p>
            <p className="font-bold text-emerald-600">
              By accessing or using the platform, users acknowledge and accept the practices described in this policy.
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <h5 className="font-extrabold text-[#0f172a] text-sm flex items-center gap-2 mb-2">
                <span className="flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-lg w-6 h-6 text-xs font-black">1</span>
                Legal Basis for Information Processing
              </h5>
              <div className="text-slate-500 pl-8 font-medium space-y-1">
                <p>User information may be processed where necessary for:</p>
                <ul className="list-disc list-inside pl-2 space-y-0.5 text-xs text-slate-600">
                  <li>Delivering requested services and account functionality</li>
                  <li>Meeting legal or regulatory obligations</li>
                  <li>Maintaining platform integrity, fraud prevention, and operational security</li>
                  <li>Obtaining consent where required under applicable regulations</li>
                </ul>
              </div>
            </div>

            <div>
              <h5 className="font-extrabold text-[#0f172a] text-sm flex items-center gap-2 mb-2">
                <span className="flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-lg w-6 h-6 text-xs font-black">2</span>
                Account Usage Rules
              </h5>
              <p className="text-slate-500 pl-8 font-medium">
                Each user is permitted to maintain a single active account unless otherwise approved by the platform. Where duplicate, fraudulent, or unauthorized accounts are identified, Toolexymining may impose restrictions, suspend access, or permanently remove the affected accounts.
              </p>
            </div>

            <div>
              <h5 className="font-extrabold text-[#0f172a] text-sm flex items-center gap-2 mb-2">
                <span className="flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-lg w-6 h-6 text-xs font-black">3</span>
                Prohibited Automation & Identity Concealment
              </h5>
              <div className="text-slate-500 pl-8 font-medium space-y-2">
                <p>The use of technologies intended to manipulate, automate, or conceal platform activity is not permitted. Restricted activities include:</p>
                <ul className="list-disc list-inside pl-2 space-y-1 text-xs text-slate-600 font-semibold bg-red-50/50 p-3 rounded-xl border border-red-100">
                  <li>Automated bots or scripted interactions</li>
                  <li>VPN services, proxy networks, TOR routing, or identity masking systems</li>
                  <li>IP alteration or traffic obfuscation techniques</li>
                  <li>Browser automation tools or unattended access frameworks</li>
                </ul>
                <p className="text-xs font-bold text-red-500">Accounts associated with suspicious or prohibited activity may be restricted without prior notice.</p>
              </div>
            </div>

            <div>
              <h5 className="font-extrabold text-[#0f172a] text-sm flex items-center gap-2 mb-2">
                <span className="flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-lg w-6 h-6 text-xs font-black">4</span>
                Compliance Monitoring & Verification
              </h5>
              <div className="text-slate-500 pl-8 font-medium space-y-1">
                <p>To maintain security and regulatory compliance, user activity may be reviewed for purposes including:</p>
                <ul className="list-disc list-inside pl-2 space-y-0.5 text-xs text-slate-600">
                  <li>Fraud detection and prevention</li>
                  <li>Identity verification procedures</li>
                  <li>Anti-money laundering compliance</li>
                  <li>Fulfillment of legal and regulatory responsibilities</li>
                </ul>
                <p className="pt-1">Where legally required, relevant information may be disclosed to authorized governmental or regulatory bodies.</p>
              </div>
            </div>

            <div>
              <h5 className="font-extrabold text-[#0f172a] text-sm flex items-center gap-2 mb-2">
                <span className="flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-lg w-6 h-6 text-xs font-black">5</span>
                Trial & Complimentary Services
              </h5>
              <p className="text-slate-500 pl-8 font-medium">
                Free access features, demo resources, or promotional cloud services are offered on a limited basis and may be restricted to one allocation per user. Misuse, abuse, or repeated exploitation of complimentary services may result in enforcement measures against the associated account.
              </p>
            </div>

            <div>
              <h5 className="font-extrabold text-[#0f172a] text-sm flex items-center gap-2 mb-2">
                <span className="flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-lg w-6 h-6 text-xs font-black">6</span>
                Data Protection & Retention
              </h5>
              <p className="text-slate-500 pl-8 font-medium">
                Personal information is retained only for the period reasonably necessary to satisfy operational, contractual, legal, or security requirements. We apply suitable technical and organizational safeguards designed to help protect user data against unauthorized access, disclosure, or misuse.
              </p>
            </div>

            <div>
              <h5 className="font-extrabold text-[#0f172a] text-sm flex items-center gap-2 mb-2">
                <span className="flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-lg w-6 h-6 text-xs font-black">7</span>
                Policy Modifications
              </h5>
              <p className="text-slate-500 pl-8 font-medium">
                Toolexymining reserves the right to revise or update this Privacy Policy at any time to reflect legal, technical, or operational changes. Continued use of the platform following any updates constitutes acceptance of the revised terms.
              </p>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'acceptable',
      title: 'Acceptable Use Policy',
      subtitle: 'Responsibilities & prohibited behaviors on our platform',
      icon: ShieldAlert,
      content: (
        <div className="space-y-6 text-[#1e293b] leading-relaxed text-sm">
          <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl">
            <p className="font-medium text-slate-600">
              This Acceptable Use Policy outlines the standards, responsibilities, and prohibited behaviors applicable to all users of the Toolexymining platform and related services.
            </p>
            <p className="font-bold text-emerald-600 mt-2">
              By accessing the platform, users agree to comply with this policy and all applicable laws and regulations.
            </p>
          </div>

          <div>
            <h4 className="font-extrabold text-[#0f172a] uppercase tracking-wide text-xs mb-3 text-red-500 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
              Restricted Activities
            </h4>
            <div className="text-slate-500 pl-4 font-medium space-y-2">
              <p>Users are strictly prohibited from engaging in activities that may compromise platform integrity, security, or compliance obligations, including but not limited to:</p>
              <ul className="list-disc list-inside space-y-1.5 pl-2 text-xs text-slate-600 font-semibold">
                <li>Operating automated bots, scripts, or unauthorized automation systems.</li>
                <li>Using VPNs, proxy services, anonymization networks, or identity-concealment technologies.</li>
                <li>Attempting to bypass platform restrictions, account limitations, or service controls.</li>
                <li>Participating in fraudulent, deceptive, or misleading activities.</li>
                <li>Interfering with security systems, monitoring mechanisms, or operational infrastructure.</li>
                <li>Circumventing identity verification, AML procedures, KYC requirements, or compliance protocols.</li>
              </ul>
            </div>
          </div>

          <div>
            <h4 className="font-extrabold text-[#0f172a] uppercase tracking-wide text-xs mb-3 text-[#0f172a]">
              Enforcement Measures
            </h4>
            <div className="text-slate-500 pl-4 font-medium space-y-2">
              <p>Toolexymining reserves the right to investigate suspected violations of this policy and may take appropriate corrective action, including:</p>
              <ul className="list-disc list-inside space-y-1 pl-2 text-xs text-slate-600">
                <li>Temporary account restrictions.</li>
                <li>Immediate suspension of services.</li>
                <li>Permanent account termination.</li>
                <li>Reporting unlawful activities to relevant regulatory or legal authorities where required.</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <h4 className="font-extrabold text-[#0f172a] uppercase tracking-wide text-xs mb-2">
              General Provisions
            </h4>
            <p className="text-slate-500 pl-4 font-medium text-xs leading-relaxed">
              This policy operates alongside the platform's Terms of Service and other applicable agreements. Failure to comply with this policy may result in enforcement actions regardless of whether the violation also breaches other platform policies or legal requirements.
            </p>
          </div>
        </div>
      )
    },
    {
      id: 'risk',
      title: 'Risk Disclosure',
      subtitle: 'Financial, technical, and regulatory risk disclosure',
      icon: ShieldCheck,
      content: (
        <div className="space-y-6 text-[#1e293b] leading-relaxed text-sm">
          <div className="bg-amber-50/50 border border-amber-100 p-4 rounded-2xl mb-6">
            <h4 className="font-extrabold text-[#d97706] uppercase tracking-wide text-xs mb-2">Important Risk Warnings</h4>
            <p className="font-semibold text-amber-800">
              Participation in cryptocurrency mining and digital asset services involves various financial, technical, and regulatory risks. This disclosure is intended to help users understand some of the factors that may impact mining performance, earnings, and platform availability.
            </p>
            <p className="font-bold text-[#0f172a] mt-2">
              By using Toolexymining services, users acknowledge and accept these potential risks.
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <h5 className="font-extrabold text-[#0f172a] text-sm flex items-center gap-2 mb-2">
                <span className="flex items-center justify-center bg-amber-50 text-amber-600 rounded-lg w-6 h-6 text-xs font-black">1</span>
                Digital Asset Price Volatility
              </h5>
              <p className="text-slate-500 pl-8 font-medium">
                Cryptocurrency markets are highly volatile and subject to rapid price fluctuations. The value of Litecoin (LTC) and other digital assets may rise or decline significantly over short periods of time. Toolexymining does not guarantee profitability and shall not be responsible for financial losses resulting from market movements or asset depreciation.
              </p>
            </div>

            <div>
              <h5 className="font-extrabold text-[#0f172a] text-sm flex items-center gap-2 mb-2">
                <span className="flex items-center justify-center bg-amber-50 text-amber-600 rounded-lg w-6 h-6 text-xs font-black">2</span>
                Mining Difficulty & Network Conditions
              </h5>
              <p className="text-slate-500 pl-8 font-medium">
                Mining rewards are influenced by blockchain network conditions, including overall hash rate, mining competition, and protocol adjustments. As network difficulty increases, mining output and potential earnings may decrease over time, even when mining activity remains constant.
              </p>
            </div>

            <div>
              <h5 className="font-extrabold text-[#0f172a] text-sm flex items-center gap-2 mb-2">
                <span className="flex items-center justify-center bg-amber-50 text-amber-600 rounded-lg w-6 h-6 text-xs font-black">3</span>
                Regulatory & Legal Uncertainty
              </h5>
              <p className="text-slate-500 pl-8 font-medium">
                Cryptocurrency laws and regulations continue to evolve across different countries and jurisdictions. Changes in legislation, taxation policies, licensing requirements, or government restrictions may impact the availability of services, platform operations, or user access in certain regions.
              </p>
            </div>

            <div>
              <h5 className="font-extrabold text-[#0f172a] text-sm flex items-center gap-2 mb-2">
                <span className="flex items-center justify-center bg-amber-50 text-amber-600 rounded-lg w-6 h-6 text-xs font-black">4</span>
                Technology & Operational Risks
              </h5>
              <p className="text-slate-500 pl-8 font-medium">
                Digital infrastructure, cloud systems, and blockchain networks may occasionally experience interruptions, technical failures, cyber threats, or maintenance-related downtime. While reasonable security measures are implemented, uninterrupted platform availability cannot be guaranteed at all times.
              </p>
            </div>

            <div>
              <h5 className="font-extrabold text-[#0f172a] text-sm flex items-center gap-2 mb-2">
                <span className="flex items-center justify-center bg-amber-50 text-amber-600 rounded-lg w-6 h-6 text-xs font-black">5</span>
                No Financial Advice
              </h5>
              <p className="text-slate-500 pl-8 font-medium">
                Information provided on the platform is for general informational purposes only and should not be interpreted as investment, financial, legal, or tax advice.
              </p>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'cookie',
      title: 'Cookie Policy',
      subtitle: 'Usage of cookies and identifiers to optimize experience',
      icon: Cookie,
      content: (
        <div className="space-y-6 text-[#1e293b] leading-relaxed text-sm">
          <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl">
            <p className="font-medium text-slate-600">
              This Cookie Policy explains how Toolexymining uses cookies and related technologies to support platform functionality, improve performance, and enhance user experience.
            </p>
            <p className="font-bold text-emerald-600 mt-2">
              By continuing to use the platform, users consent to the use of cookies in accordance with this policy.
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <h5 className="font-extrabold text-[#0f172a] text-sm flex items-center gap-2 mb-2">
                <span className="flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-lg w-6 h-6 text-xs font-black">1</span>
                Essential Cookies
              </h5>
              <div className="text-slate-500 pl-8 font-medium space-y-1">
                <p>Certain cookies are required for the proper operation of the platform. These cookies help maintain core functionality such as:</p>
                <ul className="list-disc list-inside pl-2 space-y-0.5 text-xs text-slate-600">
                  <li>Secure user authentication</li>
                  <li>Active login sessions</li>
                  <li>Account protection and security verification</li>
                  <li>System stability and platform performance</li>
                </ul>
                <p className="pt-2 text-xs font-bold text-slate-600">Disabling essential cookies may affect the availability or functionality of certain services.</p>
              </div>
            </div>

            <div>
              <h5 className="font-extrabold text-[#0f172a] text-sm flex items-center gap-2 mb-2">
                <span className="flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-lg w-6 h-6 text-xs font-black">2</span>
                Performance & Analytics Cookies
              </h5>
              <p className="text-slate-500 pl-8 font-medium">
                Toolexymining may use analytics technologies to better understand how users interact with the platform and to improve service reliability and infrastructure efficiency. Collected analytics information is generally aggregated and does not directly identify individual users.
              </p>
            </div>

            <div>
              <h5 className="font-extrabold text-[#0f172a] text-sm flex items-center gap-2 mb-2">
                <span className="flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-lg w-6 h-6 text-xs font-black">3</span>
                Security & Fraud Prevention
              </h5>
              <p className="text-slate-500 pl-8 font-medium">
                Cookies and related technologies may also be used to detect suspicious behavior, prevent unauthorized access, and support fraud prevention and compliance monitoring systems.
              </p>
            </div>

            <div>
              <h5 className="font-extrabold text-[#0f172a] text-sm flex items-center gap-2 mb-2">
                <span className="flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-lg w-6 h-6 text-xs font-black">4</span>
                Cookie Management
              </h5>
              <p className="text-slate-500 pl-8 font-medium">
                Users may control or disable cookies through their browser settings. However, restricting certain cookies may limit access to parts of the platform or reduce functionality.
              </p>
            </div>

            <div>
              <h5 className="font-extrabold text-[#0f172a] text-sm flex items-center gap-2 mb-2">
                <span className="flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-lg w-6 h-6 text-xs font-black">5</span>
                Policy Updates
              </h5>
              <p className="text-slate-500 pl-8 font-medium">
                This Cookie Policy may be revised periodically to reflect operational, technical, or legal changes. Continued use of the platform after updates are published constitutes acceptance of the revised policy.
              </p>
            </div>
          </div>
        </div>
      )
    }
  ];

  const currentDocIndex = legalDocs.findIndex(doc => doc.id === activeDocId);
  const currentDoc = currentDocIndex !== -1 ? legalDocs[currentDocIndex] : null;

  return (
    <footer className="w-full bg-[#f8fafc] text-[#0f172a] rounded-[32px] p-8 md:p-12 lg:p-16 border border-slate-100 shadow-xl overflow-hidden mt-16 font-rounded select-none">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-16">
        {/* Column 1: Company Profile */}
        <div className="space-y-4 text-left">
          <div className="flex items-center gap-2">
            <span className="text-xl font-extrabold uppercase tracking-tight text-[#0f172a]">
              Toolexy<span className="text-emerald-500 font-black">mining</span>
            </span>
            <span className="bg-emerald-50 text-[10px] text-emerald-600 font-extrabold px-2 py-0.5 rounded-full border border-emerald-100 uppercase tracking-wider">
              Secure
            </span>
          </div>
          <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest">
            Global Mining Platform
          </p>
          <div className="space-y-2 pt-2 text-sm text-slate-500 font-semibold leading-relaxed">
            <p className="flex items-center gap-2 text-slate-500">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              United Kingdom HQ
            </p>
            <p className="text-slate-400 font-medium">
              Reg No: 221442996
            </p>
          </div>
          <div className="pt-4 flex items-center gap-2 text-xs text-slate-400 font-semibold bg-white p-3 rounded-2xl border border-slate-100 shadow-sm w-fit">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>FCA Directive Compliant</span>
          </div>
        </div>

        {/* Column 2: Legal Agreements (Interactive) */}
        <div className="text-left">
          <h3 className="text-base font-bold text-[#0f172a] uppercase tracking-wider mb-6 relative inline-block">
            Legal
            <span className="absolute bottom-[-6px] left-0 w-8 h-0.5 bg-emerald-500 rounded-full"></span>
          </h3>
          <ul className="space-y-3">
            {legalDocs.map((doc) => {
              const Icon = doc.icon;
              return (
                <li key={doc.id}>
                  <motion.button
                    onClick={() => setActiveDocId(doc.id)}
                    whileHover={{ x: 6 }}
                    transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                    className="text-sm font-semibold text-slate-500 hover:text-[#0f172a] transition-all duration-200 flex items-center gap-2 w-full text-left group cursor-pointer border-0 bg-transparent p-0"
                  >
                    <span className="text-[10px] text-slate-300 group-hover:text-emerald-500 group-hover:translate-x-0.5 transition-transform">▶</span>
                    <span className="flex items-center gap-1.5 border-b border-transparent group-hover:border-[#0f172a]/20 pb-0.5">
                      <Icon className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-500 transition-colors" />
                      {doc.title}
                    </span>
                  </motion.button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Column 3: Support Info */}
        <div className="text-left">
          <h3 className="text-base font-bold text-[#0f172a] uppercase tracking-wider mb-6 relative inline-block">
            Support
            <span className="absolute bottom-[-6px] left-0 w-8 h-0.5 bg-emerald-500 rounded-full"></span>
          </h3>
          <ul className="space-y-4">
            <li>
              <button
                onClick={() => setSupportActive('contact')}
                className="text-sm font-semibold text-slate-500 hover:text-[#0f172a] transition-all duration-200 flex items-center gap-2 group cursor-pointer text-left border-0 bg-transparent p-0"
              >
                <span className="text-[10px] text-slate-300 group-hover:text-emerald-500">▶</span>
                <span className="border-b border-transparent group-hover:border-[#0f172a]/20 pb-0.5">
                  Contact Us
                </span>
              </button>
            </li>
            <li className="pt-2">
              <div className="flex items-center gap-2.5 bg-emerald-50/50 border border-emerald-100/80 rounded-2xl px-4 py-2.5 w-fit shadow-sm">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-xs font-bold text-emerald-800 tracking-wide uppercase">
                  System Status: Normal
                </span>
              </div>
            </li>
          </ul>
        </div>
      </div>

      {/* Spacing divider & bottom meta bar */}
      <div className="mt-12 pt-8 border-t border-slate-200/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-bold text-slate-400">
        <div>
          <p>© {new Date().getFullYear()} <strong className="text-slate-600 font-extrabold uppercase tracking-tight">TOOLEXYMINING LTD</strong>. All rights reserved.</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="hover:text-slate-600 cursor-pointer transition-colors">Security Audit</span>
          <span className="text-slate-300">|</span>
          <span className="hover:text-slate-600 cursor-pointer transition-colors font-mono">Server Node V4.0.2</span>
        </div>
      </div>

      {/* Interactive Legal Document Modal */}
      <AnimatePresence>
        {activeDocId && currentDoc && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveDocId(null)}
              className="absolute inset-0 bg-[#0b1120]/80 backdrop-blur-md cursor-pointer"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              transition={{ type: 'spring', duration: 0.5 }}
              className="relative w-full max-w-4xl max-h-[85vh] bg-white rounded-[32px] shadow-2xl overflow-hidden flex flex-col border border-slate-100 text-left font-rounded"
            >
              {/* Header */}
              <div className="p-6 md:p-8 bg-[#f8fafc] border-b border-slate-100 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase text-emerald-600 tracking-wider bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                      Toolexymining Document
                    </span>
                    <span className="text-xs text-slate-400 font-bold">•</span>
                    <span className="text-xs text-slate-400 font-bold">V4.0.2 Protocol Approved</span>
                  </div>
                  <h2 className="text-xl md:text-2xl font-black text-[#0f172a] select-text">
                    {currentDoc.title}
                  </h2>
                  <p className="text-xs text-slate-500 font-semibold select-text">
                    {currentDoc.subtitle}
                  </p>
                </div>

                <button
                  onClick={() => setActiveDocId(null)}
                  className="p-2 bg-white hover:bg-slate-100 text-slate-400 hover:text-slate-700 rounded-full border border-slate-100 transition-colors cursor-pointer shadow-sm"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body featuring document view */}
              <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
                {/* Doc Navigation Switcher */}
                <div className="hidden md:block w-72 bg-slate-50 border-r border-slate-100 p-4 shrink-0 overflow-y-auto">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-4 px-2">Table of Contents</span>
                  <div className="space-y-1">
                    {legalDocs.map((doc) => {
                      const Icon = doc.icon;
                      const isActive = doc.id === activeDocId;
                      return (
                        <button
                          key={doc.id}
                          onClick={() => setActiveDocId(doc.id)}
                          className={`w-full flex items-center justify-between p-3 rounded-2xl text-xs font-extrabold text-left transition-all cursor-pointer border-0 ${
                            isActive
                              ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                              : 'hover:bg-slate-100 text-slate-600 hover:text-[#0f172a] bg-transparent'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                            <span>{doc.title}</span>
                          </div>
                          <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isActive ? 'translate-x-0.5 opacity-100' : 'opacity-0'}`} />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 md:p-8 select-text text-slate-600">
                  {currentDoc.content}
                </div>
              </div>

              {/* Mobile scroll indicator switcher */}
              <div className="md:hidden flex items-center gap-1.5 p-3.5 bg-slate-50 border-t border-slate-100 overflow-x-auto shrink-0 scrollbar-none">
                {legalDocs.map((doc) => {
                  const isActive = doc.id === activeDocId;
                  return (
                    <button
                      key={doc.id}
                      onClick={() => setActiveDocId(doc.id)}
                      className={`px-3 py-1.5 rounded-xl text-[10px] font-black whitespace-nowrap select-none shrink-0 cursor-pointer border-0 ${
                        isActive
                          ? 'bg-emerald-500 text-white shadow-sm'
                          : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-100/80'
                      }`}
                    >
                      {doc.title}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. Interactive Contact Us Direct Email Modal */}
      <AnimatePresence>
        {supportActive === 'contact' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSupportActive(null)}
              className="absolute inset-0 bg-[#060814]/90 backdrop-blur-md cursor-pointer"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              transition={{ type: 'spring', duration: 0.5 }}
              className="relative w-full max-w-2xl bg-[#0c1122] rounded-[32px] shadow-2xl overflow-hidden flex flex-col border border-slate-800 text-left font-rounded text-slate-100"
            >
              {/* Header */}
              <div className="p-6 md:p-8 bg-[#090d1b] border-b border-slate-800/80 flex items-start justify-between gap-4 shrink-0">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase text-[#e11d48] tracking-wider bg-rose-950/40 px-2 py-0.5 rounded-md border border-rose-900/40">
                      SECURE SMTP DISPATCH
                    </span>
                    <span className="text-xs text-slate-600 font-bold">•</span>
                    <span className="text-xs text-slate-400 font-bold">Priority Delivery</span>
                  </div>
                  <h2 className="text-xl md:text-2xl font-black text-white flex items-center gap-2 select-text">
                    <Mail className="w-6 h-6 text-emerald-400" />
                    Mail Support Desk
                  </h2>
                  <p className="text-xs text-slate-400 font-semibold select-text">
                    Transmitting direct, cryptographically sealed help requests to our email: <strong className="text-slate-200">toolifylab@gmail.com</strong>
                  </p>
                </div>

                <button
                  onClick={() => setSupportActive(null)}
                  className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white rounded-full border border-slate-800 transition-colors cursor-pointer shadow-sm shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-6 md:p-8">
                {contactSuccess ? (
                  <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="p-6 bg-emerald-950/40 border border-emerald-900/60 rounded-[24px] text-center space-y-4"
                  >
                    <div className="mx-auto w-12 h-12 bg-emerald-500/10 text-emerald-400 flex items-center justify-center rounded-full">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-base font-extrabold text-[#10b981]">Support Ticket Sent Successfully</h3>
                      <p className="text-xs text-slate-300 font-medium select-text leading-relaxed">
                        {contactSuccess}
                      </p>
                    </div>
                    <div className="pt-2">
                      <button
                        onClick={() => setContactSuccess(null)}
                        className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-black rounded-xl transition-all cursor-pointer text-indigo-300"
                      >
                        Create Another Inquiry
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-5">
                    {contactError && (
                      <div className="p-4 bg-rose-950/40 border border-rose-900/60 rounded-xl text-xs font-bold text-rose-300">
                        {contactError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5col-span-1">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-wider pl-1">Your Full Name</label>
                        <input
                          type="text"
                          required
                          value={contactForm.name}
                          onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                          placeholder="George Smith"
                          className="w-full bg-slate-900 border border-slate-800/80 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-2xl p-3 text-sm text-white outline-none transition-all font-semibold text-left"
                          dir="ltr"
                          style={{ textAlign: 'left', direction: 'ltr' }}
                        />
                      </div>
                      <div className="space-y-1.5 col-span-1">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-wider pl-1">Your Contact Email</label>
                        <input
                          type="email"
                          required
                          value={contactForm.email}
                          onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                          placeholder="george.smith@domain.com"
                          className="w-full bg-slate-900 border border-slate-800/80 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-2xl p-3 text-sm text-white outline-none transition-all font-semibold text-left"
                          dir="ltr"
                          style={{ textAlign: 'left', direction: 'ltr' }}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-wider pl-1">Subject</label>
                      <input
                        type="text"
                        required
                        value={contactForm.subject}
                        onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                        placeholder="Starter Unit withdrawal approval request"
                        className="w-full bg-slate-900 border border-slate-800/80 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-2xl p-3 text-sm text-white outline-none transition-all font-semibold text-left"
                        dir="ltr"
                        style={{ textAlign: 'left', direction: 'ltr' }}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-wider pl-1">Message Description</label>
                      <textarea
                        rows={5}
                        required
                        value={contactForm.message}
                        onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                        placeholder="Describe your mining inquiry or withdrawal status with complete protocol details, providing wallet receipt coordinates if necessary..."
                        className="w-full bg-slate-900 border border-slate-800/80 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-2xl p-3 text-sm text-white outline-none transition-all font-semibold resize-none leading-relaxed text-left"
                        dir="ltr"
                        style={{ textAlign: 'left', direction: 'ltr' }}
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={contactLoading}
                        className="w-full p-4 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-black rounded-2xl shadow-lg hover:shadow-emerald-500/20 transition-all font-rounded text-sm uppercase tracking-wider cursor-pointer border-0 flex items-center justify-center gap-2"
                      >
                        {contactLoading ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            Transmitting Secure Message...
                          </>
                        ) : (
                          <>
                            <Mail className="w-4 h-4" />
                            Dispatch Direct Email to toolifylab@gmail.com
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </footer>
  );
}
