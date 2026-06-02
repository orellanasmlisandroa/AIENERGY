/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Socio {
  userId: string;
  nombre: string;
  email: string;
  nivel: number;
  rol: 'socio' | 'coach' | 'admin';
  tipoCrossfitter: string; // e.g. "Crossfitter Pro", "Escalado", etc.
  planId: string; // e.g., "unlimited", "premium", "none"
  prs: {
    backSquat?: string;
    cleanJerk?: string;
    franWod?: string;
    run5k?: string;
  };
  asistencia: number[]; // e.g. [40, 85, 65, 30] for visual chart
}

export interface Clase {
  id: string;
  titulo: string;
  tipo: 'CrossFit' | 'Yoga' | 'HIIT' | 'Endurance' | 'Weightlifting';
  coachNombre: string;
  coachAvatar: string;
  horaInicio: string; // e.g., "07:00"
  horaFin: string; // e.g., "08:00"
  diaSemana: number; // 0/null/specific date or day index
  fecha: string; // "2026-05-06"
  plazasTotales: number;
  plazasReservadas: number;
  reservadosUids: string[]; // List of user IDs signed up
}

export interface Reserva {
  id: string;
  claseId: string;
  usuarioId: string;
  usuarioNombre: string;
  fecha: string; // "2026-05-06"
  horaInicio: string;
  status: 'activa' | 'cancelada';
  createdAt: string;
}

export interface Plan {
  id: string;
  nombre: string;
  precio: number;
  periodo: string; // e.g., "mes", "año"
  caracteristicas: string[];
  renovacion: string; // e.g., "15 Oct, 2023"
}

export interface WOD {
  id: string; // e.g. "2026-05-22"
  fecha: string; // "LUNES, 22 DE MAYO"
  titulo: string; // "THE GRINDER"
  tipo: string; // "AMRAP 20'"
  modo: string; // "MODO COMPETICIÓN" o "MODO PERFORMANCE"
  calentamiento: {
    rounds: string;
    ejercicios: {nombre: string; icon: string}[];
  };
  skill: {
    titulo: string;
    subtitulo: string;
    descripcion: string;
    videoThumb: string; // image placeholder
  };
  wodDetalles: {reps: string; nombre: string}[];
  rxDetalle: string; // "RX: 40/60kg"
}

export interface Marca {
  id: string;
  usuarioId: string;
  fecha: string;
  resultado: string; // rounds + reps e.g., "8 + 12"
  notas: string;
  createdAt: string;
}

export interface MuroPost {
  id: string;
  autorNombre: string;
  autorAvatar?: string;
  autorRol: string; // e.g., "Head Coach AIENERGY", "Marco R."
  tiempoRelative: string; // e.g., "Hace 2 horas"
  contenido: string;
  imagenUrl?: string;
  likes: number;
  likesUids: string[];
  commentsCount: number;
  esPrAlert?: boolean;
  createdAt: string;
}
