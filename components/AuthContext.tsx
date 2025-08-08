import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getSupabaseClient } from '../utils/supabase/client';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import notificationService from '../utils/notifications';

const supabase = getSupabaseClient();

interface User {
  id: string;
  email: string;
  nom: string;
  prenom: string;
  role: 'etudiant' | 'admin';
}

interface UserProfile {
  id: string;
  email: string;
  nom: string;
  prenom: string;
  role: 'etudiant' | 'admin';
  createdAt: string;
  stats: {
    totalCards: number;
    cardsReviewed: number;
    streakDays: number;
    totalStudyTime: number;
  };
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (email: string, password: string, nom: string, prenom: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  getAccessToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const getAccessToken = async (): Promise<string | null> => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error || !session) return null;
      return session.access_token;
    } catch (error) {
      console.error('Erreur récupération token:', error);
      return null;
    }
  };

  const fetchProfile = async (accessToken: string): Promise<UserProfile | null> => {
    try {
      console.log('Récupération profil avec token:', accessToken?.substring(0, 20) + '...');
      
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a068ca19/profile`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('Réponse serveur profil:', response.status, response.statusText);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Erreur récupération profil:', errorText);
        throw new Error(`Erreur ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log('Données profil reçues:', data);
      return data.profile;
    } catch (error) {
      console.error('Erreur lors de la récupération du profil:', error);
      return null;
    }
  };

  const refreshProfile = async () => {
    const token = await getAccessToken();
    if (token) {
      const profileData = await fetchProfile(token);
      setProfile(profileData);
    }
  };

  const signIn = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setLoading(true);
      console.log('Tentative de connexion pour:', email);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        console.error('Erreur Supabase Auth:', error);
        return { success: false, error: error.message };
      }

      if (data.session && data.user) {
        console.log('Session Supabase créée, récupération profil...');
        const profileData = await fetchProfile(data.session.access_token);
        
        if (profileData) {
          console.log('Profil récupéré:', profileData);
          setUser({
            id: data.user.id,
            email: profileData.email,
            nom: profileData.nom,
            prenom: profileData.prenom,
            role: profileData.role
          });
          setProfile(profileData);
        } else {
          console.error('Impossible de récupérer le profil utilisateur');
          return { success: false, error: 'Profil utilisateur non trouvé' };
        }
      }

      return { success: true };
    } catch (error) {
      console.error('Erreur connexion:', error);
      return { success: false, error: 'Erreur de connexion' };
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, nom: string, prenom: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setLoading(true);
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a068ca19/auth/signup`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password, nom, prenom, role: 'etudiant' })
      });

      const data = await response.json();

      if (!response.ok) {
        return { success: false, error: data.error || 'Erreur d\'inscription' };
      }

      // Connexion automatique après inscription
      return await signIn(email, password);
    } catch (error) {
      console.error('Erreur inscription:', error);
      return { success: false, error: 'Erreur d\'inscription' };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setProfile(null);
    } catch (error) {
      console.error('Erreur déconnexion:', error);
    }
  };

  useEffect(() => {
    // Vérifier la session au chargement
    const checkSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (session && session.user) {
          const profileData = await fetchProfile(session.access_token);
          if (profileData) {
            setUser({
              id: session.user.id,
              email: profileData.email,
              nom: profileData.nom,
              prenom: profileData.prenom,
              role: profileData.role
            });
            setProfile(profileData);
          }
        }
      } catch (error) {
        console.error('Erreur vérification session:', error);
      } finally {
        setLoading(false);
      }
    };

    checkSession();

    // Écouter les changements d'auth
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT' || !session) {
        setUser(null);
        setProfile(null);
      } else if (event === 'SIGNED_IN' && session) {
        const profileData = await fetchProfile(session.access_token);
        if (profileData) {
          setUser({
            id: session.user.id,
            email: profileData.email,
            nom: profileData.nom,
            prenom: profileData.prenom,
            role: profileData.role
          });
          setProfile(profileData);
        }
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const value = {
    user,
    profile,
    loading,
    signIn,
    signUp,
    signOut,
    refreshProfile,
    getAccessToken
  };

  return (
    <AuthContext.Provider value={value}>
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