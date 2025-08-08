import React, { useState } from 'react';
import { useAuth } from '../AuthContext';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { Separator } from '../ui/separator';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { ProfileForm } from './ProfileForm';
import { ProfileStats } from './ProfileStats';
import { NotificationSettings } from '../notifications/NotificationSettings';
import { User, Shield } from 'lucide-react';

export function ProfileSettings() {
  const { user, profile } = useAuth();

  if (!profile) {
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
      <div className="flex items-center gap-4">
        <Avatar className="h-16 w-16">
          <AvatarFallback className="text-lg">
            {profile.prenom?.charAt(0)}{profile.nom?.charAt(0)}
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-3xl">{profile.prenom} {profile.nom}</h1>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant={profile.role === 'admin' ? 'default' : 'secondary'}>
              {profile.role === 'admin' ? (
                <>
                  <Shield className="mr-1 h-3 w-3" />
                  Administrateur
                </>
              ) : (
                <>
                  <User className="mr-1 h-3 w-3" />
                  Étudiant
                </>
              )}
            </Badge>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Formulaire de profil */}
        <ProfileForm />
        
        {/* Statistiques */}
        <ProfileStats />
      </div>

      {/* Paramètres de notifications */}
      <div className="mt-6">
        <NotificationSettings />
      </div>
    </div>
  );
}