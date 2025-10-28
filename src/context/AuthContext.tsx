import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from 'firebase/auth';
import { auth, getUserData } from '@/lib/firebase';

interface AuthContextType {
  currentUser: User | null;
  userData: any | null;
  isLoading: boolean;
  error: string | null;
  refreshUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Use a simpler approach to avoid Firebase auth issues
    const checkAuth = async () => {
      try {
        setIsLoading(true);
        
        // Check if we have a user in auth
        const user = auth.currentUser;
        setCurrentUser(user);
        
        if (user) {
          const result = await getUserData(user.uid);
          if (result.success) {
            setUserData(result.data);
            setError(null);
          } else {
            setError(result.error);
          }
        } else {
          setUserData(null);
        }
      } catch (err) {
        console.error('Auth check error:', err);
        setError('Er is een fout opgetreden bij het controleren van de authenticatie');
      } finally {
        setIsLoading(false);
      }
    };
    
    checkAuth();
    
    // Set up auth state listener if available
    let unsubscribe = () => {};
    if (typeof auth.onAuthStateChanged === 'function') {
      unsubscribe = auth.onAuthStateChanged(async (user) => {
        setCurrentUser(user);
        
        if (user) {
          try {
            const result = await getUserData(user.uid);
            if (result.success) {
              setUserData(result.data);
              setError(null);
            } else {
              setError(result.error);
            }
          } catch (err) {
            console.error('Error fetching user data:', err);
            setError('Er is een fout opgetreden bij het ophalen van gebruikersgegevens');
          }
        } else {
          setUserData(null);
        }
      });
    }

    return unsubscribe;
  }, []);

  const refreshUserData = async () => {
    if (!currentUser) return;
    
    try {
      setIsLoading(true);
      const result = await getUserData(currentUser.uid);
      if (result.success) {
        setUserData(result.data);
        setError(null);
      } else {
        setError(result.error);
      }
    } catch (err) {
      console.error('Error refreshing user data:', err);
      setError('Er is een fout opgetreden bij het vernieuwen van gebruikersgegevens');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{
      currentUser,
      userData,
      isLoading,
      error,
      refreshUserData
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}