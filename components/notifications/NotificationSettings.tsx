import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';
import { Alert, AlertDescription } from '../ui/alert';
import { Badge } from '../ui/badge';
import { 
  Bell, 
  BellOff, 
  Settings, 
  TestTube, 
  Info,
  CheckCircle,
  XCircle,
  AlertTriangle
} from 'lucide-react';
import { useNotifications } from '../../utils/notifications';
import { toast } from 'sonner@2.0.3';

export function NotificationSettings() {
  const { 
    permission, 
    requestPermission, 
    testNotification, 
    isSupported 
  } = useNotifications();
  
  const [settings, setSettings] = useState({
    studyReminders: true,
    pomodoroNotifications: true,
    dailyReminders: true
  });

  useEffect(() => {
    // Charger les paramètres depuis localStorage
    const savedSettings = localStorage.getItem('notificationSettings');
    if (savedSettings) {
      try {
        setSettings(JSON.parse(savedSettings));
      } catch (error) {
        console.error('Erreur chargement paramètres notifications:', error);
      }
    }
  }, []);

  const updateSettings = (key: keyof typeof settings, value: boolean) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    localStorage.setItem('notificationSettings', JSON.stringify(newSettings));
  };

  const handleRequestPermission = async () => {
    const granted = await requestPermission();
    if (granted) {
      toast.success('Notifications activées avec succès !');
      testNotification();
    } else {
      toast.error('Permissions refusées. Vous pouvez les activer dans les paramètres de votre navigateur.');
    }
  };

  const handleTestNotification = () => {
    if (!permission.granted) {
      toast.error('Veuillez d\'abord autoriser les notifications');
      return;
    }
    testNotification();
  };

  const getPermissionIcon = () => {
    if (permission.granted) return <CheckCircle className="h-4 w-4 text-green-600" />;
    if (permission.denied) return <XCircle className="h-4 w-4 text-red-600" />;
    return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
  };

  const getPermissionText = () => {
    if (permission.granted) return 'Autorisées';
    if (permission.denied) return 'Refusées';
    return 'Non configurées';
  };

  const getPermissionDescription = () => {
    if (permission.granted) return 'Vous recevrez des rappels pour vos révisions';
    if (permission.denied) return 'Activez les notifications dans les paramètres de votre navigateur';
    return 'Cliquez pour autoriser les notifications de rappel';
  };

  if (!isSupported) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BellOff className="h-5 w-5" />
            Notifications non supportées
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              Votre navigateur ne supporte pas les notifications push. 
              Essayez avec Chrome, Firefox ou Safari récent.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Notifications de révision
        </CardTitle>
        <CardDescription>
          Recevez des rappels automatiques pour optimiser vos sessions d'étude.
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Statut des permissions */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-3">
            {getPermissionIcon()}
            <div>
              <p className="font-medium">Statut : {getPermissionText()}</p>
              <p className="text-sm text-gray-600">{getPermissionDescription()}</p>
            </div>
          </div>
          
          <div className="flex gap-2">
            {!permission.granted && (
              <Button 
                onClick={handleRequestPermission}
                size="sm"
              >
                Autoriser
              </Button>
            )}
            
            {permission.granted && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleTestNotification}
              >
                <TestTube className="mr-2 h-3 w-3" />
                Tester
              </Button>
            )}
          </div>
        </div>

        {/* Paramètres de notifications */}
        {permission.granted && (
          <div className="space-y-4">
            <h4 className="font-medium">Types de rappels disponibles</h4>
            
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <div>
                  <p className="font-medium">Rappels de révision</p>
                  <p className="text-sm text-gray-600">Notifications quand des flashcards sont dues</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <div>
                  <p className="font-medium">Fin de Pomodoro</p>
                  <p className="text-sm text-gray-600">Notifications à la fin des sessions de travail</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Instructions pour réactiver si refusées */}
        {permission.denied && (
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              <strong>Pour réactiver les notifications :</strong>
              <br />
              1. Cliquez sur l'icône 🔒 ou ⚙️ dans la barre d'adresse
              <br />
              2. Autorisez les notifications pour ce site
              <br />
              3. Rechargez la page
            </AlertDescription>
          </Alert>
        )}

        {/* Info sur le fonctionnement */}
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            <strong>Comment ça marche :</strong>
            <br />
            Les rappels sont programmés automatiquement basés sur votre algorithme de répétition espacée. 
            Vous recevrez des notifications même si l'onglet est fermé (selon votre navigateur).
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}