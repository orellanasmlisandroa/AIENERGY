/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Home, Calendar, Users, Dumbbell, User, CreditCard, Sparkles, Loader } from 'lucide-react';
import Header from './components/Header';
import AuthScreen from './components/AuthScreen';
import InicioView from './components/views/InicioView';
import ClasesView from './components/views/ClasesView';
import CuotaView from './components/views/CuotaView';
import ComunidadView from './components/views/ComunidadView';
import WodView from './components/views/WodView';
import PerfilView from './components/views/PerfilView';
import { api, auth } from './firebase';
import { Socio, Clase, Reserva, WOD, MuroPost } from './types';

export default function App() {
  const [socio, setSocio] = useState<Socio | null>(null);
  const [clases, setClases] = useState<Clase[]>([]);
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [muro, setMuro] = useState<MuroPost[]>([]);
  const [wod, setWod] = useState<WOD | null>(null);
  
  const [activeTab, setActiveTab] = useState<string>('inicio'); // inicio, clases, comunidad, wod, perfil, cuota
  const [authCargando, setAuthCargando] = useState<boolean>(true);

  // Sync data dynamically from API
  const refreshAppData = async (currentSocioId: string) => {
    try {
      const socioProfile = await api.getCurrentSocio(currentSocioId);
      if (socioProfile) {
        setSocio(socioProfile);
        
        // Parallel data loading for speed and optimum reactive updates
        const [loadedClases, loadedReservas, loadedMuro, loadedWods] = await Promise.all([
          api.getClases(),
          api.getReservas(socioProfile.userId),
          api.getMuro(),
          api.getWODs()
        ]);

        setClases(loadedClases);
        setReservas(loadedReservas);
        setMuro(loadedMuro);
        if (loadedWods && loadedWods.length > 0) {
          setWod(loadedWods[0]);
        }
      }
    } catch (e) {
      console.error("Error refreshing app data:", e);
    }
  };

  // Listen to Auth Changes
  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged(async (firebaseUser) => {
      setAuthCargando(true);
      try {
        if (firebaseUser) {
          await refreshAppData(firebaseUser.uid);
        } else {
          // If in mock mode, check if local storage has a session
          const localUserId = localStorage.getItem('aienergy_current_user_id');
          if (localUserId) {
            await refreshAppData(localUserId);
          } else {
            setSocio(null);
          }
        }
      } catch (err) {
        console.error("Auth sync error:", err);
      } finally {
        setAuthCargando(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  const handleLogin = async (email: string, contrasenna: string): Promise<Socio> => {
    const s = await api.loginUser(email, contrasenna);
    setSocio(s);
    await refreshAppData(s.userId);
    return s;
  };

  const handleRegister = async (nombre: string, email: string, contrasenna: string): Promise<Socio> => {
    const s = await api.registrarUser(nombre, email, contrasenna);
    setSocio(s);
    await refreshAppData(s.userId);
    return s;
  };

  const handleLogout = async () => {
    await api.logout();
    setSocio(null);
    setActiveTab('inicio');
  };

  const handleReservarClase = async (claseId: string) => {
    if (!socio) return;
    await api.reservarClase(claseId, socio);
    await refreshAppData(socio.userId);
  };

  const handleCancelarReserva = async (claseId: string) => {
    if (!socio) return;
    await api.cancelarReserva(claseId, socio.userId);
    await refreshAppData(socio.userId);
  };

  const handleSaveMarca = async (resultado: string, notas: string) => {
    if (!socio) return;
    await api.guardarMarca(socio.userId, resultado, notas);
    await refreshAppData(socio.userId);
    setActiveTab('comunidad'); // Sinuously guide them to see social posts after completion!
  };

  const handleCrearPost = async (autorNombre: string, autorRol: string, contenido: string): Promise<MuroPost> => {
    const newPost = await api.crearPost(autorNombre, autorRol, contenido);
    if (socio) {
      await refreshAppData(socio.userId);
    }
    return newPost;
  };

  const handleLikePost = async (postId: string) => {
    if (!socio) return;
    await api.likePost(postId, socio.userId);
    await refreshAppData(socio.userId);
  };

  const handleUpdateSocio = async (updated: Socio) => {
    await api.updateSocio(updated);
    setSocio(updated);
  };

  const handleUpdatePlan = async (planId: string) => {
    if (!socio) return;
    const updatedSocio = { ...socio, planId };
    await api.updateSocio(updatedSocio);
    setSocio(updatedSocio);
  };

  if (authCargando) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex flex-col items-center justify-center text-[#D4FF00] gap-4 font-mono select-none">
        <Loader className="w-10 h-10 animate-spin" />
        <span className="text-xs uppercase tracking-widest text-slate-400">
          Cargando AIENERGY Box...
        </span>
      </div>
    );
  }

  if (!socio) {
    return (
      <AuthScreen
        onAuthSuccess={(s) => setSocio(s)}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />
    );
  }

  // Active view router
  const renderActiveView = () => {
    switch (activeTab) {
      case 'clases':
        return (
          <ClasesView
            socio={socio}
            clases={clases}
            onReservar={handleReservarClase}
            onCancelar={handleCancelarReserva}
          />
        );
      case 'comunidad':
        return (
          <ComunidadView
            socio={socio}
            muro={muro}
            onCrearPost={handleCrearPost}
            onLikePost={handleLikePost}
          />
        );
      case 'cuota':
        return (
          <CuotaView
            socio={socio}
            onUpdatePlan={handleUpdatePlan}
          />
        );
      case 'wod':
        return wod ? (
          <WodView
            socio={socio}
            wod={wod}
            onSaveMarca={handleSaveMarca}
          />
        ) : (
          <div className="text-center py-10 text-gray-500">Cargando WOD del día...</div>
        );
      case 'perfil':
        return (
          <PerfilView
            socio={socio}
            onUpdateSocio={handleUpdateSocio}
            onTabChange={(tab) => setActiveTab(tab)}
          />
        );
      case 'inicio':
      default:
        return (
          <InicioView
            socio={socio}
            clases={clases}
            reserves={reservas}
            onReservar={handleReservarClase}
            onCancelar={handleCancelarReserva}
            onTabChange={(tab) => setActiveTab(tab)}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#e2e2e2] font-body-md antialiased flex flex-col">
      {/* Top Application Header */}
      <Header socio={socio} onLogout={handleLogout} />

      {/* Main viewport Container */}
      <main className="flex-1 max-w-lg mx-auto w-full px-5 py-6 pb-28">
        {renderActiveView()}
      </main>

      {/* Bottom Floating Navigation bar with Layout 1 & 3 synthesis */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#0A0A0A] border-t border-slate-800 py-2 shadow-2xl flex justify-around items-center">
        <div className="max-w-lg w-full mx-auto flex justify-around items-center px-2">
          
          {/* Tab: Inicio */}
          <button
            onClick={() => setActiveTab('inicio')}
            className={`flex flex-col items-center justify-center p-2 rounded-sm transition-transform active:scale-95 cursor-pointer ${
              activeTab === 'inicio' ? 'text-[#D4FF00] font-bold' : 'text-slate-400 hover:text-[#D4FF00]'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] tracking-tight font-mono mt-1">Inicio</span>
          </button>

          {/* Tab: Clases */}
          <button
            onClick={() => setActiveTab('clases')}
            className={`flex flex-col items-center justify-center p-2 rounded-sm transition-transform active:scale-95 cursor-pointer ${
              activeTab === 'clases' ? 'text-[#D4FF00] font-bold' : 'text-slate-400 hover:text-[#D4FF00]'
            }`}
          >
            <Calendar className="w-5 h-5" />
            <span className="text-[10px] tracking-tight font-mono mt-1">Clases</span>
          </button>

          {/* Tab: Comunidad */}
          <button
            onClick={() => setActiveTab('comunidad')}
            className={`flex flex-col items-center justify-center p-2 rounded-sm transition-transform active:scale-95 cursor-pointer ${
              activeTab === 'comunidad' ? 'text-[#D4FF00] font-bold' : 'text-slate-400 hover:text-[#D4FF00]'
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="text-[10px] tracking-tight font-mono mt-1">Comunidad</span>
          </button>

          {/* Tab: WOD */}
          <button
            onClick={() => setActiveTab('wod')}
            className={`flex flex-col items-center justify-center p-2 rounded-sm transition-transform active:scale-95 cursor-pointer ${
              activeTab === 'wod' ? 'text-[#D4FF00] font-bold' : 'text-slate-400 hover:text-[#D4FF00]'
            }`}
          >
            <Dumbbell className="w-5 h-5" />
            <span className="text-[10px] tracking-tight font-mono mt-1">WOD</span>
          </button>

          {/* Tab: Perfil */}
          <button
            onClick={() => setActiveTab('perfil')}
            className={`flex flex-col items-center justify-center p-2 rounded-sm transition-transform active:scale-95 cursor-pointer ${
              activeTab === 'perfil' ? 'text-[#D4FF00] font-bold' : 'text-slate-400 hover:text-[#D4FF00]'
            }`}
          >
            <User className="w-5 h-5" />
            <span className="text-[10px] tracking-tight font-mono mt-1">Perfil</span>
          </button>

        </div>
      </nav>
    </div>
  );
}
