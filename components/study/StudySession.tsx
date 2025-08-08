import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';
import { useNotifications } from '../../utils/notifications';
import {
  BookOpen,
  RotateCcw,
  CheckCircle,
  XCircle,
  Brain,
  Trophy,
  Clock
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { projectId } from '../../utils/supabase/info';

interface Flashcard {
  id: string;
  question: string;
  reponse: string;
  categorie: string;
  tags: string[];
  difficulty: number;
  repetitions: number;
}

type StudyPhase = 'loading' | 'question' | 'answer' | 'rating' | 'complete' | 'empty';

export function StudySession() {
  const { getAccessToken, refreshProfile } = useAuth();
  const { scheduleStudyReminder } = useNotifications();
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [phase, setPhase] = useState<StudyPhase>('loading');
  const [showAnswer, setShowAnswer] = useState(false);
  const [sessionStats, setSessionStats] = useState({
    total: 0,
    reviewed: 0,
    correct: 0,
    startTime: Date.now()
  });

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
        const dueCards = data.flashcards || [];
        
        setFlashcards(dueCards);
        setSessionStats(prev => ({ ...prev, total: dueCards.length }));
        
        if (dueCards.length === 0) {
          setPhase('empty');
        } else {
          setPhase('question');
        }
      } else {
        toast.error('Erreur lors du chargement des cartes');
      }
    } catch (error) {
      console.error('Erreur chargement cartes dues:', error);
      toast.error('Erreur de connexion');
    }
  };

  const handleRevealAnswer = () => {
    setShowAnswer(true);
    setPhase('rating');
  };

  const handleRating = async (quality: number) => {
    const currentCard = flashcards[currentCardIndex];
    if (!currentCard) return;

    try {
      const token = await getAccessToken();
      if (!token) return;

      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a068ca19/flashcards/${currentCard.id}/review`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ quality })
      });

      if (response.ok) {
        setSessionStats(prev => ({
          ...prev,
          reviewed: prev.reviewed + 1,
          correct: quality >= 3 ? prev.correct + 1 : prev.correct
        }));

        // Passer à la carte suivante
        if (currentCardIndex < flashcards.length - 1) {
          setCurrentCardIndex(prev => prev + 1);
          setShowAnswer(false);
          setPhase('question');
        } else {
          setPhase('complete');
          await refreshProfile();
          
          // Programmer des rappels pour la prochaine session (version simplifiée)
          try {
            scheduleStudyReminder(0);
          } catch (error) {
            console.log('Info: Notifications non disponibles dans cet environnement');
          }
        }
      } else {
        toast.error('Erreur lors de l\'enregistrement');
      }
    } catch (error) {
      console.error('Erreur révision:', error);
      toast.error('Erreur de connexion');
    }
  };

  const resetSession = () => {
    setCurrentCardIndex(0);
    setShowAnswer(false);
    setSessionStats({
      total: flashcards.length,
      reviewed: 0,
      correct: 0,
      startTime: Date.now()
    });
    setPhase('question');
  };

  const currentCard = flashcards[currentCardIndex];
  const progress = flashcards.length > 0 ? (sessionStats.reviewed / flashcards.length) * 100 : 0;
  const accuracy = sessionStats.reviewed > 0 ? (sessionStats.correct / sessionStats.reviewed) * 100 : 0;

  if (phase === 'loading') {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Chargement de vos révisions...</p>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'empty') {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <CheckCircle className="h-16 w-16 text-green-500 mb-4" />
            <h2 className="text-2xl mb-2">Toutes vos révisions sont à jour ! 🎉</h2>
            <p className="text-gray-600 text-center mb-6">
              Vous n'avez aucune flashcard à réviser pour le moment. 
              Vos prochaines révisions apparaîtront selon l'algorithme de répétition espacée.
            </p>
            <Button onClick={() => window.location.reload()}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Vérifier à nouveau
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (phase === 'complete') {
    const sessionDuration = Math.round((Date.now() - sessionStats.startTime) / 1000 / 60);
    
    return (
      <div className="p-6">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Trophy className="h-16 w-16 text-yellow-500 mb-4" />
            <h2 className="text-2xl mb-2">Session terminée ! 🎉</h2>
            <p className="text-gray-600 text-center mb-6">
              Félicitations, vous avez terminé votre session de révision.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-md mb-6">
              <div className="text-center">
                <div className="text-2xl text-blue-600">{sessionStats.reviewed}</div>
                <div className="text-sm text-gray-500">Cartes révisées</div>
              </div>
              <div className="text-center">
                <div className="text-2xl text-green-600">{accuracy.toFixed(0)}%</div>
                <div className="text-sm text-gray-500">Précision</div>
              </div>
              <div className="text-center">
                <div className="text-2xl text-purple-600">{sessionDuration}min</div>
                <div className="text-sm text-gray-500">Durée</div>
              </div>
            </div>
            
            <div className="flex gap-4">
              <Button onClick={resetSession} variant="outline">
                <RotateCcw className="mr-2 h-4 w-4" />
                Nouvelle session
              </Button>
              <Button onClick={() => window.location.reload()}>
                Retour au tableau de bord
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* En-tête avec progression */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl">Session de révision</h1>
          <Badge variant="outline">
            {sessionStats.reviewed + 1} / {flashcards.length}
          </Badge>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Progression</span>
            <span>{sessionStats.reviewed} / {flashcards.length} cartes</span>
          </div>
          <Progress value={progress} className="w-full" />
        </div>

        {sessionStats.reviewed > 0 && (
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center">
              <CheckCircle className="mr-1 h-4 w-4 text-green-500" />
              {sessionStats.correct} bonnes réponses
            </div>
            <div className="flex items-center">
              <Clock className="mr-1 h-4 w-4" />
              {Math.round((Date.now() - sessionStats.startTime) / 1000 / 60)} min
            </div>
          </div>
        )}
      </div>

      {/* Carte de révision */}
      {currentCard && (
        <div className="max-w-2xl mx-auto">
          <Card className="min-h-96">
            <CardHeader>
              <div className="flex items-center justify-between">
                <Badge variant="outline">{currentCard.categorie}</Badge>
                <div className="flex gap-2">
                  {currentCard.tags.map(tag => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-6">
              {/* Question */}
              <div>
                <h3 className="text-sm text-gray-500 mb-2">Question</h3>
                <div className="text-lg p-4 bg-blue-50 rounded-lg">
                  {currentCard.question}
                </div>
              </div>

              {/* Réponse (si révélée) */}
              {showAnswer && (
                <div>
                  <h3 className="text-sm text-gray-500 mb-2">Réponse</h3>
                  <div className="text-lg p-4 bg-green-50 rounded-lg">
                    {currentCard.reponse}
                  </div>
                </div>
              )}

              {/* Actions selon la phase */}
              {phase === 'question' && (
                <div className="flex justify-center pt-4">
                  <Button onClick={handleRevealAnswer} size="lg">
                    <Brain className="mr-2 h-5 w-5" />
                    Révéler la réponse
                  </Button>
                </div>
              )}

              {phase === 'rating' && (
                <div className="space-y-4 pt-4">
                  <Alert>
                    <AlertDescription>
                      Évaluez la difficulté de cette carte pour optimiser vos futures révisions :
                    </AlertDescription>
                  </Alert>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Button
                      variant="outline"
                      onClick={() => handleRating(1)}
                      className="h-auto py-4 flex flex-col items-center text-red-600 hover:text-red-700"
                    >
                      <XCircle className="h-6 w-6 mb-1" />
                      <span className="font-semibold">Difficile</span>
                      <span className="text-xs">Je ne savais pas</span>
                    </Button>
                    
                    <Button
                      variant="outline"
                      onClick={() => handleRating(3)}
                      className="h-auto py-4 flex flex-col items-center text-yellow-600 hover:text-yellow-700"
                    >
                      <Brain className="h-6 w-6 mb-1" />
                      <span className="font-semibold">Moyen</span>
                      <span className="text-xs">J'ai hésité</span>
                    </Button>
                    
                    <Button
                      variant="outline"
                      onClick={() => handleRating(4)}
                      className="h-auto py-4 flex flex-col items-center text-green-600 hover:text-green-700"
                    >
                      <CheckCircle className="h-6 w-6 mb-1" />
                      <span className="font-semibold">Facile</span>
                      <span className="text-xs">Je savais bien</span>
                    </Button>
                    
                    <Button
                      variant="outline"
                      onClick={() => handleRating(5)}
                      className="h-auto py-4 flex flex-col items-center text-blue-600 hover:text-blue-700"
                    >
                      <Trophy className="h-6 w-6 mb-1" />
                      <span className="font-semibold">Parfait</span>
                      <span className="text-xs">Réponse immédiate</span>
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}