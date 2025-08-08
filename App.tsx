import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './components/AuthContext';
import { LoginForm } from './components/auth/LoginForm';
import { RegisterForm } from './components/auth/RegisterForm';
import { Dashboard } from './components/Dashboard';
import { Button } from './components/ui/button';
import { Card, CardContent } from './components/ui/card';
import { BookOpen, Clock, Users } from 'lucide-react';
import { Toaster } from './components/ui/sonner';

// Page d'accueil pour les utilisateurs non connectés
function LandingPage({ onShowLogin, onShowRegister }: { 
  onShowLogin: () => void; 
  onShowRegister: () => void; 
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <BookOpen className="h-8 w-8 text-blue-600" />
              <span className="text-2xl text-gray-900">LearnSmart</span>
            </div>
            <div className="space-x-4">
              <Button variant="outline" onClick={onShowLogin}>
                Connexion
              </Button>
              <Button onClick={onShowRegister}>
                Inscription
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl text-gray-900 mb-6">
            Révisez <span className="text-blue-600">intelligemment</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Utilisez la répétition espacée, les flashcards et la méthode Pomodoro 
            pour maximiser votre apprentissage et améliorer vos résultats.
          </p>
          <Button size="lg" onClick={onShowRegister} className="text-lg px-8 py-3">
            Commencer gratuitement
          </Button>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-20">
          <Card>
            <CardContent className="p-6 text-center">
              <BookOpen className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-xl mb-2">Flashcards Intelligentes</h3>
              <p className="text-gray-600">
                Créez et révisez vos flashcards avec un algorithme de répétition espacée optimisé.
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <Clock className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <h3 className="text-xl mb-2">Méthode Pomodoro</h3>
              <p className="text-gray-600">
                Organisez vos sessions d'étude avec des intervalles de temps optimisés.
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <Users className="h-12 w-12 text-purple-600 mx-auto mb-4" />
              <h3 className="text-xl mb-2">Suivi des Progrès</h3>
              <p className="text-gray-600">
                Analysez vos performances et suivez votre évolution au fil du temps.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

// Composant principal de l'application
function AppContent() {
  const { user, loading } = useAuth();
  const [currentView, setCurrentView] = useState<'landing' | 'login' | 'register' | 'dashboard'>('landing');

  useEffect(() => {
    if (user) {
      setCurrentView('dashboard');
    } else if (!loading) {
      setCurrentView('landing');
    }
  }, [user, loading]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  if (currentView === 'login') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoginForm onBackToLanding={() => setCurrentView('landing')} />
      </div>
    );
  }

  if (currentView === 'register') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <RegisterForm onBackToLanding={() => setCurrentView('landing')} />
      </div>
    );
  }

  if (currentView === 'dashboard' && user) {
    return <Dashboard />;
  }

  return (
    <LandingPage 
      onShowLogin={() => setCurrentView('login')}
      onShowRegister={() => setCurrentView('register')}
    />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
      <Toaster />
    </AuthProvider>
  );
}