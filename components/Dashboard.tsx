import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { Sidebar, SidebarContent, SidebarTrigger } from './ui/sidebar';
import { DashboardOverview } from './dashboard/DashboardOverview';
import { FlashcardsManager } from './flashcards/FlashcardsManager';
import { StudySession } from './study/StudySession';
import { PomodoroTimer } from './pomodoro/PomodoroTimer';
import { AdminPanel } from './admin/AdminPanel';
import { ProfileSettings } from './profile/ProfileSettings';
import { Button } from './ui/button';
import { Avatar, AvatarFallback } from './ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import {
  Home,
  BookOpen,
  Clock,
  Timer,
  Settings,
  LogOut,
  Shield,
  Menu
} from 'lucide-react';

type ViewType = 'overview' | 'flashcards' | 'study' | 'pomodoro' | 'admin' | 'profile';

export function Dashboard() {
  const { user, profile, signOut } = useAuth();
  const [currentView, setCurrentView] = useState<ViewType>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    { id: 'overview', name: 'Tableau de bord', icon: Home },
    { id: 'flashcards', name: 'Flashcards', icon: BookOpen },
    { id: 'study', name: 'Session d\'étude', icon: Clock },
    { id: 'pomodoro', name: 'Pomodoro', icon: Timer },
  ];

  const adminNavigation = profile?.role === 'admin' ? [
    { id: 'admin', name: 'Administration', icon: Shield },
  ] : [];

  const handleSignOut = async () => {
    await signOut();
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'overview':
        return <DashboardOverview onNavigate={setCurrentView} />;
      case 'flashcards':
        return <FlashcardsManager />;
      case 'study':
        return <StudySession />;
      case 'pomodoro':
        return <PomodoroTimer />;
      case 'admin':
        return profile?.role === 'admin' ? <AdminPanel /> : <DashboardOverview onNavigate={setCurrentView} />;
      case 'profile':
        return <ProfileSettings />;
      default:
        return <DashboardOverview onNavigate={setCurrentView} />;
    }
  };

  return (
    <div className="h-screen flex bg-gray-50">
      {/* Sidebar pour mobile */}
      <div className={`${sidebarOpen ? 'block' : 'hidden'} md:hidden fixed inset-0 z-50`}>
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)}></div>
        <div className="fixed inset-y-0 left-0 flex flex-col w-64 bg-white">
          <SidebarContent
            navigation={navigation}
            adminNavigation={adminNavigation}
            currentView={currentView}
            onViewChange={setCurrentView}
            onClose={() => setSidebarOpen(false)}
          />
        </div>
      </div>

      {/* Sidebar pour desktop */}
      <div className="hidden md:flex md:flex-shrink-0">
        <div className="flex flex-col w-64">
          <SidebarContent
            navigation={navigation}
            adminNavigation={adminNavigation}
            currentView={currentView}
            onViewChange={setCurrentView}
          />
        </div>
      </div>

      {/* Contenu principal */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center">
              <Button
                variant="ghost"
                size="sm"
                className="md:hidden mr-2"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </Button>
              <h1 className="text-xl text-gray-900">LearnSmart</h1>
            </div>

            <div className="flex items-center space-x-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>
                        {profile?.prenom?.charAt(0)}{profile?.nom?.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="flex flex-col space-y-1 p-2">
                    <p className="text-sm leading-none">{profile?.prenom} {profile?.nom}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {profile?.email}
                    </p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setCurrentView('profile')}>
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Profil</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleSignOut}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Déconnexion</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Contenu de la page */}
        <main className="flex-1 overflow-y-auto">
          {renderCurrentView()}
        </main>
      </div>
    </div>
  );
}

interface SidebarContentProps {
  navigation: Array<{ id: string; name: string; icon: React.ComponentType<any> }>;
  adminNavigation: Array<{ id: string; name: string; icon: React.ComponentType<any> }>;
  currentView: string;
  onViewChange: (view: ViewType) => void;
  onClose?: () => void;
}

function SidebarContent({ navigation, adminNavigation, currentView, onViewChange, onClose }: SidebarContentProps) {
  return (
    <div className="flex flex-col h-full bg-white border-r">
      <div className="flex items-center h-16 px-4 border-b">
        <BookOpen className="h-8 w-8 text-blue-600" />
        <span className="ml-2 text-xl text-gray-900">LearnSmart</span>
      </div>

      <nav className="flex-1 px-2 py-4 space-y-1">
        {navigation.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => {
                onViewChange(item.id as ViewType);
                onClose?.();
              }}
              className={`w-full flex items-center px-2 py-2 text-sm rounded-md transition-colors ${
                currentView === item.id
                  ? 'bg-blue-100 text-blue-900'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <Icon className="mr-3 h-5 w-5" />
              {item.name}
            </button>
          );
        })}

        {adminNavigation.length > 0 && (
          <>
            <div className="border-t pt-4 mt-4">
              <p className="px-2 text-xs text-gray-500 uppercase tracking-wider mb-2">
                Administration
              </p>
              {adminNavigation.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onViewChange(item.id as ViewType);
                      onClose?.();
                    }}
                    className={`w-full flex items-center px-2 py-2 text-sm rounded-md transition-colors ${
                      currentView === item.id
                        ? 'bg-red-100 text-red-900'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="mr-3 h-5 w-5" />
                    {item.name}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </nav>
    </div>
  );
}