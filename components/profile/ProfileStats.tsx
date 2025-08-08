import React from 'react';
import { useAuth } from '../AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { BookOpen, Target, TrendingUp, Clock, Calendar } from 'lucide-react';

export function ProfileStats() {
  const { profile } = useAuth();

  if (!profile) return null;

  const stats = profile.stats || {
    totalCards: 0,
    cardsReviewed: 0,
    streakDays: 0,
    totalStudyTime: 0
  };

  const formatStudyTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Informations du compte */}
      <Card>
        <CardHeader>
          <CardTitle>Informations du compte</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">Membre depuis</span>
            <div className="flex items-center text-sm">
              <Calendar className="mr-1 h-3 w-3" />
              {formatDate(profile.createdAt)}
            </div>
          </div>
          <Separator />
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">Statut</span>
            <Badge variant={profile.role === 'admin' ? 'default' : 'secondary'}>
              {profile.role === 'admin' ? 'Administrateur' : 'Étudiant'}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Statistiques d'apprentissage */}
      <Card>
        <CardHeader>
          <CardTitle>Statistiques d'apprentissage</CardTitle>
          <CardDescription>
            Vos performances et progrès
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <BookOpen className="h-8 w-8 text-blue-600" />
              </div>
              <div className="text-2xl mb-1">{stats.totalCards}</div>
              <div className="text-sm text-gray-500">Flashcards créées</div>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Target className="h-8 w-8 text-green-600" />
              </div>
              <div className="text-2xl mb-1">{stats.cardsReviewed}</div>
              <div className="text-sm text-gray-500">Révisions effectuées</div>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <TrendingUp className="h-8 w-8 text-purple-600" />
              </div>
              <div className="text-2xl mb-1">{stats.streakDays}</div>
              <div className="text-sm text-gray-500">Jours consécutifs</div>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Clock className="h-8 w-8 text-orange-600" />
              </div>
              <div className="text-2xl mb-1">{formatStudyTime(stats.totalStudyTime)}</div>
              <div className="text-sm text-gray-500">Temps d'étude</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}