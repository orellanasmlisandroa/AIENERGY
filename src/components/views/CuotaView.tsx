/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Star, CheckCircle, Download, Check, ChevronRight, CreditCard, Shield, BadgeCheck, X } from 'lucide-react';
import { Socio, Plan } from '../../types';
import { SEED_PLANES } from '../../firebase';

interface CuotaViewProps {
  socio: Socio;
  onUpdatePlan: (planId: string) => Promise<void>;
}

export default function CuotaView({ socio, onUpdatePlan }: CuotaViewProps) {
  const [downloadedInvoiceId, setDownloadedInvoiceId] = useState<string | null>(null);
  const [showPlansModal, setShowPlansModal] = useState(false);
  const [actualizandoPlanId, setActualizandoPlanId] = useState<string | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [cardDigits, setCardDigits] = useState('4242');
  const [cardExpiry, setCardExpiry] = useState('12/26');
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // Active plan info
  const activePlan = SEED_PLANES.find(p => p.id === socio.planId) || SEED_PLANES[1]; // default Premium

  const invoices = [
    { id: 'inv_1', mes: 'Mayo 2026', fecha: 'Pagado el 15/05/2026', total: activePlan.precio },
    { id: 'inv_2', mes: 'Abril 2026', fecha: 'Pagado el 15/04/2026', total: activePlan.precio },
    { id: 'inv_3', mes: 'Marzo 2026', fecha: 'Pagado el 15/03/2026', total: activePlan.precio },
  ];

  const handleDownload = (id: string) => {
    setDownloadedInvoiceId(id);
    setTimeout(() => {
      setDownloadedInvoiceId(null);
      alert('¡Factura descargada en PDF con éxito!');
    }, 1500);
  };

  const selectPlan = async (planId: string) => {
    setActualizandoPlanId(planId);
    try {
      await onUpdatePlan(planId);
      setShowPlansModal(false);
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 4000);
    } catch {
      alert('Error durando la actualización del plan de cuota.');
    } finally {
      setActualizandoPlanId(null);
    }
  };

  const handleSaveCard = (e: React.FormEvent) => {
    e.preventDefault();
    setShowPaymentModal(false);
    alert('Método de pago guardado con éxito y vinculado a tu cuenta en Firestore.');
  };

  return (
    <div className="space-y-8 animate-fade-in animate-duration-300 relative">
      
      {/* Toast Alert */}
      {showSuccessToast && (
        <div className="fixed top-20 right-6 left-6 sm:left-auto bg-slate-900 border border-[#D4FF00] p-4 rounded-sm flex items-center gap-3 z-[100] shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
          <BadgeCheck className="w-5 h-5 text-[#D4FF00] flex-shrink-0" />
          <div className="text-xs">
            <p className="font-bold text-white">¡Plan de Cuota Actualizado!</p>
            <p className="text-gray-400 mt-0.5">Se han asignado tus nuevas características.</p>
          </div>
        </div>
      )}

      {/* Hero Subscription Section */}
      <section className="relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-[radial-gradient(circle_at_center,rgba(212,255,0,0.12)_0%,transparent_70%)] rounded-full pointer-events-none" />
        <div className="mb-6">
          <span className="text-xs font-mono text-[#D4FF00] uppercase tracking-widest block mb-1">
            Mi Membresía
          </span>
          <h2 className="font-headline-lg text-2xl font-bold text-white">
            Gestión de Cuota
          </h2>
        </div>

        {/* Current Plan Card */}
        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-sm relative overflow-hidden group shadow-lg">
          <div className="flex justify-between items-start mb-6 flex-wrap gap-4">
            <div>
              <div className="inline-flex items-center gap-1 bg-[#D4FF00]/10 border border-[#D4FF00]/20 px-3 py-1 rounded-sm mb-3">
                <Star className="w-3.5 h-3.5 text-[#D4FF00] fill-[#D4FF00]" />
                <span className="text-[10px] font-bold text-[#D4FF00] uppercase tracking-widest font-mono">
                  {activePlan.nombre}
                </span>
              </div>
              <p className="text-3xl font-extrabold text-white font-headline-md">
                {activePlan.precio.toFixed(2).replace('.', ',')}€
                <span className="text-sm text-slate-400 font-body-md font-normal">/mes</span>
              </p>
            </div>
            
            <div className="text-left sm:text-right">
              <p className="text-[10px] font-mono text-slate-400 uppercase">Renovación</p>
              <p className="text-sm font-bold text-white font-mono">{activePlan.renovacion}</p>
            </div>
          </div>

          <div className="space-y-3 mb-6">
            {activePlan.caracteristicas.map((feat, i) => (
              <div key={i} className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-[#D4FF00]" />
                <p className="text-xs font-body-md text-slate-150">{feat}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => setShowPlansModal(true)}
              className="bg-[#D4FF00] text-black font-bold text-xs py-3 rounded-sm flex items-center justify-center gap-2 hover:opacity-95 transition-all shadow-[0_0_10px_rgba(212,255,0,0.15)] active:scale-95 duration-150"
            >
              Mejorar Plan
            </button>
            <button 
              onClick={() => setShowPaymentModal(true)}
              className="bg-transparent border border-slate-800 text-white hover:bg-slate-900 font-bold text-xs py-3 rounded-sm flex items-center justify-center gap-2 transition-all active:scale-95 duration-150"
            >
              Gestionar Pago
            </button>
          </div>
        </div>
      </section>

      {/* Payment Method Mini-Card */}
      <section className="mt-8">
        <h3 className="font-headline-md text-sm font-bold text-white uppercase tracking-wider mb-3">
          Método de Pago Predeterminado
        </h3>
        <div 
          onClick={() => setShowPaymentModal(true)}
          className="bg-slate-900/50 border border-slate-800 p-4 rounded-sm flex items-center justify-between cursor-pointer hover:bg-slate-900 transition-colors"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-8 bg-[#0A0A0A] border border-slate-800 rounded-sm flex items-center justify-center overflow-hidden">
              <span className="font-mono text-xs text-[#D4FF00] font-extrabold tracking-wide">VISA</span>
            </div>
            <div>
              <p className="text-xs font-bold text-white">Visa terminada en •••• {cardDigits}</p>
              <p className="text-[10px] font-mono text-slate-400">Expira {cardExpiry}</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </div>
      </section>

      {/* Billing History Section */}
      <section className="mt-8">
        <h3 className="font-headline-md text-base font-bold text-white uppercase tracking-tight mb-4">
          Historial de Facturas
        </h3>
        <div className="bg-slate-900/50 border border-slate-800 rounded-sm divide-y divide-slate-800/60">
          {invoices.map((inv) => (
            <div 
              key={inv.id}
              className="p-4 flex justify-between items-center hover:bg-slate-900/40 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-sm bg-slate-850 flex items-center justify-center text-slate-400">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">{inv.mes}</p>
                  <p className="text-[10px] font-mono text-slate-400">{inv.fecha}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <p className="text-sm font-bold text-white font-mono">{inv.total.toFixed(2).replace('.', ',')}€</p>
                <button
                  onClick={() => handleDownload(inv.id)}
                  className="text-slate-400 hover:text-[#D4FF00] transition-colors p-1"
                  title="Descargar factura"
                >
                  {downloadedInvoiceId === inv.id ? (
                    <Check className="w-4.5 h-4.5 text-[#D4FF00]" />
                  ) : (
                    <Download className="w-4.5 h-4.5" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
        <button 
          onClick={() => alert('Todas las facturas históricas se han cargado correctamente en caché.')}
          className="w-full mt-4 text-center font-mono text-xs text-[#D4FF00] uppercase tracking-wider hover:underline py-2"
        >
          Ver todo el historial
        </button>
      </section>

      {/* PLANS MODAL */}
      {showPlansModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-[100] animate-fade-in animate-duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-sm max-w-md w-full p-6 text-left relative space-y-4 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <button 
              onClick={() => setShowPlansModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>
            
            <h3 className="font-headline-md text-lg font-bold text-white uppercase tracking-wide">
              Planes Disponibles
            </h3>
            <p className="text-xs text-gray-400">Selecciona el plan que mejor se adapte a tu nivel de entrenamiento.</p>
 
            <div className="space-y-3">
              {SEED_PLANES.map((plan: Plan) => {
                const isCurrent = socio.planId === plan.id;
                return (
                  <div 
                    key={plan.id}
                    className={`p-4 rounded-sm border flex justify-between items-center transition-all ${
                      isCurrent 
                        ? 'border-[#D4FF00] bg-[#D4FF00]/5' 
                        : 'border-slate-800 hover:border-gray-500 bg-[#0A0A0A]'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-white uppercase tracking-wider">{plan.nombre}</p>
                      <p className="text-lg font-extrabold text-[#D4FF00] font-mono mt-0.5">{plan.precio.toFixed(2)}€/mes</p>
                      <p className="text-[10px] text-gray-500 mt-1 max-w-[200px] leading-tight">
                        {plan.caracteristicas[0]}
                      </p>
                    </div>
                    {isCurrent ? (
                      <span className="text-[10px] font-bold font-mono px-2 py-1 bg-[#D4FF00] text-black uppercase rounded-sm">
                        ACTUAL
                      </span>
                    ) : (
                      <button
                        onClick={() => selectPlan(plan.id)}
                        disabled={actualizandoPlanId !== null}
                        className="px-3.5 py-1.5 bg-transparent border border-[#D4FF00] text-[#D4FF00] hover:bg-[#D4FF00] hover:text-black font-bold text-xs rounded-sm transition-all"
                      >
                        {actualizandoPlanId === plan.id ? '...' : 'ELEGIR'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* PAYMENT METHOD MODAL */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-[100] animate-fade-in animate-duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-sm max-w-sm w-full p-6 text-left relative space-y-4">
            <button 
              onClick={() => setShowPaymentModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>
            
            <h3 className="font-headline-md text-lg font-bold text-white uppercase tracking-wide">
              Método de Pago
            </h3>

            <form onSubmit={handleSaveCard} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold font-mono text-slate-400 uppercase mb-1.5">
                  Número de Tarjeta
                </label>
                <div className="relative">
                  <CreditCard className="w-4 h-4 text-gray-500 absolute left-3 top-3.5" />
                  <input
                    type="text"
                    required
                    maxLength={19}
                    placeholder="4000 1234 5678 4242"
                    onChange={(e) => {
                      const digits = e.target.value.slice(-4);
                      if (digits.length === 4) setCardDigits(digits);
                    }}
                    className="w-full bg-[#0A0A0A] border border-slate-800 focus:border-[#D4FF00] text-sm py-3 px-10 rounded-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold font-mono text-slate-400 uppercase mb-1.5">
                    Expira (MM/AA)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={5}
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    placeholder="12/26"
                    className="w-full bg-[#0A0A0A] border border-slate-800 focus:border-[#D4FF00] text-sm py-3 px-4 rounded-sm text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold font-mono text-slate-400 uppercase mb-1.5">
                    CVC / CVV
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={4}
                    placeholder="123"
                    className="w-full bg-[#0A0A0A] border border-slate-800 focus:border-[#D4FF00] text-sm py-3 px-4 rounded-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-[#D4FF00] text-black py-3 text-xs font-bold uppercase rounded-sm hover:opacity-95 transition-all"
              >
                VINCULAR TARJETA
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
