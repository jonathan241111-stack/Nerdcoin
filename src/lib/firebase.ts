// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from "firebase/auth";
import { getFirestore, doc, setDoc, getDoc, updateDoc } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "demo-key",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "demo-domain.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "demo-project",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "demo-bucket.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "123456789012",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:123456789012:web:demo"
};

// Initialize Firebase
let app;
let auth;
let db;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} catch (error) {
  console.error("Firebase initialization error:", error);
  // Create mock implementations for auth and db
  auth = {
    currentUser: null,
    onAuthStateChanged: (callback) => {
      callback(null);
      return () => {};
    }
  } as any;
  
  db = {} as any;
}

export { auth, db };

// User authentication functions
export const registerUser = async (email: string, password: string, displayName: string) => {
  try {
    if (!auth.currentUser) {
      console.warn("Using mock auth - registration simulated");
      return { 
        success: true, 
        user: { 
          uid: "mock-uid", 
          email, 
          displayName 
        } 
      };
    }
    
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Update profile with display name
    await updateProfile(user, { displayName });
    
    // Create user document in Firestore
    await setDoc(doc(db, "users", user.uid), {
      email,
      displayName,
      createdAt: new Date().toISOString(),
      favorites: [],
      settings: {
        defaultCrypto: "BTC",
        theme: "light",
        autoRefresh: true,
        refreshInterval: 30
      }
    });
    
    return { success: true, user };
  } catch (error: any) {
    return { 
      success: false, 
      error: error.message || "Er is een fout opgetreden bij het registreren" 
    };
  }
};

export const loginUser = async (email: string, password: string) => {
  try {
    if (!auth.currentUser) {
      console.warn("Using mock auth - login simulated");
      return { 
        success: true, 
        user: { 
          uid: "mock-uid", 
          email, 
          displayName: email.split('@')[0] 
        } 
      };
    }
    
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return { success: true, user: userCredential.user };
  } catch (error: any) {
    return { 
      success: false, 
      error: error.message || "Er is een fout opgetreden bij het inloggen" 
    };
  }
};

export const logoutUser = async () => {
  try {
    if (!auth.currentUser) {
      console.warn("Using mock auth - logout simulated");
      return { success: true };
    }
    
    await signOut(auth);
    return { success: true };
  } catch (error: any) {
    return { 
      success: false, 
      error: error.message || "Er is een fout opgetreden bij het uitloggen" 
    };
  }
};

// User data functions
export const getUserData = async (userId: string) => {
  try {
    if (!db || !userId) {
      console.warn("Using mock db - returning mock user data");
      return { 
        success: true, 
        data: {
          email: "demo@example.com",
          displayName: "Demo User",
          createdAt: new Date().toISOString(),
          favorites: ["BTC", "ETH"],
          settings: {
            defaultCrypto: "BTC",
            theme: "light",
            autoRefresh: true,
            refreshInterval: 30
          }
        } 
      };
    }
    
    const docRef = doc(db, "users", userId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return { success: true, data: docSnap.data() };
    } else {
      return { success: false, error: "Gebruiker niet gevonden" };
    }
  } catch (error: any) {
    return { 
      success: false, 
      error: error.message || "Er is een fout opgetreden bij het ophalen van gebruikersgegevens" 
    };
  }
};

export const updateUserData = async (userId: string, data: any) => {
  try {
    if (!db || !userId) {
      console.warn("Using mock db - update simulated");
      return { success: true };
    }
    
    const docRef = doc(db, "users", userId);
    await updateDoc(docRef, data);
    return { success: true };
  } catch (error: any) {
    return { 
      success: false, 
      error: error.message || "Er is een fout opgetreden bij het bijwerken van gebruikersgegevens" 
    };
  }
};

// Add crypto to favorites
export const addToFavorites = async (userId: string, cryptoSymbol: string) => {
  try {
    if (!db || !userId) {
      console.warn("Using mock db - add to favorites simulated");
      return { success: true };
    }
    
    const docRef = doc(db, "users", userId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const userData = docSnap.data();
      const favorites = userData.favorites || [];
      
      if (!favorites.includes(cryptoSymbol)) {
        await updateDoc(docRef, {
          favorites: [...favorites, cryptoSymbol]
        });
      }
      
      return { success: true };
    } else {
      return { success: false, error: "Gebruiker niet gevonden" };
    }
  } catch (error: any) {
    return { 
      success: false, 
      error: error.message || "Er is een fout opgetreden bij het toevoegen aan favorieten" 
    };
  }
};

// Remove crypto from favorites
export const removeFromFavorites = async (userId: string, cryptoSymbol: string) => {
  try {
    if (!db || !userId) {
      console.warn("Using mock db - remove from favorites simulated");
      return { success: true };
    }
    
    const docRef = doc(db, "users", userId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const userData = docSnap.data();
      const favorites = userData.favorites || [];
      
      await updateDoc(docRef, {
        favorites: favorites.filter((symbol: string) => symbol !== cryptoSymbol)
      });
      
      return { success: true };
    } else {
      return { success: false, error: "Gebruiker niet gevonden" };
    }
  } catch (error: any) {
    return { 
      success: false, 
      error: error.message || "Er is een fout opgetreden bij het verwijderen uit favorieten" 
    };
  }
};

// Save user settings
export const saveUserSettings = async (userId: string, settings: any) => {
  try {
    if (!db || !userId) {
      console.warn("Using mock db - save settings simulated");
      return { success: true };
    }
    
    const docRef = doc(db, "users", userId);
    await updateDoc(docRef, { settings });
    return { success: true };
  } catch (error: any) {
    return { 
      success: false, 
      error: error.message || "Er is een fout opgetreden bij het opslaan van instellingen" 
    };
  }
};