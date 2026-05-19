import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, GithubAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// IMPORTANTE: Substitua com suas credenciais do Firebase Console
// Firebase Console → Configurações do projeto → Seus apps → SDK Web
const firebaseConfig = {
  apiKey: "AIzaSyBumv6WklHhF8_hLM-hOXaPCQcdsck3eLo",
  authDomain: "sentra-ia.firebaseapp.com",
  projectId: "sentra-ia",
  storageBucket: "sentra-ia.firebasestorage.app",
  messagingSenderId: "514473276068",
  appId: "1:514473276068:web:94ebfecc6ca1408706ac31"
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)
export const googleProvider = new GoogleAuthProvider()
export const githubProvider = new GithubAuthProvider()

// Sempre mostra seleção de conta no Google
googleProvider.setCustomParameters({ prompt: 'select_account' })