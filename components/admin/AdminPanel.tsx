import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import {
  Users,
  BookOpen,
  Timer,
  TrendingUp,
  Search,
  Shield,
  Calendar,
  Clock
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { projectId } from '../../utils/supabase/info';

interface User {
  id: string;
  email: string;
  nom: string;
  prenom: string;
  role: string;
  createdAt: string;
  stats: {
    totalCards: number;
    cardsReviewed: number;
    streakDays: number;
    totalStudyTime: number;
  };
}

interface AdminStats {
  totalUsers: number;
  totalFlashcards: number;
  totalPomodoroSessions: number;
  activeUsers: number;
}

export function AdminPanel() {
  const { profile, getAccessToken } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (profile?.role === 'admin') {
      loadAdminData();
    }
  }, [profile]);

  const loadAdminData = async () => {
    try {
      const token = await getAccessToken();
      if (!token) return;

      // Charger les utilisateurs
      const usersResponse = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a068ca19/admin/users`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      // Charger les statistiques
      const statsResponse = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a068ca19/admin/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (usersResponse.ok) {
        const userData = await usersResponse.json();
        setUsers(userData.users || []);
      }

      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData.stats);
      }

    } catch (error) {
      console.error('Erreur chargement données admin:', error);
      toast.error('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  if (profile?.role !== 'admin') {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Shield className="h-16 w-16 text-red-500 mb-4" />
            <h2 className="text-2xl mb-2">Accès non autorisé</h2>
            <p className="text-gray-600 text-center">
              Vous devez avoir des privilèges d'administrateur pour accéder à cette page.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Chargement des données administrateur...</p>
          </div>
        </div>
      </div>
    );
  }

  const filteredUsers = users.filter(user =>
    user.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatStudyTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  return (
    <div className="p-6 space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl">Panneau d'administration</h1>
          <p className="text-gray-600">
            Gérez les utilisateurs et surveillez les statistiques de la plateforme
          </p>
        </div>
        <Badge variant="default" className="bg-red-100 text-red-800">
          <Shield className="mr-1 h-3 w-3" />
          Administrateur
        </Badge>
      </div>

      {/* Statistiques globales */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Utilisateurs totaux</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{stats.totalUsers}</div>
              <p className="text-xs text-muted-foreground">
                {stats.activeUsers} actifs cette semaine
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Flashcards créées</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{stats.totalFlashcards}</div>
              <p className="text-xs text-muted-foreground">
                {Math.round(stats.totalFlashcards / stats.totalUsers)} par utilisateur
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Sessions Pomodoro</CardTitle>
              <Timer className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{stats.totalPomodoroSessions}</div>
              <p className="text-xs text-muted-foreground">
                Toutes sessions confondues
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Taux d'engagement</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">
                {Math.round((stats.activeUsers / stats.totalUsers) * 100)}%
              </div>
              <p className="text-xs text-muted-foreground">
                Utilisateurs actifs / total
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Onglets */}
      <Tabs defaultValue="users" className="w-full">
        <TabsList>
          <TabsTrigger value="users">Utilisateurs</TabsTrigger>
          <TabsTrigger value="analytics">Analyses</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-4">
          {/* Recherche */}
          <div className="flex items-center space-x-2">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Rechercher un utilisateur..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button onClick={loadAdminData} variant="outline">
              Actualiser
            </Button>
          </div>

          {/* Tableau des utilisateurs */}
          <Card>
            <CardHeader>
              <CardTitle>Utilisateurs ({filteredUsers.length})</CardTitle>
              <CardDescription>
                Liste de tous les utilisateurs inscrits sur la plateforme
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Utilisateur</TableHead>
                    <TableHead>Rôle</TableHead>
                    <TableHead>Inscription</TableHead>
                    <TableHead>Flashcards</TableHead>
                    <TableHead>Révisions</TableHead>
                    <TableHead>Temps d'étude</TableHead>
                    <TableHead>Série</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{user.prenom} {user.nom}</p>
                          <p className="text-sm text-gray-500">{user.email}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={user.role === 'admin' ? 'default' : 'secondary'}
                          className={user.role === 'admin' ? 'bg-red-100 text-red-800' : ''}
                        >
                          {user.role === 'admin' ? 'Admin' : 'Étudiant'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center text-sm">
                          <Calendar className="mr-1 h-3 w-3" />
                          {formatDate(user.createdAt)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center text-sm">
                          <BookOpen className="mr-1 h-3 w-3" />
                          {user.stats.totalCards}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {user.stats.cardsReviewed}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center text-sm">
                          <Clock className="mr-1 h-3 w-3" />
                          {formatStudyTime(user.stats.totalStudyTime)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {user.stats.streakDays} jour{user.stats.streakDays > 1 ? 's' : ''}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Top utilisateurs par flashcards */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Top créateurs de flashcards</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {users
                    .sort((a, b) => b.stats.totalCards - a.stats.totalCards)
                    .slice(0, 5)
                    .map((user, index) => (
                      <div key={user.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Badge variant="outline" className="w-6 h-6 rounded-full p-0 flex items-center justify-center">
                            {index + 1}
                          </Badge>
                          <span className="text-sm">{user.prenom} {user.nom}</span>
                        </div>
                        <Badge variant="secondary">
                          {user.stats.totalCards} cartes
                        </Badge>
                      </div>
                    ))
                  }
                </div>
              </CardContent>
            </Card>

            {/* Top utilisateurs par temps d'étude */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Top temps d'étude</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {users
                    .sort((a, b) => b.stats.totalStudyTime - a.stats.totalStudyTime)
                    .slice(0, 5)
                    .map((user, index) => (
                      <div key={user.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Badge variant="outline" className="w-6 h-6 rounded-full p-0 flex items-center justify-center">
                            {index + 1}
                          </Badge>
                          <span className="text-sm">{user.prenom} {user.nom}</span>
                        </div>
                        <Badge variant="secondary">
                          {formatStudyTime(user.stats.totalStudyTime)}
                        </Badge>
                      </div>
                    ))
                  }
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Résumé d'activité */}
          <Card>
            <CardHeader>
              <CardTitle>Résumé d'activité</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-2xl mb-1">
                    {users.reduce((sum, user) => sum + user.stats.totalCards, 0)}
                  </div>
                  <div className="text-sm text-gray-500">Total flashcards créées</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl mb-1">
                    {users.reduce((sum, user) => sum + user.stats.cardsReviewed, 0)}
                  </div>
                  <div className="text-sm text-gray-500">Total révisions effectuées</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl mb-1">
                    {formatStudyTime(users.reduce((sum, user) => sum + user.stats.totalStudyTime, 0))}
                  </div>
                  <div className="text-sm text-gray-500">Temps d'étude cumulé</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}