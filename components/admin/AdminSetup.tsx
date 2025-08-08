import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Alert, AlertDescription } from '../ui/alert';
import { Shield, User } from 'lucide-react';
import { projectId, publicAnonKey } from '../../utils/supabase/info';
import { toast } from 'sonner@2.0.3';

export function AdminSetup() {
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(false);

  const createAdminAccount = async () => {
    try {
      setLoading(true);
      
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a068ca19/admin/create`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la création');
      }

      setCreated(true);
      toast.success('Compte administrateur créé avec succès !');
      
    } catch (error) {
      console.error('Erreur création admin:', error);
      toast.error('Erreur lors de la création du compte admin');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-8">
      <Card>
        <CardHeader className="text-center">
          <Shield className="h-12 w-12 text-blue-600 mx-auto mb-2" />
          <CardTitle>Configuration Administrateur</CardTitle>
          <CardDescription>
            Créer ou réinitialiser le compte administrateur par défaut
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {created ? (
            <Alert>
              <User className="h-4 w-4" />
              <AlertDescription>
                Compte administrateur créé avec succès !
                <br />
                <strong>Email :</strong> admin@learnsmart.com
                <br />
                <strong>Mot de passe :</strong> admin123
              </AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-4">
              <Alert>
                <AlertDescription>
                  Cette action créera un compte administrateur avec les identifiants :
                  <br />
                  <strong>Email :</strong> admin@learnsmart.com
                  <br />
                  <strong>Mot de passe :</strong> admin123
                </AlertDescription>
              </Alert>
              
              <Button 
                onClick={createAdminAccount} 
                disabled={loading}
                className="w-full"
              >
                {loading ? 'Création...' : 'Créer le compte Admin'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}