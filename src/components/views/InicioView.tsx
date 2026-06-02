/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Calendar, CreditCard, Trophy, Dumbbell, ShieldAlert, CheckCircle2, ChevronRight, Sparkles } from 'lucide-react';
import { Socio, Clase, Reserva } from '../../types';

interface InicioViewProps {
  socio: Socio;
  clases: Clase[];
  reservas: Reserva[];
  onReservar: (claseId: string) => Promise<void>;
  onCancelar: (claseId: string) => Promise<void>;
  onTabChange: (tab: string) => void;
}

export default function InicioView({ socio, clases, reserves = [], onReservar, onCancelar, onTabChange }: any) {
  const [checkinRealizado, setCheckinRealizado] = useState(false);
  const [bookingCargando, setBookingCargando] = useState<string | null>(null);

  // Active user reserves
  const activeReservas = reserves.filter((r: Reserva) => r.status === 'activa');
  const proximaReserva = activeReservas[0];

  // Map user-specific PRs or defaults
  const cleanAndJerkPr = socio.prs?.cleanJerk || '110';
  
  // Format current date matching typical box schedule (June 2, 2026)
  const currentFormattedDate = "Martes, 02 de Junio";

  // Filter clases for "today" (June 02)
  const hoyClases = clases.filter(c => c.fecha === '2026-06-02');

  const handleCheckin = () => {
    setCheckinRealizado(true);
    setTimeout(() => {
      alert(`¡Check-in realizado con éxito! Prepárate para sudar en la clase de las ${proximaReserva?.horaInicio || '09:00'}.`);
    }, 100);
  };

  const handleReservarClick = async (claseId: string) => {
    setBookingCargando(claseId);
    try {
      await onReservar(claseId);
    } catch (e: any) {
      alert(e.message || 'Error al reservar');
    } finally {
      setBookingCargando(null);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in animate-duration-300">
      {/* Greeting Section */}
      <section className="space-y-1">
        <h2 className="font-headline-xl text-3xl font-extrabold tracking-tight text-slate-100">
          ¡Hola, {socio.nombre.split(' ')[0]}!
        </h2>
        <p className="text-base text-slate-400 font-body-md">
          Listo para superar tus límites hoy.
        </p>
      </section>

      {/* Bento Grid Main */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Primary Card: Next Booking */}
        <div className="bg-slate-900/50 border border-slate-800 p-5 rounded-sm flex flex-col justify-between min-h-[180px] relative overflow-hidden group">
          <div className="absolute -right-10 -top-10 opacity-5 group-hover:opacity-10 transition-opacity">
            <Calendar className="w-32 h-32 text-[#D4FF00]" />
          </div>
          <div>
            <span className="inline-block px-2.5 py-1 bg-slate-800 text-[#D4FF00] font-mono text-[10px] font-bold uppercase tracking-wider rounded-sm">
              Próxima Reserva
            </span>
            {proximaReserva ? (
              <h3 className="font-headline-md text-xl font-bold text-white mt-3">
                Clase de {proximaReserva.horaInicio === '09:00' ? 'CrossFit' : 'WOD / Clase'}
              </h3>
            ) : (
              <div className="mt-3">
                <h3 className="font-headline-md text-sm font-bold text-slate-400">
                  No tienes reservas programadas
                </h3>
                <p className="text-xs text-gray-500 mt-1">Busca clases disponibles hoy para entrenar.</p>
              </div>
            )}
          </div>
          <div className="flex items-end justify-between mt-4">
            <div className="flex items-center gap-1.5 text-slate-100">
              <span className="w-1.5 h-1.5 bg-[#D4FF00] rounded-full animate-ping" />
              <span className="font-mono text-sm">
                {proximaReserva ? `${proximaReserva.horaInicio} - ${parseInt(proximaReserva.horaInicio) + 1}:00` : '--:--'}
              </span>
            </div>
            {proximaReserva ? (
              <button
                disabled={checkinRealizado}
                onClick={handleCheckin}
                className={`py-2 px-5 font-bold text-xs uppercase transition-all rounded-sm active:scale-95 duration-150 ${
                  checkinRealizado
                    ? 'bg-slate-800 text-gray-400 cursor-not-allowed'
                    : 'bg-[#D4FF00] text-black hover:opacity-90 shadow-[0_0_10px_rgba(212,255,0,0.3)]'
                }`}
              >
                {checkinRealizado ? 'LISTO' : 'CHECK-IN'}
              </button>
            ) : (
              <button
                onClick={() => onTabChange('clases')}
                className="py-2 px-4 bg-transparent border border-slate-800 hover:border-[#D4FF00] text-xs font-semibold rounded-sm text-[#D4FF00] transition-all flex items-center gap-1"
              >
                Reservar <ChevronRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Secondary Card: Active Plan */}
        <div 
          onClick={() => onTabChange('cuota')}
          className="bg-slate-900/50 border border-slate-800 p-5 rounded-sm flex flex-col justify-between cursor-pointer hover:bg-slate-900 transition-colors group"
        >
          <div className="flex justify-between items-start">
            <CreditCard className="w-5 h-5 text-slate-400 group-hover:text-[#D4FF00] transition-colors" />
            <span className="text-[10px] font-bold text-[#D4FF00] tracking-wider uppercase font-mono">
              ACTIVA
            </span>
          </div>
          <div className="my-3">
            <h4 className="font-headline-md text-lg font-bold text-white">
              Cuota {socio.planId === 'premium' ? 'Premium' : socio.planId === 'unlimited' ? 'Unlimited' : 'Básica'}
            </h4>
          </div>
          <div className="space-y-1">
            <div className="w-full bg-slate-800 h-1.5 rounded-sm overflow-hidden">
              <div className="bg-[#D4FF00] h-full w-[75%]" />
            </div>
            <p className="text-[10px] font-mono text-slate-400">
              Renueva en 13 días
            </p>
          </div>
        </div>

        {/* Quick Action Card: Personal Record */}
        <div className="bg-slate-900/50 border border-slate-800 p-5 rounded-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <Trophy className="w-5 h-5 text-slate-400" />
            <span className="text-[10px] font-bold text-[#D4FF00] font-mono">RM</span>
          </div>
          <div className="my-3">
            <h4 className="font-headline-md text-base font-bold text-white leading-tight">
              Clean & Jerk
            </h4>
            <p className="text-xl font-extrabold text-[#D4FF00] font-mono mt-1">
              PR: {cleanAndJerkPr} KG
            </p>
          </div>
          <button
            onClick={() => onTabChange('perfil')}
            className="text-left text-[11px] font-semibold text-slate-400 flex items-center gap-1 hover:text-[#D4FF00] transition-colors"
          >
            Ver historial <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Today's Classes List */}
      <section className="space-y-4">
        <div className="flex justify-between items-end">
          <h3 className="font-headline-lg-mobile text-xl font-bold text-white uppercase tracking-tight">
            Clases de hoy
          </h3>
          <span className="text-xs font-mono text-slate-400">
            {currentFormattedDate}
          </span>
        </div>

        <div className="space-y-3">
          {hoyClases.length > 0 ? (
            hoyClases.map((clase: Clase) => {
              const isUserReserved = clase.reservadosUids?.includes(socio.userId);
              const isFull = clase.plazasReservadas >= clase.plazasTotales;

              return (
                <div
                  key={clase.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-900/50 rounded-sm border-l-4 transition-all duration-200 ${
                    isUserReserved ? 'border-[#D4FF00] shadow-[0_0_10px_rgba(212,255,0,0.05)]' : 'border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-4 mb-3 sm:mb-0">
                    <div className="text-center min-w-[60px] border-r border-slate-800 pr-4">
                      <p className="font-headline-md text-2xl font-extrabold leading-none text-slate-100">
                        {clase.horaInicio.split(':')[0]}
                      </p>
                      <p className="text-[10px] uppercase font-mono text-slate-400 tracking-widest mt-1">
                        {parseInt(clase.horaInicio) >= 12 ? 'PM' : 'AM'}
                      </p>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 bg-slate-800 text-[#D4FF00] uppercase tracking-wider rounded-sm font-mono">
                          {clase.tipo}
                        </span>
                        <span className="text-xs text-slate-500 font-mono flex items-center gap-1">
                          {clase.horaInicio} - {clase.horaFin}
                        </span>
                      </div>
                      <p className="font-headline-md text-base mt-1 text-white font-bold">
                        {clase.titulo}
                      </p>
                      <p className="text-xs text-slate-400 font-body-md mt-0.5">
                        Coach: {clase.coachNombre}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 border-t border-slate-800/55 sm:border-0 pt-3 sm:pt-0">
                    <span className="text-xs font-mono text-gray-400 sm:text-right block">
                      Disponibles: <strong className={isFull ? 'text-red-400' : 'text-[#D4FF00]'}>
                        {clase.plazasTotales - clase.plazasReservadas}/{clase.plazasTotales}
                      </strong>
                    </span>
                    {isUserReserved ? (
                      <button
                        onClick={() => onCancelar(clase.id)}
                        disabled={bookingCargando === clase.id}
                        className="border border-red-550/40 hover:bg-red-540/10 text-red-400 text-xs font-bold py-2 px-4 rounded-sm transition-all active:scale-95 duration-150"
                      >
                        {bookingCargando === clase.id ? '...' : 'CANCELAR'}
                      </button>
                    ) : isFull ? (
                      <button
                        disabled
                        className="bg-slate-800 text-gray-500 text-xs font-bold py-2 px-4 rounded-sm cursor-not-allowed uppercase hover:none"
                      >
                        LLENO
                      </button>
                    ) : (
                      <button
                        onClick={() => handleReservarClick(clase.id)}
                        disabled={bookingCargando === clase.id}
                        className="border border-slate-800 text-white hover:border-[#D4FF00] text-xs font-bold py-2 px-4 rounded-sm transition-all active:scale-95 duration-150 focus:outline-none"
                      >
                        {bookingCargando === clase.id ? '...' : 'RESERVAR'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-sm text-slate-500 text-center py-6">No hay clases registradas para el día de hoy.</p>
          )}
        </div>
      </section>

      {/* Dynamic Motivation Card */}
      <section className="rounded-sm overflow-hidden relative min-h-[220px] flex items-center p-6 border border-slate-800">
        <img
          className="absolute inset-0 w-full h-full object-cover grayscale opacity-25"
          alt="Athlete working out"
          src="https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/90 to-transparent"></div>
        
        <div className="relative z-10 max-w-[280px] space-y-3">
          <h4 className="font-headline-md text-lg font-bold text-[#D4FF00] italic leading-tight uppercase font-headline-lg">
            "EL DOLOR ES TEMPORAL, EL PR ES PARA SIEMPRE"
          </h4>
          <p className="text-xs text-slate-400 font-body-md">
            Revisa el WOD de hoy y prepárate mentalmente para el box.
          </p>
          <button
            onClick={() => onTabChange('wod')}
            className="bg-[#D4FF00] text-black font-bold text-xs px-5 py-2.5 flex items-center gap-2 hover:opacity-95 transition-all shadow-[0_0_15px_rgba(212,255,0,0.25)] rounded-sm active:scale-95"
          >
            VER WOD <Dumbbell className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
