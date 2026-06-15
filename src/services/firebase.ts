import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, collection, doc, addDoc, getDoc, getDocs, updateDoc, deleteDoc, query, where, orderBy, limit, serverTimestamp, Timestamp } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, GoogleAuthProvider, signInWithPopup, sendPasswordResetEmail, deleteUser, updatePassword, onAuthStateChanged, type User } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// Auth functions
export async function loginEmail(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function registerEmail(email: string, password: string) {
  return createUserWithEmailAndPassword(auth, email, password);
}

export async function loginGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function logout() {
  return signOut(auth);
}

export async function resetPassword(email: string) {
  return sendPasswordResetEmail(auth, email);
}

export async function changePassword(newPassword: string) {
  if (auth.currentUser) {
    return updatePassword(auth.currentUser, newPassword);
  }
}

export async function deleteAccount() {
  if (auth.currentUser) {
    const uid = auth.currentUser.uid;
    await deleteDoc(doc(db, 'usuarios', uid));
    return deleteUser(auth.currentUser);
  }
}

// Firestore - Usuarios
export async function salvarUsuario(uid: string, dados: Record<string, unknown>) {
  const ref = doc(db, 'usuarios', uid);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    await updateDoc(ref, dados);
  } else {
    const { setDoc } = await import('firebase/firestore');
    await setDoc(ref, { ...dados, criadoEm: serverTimestamp() });
  }
}

export async function buscarUsuario(uid: string) {
  const snap = await getDoc(doc(db, 'usuarios', uid));
  return snap.exists() ? snap.data() : null;
}

// Firestore - Conversas
export async function criarConversa(usuarioId: string, titulo: string) {
  const ref = await addDoc(collection(db, 'conversas'), {
    usuarioId,
    titulo,
    criadoEm: serverTimestamp(),
    atualizadoEm: serverTimestamp(),
    favorita: false,
  });
  return ref.id;
}

export async function buscarConversas(usuarioId: string) {
  const q = query(
    collection(db, 'conversas'),
    where('usuarioId', '==', usuarioId),
    orderBy('atualizadoEm', 'desc'),
    limit(50)
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function adicionarMensagem(conversaId: string, remetente: 'usuario' | 'ia', conteudo: string) {
  await addDoc(collection(db, 'conversas', conversaId, 'mensagens'), {
    remetente,
    conteudo,
    criadoEm: serverTimestamp(),
    tipo: 'texto',
    lida: false,
  });
  await updateDoc(doc(db, 'conversas', conversaId), {
    atualizadoEm: serverTimestamp(),
  });
}

export async function buscarMensagens(conversaId: string) {
  const q = query(
    collection(db, 'conversas', conversaId, 'mensagens'),
    orderBy('criadoEm', 'asc')
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function deletarConversa(conversaId: string) {
  await deleteDoc(doc(db, 'conversas', conversaId));
}

export { onAuthStateChanged, type User, serverTimestamp, Timestamp };
