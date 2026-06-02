/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Bolt, Bell, Search, LogOut } from 'lucide-react';
import { Socio } from '../types';

interface HeaderProps {
  socio: Socio | null;
  onLogout: () => void;
}

export default function Header({ socio, onLogout }: HeaderProps) {
  return (
    <header className="w-full sticky top-0 z-[60] bg-[#0A0A0A] border-b border-slate-800 flex justify-between items-center px-5 py-3">
      <div className="flex items-center gap-1">
        <Bolt className="w-6 h-6 text-[#D4FF00] animate-pulse" />
        <h1 className="font-headline-lg-mobile text-xl font-extrabold text-[#D4FF00] tracking-tighter uppercase font-headline-md">
          AIENERGY
        </h1>
      </div>
      
      <div className="flex items-center gap-4">
        {socio && (
          <span className="text-xs text-slate-400 font-mono hidden sm:inline">
            Socio: {socio.nombre}
          </span>
        )}
        <button 
          title="Notificaciones"
          className="text-slate-400 hover:text-[#D4FF00] transition-colors p-1"
        >
          <Bell className="w-5 h-5" />
        </button>
        {socio && (
          <button 
            onClick={onLogout}
            title="Cerrar sesión"
            className="text-red-400 hover:text-red-500 hover:bg-red-500/10 transition-all p-1.5 rounded-sm border border-transparent hover:border-red-500/20 active:scale-95"
          >
            <LogOut className="w-4 h-4" />
          </button>
        )}
      </div>
    </header>
  );
}
