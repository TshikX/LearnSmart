import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { ImportExportManager, CSVTemplateDownload } from './ImportExportManager';
import {
  Plus,
  Search,
  BookOpen,
  Calendar,
  Trash2,
  Edit,
  Filter,
  MoreHorizontal
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { projectId } from '../../utils/supabase/info';

interface Flashcard {
  id: string;
  question: string;
  reponse: string;
  categorie: string;
  tags: string[];
  createdAt: string;
  lastReviewed: string | null;
  nextReview: string;
  difficulty: number;
  repetitions: number;
}

export function FlashcardsManager() {
  const { getAccessToken } = useAuth();
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  useEffect(() => {
    loadFlashcards();
  }, []);

  const loadFlashcards = async () => {
    try {
      const token = await getAccessToken();
      if (!token) return;

      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a068ca19/flashcards`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setFlashcards(data.flashcards || []);
      } else {
        toast.error('Erreur lors du chargement des flashcards');
      }
    } catch (error) {
      console.error('Erreur chargement flashcards:', error);
      toast.error('Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCard = async (cardId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette flashcard ?')) {
      return;
    }

    try {
      const token = await getAccessToken();
      if (!token) return;

      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a068ca19/flashcards/${cardId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        setFlashcards(prev => prev.filter(card => card.id !== cardId));
        toast.success('Flashcard supprimée');
      } else {
        toast.error('Erreur lors de la suppression');
      }
    } catch (error) {
      console.error('Erreur suppression:', error);
      toast.error('Erreur de connexion');
    }
  };

  const filteredCards = flashcards.filter(card => {
    const matchesSearch = card.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         card.reponse.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         card.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || card.categorie === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const categories = [...new Set(flashcards.map(card => card.categorie))];

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty >= 4) return 'bg-green-100 text-green-800';
    if (difficulty >= 2) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getDifficultyText = (difficulty: number) => {
    if (difficulty >= 4) return 'Facile';
    if (difficulty >= 2) return 'Moyen';
    return 'Difficile';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short'
    });
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl">Mes Flashcards</h1>
          <p className="text-gray-600">
            Gérez vos {flashcards.length} carte{flashcards.length > 1 ? 's' : ''} de révision
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-2">
          {/* Import/Export */}
          <ImportExportManager onImportSuccess={loadFlashcards} />
          
          {/* Nouvelle flashcard */}
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Nouvelle Flashcard
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <CreateFlashcardForm 
                onSuccess={() => {
                  setShowCreateDialog(false);
                  loadFlashcards();
                }}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Aide pour l'import */}
      {flashcards.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-8">
            <BookOpen className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-xl mb-2">Commencez votre collection</h3>
            <p className="text-gray-600 text-center mb-4">
              Créez votre première flashcard ou importez un fichier CSV existant.
            </p>
            <div className="flex flex-col items-center gap-2">
              <Button onClick={() => setShowCreateDialog(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Créer une flashcard
              </Button>
              <CSVTemplateDownload />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filtres */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Rechercher dans les questions, réponses ou tags..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-full md:w-48">
            <SelectValue placeholder="Catégorie" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes les catégories</SelectItem>
            {categories.map(category => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Liste des flashcards */}
      {filteredCards.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <BookOpen className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-xl mb-2">
              {flashcards.length === 0 ? 'Aucune flashcard' : 'Aucun résultat'}
            </h3>
            <p className="text-gray-600 text-center mb-4">
              {flashcards.length === 0 
                ? 'Créez votre première flashcard pour commencer à réviser'
                : 'Essayez de modifier vos critères de recherche'
              }
            </p>
            {flashcards.length === 0 && (
              <Button onClick={() => setShowCreateDialog(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Créer une flashcard
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCards.map(card => (
            <Card key={card.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <Badge variant="outline" className="text-xs">
                    {card.categorie}
                  </Badge>
                  <Badge 
                    variant="secondary" 
                    className={`text-xs ${getDifficultyColor(card.difficulty)}`}
                  >
                    {getDifficultyText(card.difficulty)}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div>
                  <h4 className="text-sm text-gray-500 mb-1">Question</h4>
                  <p className="text-sm line-clamp-3">{card.question}</p>
                </div>
                
                <div>
                  <h4 className="text-sm text-gray-500 mb-1">Réponse</h4>
                  <p className="text-sm text-gray-700 line-clamp-3">{card.reponse}</p>
                </div>
                
                {card.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {card.tags.map(tag => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
                
                <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t">
                  <div className="flex items-center">
                    <Calendar className="mr-1 h-3 w-3" />
                    Prochaine: {formatDate(card.nextReview)}
                  </div>
                  <div>
                    {card.repetitions} révision{card.repetitions > 1 ? 's' : ''}
                  </div>
                </div>
                
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    <Edit className="mr-1 h-3 w-3" />
                    Modifier
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handleDeleteCard(card.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

interface CreateFlashcardFormProps {
  onSuccess: () => void;
}

function CreateFlashcardForm({ onSuccess }: CreateFlashcardFormProps) {
  const { getAccessToken } = useAuth();
  const [formData, setFormData] = useState({
    question: '',
    reponse: '',
    categorie: '',
    tags: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.question.trim() || !formData.reponse.trim()) {
      setError('Question et réponse sont requises');
      setLoading(false);
      return;
    }

    try {
      const token = await getAccessToken();
      if (!token) {
        setError('Erreur d\'authentification');
        return;
      }

      const tags = formData.tags
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);

      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a068ca19/flashcards`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          question: formData.question.trim(),
          reponse: formData.reponse.trim(),
          categorie: formData.categorie.trim() || 'Général',
          tags
        })
      });

      if (response.ok) {
        toast.success('Flashcard créée avec succès !');
        onSuccess();
      } else {
        const data = await response.json();
        setError(data.error || 'Erreur lors de la création');
      }
    } catch (error) {
      console.error('Erreur création flashcard:', error);
      setError('Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Créer une nouvelle flashcard</DialogTitle>
        <DialogDescription>
          Ajoutez une nouvelle carte à votre collection de révision.
        </DialogDescription>
      </DialogHeader>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-2">
          <Label htmlFor="question">Question *</Label>
          <Textarea
            id="question"
            name="question"
            value={formData.question}
            onChange={handleChange}
            placeholder="Quelle est la question ?"
            required
            rows={3}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="reponse">Réponse *</Label>
          <Textarea
            id="reponse"
            name="reponse"
            value={formData.reponse}
            onChange={handleChange}
            placeholder="Quelle est la réponse ?"
            required
            rows={3}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="categorie">Catégorie</Label>
          <Input
            id="categorie"
            name="categorie"
            value={formData.categorie}
            onChange={handleChange}
            placeholder="Mathématiques, Histoire, etc."
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="tags">Tags (séparés par des virgules)</Label>
          <Input
            id="tags"
            name="tags"
            value={formData.tags}
            onChange={handleChange}
            placeholder="algèbre, équations, niveau1"
          />
        </div>

        <div className="flex gap-3 pt-4">
          <Button type="submit" disabled={loading} className="flex-1">
            {loading ? 'Création...' : 'Créer la flashcard'}
          </Button>
        </div>
      </form>
    </>
  );
}