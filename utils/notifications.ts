import React from 'react';

interface NotificationPermission {
  granted: boolean;
  denied: boolean;
  default: boolean;
}

interface StudyReminder {
  id: string;
  title: string;
  message: string;
  scheduledTime: Date;
  type: 'daily' | 'flashcards' | 'custom';
}

class NotificationService {
  private permission: NotificationPermission = {
    granted: false,
    denied: false,
    default: true
  };

  constructor() {
    this.checkPermission();
  }

  // Vérifier les permissions actuelles
  private checkPermission() {
    if ('Notification' in window) {
      const permission = Notification.permission;
      this.permission = {
        granted: permission === 'granted',
        denied: permission === 'denied',
        default: permission === 'default'
      };
    }
  }

  // Demander la permission pour les notifications
  async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('Les notifications ne sont pas supportées par ce navigateur');
      return false;
    }

    if (this.permission.granted) {
      return true;
    }

    try {
      const permission = await Notification.requestPermission();
      this.checkPermission();
      return permission === 'granted';
    } catch (error) {
      console.error('Erreur lors de la demande de permission:', error);
      return false;
    }
  }

  // Envoyer une notification immédiate
  async showNotification(title: string, options: NotificationOptions = {}): Promise<void> {
    if (!this.permission.granted) {
      const granted = await this.requestPermission();
      if (!granted) return;
    }

    try {
      const notification = new Notification(title, {
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        ...options
      });

      // Auto-fermer après 5 secondes
      setTimeout(() => {
        notification.close();
      }, 5000);

      return new Promise((resolve) => {
        notification.onclick = () => {
          window.focus();
          notification.close();
          resolve();
        };
      });
    } catch (error) {
      console.error('Erreur lors de l\'affichage de la notification:', error);
    }
  }

  // Programmer une notification pour plus tard (version simplifiée)
  scheduleNotification(reminder: StudyReminder): void {
    const now = new Date();
    const delay = reminder.scheduledTime.getTime() - now.getTime();

    if (delay <= 0) {
      // Notification immédiate si l'heure est déjà passée
      this.showNotification(reminder.title, {
        body: reminder.message,
        tag: reminder.id,
        requireInteraction: false
      });
      return;
    }

    // Programmer la notification (seulement si le délai est raisonnable < 24h)
    if (delay < 24 * 60 * 60 * 1000) {
      setTimeout(() => {
        this.showNotification(reminder.title, {
          body: reminder.message,
          tag: reminder.id,
          requireInteraction: false
        });
      }, delay);
    }
  }

  // Programmer des rappels de révision basés sur les flashcards dues
  async scheduleStudyReminders(dueCardsCount: number): Promise<void> {
    if (dueCardsCount === 0) return;

    // Notification simple pour informer
    if (dueCardsCount > 0) {
      setTimeout(() => {
        this.showNotification('📚 Révisions disponibles !', {
          body: `Vous avez ${dueCardsCount} flashcard${dueCardsCount > 1 ? 's' : ''} à réviser.`,
          tag: 'study-reminder'
        });
      }, 2000); // Délai de 2 secondes
    }
  }

  // Programmer des rappels Pomodoro
  schedulePomodroReminder(minutes: number): void {
    // Notification à la fin du timer
    setTimeout(() => {
      this.showNotification('🍅 Session terminée !', {
        body: minutes >= 20 ? 'Temps pour une pause bien méritée.' : 'Prêt pour une nouvelle session ?',
        tag: 'pomodoro-end'
      });
    }, minutes * 60 * 1000);
  }

  // Vérifier si les notifications sont supportées
  isSupported(): boolean {
    return 'Notification' in window;
  }

  // Obtenir le statut des permissions
  getPermissionStatus(): NotificationPermission {
    this.checkPermission();
    return this.permission;
  }

  // Envoyer une notification de test
  async testNotification(): Promise<void> {
    await this.showNotification('🎉 Notifications activées !', {
      body: 'Vous recevrez désormais des rappels pour vos révisions.',
      icon: '/favicon.ico'
    });
  }

  // Méthodes vides pour la compatibilité
  restoreScheduledNotifications(): void {
    // Version simplifiée - pas de restauration complexe
  }

  clearAllNotifications(): void {
    // Version simplifiée
  }
}

// Instance singleton
export const notificationService = new NotificationService();

// Hook React pour utiliser les notifications
export function useNotifications() {
  const [permission, setPermission] = React.useState(notificationService.getPermissionStatus());

  const requestPermission = async (): Promise<boolean> => {
    const granted = await notificationService.requestPermission();
    setPermission(notificationService.getPermissionStatus());
    return granted;
  };

  const scheduleStudyReminder = (dueCardsCount: number) => {
    notificationService.scheduleStudyReminders(dueCardsCount);
  };

  const schedulePomodroReminder = (minutes: number) => {
    notificationService.schedulePomodroReminder(minutes);
  };

  const testNotification = () => {
    notificationService.testNotification();
  };

  React.useEffect(() => {
    // Version simplifiée - pas de restauration complexe
    notificationService.restoreScheduledNotifications();
  }, []);

  return {
    permission,
    requestPermission,
    scheduleStudyReminder,
    schedulePomodroReminder,
    testNotification,
    isSupported: notificationService.isSupported()
  };
}

export default notificationService;