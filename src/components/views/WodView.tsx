/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Play, Flame, Save, Check, Award, Lightbulb, Dumbbell, Sparkles } from 'lucide-react';
import { Socio, WOD } from '../../types';

interface WodViewProps {
  socio: Socio;
  wod: WOD;
  onSaveMarca: (resultado: string, notas: string) => Promise<void>;
}

export default function WodView({ socio, wod, onSaveMarca }: WodViewProps) {
  const [resultado, setResultado] = useState('');
  const [notas, setNotas] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [guardadoExito, setGuardadoExito] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resultado.trim()) {
      alert('Por favor, introduce tu resultado antes de guardar.');
      return;
    }

    setGuardando(true);
    try {
      await onSaveMarca(resultado, notas);
      setGuardadoExito(true);
      setResultado('');
      setNotas('');
      setTimeout(() => {
        setGuardadoExito(false);
      }, 3000);
    } catch {
      alert('Error en la base de datos al guardar tu entrenamiento.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in animate-duration-300">
      
      {/* Hero Header Section */}
      <section className="relative h-[250px] w-full overflow-hidden rounded-sm border border-slate-800">
        <img
          className="w-full h-full object-cover brightness-[0.3]"
          alt="Athlete performing lift"
          src={wod.skill.videoThumb}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/30 to-transparent"></div>
        <div className="absolute inset-0 flex flex-col justify-end p-5">
          <span className="text-xs font-mono font-bold text-[#D4FF00] tracking-widest block mb-1">
            MARTES, 02 DE JUNIO
          </span>
          <h2 className="font-headline-xl text-3xl font-extrabold text-white leading-none font-headline-xl">
            {wod.titulo}
          </h2>
          <div className="flex gap-2 mt-4 flex-wrap">
            <span className="bg-[#0A0A0A] px-3 py-1 font-mono text-[10px] uppercase font-bold border border-slate-800 text-gray-300">
              {wod.tipo}
            </span>
            <span className="bg-[#0A0A0A] px-3 py-1 font-mono text-[10px] uppercase font-bold border border-slate-800 text-[#D4FF00]">
              {wod.modo}
            </span>
          </div>
        </div>
      </section>

      {/* WOD Structure Parts */}
      <div className="space-y-8">
        
        {/* Section: Warm Up */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-1 h-6 bg-[#D4FF00]" />
            <h3 className="font-headline-md text-base font-bold text-white uppercase tracking-wider">
              Calentamiento
            </h3>
          </div>
          <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-sm">
            <p className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wide mb-3">
              {wod.calentamiento.rounds}
            </p>
            <ul className="divide-y divide-slate-800/40">
              {wod.calentamiento.ejercicios.map((ex, i) => (
                <li key={i} className="flex justify-between items-center py-3 text-xs">
                  <span className="text-white font-medium">{ex.nombre}</span>
                  <span className="text-slate-400 font-mono text-xs uppercase">{ex.icon}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Section: Skill Snatch */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-1 h-6 bg-[#D4FF00]" />
            <h3 className="font-headline-md text-base font-bold text-white uppercase tracking-wider">
              {wod.skill.subtitulo}
            </h3>
          </div>
          <div className="bg-slate-900/50 border border-slate-800 rounded-sm overflow-hidden group">
            {/* Visual Media with Play Hook */}
            <div className="relative h-44 cursor-pointer" onClick={() => alert('Abriendo vídeo explicativo de la técnica...')}>
              <img
                className="w-full h-full object-cover brightness-[0.6] group-hover:scale-105 transition-transform duration-500"
                alt="Snatch technique preview"
                src="https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=500&auto=format&fit=crop&q=60"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="bg-[#D4FF00]/15 hover:bg-[#D4FF00]/25 backdrop-blur-sm p-4 rounded-full border border-[#D4FF00]/40 transition-colors shadow-lg">
                  <Play className="w-6 h-6 text-[#D4FF00] fill-[#D4FF00]" />
                </div>
              </div>
            </div>
            <div className="p-4">
              <h4 className="font-headline-md text-sm font-bold text-[#D4FF00] uppercase tracking-wide">
                {wod.skill.titulo}
              </h4>
              <p className="text-xs text-slate-400 font-body-md mt-2 leading-relaxed">
                {wod.skill.descripcion}
              </p>
            </div>
          </div>
        </section>

        {/* Section: Main WOD */}
        <section className="space-y-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className="w-1 h-6 bg-[#D4FF00]" />
              <h3 className="font-headline-md text-base font-bold text-white uppercase tracking-wider">
                WOD: {wod.tipo}
              </h3>
            </div>
            <span className="text-[10px] font-bold font-mono text-[#D4FF00] border border-[#D4FF00]/30 px-2.5 py-1 uppercase rounded-sm tracking-wider">
              {wod.rxDetalle}
            </span>
          </div>

          <div className="bg-slate-900/40 p-5 rounded-sm border-l-4 border-[#D4FF00] border-y border-r border-slate-800/40">
            <ul className="space-y-4">
              {wod.wodDetalles.map((ex, i) => (
                <li key={i} className="flex items-center gap-4">
                  <span className="font-headline-md text-2xl font-extrabold text-[#D4FF00] font-mono w-8 text-center">
                    {ex.reps}
                  </span>
                  <span className="text-sm font-bold text-white uppercase tracking-wide">
                    {ex.nombre}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Section: Results submission */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-1 h-6 bg-[#D4FF00]" />
            <h3 className="font-headline-md text-base font-bold text-white uppercase tracking-wider">
              Tus Marcas
            </h3>
          </div>

          <form onSubmit={handleSubmit} className="bg-slate-900/50 border border-slate-800 p-5 rounded-sm space-y-5 shadow-lg">
            {guardadoExito && (
              <div className="p-3 bg-[#D4FF00]/10 border border-[#D4FF00]/20 text-[#D4FF00] text-xs font-mono rounded-sm flex items-center gap-2">
                <Check className="w-4.5 h-4.5 text-[#D4FF00] flex-shrink-0" />
                <span>¡Entrenamiento guardado con éxito! Se ha añadido a tu perfil e historial.</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold font-mono text-slate-400 uppercase tracking-wider">
                RESULTADO (RONDAS + REPS)
              </label>
              <input
                required
                type="text"
                value={resultado}
                onChange={(e) => setResultado(e.target.value)}
                placeholder="Ej: 8 rondas + 12 reps"
                className="w-full bg-[#0A0A0A] border border-slate-800 focus:border-[#D4FF00] text-sm py-3 px-4 rounded-sm text-white font-mono focus:outline-none focus:ring-1 focus:ring-[#D4FF00] transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold font-mono text-slate-400 uppercase tracking-wider">
                NOTAS DEL ENTRENAMIENTO
              </label>
              <textarea
                rows={3}
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                placeholder="¿Cómo te has sentido? Estrategia, pesos empleados, etc."
                className="w-full bg-[#0A0A0A] border border-slate-800 focus:border-[#D4FF00] text-sm py-3 px-4 rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#D4FF00] transition-colors resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={guardando}
              className="w-full bg-[#D4FF00] text-black font-headline-md font-bold text-xs py-3.5 rounded-sm hover:opacity-95 transition-all shadow-[0_0_15px_rgba(212,255,0,0.15)] active:scale-95 duration-150 uppercase"
            >
              {guardando ? 'Guardando...' : 'GUARDAR ENTRENAMIENTO'}
            </button>
          </form>
        </section>

      </div>
    </div>
  );
}
