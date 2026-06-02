/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Bolt, Mail, Lock, User, Dumbbell, ShieldCheck } from 'lucide-react';
import { Socio } from '../types';

interface AuthScreenProps {
  onAuthSuccess: (socio: Socio) => void;
  onLogin: (email: string, contrasenna: string) => Promise<Socio>;
  onRegister: (nombre: string, email: string, contrasenna: string) => Promise<Socio>;
}

export default function AuthScreen({ onAuthSuccess, onLogin, onRegister }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('alex@aienergy.com');
  const [contrasenna, setContrasenna] = useState('123456');
  const [nombre, setNombre] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCargando(true);

    try {
      if (isLogin) {
        if (!email || !contrasenna) {
          throw new Error('Por favor, ingresa tu correo y contraseña.');
        }
        const socio = await onLogin(email, contrasenna);
        onAuthSuccess(socio);
      } else {
        if (!nombre || !email || !contrasenna) {
          throw new Error('Todos los campos son obligatorios para registrarse.');
        }
        if (contrasenna.length < 6) {
          throw new Error('La contraseña debe tener al menos 6 caracteres.');
        }
        const socio = await onRegister(nombre, email, contrasenna);
        onAuthSuccess(socio);
      }
    } catch (err: any) {
      console.error(err);
      // Clean up common Firebase errors for human reading
      let readableError = err.message || 'Ocurrió un error inesperado.';
      if (readableError.includes('auth/invalid-credential') || readableError.includes('auth/user-not-found')) {
        readableError = 'Credenciales inválidas. Comprueba el correo o contraseña.';
      } else if (readableError.includes('auth/email-already-in-use')) {
        readableError = 'El correo ya está registrado por otro socio.';
      } else if (readableError.includes('auth/invalid-email')) {
        readableError = 'Formato de correo inválido.';
      } else if (readableError.includes('auth/weak-password')) {
        readableError = 'La contraseña es muy débil (mínimo 6 caracteres).';
      }
      setError(readableError);
    } finally {
      setCargando(false);
    }
  };

  const fillDefaultCredentials = () => {
    setEmail('alex@aienergy.com');
    setContrasenna('123456');
    setIsLogin(true);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#e2e2e2] flex flex-col justify-center px-6 py-12 relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-[radial-gradient(circle_at_center,rgba(212,255,0,0.12)_0%,transparent_70%)] pointer-events-none rounded-full" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center z-15">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-900/50 border border-[#D4FF00]/30 mb-4 shadow-[0_0_15px_rgba(212,255,0,0.2)]">
          <Bolt className="w-8 h-8 text-[#D4FF00]" />
        </div>
        <h2 className="text-3xl font-extrabold tracking-tight text-[#e2e2e2] font-headline-xl uppercase">
          AI<span className="text-[#D4FF00]">ENERGY</span>
        </h2>
        <p className="mt-2 text-sm text-slate-400 font-body-md">
          {isLogin ? 'Accede a tu box de entrenamiento y reservas' : 'Únete a la comunidad del box de CrossFit'}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-15">
        <div className="bg-slate-900/50 border border-slate-800 py-8 px-6 shadow-xl rounded-sm sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="p-3 bg-red-950/40 border border-red-500/30 text-red-200 text-xs rounded-sm font-mono">
                {error}
              </div>
            )}

            {!isLogin && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Nombre Completo
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej. Alejandro Guerrero"
                    className="w-full bg-[#0A0A0A] border border-slate-800 focus:border-[#D4FF00] rounded-sm py-3 pl-10 pr-4 text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-[#D4FF00] transition-colors"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Correo Electrónico
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ejemplo@aienergy.com"
                  className="w-full bg-[#0A0A0A] border border-slate-800 focus:border-[#D4FF00] rounded-sm py-3 pl-10 pr-4 text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-[#D4FF00] transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Contraseña
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  required
                  value={contrasenna}
                  onChange={(e) => setContrasenna(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#0A0A0A] border border-slate-800 focus:border-[#D4FF00] rounded-sm py-3 pl-10 pr-4 text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-[#D4FF00] transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={cargando}
              className="w-full bg-[#D4FF00] text-black font-bold font-headline-md py-3 px-4 rounded-sm shadow-lg shadow-[#D4FF00]/10 hover:opacity-90 active:scale-95 duration-200 focus:outline-none focus:ring-2 focus:ring-[#D4FF00] flex justify-center items-center gap-2"
            >
              <Dumbbell className="w-5 h-5" />
              {cargando ? 'PROCESANDO...' : isLogin ? 'INICIAR SESIÓN' : 'REGISTRARME COMO SOCIO'}
            </button>
          </form>

          {/* Prompt to switch modes */}
          <div className="mt-6 text-center">
            <button
              onClick={() => {
                setError(null);
                setIsLogin(!isLogin);
              }}
              className="text-xs text-[#D4FF00] hover:underline"
            >
              {isLogin ? '¿No eres socio? Registrate aquí' : '¿Ya eres socio? Inicia sesión aquí'}
            </button>
          </div>
        </div>

        {/* Demo login helper */}
        {isLogin && (
          <div className="mt-4 p-4 bg-slate-900/50 border border-slate-800 rounded-sm text-center">
            <p className="text-xs text-slate-400 mb-2">
              🚨 <strong>MODO DEMO ACTIVO:</strong> Usa las credenciales de prueba pre-cargadas para explorar la app al instante.
            </p>
            <button
              onClick={fillDefaultCredentials}
              className="px-4 py-1.5 bg-[#D4FF00]/10 border border-[#D4FF00]/30 hover:bg-[#D4FF00]/20 text-[#D4FF00] text-xs rounded-full font-bold transition-all active:scale-95 flex items-center gap-1.5 mx-auto"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Rellenar credenciales de Alex
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
