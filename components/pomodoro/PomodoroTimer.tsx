import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../AuthContext';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { useNotifications } from '../../utils/notifications';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import {
  Play,
  Pause,
  Square,
  RotateCcw,
  Clock,
  Coffee,
  BookOpen,
  Settings,
  Timer as TimerIcon
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { projectId } from '../../utils/supabase/info';

type SessionType = 'work' | 'short_break' | 'long_break';
type TimerState = 'idle' | 'running' | 'paused' | 'completed';

interface PomodoroSession {
  id: string;
  type: SessionType;
  duration: number;
  subject: string;
  completed: boolean;
  actualDuration: number;
}

const SESSION_CONFIGS = {
  work: { duration: 25, label: 'Travail', icon: BookOpen, color: 'bg-red-500' },
  short_break: { duration: 5, label: 'Pause courte', icon: Coffee, color: 'bg-green-500' },
  long_break: { duration: 15, label: 'Pause longue', icon: Coffee, color: 'bg-blue-500' }
};

export function PomodoroTimer() {
  const { getAccessToken } = useAuth();
  const { schedulePomodroReminder } = useNotifications();
  const [sessionType, setSessionType] = useState<SessionType>('work');
  const [duration, setDuration] = useState(25);
  const [subject, setSubject] = useState('');
  const [timerState, setTimerState] = useState<TimerState>('idle');
  const [timeLeft, setTimeLeft] = useState(25 * 60); // en secondes
  const [currentSession, setCurrentSession] = useState<PomodoroSession | null>(null);
  const [sessions, setSessions] = useState<PomodoroSession[]>([]);
  const [pomodoroCount, setPomodoroCount] = useState(0);
  const [showSettings, setShowSettings] = useState(false);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    loadSessions();
  }, []);

  useEffect(() => {
    setTimeLeft(duration * 60);
  }, [duration]);

  useEffect(() => {
    if (timerState === 'running') {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [timerState]);

  const loadSessions = async () => {
    try {
      const token = await getAccessToken();
      if (!token) return;

      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a068ca19/pomodoro/sessions`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setSessions(data.sessions || []);
        
        // Compter les sessions de travail complétées aujourd'hui
        const today = new Date().toDateString();
        const todaySessions = data.sessions.filter((session: PomodoroSession) => 
          session.type === 'work' && 
          session.completed &&
          new Date(session.id).toDateString() === today
        );
        setPomodoroCount(todaySessions.length);
      }
    } catch (error) {
      console.error('Erreur chargement sessions:', error);
    }
  };

  const createSession = async () => {
    try {
      const token = await getAccessToken();
      if (!token) return null;

      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a068ca19/pomodoro/sessions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          type: sessionType,
          duration,
          subject: subject || `Session ${sessionType}`
        })
      });

      if (response.ok) {
        const data = await response.json();
        return data.session;
      }
    } catch (error) {
      console.error('Erreur création session:', error);
    }
    return null;
  };

  const completeSession = async (sessionId: string, actualDuration: number) => {
    try {
      const token = await getAccessToken();
      if (!token) return;

      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a068ca19/pomodoro/sessions/${sessionId}/complete`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ actualDuration })
      });

      if (response.ok) {
        await loadSessions();
      }
    } catch (error) {
      console.error('Erreur finalisation session:', error);
    }
  };

  const handleStart = async () => {
    if (timerState === 'idle') {
      const session = await createSession();
      if (session) {
        setCurrentSession(session);
        startTimeRef.current = Date.now();
        setTimerState('running');
        
        // Programmer une notification pour la fin de la session (version simplifiée)
        try {
          schedulePomodroReminder(duration);
        } catch (error) {
          console.log('Info: Notifications non disponibles dans cet environnement');
        }
        
        toast.success(`Session ${SESSION_CONFIGS[sessionType].label} démarrée !`);
      }
    } else if (timerState === 'paused') {
      setTimerState('running');
    }
  };

  const handlePause = () => {
    setTimerState('paused');
  };

  const handleStop = async () => {
    if (currentSession) {
      const actualDuration = Math.round((Date.now() - startTimeRef.current) / 1000 / 60);
      await completeSession(currentSession.id, actualDuration);
    }
    
    setTimerState('idle');
    setTimeLeft(duration * 60);
    setCurrentSession(null);
    toast.info('Session arrêtée');
  };

  const handleReset = () => {
    setTimerState('idle');
    setTimeLeft(duration * 60);
    setCurrentSession(null);
  };

  const handleTimerComplete = async () => {
    setTimerState('completed');
    
    if (currentSession) {
      await completeSession(currentSession.id, duration);
      
      if (sessionType === 'work') {
        setPomodoroCount(prev => prev + 1);
        toast.success('🍅 Pomodoro terminé ! Temps pour une pause.');
        
        // Suggérer automatiquement le type de pause suivant
        const newCount = pomodoroCount + 1;
        if (newCount % 4 === 0) {
          setSessionType('long_break');
          setDuration(SESSION_CONFIGS.long_break.duration);
        } else {
          setSessionType('short_break');
          setDuration(SESSION_CONFIGS.short_break.duration);
        }
      } else {
        toast.success('Pause terminée ! Prêt pour un nouveau Pomodoro ?');
        setSessionType('work');
        setDuration(SESSION_CONFIGS.work.duration);
      }
    }
    
    setCurrentSession(null);
    
    // Auto-reset après 3 secondes
    setTimeout(() => {
      setTimerState('idle');
      setTimeLeft(duration * 60);
    }, 3000);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((duration * 60 - timeLeft) / (duration * 60)) * 100;
  const config = SESSION_CONFIGS[sessionType];

  return (
    <div className="p-6 space-y-6">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl">Timer Pomodoro</h1>
          <p className="text-gray-600">
            Technique de gestion du temps pour optimiser votre concentration
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <Badge variant="outline">
            🍅 {pomodoroCount} aujourd'hui
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSettings(!showSettings)}
          >
            <Settings className="mr-2 h-4 w-4" />
            Réglages
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Timer principal */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <config.icon className="h-6 w-6" />
                {config.label}
                {timerState !== 'idle' && (
                  <Badge variant="secondary">
                    {timerState === 'running' ? 'En cours' : 
                     timerState === 'paused' ? 'En pause' : 'Terminé'}
                  </Badge>
                )}
              </CardTitle>
              {subject && (
                <CardDescription>{subject}</CardDescription>
              )}
            </CardHeader>
            
            <CardContent className="space-y-6">
              {/* Affichage du temps */}
              <div className="text-center">
                <div className="text-6xl md:text-8xl font-mono mb-4">
                  {formatTime(timeLeft)}
                </div>
                
                <div className="space-y-2">
                  <Progress value={progress} className={`w-full h-3 ${config.color}`} />
                  <p className="text-sm text-gray-500">
                    {Math.round(progress)}% terminé
                  </p>
                </div>
              </div>

              {/* Contrôles */}
              <div className="flex justify-center gap-4">
                {timerState === 'idle' && (
                  <Button onClick={handleStart} size="lg" className="min-w-32">
                    <Play className="mr-2 h-5 w-5" />
                    Démarrer
                  </Button>
                )}
                
                {timerState === 'running' && (
                  <>
                    <Button onClick={handlePause} variant="outline" size="lg">
                      <Pause className="mr-2 h-5 w-5" />
                      Pause
                    </Button>
                    <Button onClick={handleStop} variant="destructive" size="lg">
                      <Square className="mr-2 h-5 w-5" />
                      Arrêter
                    </Button>
                  </>
                )}
                
                {timerState === 'paused' && (
                  <>
                    <Button onClick={handleStart} size="lg">
                      <Play className="mr-2 h-5 w-5" />
                      Reprendre
                    </Button>
                    <Button onClick={handleReset} variant="outline" size="lg">
                      <RotateCcw className="mr-2 h-5 w-5" />
                      Reset
                    </Button>
                  </>
                )}
                
                {timerState === 'completed' && (
                  <div className="text-center">
                    <p className="text-lg text-green-600 mb-4">✅ Session terminée !</p>
                    <Button onClick={handleReset} size="lg">
                      <RotateCcw className="mr-2 h-5 w-5" />
                      Nouvelle session
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Panneau latéral */}
        <div className="space-y-6">
          {/* Configuration */}
          {(showSettings || timerState === 'idle') && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Type de session</Label>
                  <Select
                    value={sessionType}
                    onValueChange={(value: SessionType) => {
                      setSessionType(value);
                      setDuration(SESSION_CONFIGS[value].duration);
                    }}
                    disabled={timerState !== 'idle'}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="work">🍅 Session de travail</SelectItem>
                      <SelectItem value="short_break">☕ Pause courte</SelectItem>
                      <SelectItem value="long_break">🛋️ Pause longue</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Durée (minutes)</Label>
                  <Input
                    type="number"
                    value={duration}
                    onChange={(e) => setDuration(parseInt(e.target.value) || 25)}
                    min={1}
                    max={60}
                    disabled={timerState !== 'idle'}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Sujet (optionnel)</Label>
                  <Input
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Mathématiques, Révisions..."
                    disabled={timerState !== 'idle'}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Statistiques du jour */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <TimerIcon className="h-5 w-5" />
                Aujourd'hui
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl text-red-600 mb-1">{pomodoroCount}</div>
                  <div className="text-sm text-gray-500">Pomodoros terminés</div>
                </div>
                
                <div className="text-center">
                  <div className="text-xl">{pomodoroCount * 25}min</div>
                  <div className="text-sm text-gray-500">Temps de travail</div>
                </div>

                {pomodoroCount > 0 && (
                  <div className="text-center pt-2 border-t">
                    <p className="text-sm text-green-600">
                      🎉 Excellente productivité !
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Guide Pomodoro */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Technique Pomodoro</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                  <span>25 min de travail concentré</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>5 min de pause courte</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>15 min de pause longue (tous les 4 cycles)</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}