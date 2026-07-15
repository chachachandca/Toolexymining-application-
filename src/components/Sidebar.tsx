/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LayoutGrid, Cpu, Activity, Settings, LogOut, Shield } from 'lucide-react';

interface SidebarProps {
  isAdmin?: boolean;
}

export default function Sidebar({ isAdmin }: SidebarProps) {
  const items = isAdmin ? [
    { icon: Shield, active: true },
    { icon: Activity, active: false },
    { icon: Settings, active: false },
  ] : [
    { icon: LayoutGrid, active: true },
    { icon: Cpu, active: false },
    { icon: Activity, active: false },
    { icon: Settings, active: false },
  ];

  return (
    <aside className="fixed bottom-0 md:relative md:flex w-full md:w-[85px] h-[70px] md:h-screen bg-[#060912] border-t md:border-t-0 md:border-r border-border-glass flex md:flex-col items-center justify-around md:justify-start md:py-8 z-50">
      <div className="flex md:flex-col gap-8 md:gap-10">
        {items.map((item, idx) => (
          <item.icon 
            key={idx} 
            className={`cursor-pointer transition-colors w-6 h-6 ${item.active ? 'text-emerald-accent' : 'text-text-muted hover:text-emerald-accent'}`} 
          />
        ))}
      </div>
      <button 
        onClick={() => window.location.reload()}
        className="md:mt-auto text-text-muted hover:text-red-400 transition-colors"
      >
        <LogOut className="w-6 h-6" />
      </button>
    </aside>
  );
}
