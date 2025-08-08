import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { Badge } from '../ui/badge';
import { useNotifications } from '../../utils/notifications';
import {
  BookOpen,
  Clock,
  TrendingUp,
  Calendar,
  Timer,
  Target,
  ChevronRight
} from 'lucide-react';
import { projectId } from '../../utils/supabase/info';

interface DashboardOverviewProps {
  onNavigate: (view: 'flashcards' | 'study' | 'pomodoro') => void;
}

interface FlashcardData {
  id: string;
  question: string;
  nextReview: string;
  difficulty: number;
}

export function DashboardOverview({ onNavigate }: DashboardOverviewProps) {
  const { profile, getAccessToken } = useAuth();
  const { scheduleStudyReminder } = useNotifications();
  const [dueCards, setDueCards] = useState<FlashcardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDueCards();
  }, []);

  const loadDueCards = async () => {
    try {
      const token = await getAccessToken();
      if (!token) return;

      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a068ca19/flashcards/due`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        const dueCardsData = data.flashcards || [];
        setDueCards(dueCardsData);
        
        // Programmer des rappels si des cartes sont dues (version simplifiée)
        if (dueCardsData.length > 0) {
          try {
            scheduleStudyReminder(dueCardsData.length);
          } catch (error) {
            console.log('Info: Notifications non disponibles dans cet environnement');
          }
        }
      }
    } catch (error) {
      console.error('Erreur chargement cartes dues:', error);
    } finally {
      setLoading(false);
    }
  };

  const stats = profile?.stats || {
    totalCards: 0,
    cardsReviewed: 0,
    streakDays: 0,
    totalStudyTime: 0
  };

  const studyTimeHours = Math.floor(stats.totalStudyTime / 60);
  const studyTimeMinutes = stats.totalStudyTime % 60;

  const getStreakMessage = () => {
    if (stats.streakDays === 0) return "Commencez votre série !";
    if (stats.streakDays === 1) return "Bonne série, continuez !";
    if (stats.streakDays < 7) return "Excellente régularité !";
    return "Incroyable série !";
  };

  return (
    <div className="p-6 space-y-6">
      {/* En-tête de bienvenue */}
      <div className="mb-8">
        <h1 className="text-3xl mb-2">
          Bonjour, {profile?.prenom} ! 👋
        </h1>
        <p className="text-gray-600">
          Prêt pour une nouvelle session d'apprentissage ?
        </p>
      </div>

      {/* Cartes de révision dues */}
      {dueCards.length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center text-orange-800">
              <Calendar className="mr-2 h-5 w-5" />
              Révisions en attente
            </CardTitle>
            <CardDescription>
              Vous avez {dueCards.length} flashcard{dueCards.length > 1 ? 's' : ''} à réviser
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => onNavigate('study')} className="w-full">
              Commencer les révisions
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Statistiques principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Total Flashcards</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{stats.totalCards}</div>
            <p className="text-xs text-muted-foreground">
              Cartes créées
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Cartes révisées</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{stats.cardsReviewed}</div>
            <p className="text-xs text-muted-foreground">
              Sessions terminées
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Série actuelle</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{stats.streakDays}</div>
            <p className="text-xs text-muted-foreground">
              {getStreakMessage()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Temps d'étude</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">
              {studyTimeHours}h {studyTimeMinutes}m
            </div>
            <p className="text-xs text-muted-foreground">
              Total accumulé
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Actions rapides */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => onNavigate('flashcards')}>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BookOpen className="mr-2 h-5 w-5 text-blue-600" />
              Gérer mes flashcards
            </CardTitle>
            <CardDescription>
              Créez, modifiez et organisez vos cartes de révision
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full">
              Ouvrir
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => onNavigate('study')}>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Target className="mr-2 h-5 w-5 text-green-600" />
              Session d'étude
            </CardTitle>
            <CardDescription>
              Révisez vos flashcards avec la répétition espacée
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full">
              Commencer
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => onNavigate('pomodoro')}>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Timer className="mr-2 h-5 w-5 text-red-600" />
              Timer Pomodoro
            </CardTitle>
            <CardDescription>
              Organisez votre temps d'étude avec la technique Pomodoro
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full">
              Démarrer
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Progrès de la journée */}
      {stats.cardsReviewed > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Progrès du jour</CardTitle>
            <CardDescription>
              Votre progression d'apprentissage aujourd'hui
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Objectif quotidien</span>
                <span>{Math.min(stats.cardsReviewed, 20)}/20 cartes</span>
              </div>
              <Progress value={(Math.min(stats.cardsReviewed, 20) / 20) * 100} />
            </div>
            
            {stats.cardsReviewed >= 20 && (
              <Badge variant="default" className="bg-green-100 text-green-800">
                🎉 Objectif quotidien atteint !
              </Badge>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}