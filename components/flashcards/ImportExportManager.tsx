import React, { useState, useRef } from 'react';
import { useAuth } from '../AuthContext';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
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
  Download,
  Upload,
  FileText,
  AlertCircle,
  CheckCircle,
  Info
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { projectId } from '../../utils/supabase/info';

interface ImportExportManagerProps {
  onImportSuccess: () => void;
}

export function ImportExportManager({ onImportSuccess }: ImportExportManagerProps) {
  const { getAccessToken } = useAuth();
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [importResult, setImportResult] = useState<{
    imported: number;
    errors: number;
    details: string[];
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = async () => {
    try {
      setExporting(true);
      const token = await getAccessToken();
      if (!token) {
        toast.error('Erreur d\'authentification');
        return;
      }

      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a068ca19/flashcards/export`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `flashcards_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        toast.success('Export CSV terminé avec succès !');
      } else {
        toast.error('Erreur lors de l\'export');
      }
    } catch (error) {
      console.error('Erreur export:', error);
      toast.error('Erreur de connexion');
    } finally {
      setExporting(false);
    }
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      toast.error('Veuillez sélectionner un fichier CSV');
      return;
    }

    try {
      setImporting(true);
      setImportResult(null);

      const csvData = await file.text();
      const token = await getAccessToken();
      if (!token) {
        toast.error('Erreur d\'authentification');
        return;
      }

      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a068ca19/flashcards/import`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ csvData })
      });

      const result = await response.json();

      if (response.ok) {
        setImportResult(result);
        onImportSuccess();
        toast.success(result.message);
      } else {
        toast.error(result.error || 'Erreur lors de l\'import');
      }
    } catch (error) {
      console.error('Erreur import:', error);
      toast.error('Erreur lors du traitement du fichier');
    } finally {
      setImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="flex gap-2">
      {/* Bouton Export */}
      <Button
        variant="outline"
        onClick={handleExport}
        disabled={exporting}
        className="flex items-center gap-2"
      >
        <Download className="h-4 w-4" />
        {exporting ? 'Export...' : 'Exporter CSV'}
      </Button>

      {/* Dialog Import */}
      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogTrigger asChild>
          <Button variant="outline" className="flex items-center gap-2">
            <Upload className="h-4 w-4" />
            Importer CSV
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Importer des flashcards</DialogTitle>
            <DialogDescription>
              Sélectionnez un fichier CSV contenant vos flashcards.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Format CSV attendu */}
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                <strong>Format attendu :</strong> Question, Réponse, Catégorie, Tags
                <br />
                Les tags doivent être séparés par des points-virgules.
              </AlertDescription>
            </Alert>

            {/* Sélection de fichier */}
            <div className="space-y-2">
              <Label htmlFor="csv-file">Fichier CSV</Label>
              <Input
                id="csv-file"
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileSelect}
                disabled={importing}
              />
            </div>

            {/* Résultat de l'import */}
            {importResult && (
              <Alert variant={importResult.errors > 0 ? "destructive" : "default"}>
                <div className="flex items-start gap-2">
                  {importResult.errors > 0 ? (
                    <AlertCircle className="h-4 w-4 mt-0.5" />
                  ) : (
                    <CheckCircle className="h-4 w-4 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <AlertDescription>
                      <strong>Résultat de l'import :</strong>
                      <br />
                      ✅ {importResult.imported} flashcard(s) importée(s)
                      {importResult.errors > 0 && (
                        <>
                          <br />
                          ❌ {importResult.errors} erreur(s)
                        </>
                      )}
                    </AlertDescription>
                    
                    {importResult.details.length > 0 && (
                      <div className="mt-2">
                        <details className="text-sm">
                          <summary className="cursor-pointer hover:underline">
                            Voir les détails des erreurs
                          </summary>
                          <ul className="mt-1 space-y-1 text-xs">
                            {importResult.details.slice(0, 5).map((detail, index) => (
                              <li key={index}>• {detail}</li>
                            ))}
                            {importResult.details.length > 5 && (
                              <li>• ... et {importResult.details.length - 5} autres erreurs</li>
                            )}
                          </ul>
                        </details>
                      </div>
                    )}
                  </div>
                </div>
              </Alert>
            )}

            {importing && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                Traitement du fichier en cours...
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Composant pour télécharger un modèle CSV
export function CSVTemplateDownload() {
  const handleDownloadTemplate = () => {
    const template = `Question,Reponse,Categorie,Tags
"Quelle est la capitale de la France ?","Paris","Géographie","capitale;france;europe"
"Que signifie HTML ?","HyperText Markup Language","Informatique","web;html;acronyme"
"Combien font 2+2 ?","4","Mathématiques","addition;arithmétique"`;

    const blob = new Blob([template], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'modele_flashcards.csv';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
    
    toast.success('Modèle CSV téléchargé !');
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleDownloadTemplate}
      className="text-xs"
    >
      <FileText className="h-3 w-3 mr-1" />
      Télécharger un modèle
    </Button>
  );
}