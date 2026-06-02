/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Calendar, Clock, AlertTriangle, CheckCircle, Info, HelpCircle } from 'lucide-react';
import { Socio, Clase, Reserva } from '../../types';

interface ClasesViewProps {
  socio: Socio;
  clases: Clase[];
  onReservar: (claseId: string) => Promise<void>;
  onCancelar: (claseId: string) => Promise<void>;
}

export default function ClasesView({ socio, clases, onReservar, onCancelar }: ClasesViewProps) {
  const [selectedFecha, setSelectedFecha] = useState('2026-06-02'); // Defaults to June 02 (Tuesday)
  const [cargandoClaseId, setCargandoClaseId] = useState<string | null>(null);

  // Available days for horizontal calendar week
  const diasSemana = [
    { label: 'LUN', diaNum: '01', fechaCompleta: '2026-06-01' },
    { label: 'MAR', diaNum: '02', fechaCompleta: '2026-06-02' },
    { label: 'MIÉ', diaNum: '03', fechaCompleta: '2026-06-03' },
    { label: 'JUE', diaNum: '04', fechaCompleta: '2026-06-04' },
    { label: 'VIE', diaNum: '05', fechaCompleta: '2026-06-05' },
    { label: 'SÁB', diaNum: '06', fechaCompleta: '2026-06-06' },
  ];

  // Filter clases for selected calendar date
  const filteredClases = clases.filter(c => c.fecha === selectedFecha);

  const handleReservar = async (claseId: string) => {
    setCargandoClaseId(claseId);
    try {
      await onReservar(claseId);
      // Nice microalert
      setTimeout(() => {
        alert('¡Clase reservada con éxito! Nos vemos en el box.');
      }, 100);
    } catch (e: any) {
      alert(e.message || 'Error al reservar clase, por favor intenta nuevamente.');
    } finally {
      setCargandoClaseId(null);
    }
  };

  const handleCancelar = async (claseId: string) => {
    setCargandoClaseId(claseId);
    try {
      await onCancelar(claseId);
      setTimeout(() => {
        alert('Reserva cancelada con éxito.');
      }, 100);
    } catch (e: any) {
      alert(e.message || 'Error al cancelar la reserva.');
    } finally {
      setCargandoClaseId(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in animate-duration-300">
      {/* Weekly Date Selector */}
      <section>
        <div className="flex justify-between items-end mb-2">
          <h2 className="font-headline-lg text-2xl font-bold text-white uppercase">
            {selectedFecha.split('-')[1] === '06' ? 'Junio' : 'Mayo'}
          </h2>
          <span className="text-xs font-bold text-[#D4FF00] font-mono tracking-widest uppercase mb-1">
            SEMANA 23
          </span>
        </div>
        
        {/* Scrollable calendar strips */}
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none custom-scrollbar">
          {diasSemana.map((dia) => {
            const isActive = selectedFecha === dia.fechaCompleta;
            return (
              <button
                key={dia.fechaCompleta}
                onClick={() => setSelectedFecha(dia.fechaCompleta)}
                className={`flex-shrink-0 w-14 h-20 rounded-sm border flex flex-col items-center justify-center transition-all cursor-pointer active:scale-95 ${
                  isActive
                    ? 'bg-[#D4FF00] border-[#D4FF00] text-black'
                    : 'bg-slate-900/50 border-slate-800 text-[#e2e2e2] hover:bg-slate-900'
                }`}
              >
                <span className={`text-[10px] font-bold font-mono tracking-wider ${isActive ? 'text-black' : 'text-slate-400'}`}>
                  {dia.label}
                </span>
                <span className={`text-xl font-extrabold font-headline-md mt-1 ${isActive ? 'text-black' : 'text-white'}`}>
                  {dia.diaNum}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Classes List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-headline-md text-lg font-bold text-white uppercase tracking-tight">
            Clases Disponibles
          </h3>
          <span className="text-xs font-mono text-slate-400">
            {filteredClases.length} {filteredClases.length === 1 ? 'sesión' : 'sesiones'}
          </span>
        </div>

        <div className="space-y-4">
          {filteredClases.length > 0 ? (
            filteredClases.map((clase: Clase) => {
              const isReserved = clase.reservadosUids?.includes(socio.userId);
              const isFull = clase.plazasReservadas >= clase.plazasTotales;
              
              // Define distinct styling based on Class Typology
              const badgeBg = clase.tipo === 'CrossFit' 
                ? 'bg-[#D4FF00]/10 text-[#D4FF00] border-[#D4FF00]/20' 
                : 'bg-[#e4e2e1]/10 text-gray-300 border-[#e4e2e1]/20';

              return (
                <div
                  key={clase.id}
                  className="bg-slate-900/50 border border-slate-800 p-5 rounded-sm space-y-4 relative overflow-hidden group shadow-[0_4px_15px_rgba(0,0,0,0.1)] hover:border-[#D4FF00]/50 transition-all"
                >
                  {/* Subtle Glow behind main actions */}
                  {isReserved && (
                    <div className="absolute top-0 right-0 w-32 h-32 bg-[radial-gradient(circle_at_center,rgba(212,255,0,0.1)_0%,transparent_70%)] pointer-events-none" />
                  )}

                  <div className="flex justify-between items-start">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`border text-[9px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-wider font-mono ${badgeBg}`}>
                          {clase.tipo}
                        </span>
                        <span className="text-xs text-gray-400 font-mono flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" /> {clase.horaInicio} - {clase.horaFin}
                        </span>
                      </div>
                      <h4 className="font-headline-md text-lg font-extrabold text-white">
                        {clase.titulo}
                      </h4>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-bold text-slate-400 font-mono block uppercase">
                        Plazas
                      </span>
                      <span className={`text-xl font-extrabold font-headline-md ${isFull ? 'text-red-400' : 'text-white'}`}>
                        {clase.plazasReservadas}/{clase.plazasTotales}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-800/55 pt-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full border border-slate-800 overflow-hidden bg-gray-900 shadow">
                        <img
                          alt={clase.coachNombre}
                          className="w-full h-full object-cover"
                          src={clase.coachAvatar}
                        />
                      </div>
                      <div>
                        <p className="text-[10px] font-mono text-slate-400 uppercase">Coach</p>
                        <p className="text-sm font-bold text-white">{clase.coachNombre}</p>
                      </div>
                    </div>

                    {isReserved ? (
                      <button
                        onClick={() => handleCancelar(clase.id)}
                        disabled={cargandoClaseId === clase.id}
                        className="bg-[#D4FF00]/10 border border-[#D4FF00]/30 hover:bg-[#D4FF00]/20 text-[#D4FF00] text-xs font-bold px-5 py-2.5 rounded-sm transition-all active:scale-95 duration-150"
                      >
                        {cargandoClaseId === clase.id ? 'Cargando...' : 'CANCELAR'}
                      </button>
                    ) : isFull ? (
                      <button
                        disabled
                        className="border border-slate-800 text-gray-500 font-bold text-xs px-5 py-2.5 rounded-sm cursor-not-allowed uppercase"
                      >
                        LLENO
                      </button>
                    ) : (
                      <button
                        onClick={() => handleReservar(clase.id)}
                        disabled={cargandoClaseId === clase.id}
                        className="bg-[#D4FF00] text-black font-bold text-xs px-5 py-2.5 rounded-sm hover:opacity-90 transition-all shadow-[0_0_10px_rgba(212,255,0,0.2)] active:scale-95 duration-150"
                      >
                        {cargandoClaseId === clase.id ? 'Cargando...' : 'RESERVAR'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-10 bg-slate-900/40 rounded-sm border border-dashed border-slate-800 text-gray-500">
              <Calendar className="w-10 h-10 mx-auto opacity-30 mb-2" />
              <p className="text-sm">No hay clases disponibles programadas para este día.</p>
              <p className="text-xs text-slate-400 mt-1">¡Intenta seleccionando otra fecha de la barra superior!</p>
            </div>
          )}
        </div>
      </section>

      {/* Information / Disclaimer Box */}
      <section className="bg-slate-900/50 p-4 rounded-sm border-l-4 border-[#D4FF00] flex gap-3 text-sm">
        <Info className="w-5 h-5 text-[#D4FF00] flex-shrink-0 mt-0.5" />
        <p className="text-xs text-slate-400 font-body-md leading-relaxed">
          Recuerda cancelar tu plaza con al menos <strong>2 horas de antelación</strong> para no perder tu crédito semanal y permitir que otros atletas puedan entrenar.
        </p>
      </section>
    </div>
  );
}
