/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Trophy, HelpCircle, Heart, MessageSquare, Megaphone, PlusCircle, AlertCircle, Sparkles, Send, X, MessageSquareCode } from 'lucide-react';
import { Socio, MuroPost } from '../../types';

interface ComunidadViewProps {
  socio: Socio;
  muro: MuroPost[];
  onCrearPost: (autorNombre: string, autorRol: string, contenido: string) => Promise<MuroPost>;
  onLikePost: (postId: string) => Promise<void>;
}

export default function ComunidadView({ socio, muro, onCrearPost, onLikePost }: ComunidadViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'RX' | 'Escalado' | 'Masters' | 'Teams'>('RX');
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [postContenido, setPostContenido] = useState('');
  const [cargandoPost, setCargandoPost] = useState(false);

  // Leaderboards Mock data for RX/Escalado categories
  const filterLeaderboard = () => {
    switch (selectedCategory) {
      case 'Escalado':
        return {
          topThree: [
            { pos: 2, name: 'Lucas P.', time: '09:59', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80', border: 'border-slate-500' },
            { pos: 1, name: 'Sandro M.', time: '08:44', avatar: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=120&auto=format&fit=crop&q=80', border: 'border-[#D4FF00]' },
            { pos: 3, name: 'Mateo L.', time: '11:15', avatar: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=100&auto=format&fit=crop&q=80', border: 'border-slate-600' }
          ],
          rows: [
            { pos: 4, name: 'Lucía Santos', sub: 'ESCALADO • HEAT 1', score: '12:20' },
            { pos: 5, name: `Tú (${socio.nombre.split(' ')[0]})`, sub: 'ESCALADO • HEAT 1', score: '13:02', isUser: true },
            { pos: 6, name: 'Paula D.', sub: 'ESCALADO • HEAT 2', score: '13:58' }
          ]
        };
      case 'Masters':
        return {
          topThree: [
            { pos: 2, name: 'Roberto S.', time: '11:22', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=80', border: 'border-slate-500' },
            { pos: 1, name: 'Carla N.', time: '09:12', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80', border: 'border-[#D4FF00]' },
            { pos: 3, name: 'Fernando G.', time: '12:01', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80', border: 'border-slate-600' }
          ],
          rows: [
            { pos: 4, name: 'Andrés M.', sub: 'MASTERS • HEAT 1', score: '13:40' },
            { pos: 5, name: `Tú (${socio.nombre.split(' ')[0]})`, sub: 'MASTERS • HEAT 1', score: '14:22', isUser: true },
            { pos: 6, name: 'Manuel V.', sub: 'MASTERS • HEAT 2', score: '15:10' }
          ]
        };
      case 'Teams':
        return {
          topThree: [
            { pos: 2, name: 'Team Alpha', time: '08:50', avatar: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80', border: 'border-slate-500' },
            { pos: 1, name: 'Team Titan', time: '07:32', avatar: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=120&auto=format&fit=crop&q=80', border: 'border-[#D4FF00]' },
            { pos: 3, name: 'Team Bravo', time: '09:05', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80', border: 'border-slate-600' }
          ],
          rows: [
            { pos: 4, name: 'The Rowers', sub: 'TEAMS • HEAT 1', score: '10:15' },
            { pos: 5, name: `Tú (${socio.nombre.split(' ')[0]})`, sub: 'TEAMS • HEAT 1', score: '11:24', isUser: true },
            { pos: 6, name: 'WOD Killers', sub: 'TEAMS • HEAT 2', score: '12:02' }
          ]
        };
      case 'RX':
      default:
        return {
          topThree: [
            { pos: 2, name: 'Marco R.', time: '09:45', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80', border: 'border-slate-500' },
            { pos: 1, name: 'Sarah K.', time: '08:12', avatar: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=120&auto=format&fit=crop&q=80', border: 'border-[#D4FF00]' },
            { pos: 3, name: 'Alex D.', time: '10:02', avatar: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=100&auto=format&fit=crop&q=80', border: 'border-slate-600' }
          ],
          rows: [
            { pos: 4, name: 'Elena Martínez', sub: 'RX • HEAT 2', score: '11:20' },
            { pos: 5, name: `Tú (${socio.nombre.split(' ')[0]})`, sub: 'RX • HEAT 1', score: '12:05', isUser: true },
            { pos: 6, name: 'David S.', sub: 'RX • HEAT 2', score: '12:44' }
          ]
        };
    }
  };

  const currentBoard = filterLeaderboard();

  const handleCreatePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postContenido.trim()) return;

    setCargandoPost(true);
    try {
      const rolLabel = socio.rol === 'admin' ? 'Head Coach AIENERGY' : 'Atleta del Box';
      await onCrearPost(socio.nombre, rolLabel, postContenido);
      setPostContenido('');
      setShowNewPostModal(false);
    } catch {
      alert('Error publicando el mensaje.');
    } finally {
      setCargandoPost(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in animate-duration-300 relative pb-16">
      
      {/* Category Leaderboard Banner */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,255,0,0.08)_0%,transparent_70%)] pointer-events-none" />
        <div className="flex flex-col gap-1">
          <span className="text-xs font-mono text-[#D4FF00] uppercase tracking-widest block">
            WOD del Día
          </span>
          <h2 className="font-headline-lg text-2xl font-bold text-white">
            Ranking de la Comunidad
          </h2>
          <p className="text-xs text-slate-400 font-body-md max-w-xs mt-0.5">
            Mide tu fuerza contra el box. Supera tus límites.
          </p>
        </div>
      </section>

      {/* Category Filters */}
      <section>
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none custom-scrollbar">
          {(['RX', 'Escalado', 'Masters', 'Teams'] as const).map((catName) => {
            const rawCat = catName.split(' ')[0] as any;
            const isActive = selectedCategory === rawCat;
            return (
              <button
                key={catName}
                onClick={() => setSelectedCategory(rawCat)}
                className={`px-5 py-2 font-bold rounded-sm text-xs transition-all active:scale-95 flex-shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#D4FF00] text-black shadow-[0_4px_10px_rgba(212,255,0,0.2)]'
                    : 'border border-slate-800 text-slate-400 hover:bg-slate-900'
                }`}
              >
                {catName}
              </button>
            );
          })}
        </div>
      </section>

      {/* Podium Render */}
      <section className="grid grid-cols-3 gap-2 items-end pt-4 pb-1">
        {/* 2nd Athlete */}
        <div className="flex flex-col items-center gap-1">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-2 border-slate-500 overflow-hidden shadow">
              <img
                alt={currentBoard.topThree[0].name}
                className="w-full h-full object-cover"
                src={currentBoard.topThree[0].avatar}
              />
            </div>
            <span className="absolute -bottom-1 -right-1 bg-slate-500 text-black text-[10px] font-mono font-bold w-5 h-5 flex items-center justify-center rounded-full border border-gray-900">
              2
            </span>
          </div>
          <p className="text-[11px] font-bold text-slate-400 truncate max-w-[75px] mt-1 text-center">
            {currentBoard.topThree[0].name}
          </p>
          <span className="text-[11px] font-bold text-[#D4FF00] font-mono">
            {currentBoard.topThree[0].time}
          </span>
        </div>

        {/* 1st Athlete */}
        <div className="flex flex-col items-center gap-2">
          <div className="relative transform -translate-y-2">
            <div className="w-20 h-20 rounded-full border-4 border-[#D4FF00] overflow-hidden shadow-[0_0_20px_rgba(212,255,0,0.3)]">
              <img
                alt={currentBoard.topThree[1].name}
                className="w-full h-full object-cover"
                src={currentBoard.topThree[1].avatar}
              />
            </div>
            <span className="absolute -bottom-1 -right-1 bg-[#D4FF00] text-black text-xs font-mono font-bold w-6 h-6 flex items-center justify-center rounded-full border border-gray-900">
              1
            </span>
          </div>
          <p className="text-xs font-bold text-white truncate max-w-[90px] text-center">
            {currentBoard.topThree[1].name}
          </p>
          <span className="text-xs font-extrabold text-[#D4FF00] font-mono leading-none">
            {currentBoard.topThree[1].time}
          </span>
        </div>

        {/* 3rd Athlete */}
        <div className="flex flex-col items-center gap-1">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-2 border-slate-600 overflow-hidden shadow">
              <img
                alt={currentBoard.topThree[2].name}
                className="w-full h-full object-cover"
                src={currentBoard.topThree[2].avatar}
              />
            </div>
            <span className="absolute -bottom-1 -right-1 bg-slate-600 text-black text-[10px] font-mono font-bold w-5 h-5 flex items-center justify-center rounded-full border border-gray-900">
              3
            </span>
          </div>
          <p className="text-[11px] font-bold text-slate-400 truncate max-w-[75px] mt-1 text-center">
            {currentBoard.topThree[2].name}
          </p>
          <span className="text-[11px] font-bold text-[#D4FF00] font-mono">
            {currentBoard.topThree[2].time}
          </span>
        </div>
      </section>

      {/* Leaderboard Table */}
      <section>
        <div className="bg-slate-900/50 border border-slate-800 rounded-sm overflow-hidden shadow-md">
          <div className="p-4 flex justify-between items-center border-b border-slate-850 bg-slate-900/80">
            <span className="text-xs font-mono text-slate-400 font-bold uppercase tracking-widest">
              Atleta
            </span>
            <span className="text-xs font-mono text-slate-400 font-bold uppercase tracking-widest">
              Tiempo / Score
            </span>
          </div>

          <div className="divide-y divide-slate-800/60">
            {currentBoard.rows.map((row: any) => (
              <div
                key={row.pos}
                className={`p-4 flex items-center justify-between transition-colors ${
                  row.isUser
                    ? 'bg-[#D4FF00]/10 hover:bg-[#D4FF00]/20'
                    : 'hover:bg-slate-900/40'
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className={`text-xs font-mono font-bold w-4 text-center ${
                    row.isUser ? 'text-[#D4FF00]' : 'text-slate-400'
                  }`}>
                    {row.pos}
                  </span>
                  <div>
                    <p className={`text-xs font-bold ${row.isUser ? 'text-[#D4FF00]' : 'text-white'}`}>
                      {row.name}
                    </p>
                    <p className="text-[9px] font-mono text-slate-400 tracking-wide mt-0.5 uppercase">
                      {row.sub}
                    </p>
                  </div>
                </div>

                <div className={`text-xs font-bold font-mono ${
                  row.isUser ? 'text-[#D4FF00]' : 'text-[#D4FF00]/90'
                }`}>
                  {row.score}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Muro del Box / Communal Feed */}
      <section className="space-y-4">
        <div className="flex justify-between items-end">
          <h3 className="font-headline-md text-xl font-bold text-white uppercase tracking-tight">
            Muro del Box
          </h3>
          <button 
            onClick={() => alert('Todas las publicaciones comunitarias se han sincronizado del Firestore.')}
            className="text-xs font-mono text-[#D4FF00] hover:underline"
          >
            Ver todo
          </button>
        </div>

        <div className="space-y-4">
          {muro.map((post: MuroPost) => {
            const hasLiked = post.likesUids?.includes(socio.userId);
            const isCoach = post.autorRol.toLowerCase().includes('coach');

            return (
              <div
                key={post.id}
                className={`p-4 rounded-sm border transition-all ${
                  post.esPrAlert
                    ? 'bg-slate-900/50 border-slate-800 border-l-4 border-l-[#D4FF00]'
                    : 'bg-slate-900/50 border-slate-800'
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  {isCoach ? (
                    <div className="w-8 h-8 bg-[#D4FF00] rounded-full flex items-center justify-center text-black shadow shadow-[#D4FF00]/25">
                      <Megaphone className="w-4 h-4" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-white uppercase overflow-hidden">
                      {post.autorAvatar ? (
                        <img className="w-full h-full object-cover" src={post.autorAvatar} alt="" />
                      ) : (
                        post.autorNombre.slice(0, 2)
                      )}
                    </div>
                  )}
                  <div>
                    <p className="font-bold text-xs text-white">
                      {post.autorNombre}
                    </p>
                    <p className="text-[9px] text-slate-400 uppercase font-mono mt-0.5 whitespace-nowrap">
                      {post.autorRol} • {post.tiempoRelative}
                    </p>
                  </div>
                </div>

                {post.esPrAlert && (
                  <p className="text-xs font-extrabold text-[#D4FF00] font-mono tracking-wide uppercase mb-1 flex items-center gap-1">
                    <span>¡NUEVO RÉCORD PERSONAL! 💥</span>
                  </p>
                )}

                <p className="text-xs text-slate-100 leading-relaxed mb-3">
                  {post.contenido}
                </p>

                {post.imagenUrl && (
                  <div className="relative w-full h-44 rounded-sm overflow-hidden border border-slate-850 mb-3">
                    <img
                      alt="News content"
                      className="w-full h-full object-cover"
                      src={post.imagenUrl}
                    />
                  </div>
                )}

                <div className="flex items-center gap-6">
                  <button
                    onClick={() => onLikePost(post.id)}
                    className={`flex items-center gap-1.5 text-xs transition-colors hover:text-[#D4FF00] ${
                      hasLiked ? 'text-[#D4FF00]' : 'text-slate-400'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${hasLiked ? 'fill-[#D4FF00]' : ''}`} />
                    <span className="font-mono text-[11px]">{post.likes}</span>
                  </button>
                  <button className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-[#D4FF00] transition-colors">
                    <MessageSquare className="w-4 h-4" />
                    <span className="font-mono text-[11px]">{post.commentsCount}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAB: Post community message */}
      <button
        onClick={() => setShowNewPostModal(true)}
        className="fixed bottom-24 right-5 w-14 h-14 bg-[#D4FF00] hover:opacity-90 hover:scale-105 text-black rounded-full shadow-[0_4px_20px_rgba(212,255,0,0.45)] flex items-center justify-center transition-all duration-200 active:scale-95 z-[70]"
        title="Publicar algo en el muro"
      >
        <PlusCircle className="w-7 h-7" />
      </button>

      {/* NEW POST MODAL */}
      {showNewPostModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-[100] animate-fade-in animate-duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-sm max-w-sm w-full p-6 text-left relative space-y-4">
            <button
              onClick={() => {
                setPostContenido('');
                setShowNewPostModal(false);
              }}
              className="absolute top-4 right-4 text-gray-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-headline-md text-base font-bold text-white uppercase tracking-wide">
              Publicar en el Box
            </h3>
            <p className="text-xs text-gray-400">Comparte tus marcas, consejos o saluda a los atletas.</p>

            <form onSubmit={handleCreatePostSubmit} className="space-y-4">
              <textarea
                required
                rows={4}
                value={postContenido}
                onChange={(e) => setPostContenido(e.target.value)}
                placeholder="Escribe algo motivador... ¿Has roto un récord de Deadlift?"
                className="w-full bg-[#0A0A0A] border border-slate-800 focus:border-[#D4FF00] text-xs py-3 px-4 rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#D4FF00] resize-none"
              />

              <button
                type="submit"
                disabled={cargandoPost || !postContenido.trim()}
                className="w-full bg-[#D4FF00] disabled:bg-gray-700 disabled:opacity-50 text-black font-bold text-xs py-3 rounded-sm hover:opacity-95 transition-all flex items-center justify-center gap-1"
              >
                {cargandoPost ? 'Publicando...' : 'PUBLICAR MENSAJE'}
                <Send className="w-3.5 h-3.5 ml-1" />
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
