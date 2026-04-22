import { useState, useEffect } from 'react';
import { Activity, Target, Apple, Moon, TrendingUp, Trophy, User, Home, Settings, LogOut } from 'lucide-react';
import Dashboard from './components/Dashboard';
import ActivityTracker from './components/ActivityTracker';
import ExerciseTracker from './components/ExerciseTracker';
import NutritionTracker from './components/NutritionTracker';
import SleepTracker from './components/SleepTracker';
import ProgressTracker from './components/ProgressTracker';
import ChallengesModule from './components/ChallengesModule';
import UserProfile from './components/UserProfile';
import LoginForm from './components/LoginForm';
import LandingPage from './components/LandingPage';
import DatabaseTest from './components/DatabaseTest';
import { Button } from './components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from './components/ui/avatar';
import { Toaster } from './components/ui/sonner';
import supabase from './utils/supabase/client';
import apiService from './utils/api';

export default function App() {
  const [showLanding, setShowLanding] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);

  // Debug info
  console.log('App initialized');
  console.log('Supabase URL:', `https://${supabase.supabaseUrl}`);
  console.log('Auth state:', { isAuthenticated, currentUser: !!currentUser, loading });

  useEffect(() => {
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    try {
      console.log('Checking auth state...');
      const { data: { session }, error } = await supabase.auth.getSession();
      console.log('Session check result:', { session: !!session, error });
      
      if (session?.access_token) {
        console.log('Found session, setting access token');
        apiService.setAccessToken(session.access_token);
        try {
          const profile = await apiService.getProfile();
          console.log('Profile loaded:', profile);
          setCurrentUser(profile);
          setIsAuthenticated(true);
          setShowLanding(false);
        } catch (profileError) {
          console.log('Profile loading failed:', profileError);
          // If profile loading fails, still allow authentication but with basic user info
          setCurrentUser({
            id: session.user.id,
            name: session.user.user_metadata?.name || 'User',
            email: session.user.email,
            age: session.user.user_metadata?.age || 25,
            gender: session.user.user_metadata?.gender || 'Other',
            weight: session.user.user_metadata?.weight || 70,
            height: session.user.user_metadata?.height || 170,
            goal: session.user.user_metadata?.goal || 'General Fitness',
            xp_points: session.user.user_metadata?.xp_points || 0,
            level: session.user.user_metadata?.level || 1
          });
          setIsAuthenticated(true);
          setShowLanding(false);
        }
      } else {
        console.log('No session found');
      }
    } catch (error) {
      console.log('Auth check error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGetStarted = () => {
    setShowLanding(false);
  };

  const handleLogin = async (email: string, password: string) => {
    try {
      console.log('Attempting login for:', email);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      console.log('Login response:', { data: !!data, error });

      if (error) {
        console.log('Login error from Supabase:', error);
        throw error;
      }

      if (data.session?.access_token) {
        console.log('Login successful, setting access token');
        apiService.setAccessToken(data.session.access_token);
        
        try {
          const profile = await apiService.getProfile();
          console.log('Profile loaded after login:', profile);
          setCurrentUser(profile);
        } catch (profileError) {
          console.log('Profile loading failed after login, using session data:', profileError);
          // Fallback to session user data
          setCurrentUser({
            id: data.user.id,
            name: data.user.user_metadata?.name || 'User',
            email: data.user.email,
            age: data.user.user_metadata?.age || 25,
            gender: data.user.user_metadata?.gender || 'Other',
            weight: data.user.user_metadata?.weight || 70,
            height: data.user.user_metadata?.height || 170,
            goal: data.user.user_metadata?.goal || 'General Fitness',
            xp_points: data.user.user_metadata?.xp_points || 0,
            level: data.user.user_metadata?.level || 1
          });
        }
        
        setIsAuthenticated(true);
        return { success: true };
      } else {
        throw new Error('No session returned from login');
      }
    } catch (error) {
      console.log('Login error:', error);
      return { success: false, error: error.message || 'Login failed' };
    }
  };

  const handleSignup = async (userData: any) => {
    try {
      console.log('Attempting signup with data:', { ...userData, password: '[HIDDEN]' });
      const result = await apiService.signup(userData);
      console.log('Signup result:', result);
      return { success: true, message: 'Account created successfully! Please log in.' };
    } catch (error) {
      console.log('Signup error:', error);
      return { success: false, error: error.message || 'Signup failed' };
    }
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      apiService.setAccessToken(null);
      setIsAuthenticated(false);
      setCurrentUser(null);
      setActiveTab('dashboard');
      setShowLanding(true);
    } catch (error) {
      console.log('Logout error:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 flex items-center justify-center animate-pulse">
            <Activity className="w-8 h-8 text-white" />
          </div>
          <p className="text-gray-600">Loading HealthHive...</p>
        </div>
      </div>
    );
  }

  if (showLanding) {
    return (
      <>
        <LandingPage onGetStarted={handleGetStarted} />
        <Toaster />
      </>
    );
  }

  // Check if URL has db-test parameter for direct database testing
  const urlParams = new URLSearchParams(window.location.search);
  const showDbTest = urlParams.get('test') === 'db';

  if (showDbTest) {
    return (
      <>
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
          <div className="p-4">
            <div className="max-w-md mx-auto mb-4">
              <Button
                onClick={() => {
                  window.history.replaceState({}, '', window.location.pathname);
                  window.location.reload();
                }}
                variant="outline"
                className="w-full rounded-xl"
              >
                ← Back to HealthHive
              </Button>
            </div>
            <DatabaseTest />
          </div>
        </div>
        <Toaster />
      </>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <div className="relative">
          <LoginForm onLogin={handleLogin} onSignup={handleSignup} />
          
          {/* Database Test Button */}
          <div className="fixed bottom-4 right-4">
            <Button
              onClick={() => {
                window.location.href = '?test=db';
              }}
              variant="outline"
              size="sm"
              className="rounded-xl bg-white/80 backdrop-blur-sm"
            >
              <Settings className="w-4 h-4 mr-2" />
              Test DB
            </Button>
          </div>
        </div>
        <Toaster />
      </>
    );
  }

  if (!currentUser) {
    return (
      <>
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-600">Loading user data...</p>
          </div>
        </div>
        <Toaster />
      </>
    );
  }

  const navigation = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'activity', label: 'Activity', icon: Activity },
    { id: 'exercise', label: 'Exercise', icon: Target },
    { id: 'nutrition', label: 'Nutrition', icon: Apple },
    { id: 'sleep', label: 'Sleep', icon: Moon },
    { id: 'progress', label: 'Progress', icon: TrendingUp },
    { id: 'challenges', label: 'Challenges', icon: Trophy },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'db-test', label: 'DB Test', icon: Settings },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard user={currentUser} />;
      case 'activity':
        return <ActivityTracker user={currentUser} />;
      case 'exercise':
        return <ExerciseTracker user={currentUser} />;
      case 'nutrition':
        return <NutritionTracker user={currentUser} />;
      case 'sleep':
        return <SleepTracker user={currentUser} />;
      case 'progress':
        return <ProgressTracker user={currentUser} />;
      case 'challenges':
        return <ChallengesModule user={currentUser} />;
      case 'profile':
        return <UserProfile user={currentUser} onUserUpdate={setCurrentUser} />;
      case 'db-test':
        return <DatabaseTest />;
      default:
        return <Dashboard user={currentUser} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
      {/* Mobile Header */}
      <div className="lg:hidden bg-white/80 backdrop-blur-sm border-b border-white/20 p-4 sticky top-0 z-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 flex items-center justify-center">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-green-600 via-blue-600 to-purple-600 bg-clip-text text-transparent">
              HealthHive
            </h1>
          </div>
          <div className="flex items-center space-x-3">
            <div className="text-right">
              <p className="text-sm font-medium">{currentUser.name}</p>
              <p className="text-xs text-muted-foreground">Level {currentUser.level} • {currentUser.xp_points} XP</p>
            </div>
            <Avatar className="w-10 h-10">
              <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
              <AvatarFallback>{currentUser.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Desktop Sidebar */}
        <div className="hidden lg:flex lg:w-64 lg:flex-col">
          <div className="flex flex-col h-screen bg-white/80 backdrop-blur-sm border-r border-white/20">
            {/* Logo */}
            <div className="p-6 border-b border-white/20">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 flex items-center justify-center">
                  <Activity className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 via-blue-600 to-purple-600 bg-clip-text text-transparent">
                  HealthHive
                </h1>
              </div>
            </div>

            {/* User Info */}
            <div className="p-6 border-b border-white/20">
              <div className="flex items-center space-x-3">
                <Avatar className="w-12 h-12">
                  <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
                  <AvatarFallback>{currentUser.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{currentUser.name}</p>
                  <p className="text-sm text-muted-foreground">Level {currentUser.level} • {currentUser.xp_points} XP</p>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-6 space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-left transition-all duration-200 ${
                      activeTab === item.id
                        ? 'bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 text-white shadow-lg'
                        : 'hover:bg-white/60 text-gray-700'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Logout */}
            <div className="p-6 border-t border-white/20">
              <Button
                onClick={handleLogout}
                variant="outline"
                className="w-full flex items-center space-x-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 lg:ml-0">
          <main className="p-4 lg:p-8">
            {renderContent()}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-sm border-t border-white/20 px-4 py-2">
        <div className="flex items-center justify-around">
          {navigation.slice(0, 5).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center space-y-1 p-2 rounded-lg transition-all duration-200 ${
                  activeTab === item.id
                    ? 'text-blue-600'
                    : 'text-gray-500'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom padding for mobile */}
      <div className="lg:hidden h-20" />
      
      {/* Toast notifications */}
      <Toaster />
    </div>
  );
}