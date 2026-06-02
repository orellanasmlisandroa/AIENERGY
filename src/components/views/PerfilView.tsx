/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Dumbbell, Clock, Rocket, Flame, Medal, Award, Eye, Edit2, Pencil, CalendarCheck, ShieldAlert, Sparkles, Check, X } from 'lucide-react';
import { Socio } from '../../types';

interface PerfilViewProps {
  socio: Socio;
  onUpdateSocio: (updated: Socio) => Promise<void>;
  onTabChange: (tab: string) => void;
}

export default function PerfilView({ socio, onUpdateSocio, onTabChange }: PerfilViewProps) {
  const [editing, setEditing] = useState(false);
  const [nombre, setNombre] = useState(socio.nombre);
  const [tipoCrossfitter, setTipoCrossfitter] = useState(socio.tipoCrossfitter);
  const [nivel, setNivel] = useState(socio.nivel);
  const [guardando, setGuardando] = useState(false);

  // Benchmarks / RMs edit state
  const [editingPr, setEditingPr] = useState<string | null>(null);
  const [prValue, setPrValue] = useState('');

  const handleUpdateProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    try {
      const updated: Socio = {
        ...socio,
        nombre,
        tipoCrossfitter,
        nivel: Number(nivel)
      };
      await onUpdateSocio(updated);
      setEditing(false);
    } catch {
      alert('Error guardando los cambios de perfil.');
    } finally {
      setGuardando(false);
    }
  };

  const handlePrClick = (prKey: string, currentValue: string) => {
    setEditingPr(prKey);
    setPrValue(currentValue);
  };

  const handleSavePr = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPr) return;
    setGuardando(true);
    try {
      const prs = { ...socio.prs, [editingPr]: prValue };
      const updated: Socio = { ...socio, prs };
      await onUpdateSocio(updated);
      setEditingPr(null);
    } catch {
      alert('Error actualizando récord personal en el servidor.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in animate-duration-300">
      
      {/* Profile Header Center */}
      <section className="flex flex-col items-center text-center">
        <div className="relative mb-3">
          <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#D4FF00] p-1 shadow-[0_0_15px_rgba(212,255,0,0.15)] bg-slate-950">
            <img
              alt="Athlete Profile Avatar"
              className="w-full h-full rounded-full object-cover"
              src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=120&auto=format&fit=crop&q=80"
            />
          </div>
          <button 
            onClick={() => setEditing(!editing)}
            className="absolute bottom-0 right-0 bg-[#D4FF00] text-black p-1.5 rounded-full shadow-lg border-2 border-slate-950 active:scale-90 transition-transform cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
        </div>

        {!editing ? (
          <>
            <h1 className="font-headline-md text-xl font-bold text-white uppercase tracking-tight">
              {socio.nombre}
            </h1>
            <p className="text-[10px] uppercase font-mono text-slate-400 font-bold tracking-widest mt-1">
              Nivel {socio.nivel} • {socio.tipoCrossfitter}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setEditing(true)}
                className="mt-4 px-5 py-2 border border-slate-800 hover:border-[#D4FF00] text-[#D4FF00] font-bold text-[10px] rounded-sm uppercase tracking-wider transition-all active:scale-95 duration-100"
              >
                Editar Perfil
              </button>
              <button
                onClick={() => onTabChange('cuota')}
                className="mt-4 px-5 py-2 bg-[#D4FF00]/10 border border-[#D4FF00]/20 hover:bg-[#D4FF00]/20 text-[#D4FF00] font-bold text-[10px] rounded-sm uppercase tracking-wider transition-all active:scale-95 duration-100"
              >
                Mi Cuota
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={handleUpdateProfileSubmit} className="w-full max-w-sm mt-3 bg-slate-900/50 border border-slate-800 p-5 rounded-sm text-left space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono border-b border-slate-850 pb-2">Modificar Perfil</h3>
            
            <div className="space-y-1.5">
              <label className="block text-[10px] font-mono font-bold text-slate-400">Nombre</label>
              <input
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full bg-[#0A0A0A] border border-slate-800 focus:border-[#D4FF00] text-xs p-2.5 rounded-sm text-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-mono font-bold text-slate-400">Categoría</label>
              <select
                value={tipoCrossfitter}
                onChange={(e) => setTipoCrossfitter(e.target.value)}
                className="w-full bg-[#0A0A0A] border border-slate-800 focus:border-[#D4FF00] text-xs p-2.5 rounded-sm text-white focus:outline-none placeholder-slate-700 font-sans"
              >
                <option value="Crossfitter Pro">Crossfitter Pro (RX)</option>
                <option value="Escalado">Escalado (SC)</option>
                <option value="Novato / Beginners">Beginners</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-mono font-bold text-slate-400">Nivel</label>
              <input
                type="number"
                value={nivel}
                onChange={(e) => setNivel(Number(e.target.value))}
                className="w-full bg-[#0A0A0A] border border-slate-800 focus:border-[#D4FF00] text-xs p-2.5 rounded-sm text-white focus:outline-none"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="flex-1 border border-slate-800 text-white text-xs py-2 rounded-sm font-bold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardando}
                className="flex-1 bg-[#D4FF00] text-black text-xs py-2 rounded-sm font-bold hover:opacity-95"
              >
                {guardando ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Monthly Attendance Chart */}
      <section className="bg-slate-900/50 border border-slate-800 rounded-sm p-4 shadow-sm">
        <div className="flex justify-between items-center mb-5">
          <h2 className="font-headline-md text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <CalendarCheck className="w-4 h-4 text-[#D4FF00]" /> Asistencia
          </h2>
          <span className="text-[10px] font-bold text-[#D4FF00] bg-[#D4FF00]/10 border border-[#D4FF00]/20 px-2.5 py-0.5 rounded-sm font-mono">
            Este Mes: 18 Días
          </span>
        </div>

        {/* Dynamic bar charts */}
        <div className="flex items-end justify-between h-28 gap-3 px-2">
          {socio.asistencia.map((score, idx) => {
            const isHigh = score >= 50;
            return (
              <div key={idx} className="flex flex-col items-center flex-1">
                <div 
                  style={{ height: `${score}%` }}
                  title={`Asistencia Semana S${idx + 1}: ${score}%`}
                  className={`w-full rounded-t-sm transition-all duration-700 min-h-[10%] ${
                    isHigh ? 'bg-[#D4FF00]' : 'bg-slate-800'
                  }`}
                />
                <span className="text-[10px] font-bold font-mono text-slate-400 mt-2">
                  S{idx + 1}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Personal Records Grid */}
      <section className="space-y-4">
        <h2 className="font-headline-md text-base font-bold text-white uppercase tracking-tight">
          Récords Personales (PRs)
        </h2>

        <div className="grid grid-cols-2 gap-4">
          {/* PR Card: Back Squat */}
          <div 
            onClick={() => handlePrClick('backSquat', socio.prs?.backSquat || '145 KG')}
            className="bg-slate-900/50 border border-slate-800 hover:border-[#D4FF00]/50 transition-all p-4 rounded-sm flex flex-col items-start gap-1 justify-between min-h-[110px] cursor-pointer"
          >
            <Dumbbell className="w-5 h-5 text-[#D4FF00]" />
            <div className="mt-1">
              <span className="text-[9px] font-bold font-mono text-slate-400 uppercase">Back Squat</span>
              <p className="text-slate-200 font-semibold text-lg font-mono">
                {socio.prs?.backSquat || '145 KG'}
              </p>
            </div>
          </div>

          {/* PR Card: Fran WOD */}
          <div 
            onClick={() => handlePrClick('franWod', socio.prs?.franWod || '3:42 MIN')}
            className="bg-slate-900/50 border border-slate-800 hover:border-[#D4FF00]/50 transition-all p-4 rounded-sm flex flex-col items-start gap-1 justify-between min-h-[110px] cursor-pointer"
          >
            <Clock className="w-5 h-5 text-[#D4FF00]" />
            <div className="mt-1">
              <span className="text-[9px] font-bold font-mono text-slate-400 uppercase">Fran WOD</span>
              <p className="text-slate-200 font-semibold text-lg font-mono">
                {socio.prs?.franWod || '3:42 MIN'}
              </p>
            </div>
          </div>

          {/* PR Card: Clean & Jerk */}
          <div 
            onClick={() => handlePrClick('cleanJerk', socio.prs?.cleanJerk || '110 KG')}
            className="bg-slate-900/50 border border-slate-800 hover:border-[#D4FF00]/50 transition-all p-4 rounded-sm flex flex-col items-start gap-1 justify-between min-h-[110px] cursor-pointer"
          >
            <Rocket className="w-5 h-5 text-[#D4FF00]" />
            <div className="mt-1">
              <span className="text-[9px] font-bold font-mono text-slate-400 uppercase">Clean & Jerk</span>
              <p className="text-slate-200 font-semibold text-lg font-mono">
                {socio.prs?.cleanJerk || '110 KG'}
              </p>
            </div>
          </div>

          {/* PR Card: 5K Run */}
          <div 
            onClick={() => handlePrClick('run5k', socio.prs?.run5k || '21:15 MIN')}
            className="bg-slate-900/50 border border-slate-800 hover:border-[#D4FF00]/50 transition-all p-4 rounded-sm flex flex-col items-start gap-1 justify-between min-h-[110px] cursor-pointer"
          >
            <Flame className="w-5 h-5 text-[#D4FF00]" />
            <div className="mt-1">
              <span className="text-[9px] font-bold font-mono text-slate-400 uppercase">5K Run</span>
              <p className="text-slate-200 font-semibold text-lg font-mono">
                {socio.prs?.run5k || '21:15 MIN'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Unlocked Achievements */}
      <section className="space-y-4">
        <div className="flex justify-between items-center bg-slate-900/20 p-1 border-b border-slate-800/40">
          <h2 className="font-headline-md text-base font-bold text-white uppercase tracking-tight">
            Logros Unlocked
          </h2>
          <span className="text-xs font-mono text-slate-400 font-bold">
            12 / 24
          </span>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-none custom-scrollbar">
          {/* Badge 1: BEAST MODE */}
          <div className="flex-shrink-0 w-24 flex flex-col items-center gap-1.5 text-center select-none">
            <div className="w-16 h-16 rounded-full bg-[#0A0A0A] border border-[#D4FF00] flex items-center justify-center text-[#D4FF00] shadow-[0_0_10px_rgba(212,255,0,0.12)]">
              <Medal className="w-8 h-8" />
            </div>
            <span className="text-[10px] font-bold font-mono tracking-wider text-white uppercase leading-tight">BEAST MODE</span>
          </div>

          {/* Badge 2: EARLY BIRD */}
          <div className="flex-shrink-0 w-24 flex flex-col items-center gap-1.5 text-center select-none">
            <div className="w-16 h-16 rounded-full bg-[#0A0A0A] border border-[#D4FF00] flex items-center justify-center text-[#D4FF00] shadow-[0_0_10px_rgba(212,255,0,0.12)]">
              <Award className="w-8 h-8" />
            </div>
            <span className="text-[10px] font-bold font-mono tracking-wider text-white uppercase leading-tight">EARLY BIRD</span>
          </div>

          {/* Badge 3: 100 SESSIONS (LOCKED) */}
          <div className="flex-shrink-0 w-24 flex flex-col items-center gap-1.5 text-center opacity-40 select-none grayscale cursor-not-allowed">
            <div className="w-16 h-16 rounded-full bg-[#0A0A0A] border border-slate-800 flex items-center justify-center text-slate-400">
              <Flame className="w-8 h-8" />
            </div>
            <span className="text-[10px] font-bold font-mono tracking-wider text-slate-400 uppercase leading-tight">100 SESS.</span>
          </div>

          {/* Badge 4: RX MASTER */}
          <div className="flex-shrink-0 w-24 flex flex-col items-center gap-1.5 text-center select-none">
            <div className="w-16 h-16 rounded-full bg-[#0A0A0A] border border-[#D4FF00] flex items-center justify-center text-[#D4FF00] shadow-[0_0_10px_rgba(212,255,0,0.12)]">
              <Sparkles className="w-8 h-8" />
            </div>
            <span className="text-[10px] font-bold font-mono tracking-wider text-white uppercase leading-tight">RX MASTER</span>
          </div>
        </div>
      </section>

      {/* PR RECORD EDIT POPUP MODAL */}
      {editingPr && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-[100] animate-fade-in animate-duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-sm max-w-xs w-full p-6 text-left relative space-y-4">
            <button
               onClick={() => setEditingPr(null)}
               className="absolute top-4 right-4 text-gray-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-headline-md text-base font-bold text-white uppercase tracking-wide">
              Actualizar Récord
            </h3>
            <p className="text-xs text-gray-400">Introduce tu nueva repetición máxima en el box.</p>

            <form onSubmit={handleSavePr} className="space-y-4">
              <input
                required
                type="text"
                value={prValue}
                onChange={(e) => setPrValue(e.target.value)}
                placeholder="Ej. 150 KG o 3:12 MIN"
                className="w-full bg-[#0A0A0A] border border-slate-800 focus:border-[#D4FF00] text-sm py-3 px-4 rounded-sm text-white font-mono focus:outline-none"
              />

              <button
                type="submit"
                disabled={guardando}
                className="w-full bg-[#D4FF00] text-black font-bold text-xs py-3 rounded-sm hover:opacity-95 transition-all"
              >
                {guardando ? 'Guardando...' : 'GUARDAR RM'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
