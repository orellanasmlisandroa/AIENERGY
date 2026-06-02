/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp, getApp, getApps } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged, User, updateProfile } from 'firebase/auth';
import { getFirestore, collection, doc, getDoc, getDocs, setDoc, updateDoc, query, where, getDocFromServer, doc as firestoreDoc } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { Socio, Clase, Reserva, Plan, WOD, Marca, MuroPost } from './types';

// Let's check if the API Key is a mock key or not
const isMockMode = firebaseConfig.apiKey.includes('mock-api-key') || firebaseConfig.apiKey === '';

// Initialize Firebase App gracefully
let app;
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || '(default)');

// Firestore validation test, as mandated by the Firebase skill guidelines
async function testConnection() {
  if (isMockMode) {
    console.log("AIENERGY running in Local Mock Persistence Mode.");
    return;
  }
  try {
    await getDocFromServer(firestoreDoc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration or network status.");
    }
  }
}
testConnection();

// Types for Firebase integration and handles error reporting as specified in SKILL.md
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  };
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || null,
      isAnonymous: auth.currentUser?.isAnonymous || null,
    },
    operationType,
    path
  };
  console.error('Firestore Error Details: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Default Seed Data
export const SEED_PLANES: Plan[] = [
  {
    id: 'unlimited',
    nombre: 'Plan Unlimited',
    precio: 119.90,
    periodo: 'mes',
    caracteristicas: [
      'Acceso ilimitado a todas la clases y open box',
      'Análisis de rendimiento IA Avanzado',
      'App de nutrición integrada con IA',
      'Soporte prioritario de entrenadores'
    ],
    renovacion: '15 Jun, 2026'
  },
  {
    id: 'premium',
    nombre: 'Plan Premium',
    precio: 89.90,
    periodo: 'mes',
    caracteristicas: [
      'Acceso ilimitado a clases de WOD',
      'Análisis de rendimiento IA Avanzado',
      'App de nutrición integrada'
    ],
    renovacion: '15 Jun, 2026'
  },
  {
    id: 'basic',
    nombre: 'Plan Básico',
    precio: 49.90,
    periodo: 'mes',
    caracteristicas: [
      '3 clases semanales de WOD',
      'Acceso a entrenamientos generales en la app',
      'Soporte comunitario en el Muro'
    ],
    renovacion: '15 Jun, 2026'
  }
];

export const SEED_WODS: WOD[] = [
  {
    id: '2026-06-02', // Current date matching metadata logs
    fecha: 'LUNES, 22 DE MAYO',
    titulo: 'THE GRINDER',
    tipo: "AMRAP 20'",
    modo: 'MODO COMPETICIÓN',
    calentamiento: {
      rounds: '3 Rondas (Calidad over velocidad)',
      ejercicios: [
        { nombre: '400m Run (Easy Pace)', icon: 'directions_run' },
        { nombre: '15 Air Squats', icon: 'fitness_center' },
        { nombre: '10 Scapular Pull-ups', icon: 'horizontal_rule' }
      ]
    },
    skill: {
      titulo: 'Technique: Snatch Balance',
      subtitulo: 'Skill: Snatch',
      descripcion: 'Enfoque en la velocidad bajo la barra y estabilidad de hombros. 5 sets de 3 reps @ 60%.',
      videoThumb: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=500&auto=format&fit=crop&q=60'
    },
    wodDetalles: [
      { reps: '5', nombre: 'Power Snatches' },
      { reps: '10', nombre: 'Toes to Bar' },
      { reps: '15', nombre: 'Wall Ball Shots' }
    ],
    rxDetalle: 'RX: 40/60kg'
  }
];

export const SEED_CLASES: Clase[] = [
  {
    id: 'clase_1',
    titulo: 'WOD de Potencia',
    tipo: 'CrossFit',
    coachNombre: 'Alex Rivera',
    coachAvatar: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=100&auto=format&fit=crop&q=80',
    horaInicio: '07:00',
    horaFin: '08:00',
    diaSemana: 1, // Lunes
    fecha: '2026-06-01',
    plazasTotales: 15,
    plazasReservadas: 5,
    reservadosUids: ['user_test_1', 'user_test_2']
  },
  {
    id: 'clase_2',
    titulo: 'Mobility Flow',
    tipo: 'Yoga',
    coachNombre: 'Sara Valente',
    coachAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80',
    horaInicio: '09:30',
    horaFin: '10:30',
    diaSemana: 1, // Lunes
    fecha: '2026-06-01',
    plazasTotales: 20,
    plazasReservadas: 12,
    reservadosUids: []
  },
  {
    id: 'clase_3',
    titulo: 'Metcon Blast',
    tipo: 'HIIT',
    coachNombre: 'Marc Torres',
    coachAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    horaInicio: '18:00',
    horaFin: '18:45',
    diaSemana: 1, // Lunes
    fecha: '2026-06-01',
    plazasTotales: 12,
    plazasReservadas: 11,
    reservadosUids: ['user_test_3']
  },
  {
    id: 'clase_4',
    titulo: 'CrossFit WOD',
    tipo: 'CrossFit',
    coachNombre: 'Mario G.',
    coachAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
    horaInicio: '09:00',
    horaFin: '10:00',
    diaSemana: 2, // Martes
    fecha: '2026-06-02',
    plazasTotales: 15,
    plazasReservadas: 12,
    reservadosUids: ['user_test_1', 'user_test_3']
  },
  {
    id: 'clase_5',
    titulo: 'Endurance',
    tipo: 'Endurance',
    coachNombre: 'Elena R.',
    coachAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
    horaInicio: '11:00',
    horaFin: '12:00',
    diaSemana: 2, // Martes
    fecha: '2026-06-02',
    plazasTotales: 15,
    plazasReservadas: 15, // Lleno
    reservadosUids: ['user_test_4', 'user_test_5']
  },
  {
    id: 'clase_6',
    titulo: 'Weightlifting',
    tipo: 'Weightlifting',
    coachNombre: 'Carlos T.',
    coachAvatar: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=100&auto=format&fit=crop&q=80',
    horaInicio: '17:00',
    horaFin: '18:00',
    diaSemana: 2, // Martes
    fecha: '2026-06-02',
    plazasTotales: 12,
    plazasReservadas: 8,
    reservadosUids: []
  }
];

export const SEED_MURO: MuroPost[] = [
  {
    id: 'post_1',
    autorNombre: 'Head Coach AIENERGY',
    autorRol: 'Coach Principal',
    tiempoRelative: 'Hace 2 horas',
    contenido: '¡Mañana sábado tenemos Open Box y barbacoa post-entreno! No olviden apuntarse en la pizarra.',
    imagenUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80',
    likes: 24,
    likesUids: [],
    commentsCount: 8,
    createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString()
  },
  {
    id: 'post_2',
    autorNombre: 'Marco R.',
    autorRol: 'Socio de la Comunidad',
    tiempoRelative: 'Hace 5 horas',
    contenido: '¡NUEVO RÉCORD PERSONAL! 💥 Acabo de romper mi marca en Deadlift: 180kg. ¡Gracias a todos por los ánimos!',
    likes: 12,
    likesUids: [],
    commentsCount: 3,
    esPrAlert: true,
    createdAt: new Date(Date.now() - 5 * 3600 * 1000).toISOString()
  }
];

// In-Memory Local Database / LocalStorage Fallback for perfect reliability
class LocalDatabase {
  private getStorageItem<T>(key: string, defaultValue: T): T {
    try {
      const data = localStorage.getItem(`aienergy_${key}`);
      return data ? JSON.parse(data) : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  private setStorageItem(key: string, value: any): void {
    try {
      localStorage.setItem(`aienergy_${key}`, JSON.stringify(value));
    } catch (e) {
      console.error("Storage error:", e);
    }
  }

  getSocios(): Socio[] {
    return this.getStorageItem<Socio[]>('socios', [
      {
        userId: 'alex_guerrero',
        nombre: 'Alex Guerrero',
        email: 'alex@aienergy.com',
        nivel: 42,
        rol: 'socio',
        tipoCrossfitter: 'Crossfitter Pro',
        planId: 'premium',
        prs: {
          backSquat: '145 KG',
          cleanJerk: '110' ,
          franWod: '3:42',
          run5k: '21:15'
        },
        asistencia: [40, 85, 65, 30] // weeks S1, S2, S3, S4
      }
    ]);
  }

  saveSocio(socio: Socio): void {
    const list = this.getSocios();
    const idx = list.findIndex(s => s.userId === socio.userId);
    if (idx >= 0) list[idx] = socio;
    else list.push(socio);
    this.setStorageItem('socios', list);
  }

  getClases(): Clase[] {
    return this.getStorageItem<Clase[]>('clases', SEED_CLASES);
  }

  saveClase(clase: Clase): void {
    const list = this.getClases();
    const idx = list.findIndex(c => c.id === clase.id);
    if (idx >= 0) list[idx] = clase;
    else list.push(clase);
    this.setStorageItem('clases', list);
  }

  getReservas(): Reserva[] {
    return this.getStorageItem<Reserva[]>('reservas', [
      {
        id: 'res_default',
        claseId: 'clase_4', // CrossFit WOD
        usuarioId: 'alex_guerrero',
        usuarioNombre: 'Alex Guerrero',
        fecha: '2026-06-02',
        horaInicio: '09:00',
        status: 'activa',
        createdAt: new Date().toISOString()
      }
    ]);
  }

  saveReserva(reserva: Reserva): void {
    const list = this.getReservas();
    const idx = list.findIndex(r => r.id === reserva.id);
    if (idx >= 0) list[idx] = reserva;
    else list.push(reserva);
    this.setStorageItem('reservas', list);
  }

  getPlanes(): Plan[] {
    return this.getStorageItem<Plan[]>('planes', SEED_PLANES);
  }

  getWODs(): WOD[] {
    return this.getStorageItem<WOD[]>('wods', SEED_WODS);
  }

  getMarcas(): Marca[] {
    return this.getStorageItem<Marca[]>('marcas', [
      {
        id: 'marca_1',
        usuarioId: 'alex_guerrero',
        fecha: '2026-06-01',
        resultado: '8 Rondas + 12 reps',
        notas: 'Me sentí muy fuerte. La barra se sentía ligera.',
        createdAt: new Date().toISOString()
      }
    ]);
  }

  saveMarca(marca: Marca): void {
    const list = this.getMarcas();
    list.push(marca);
    this.setStorageItem('marcas', list);
  }

  getMuro(): MuroPost[] {
    return this.getStorageItem<MuroPost[]>('muro', SEED_MURO);
  }

  savePost(post: MuroPost): void {
    const list = this.getMuro();
    list.unshift(post);
    this.setStorageItem('muro', list);
  }

  likePost(postId: string, userId: string): void {
    const list = this.getMuro();
    const post = list.find(p => p.id === postId);
    if (post) {
      if (!post.likesUids) post.likesUids = [];
      const likedIdx = post.likesUids.indexOf(userId);
      if (likedIdx >= 0) {
        post.likesUids.splice(likedIdx, 1);
        post.likes = Math.max(0, post.likes - 1);
      } else {
        post.likesUids.push(userId);
        post.likes += 1;
      }
      this.setStorageItem('muro', list);
    }
  }
}

export const localDb = new LocalDatabase();

// UNIFIED BUSINESS OPERATION API: Automatically delegates to Firebase in Live Mode,
// or executes perfectly on local storage database in Mock mode.
export const api = {
  // Authentication & Profile Services
  async registrarUser(nombre: string, email: string, contrasenna: string): Promise<Socio> {
    if (isMockMode) {
      const socio: Socio = {
        userId: 'user_' + Math.random().toString(36).substring(2, 9),
        nombre,
        email,
        nivel: 1,
        rol: 'socio',
        tipoCrossfitter: 'Escalado',
        planId: 'premium',
        prs: {
          backSquat: '-- KG',
          cleanJerk: '-- KG',
          franWod: '-- MIN',
          run5k: '-- MIN'
        },
        asistencia: [0, 0, 0, 0]
      };
      localDb.saveSocio(socio);
      localStorage.setItem('aienergy_current_user_id', socio.userId);
      return socio;
    }

    try {
      const credential = await createUserWithEmailAndPassword(auth, email, contrasenna);
      const user = credential.user;
      await updateProfile(user, { displayName: nombre });

      const socio: Socio = {
        userId: user.uid,
        nombre,
        email,
        nivel: 1,
        rol: 'socio',
        tipoCrossfitter: 'Escalado',
        planId: 'premium',
        prs: {
          backSquat: '0 KG',
          cleanJerk: '0 KG'
        },
        asistencia: [0, 0, 0, 0]
      };

      await setDoc(doc(db, 'socios', user.uid), socio);
      return socio;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `socios`);
    }
  },

  async loginUser(email: string, contrasenna: string): Promise<Socio> {
    if (isMockMode) {
      const socios = localDb.getSocios();
      let socio = socios.find(s => s.email.toLowerCase() === email.toLowerCase());
      if (!socio) {
        // Create an on-the-fly interactive account so they login smoothly
        socio = {
          userId: 'user_alex',
          nombre: email.split('@')[0].toUpperCase(),
          email,
          nivel: 12,
          rol: 'socio',
          tipoCrossfitter: 'Crossfitter Pro',
          planId: 'premium',
          prs: {
            backSquat: '115 KG',
            cleanJerk: '90 KG',
            franWod: '4:15 MIN',
            run5k: '23:12 MIN'
          },
          asistencia: [20, 50, 45, 10]
        };
        localDb.saveSocio(socio);
      }
      localStorage.setItem('aienergy_current_user_id', socio.userId);
      return socio;
    }

    try {
      const res = await signInWithEmailAndPassword(auth, email, contrasenna);
      const docSnap = await getDoc(doc(db, 'socios', res.user.uid));
      if (docSnap.exists()) {
        return docSnap.data() as Socio;
      } else {
        // Create matching socio db entry
        const socio: Socio = {
          userId: res.user.uid,
          nombre: res.user.displayName || 'Atleta AIENERGY',
          email: res.user.email || email,
          nivel: 5,
          rol: 'socio',
          tipoCrossfitter: 'Escalado',
          planId: 'premium',
          prs: { backSquat: '115 KG', cleanJerk: '90 KG' },
          asistencia: [10, 40, 30, 10]
        };
        await setDoc(doc(db, 'socios', res.user.uid), socio);
        return socio;
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `socios`);
    }
  },

  async logout(): Promise<void> {
    if (isMockMode) {
      localStorage.removeItem('aienergy_current_user_id');
      return;
    }
    await signOut(auth);
  },

  async getCurrentSocio(providedUserId?: string): Promise<Socio | null> {
    if (isMockMode) {
      const activeId = providedUserId || localStorage.getItem('aienergy_current_user_id') || 'alex_guerrero';
      const list = localDb.getSocios();
      const current = list.find(s => s.userId === activeId);
      if (current) return current;
      
      // Auto-fallback default
      const defaultUser = list[0] || null;
      if (defaultUser) {
        localStorage.setItem('aienergy_current_user_id', defaultUser.userId);
      }
      return defaultUser;
    }

    const currentUid = auth.currentUser?.uid;
    if (!currentUid) return null;
    try {
      const snap = await getDoc(doc(db, 'socios', currentUid));
      if (snap.exists()) {
        return snap.data() as Socio;
      }
      return null;
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `socios/${currentUid}`);
    }
  },

  async updateSocio(socio: Socio): Promise<void> {
    if (isMockMode) {
      localDb.saveSocio(socio);
      return;
    }
    try {
      await setDoc(doc(db, 'socios', socio.userId), socio);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `socios/${socio.userId}`);
    }
  },

  // Classes & Bookings Services
  async getClases(): Promise<Clase[]> {
    if (isMockMode) {
      return localDb.getClases();
    }
    try {
      const snap = await getDocs(collection(db, 'clases'));
      if (snap.empty) {
        // Populate firestore with seed data to allow instant execution
        for (const c of SEED_CLASES) {
          await setDoc(doc(db, 'clases', c.id), c);
        }
        return SEED_CLASES;
      }
      return snap.docs.map(d => d.data() as Clase);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'clases');
    }
  },

  async getReservas(userId: string): Promise<Reserva[]> {
    if (isMockMode) {
      return localDb.getReservas().filter(r => r.usuarioId === userId && r.status === 'activa');
    }
    try {
      const snap = await getDocs(query(collection(db, 'reservas'), where('usuarioId', '==', userId)));
      return snap.docs.map(d => d.data() as Reserva).filter(r => r.status === 'activa');
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'reservas');
    }
  },

  async reservarClase(claseId: string, socio: Socio): Promise<void> {
    if (isMockMode) {
      const clases = localDb.getClases();
      const clase = clases.find(c => c.id === claseId);
      if (!clase) return;
      if (clase.plazasReservadas >= clase.plazasTotales) {
        throw new Error('Clase está llena.');
      }
      if (!clase.reservadosUids) clase.reservadosUids = [];
      if (clase.reservadosUids.includes(socio.userId)) return; // Already reserved

      clase.reservadosUids.push(socio.userId);
      clase.plazasReservadas += 1;
      localDb.saveClase(clase);

      const reserva: Reserva = {
        id: 'res_' + Math.random().toString(36).substring(2, 9),
        claseId,
        usuarioId: socio.userId,
        usuarioNombre: socio.nombre,
        fecha: clase.fecha,
        horaInicio: clase.horaInicio,
        status: 'activa',
        createdAt: new Date().toISOString()
      };
      localDb.saveReserva(reserva);
      return;
    }

    try {
      const claseDocRef = doc(db, 'clases', claseId);
      const snap = await getDoc(claseDocRef);
      if (!snap.exists()) return;
      const clase = snap.data() as Clase;
      if (clase.plazasReservadas >= clase.plazasTotales) {
        throw new Error('Lo sentimos, esta clase ya está llena.');
      }
      const reservadosUids = clase.reservadosUids || [];
      if (reservadosUids.includes(socio.userId)) return;

      reservadosUids.push(socio.userId);
      await updateDoc(claseDocRef, {
        reservadosUids,
        plazasReservadas: clase.plazasReservadas + 1
      });

      const resId = `res_${claseId}_${socio.userId}`;
      const nuevaReserva: Reserva = {
        id: resId,
        claseId,
        usuarioId: socio.userId,
        usuarioNombre: socio.nombre,
        fecha: clase.fecha,
        horaInicio: clase.horaInicio,
        status: 'activa',
        createdAt: new Date().toISOString()
      };
      await setDoc(doc(db, 'reservas', resId), nuevaReserva);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `clases/${claseId}`);
    }
  },

  async cancelarReserva(claseId: string, userId: string): Promise<void> {
    if (isMockMode) {
      const clases = localDb.getClases();
      const clase = clases.find(c => c.id === claseId);
      if (clase) {
        clase.reservadosUids = (clase.reservadosUids || []).filter(uid => uid !== userId);
        clase.plazasReservadas = Math.max(0, clase.plazasReservadas - 1);
        localDb.saveClase(clase);
      }
      const reservas = localDb.getReservas();
      const r = reservas.find(res => res.claseId === claseId && res.usuarioId === userId && res.status === 'activa');
      if (r) {
        r.status = 'cancelada';
        localDb.saveReserva(r);
      }
      return;
    }

    try {
      const claseDocRef = doc(db, 'clases', claseId);
      const snap = await getDoc(claseDocRef);
      if (snap.exists()) {
        const clase = snap.data() as Clase;
        const reservadosUids = (clase.reservadosUids || []).filter(uid => uid !== userId);
        const plazasReservadas = Math.max(0, clase.plazasReservadas - 1);
        await updateDoc(claseDocRef, { reservadosUids, plazasReservadas });
      }

      const resId = `res_${claseId}_${userId}`;
      const resDocRef = doc(db, 'reservas', resId);
      const snapRes = await getDoc(resDocRef);
      if (snapRes.exists()) {
        await updateDoc(resDocRef, { status: 'cancelada' });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `reservas`);
    }
  },

  // WOD & Training Marks Services
  async getWODs(): Promise<WOD[]> {
    if (isMockMode) {
      return localDb.getWODs();
    }
    try {
      const snap = await getDocs(collection(db, 'wods'));
      if (snap.empty) {
        for (const w of SEED_WODS) {
          await setDoc(doc(db, 'wods', w.id), w);
        }
        return SEED_WODS;
      }
      return snap.docs.map(d => d.data() as WOD);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'wods');
    }
  },

  async getMarcas(userId: string): Promise<Marca[]> {
    if (isMockMode) {
      return localDb.getMarcas().filter(m => m.usuarioId === userId);
    }
    try {
      const snap = await getDocs(query(collection(db, 'marcas'), where('usuarioId', '==', userId)));
      return snap.docs.map(d => d.data() as Marca);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'marcas');
    }
  },

  async guardarMarca(userId: string, resultado: string, notas: string): Promise<Marca> {
    const marca: Marca = {
      id: 'marca_' + Math.random().toString(36).substring(2, 9),
      usuarioId: userId,
      fecha: new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }),
      resultado,
      notas,
      createdAt: new Date().toISOString()
    };

    if (isMockMode) {
      localDb.saveMarca(marca);
      
      // Also update athletic profiles S1-S4 attendance with random spike to make assistance chart dynamic!
      const activeSocio = localDb.getSocios().find(s => s.userId === userId);
      if (activeSocio) {
        // Increase attendance score!
        const randIndex = Math.floor(Math.random() * 4);
        activeSocio.asistencia[randIndex] = Math.min(100, activeSocio.asistencia[randIndex] + 10);
        localDb.saveSocio(activeSocio);
      }

      // Add dynamic feed post summarizing their workout PR or result!
      const post: MuroPost = {
        id: 'post_dyn_' + Math.random().toString(36).substring(2, 9),
        autorNombre: activeSocio?.nombre || 'Atleta',
        autorRol: 'Socio de la Comunidad',
        tiempoRelative: 'Hace unos instantes',
        contenido: `¡He completado el WOD! 💪 Resultado: ${resultado}. Notas: ${notas || '¡Esfuerzo brutal en el box!'}`,
        esPrAlert: notas.toLowerCase().includes('pr') || notas.toLowerCase().includes('récord'),
        likes: 0,
        likesUids: [],
        commentsCount: 0,
        createdAt: new Date().toISOString()
      };
      localDb.savePost(post);
      
      return marca;
    }

    try {
      await setDoc(doc(db, 'marcas', marca.id), marca);
      return marca;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `marcas/${marca.id}`);
    }
  },

  // Community Muro Services
  async getMuro(): Promise<MuroPost[]> {
    if (isMockMode) {
      return localDb.getMuro();
    }
    try {
      const snap = await getDocs(collection(db, 'muro'));
      if (snap.empty) {
        for (const p of SEED_MURO) {
          await setDoc(doc(db, 'muro', p.id), p);
        }
        return SEED_MURO;
      }
      return snap.docs.map(d => d.data() as MuroPost).sort((a,b) => b.createdAt.localeCompare(a.createdAt));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'muro');
    }
  },

  async likePost(postId: string, userId: string): Promise<void> {
    if (isMockMode) {
      localDb.likePost(postId, userId);
      return;
    }
    try {
      const postDocRef = doc(db, 'muro', postId);
      const snap = await getDoc(postDocRef);
      if (snap.exists()) {
        const post = snap.data() as MuroPost;
        const likesUids = post.likesUids || [];
        let likes = post.likes || 0;
        const likedIdx = likesUids.indexOf(userId);

        if (likedIdx >= 0) {
          likesUids.splice(likedIdx, 1);
          likes = Math.max(0, likes - 1);
        } else {
          likesUids.push(userId);
          likes += 1;
        }

        await updateDoc(postDocRef, { likesUids, likes });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `muro/${postId}`);
    }
  },

  async crearPost(autorNombre: string, autorRol: string, contenido: string): Promise<MuroPost> {
    const post: MuroPost = {
      id: 'post_' + Math.random().toString(36).substring(2, 9),
      autorNombre,
      autorRol,
      tiempoRelative: 'Hace unos instantes',
      contenido,
      likes: 0,
      likesUids: [],
      commentsCount: 0,
      createdAt: new Date().toISOString()
    };

    if (isMockMode) {
      localDb.savePost(post);
      return post;
    }

    try {
      await setDoc(doc(db, 'muro', post.id), post);
      return post;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `muro/${post.id}`);
    }
  }
};
