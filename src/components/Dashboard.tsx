import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { 
  Activity, 
  Dumbbell, 
  Apple, 
  Moon, 
  TrendingUp, 
  Trophy, 
  Calendar,
  Target,
  Zap,
  Star,
  Plus,
  BarChart3,
  Timer,
  Flame
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { ImageWithFallback } from './figma/ImageWithFallback';
import apiService from '../utils/api';

interface User {
  id: string;
  name: string;
  email: string;
  age: number;
  gender: string;
  weight: number;
  height: number;
  goal: string;
  xp_points: number;
  level: number;
}

interface DashboardProps {
  user: User;
}

export default function Dashboard({ user }: DashboardProps) {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const data = await apiService.getDashboardData();
      setDashboardData(data);
    } catch (error) {
      console.log('Error fetching dashboard data:', error);
      // Set fallback data with realistic Indian context
      setDashboardData({
        stats: {
          total_activities: 15,
          total_exercises: 8,
          total_nutrition_entries: 12,
          today_activities: 2,
          today_exercises: 1,
          today_calories: 320,
          current_streak: 3
        },
        recent_activities: [
          {
            id: 1,
            type: 'मॉर्निंग वॉक',
            created_at: new Date().toISOString(),
            calories: 120,
            duration: 30,
            steps: 3500
          },
          {
            id: 2,
            type: 'योगा सेशन',
            created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
            calories: 80,
            duration: 25
          },
          {
            id: 3,
            type: 'स्ट्रेचिंग',
            created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            calories: 45,
            duration: 15
          }
        ],
        recent_exercises: [
          {
            id: 4,
            name: 'पुश अप्स',
            created_at: new Date().toISOString(),
            calories: 200,
            duration: 20
          },
          {
            id: 5,
            name: 'स्क्वाट्स',
            created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
            calories: 150,
            duration: 15
          }
        ],
        active_challenges: [
          {
            id: 1,
            title: '10K स्टेप्स चैलेंज',
            progress: 4,
            target: 7
          },
          {
            id: 2,
            title: 'मॉर्निंग योगा',
            progress: 2,
            target: 5
          }
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  // Realistic weekly progress data for Indian fitness context
  const weeklyProgress = [
    { day: 'सोम', calories: 520, workouts: 1, sleep: 7.5, steps: 8500 },
    { day: 'मंगल', calories: 680, workouts: 1, sleep: 8.0, steps: 9200 },
    { day: 'बुध', calories: 400, workouts: 0, sleep: 6.5, steps: 5800 },
    { day: 'गुरु', calories: 750, workouts: 2, sleep: 7.8, steps: 10500 },
    { day: 'शुक्र', calories: 620, workouts: 1, sleep: 8.2, steps: 9800 },
    { day: 'शनि', calories: 890, workouts: 2, sleep: 9.0, steps: 12000 },
    { day: 'रवि', calories: 580, workouts: 1, sleep: 8.5, steps: 7500 },
  ];

  const nutritionData = [
    { name: 'प्रोटीन', value: 28, color: '#10b981' },
    { name: 'कार्ब्स', value: 42, color: '#3b82f6' },
    { name: 'फैट्स', value: 30, color: '#8b5cf6' },
  ];

  const todaysGoals = [
    { 
      label: 'कैलोरी बर्न', 
      current: dashboardData?.stats?.today_calories || 0, 
      target: 600, 
      icon: Flame, 
      color: 'text-orange-500' 
    },
    { 
      label: 'वर्कआउट्स', 
      current: dashboardData?.stats?.today_exercises || 0, 
      target: 2, 
      icon: Timer, 
      color: 'text-blue-500' 
    },
    { 
      label: 'एक्टिविटीज', 
      current: dashboardData?.stats?.today_activities || 0, 
      target: 3, 
      icon: Activity, 
      color: 'text-green-500' 
    },
    { 
      label: 'करंट स्ट्रीक', 
      current: dashboardData?.stats?.current_streak || 0, 
      target: 7, 
      icon: Star, 
      color: 'text-cyan-500' 
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 rounded-2xl p-6 text-white">
          <div className="animate-pulse">
            <div className="h-6 bg-white/20 rounded mb-2 w-1/2"></div>
            <div className="h-4 bg-white/20 rounded w-3/4"></div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="rounded-2xl shadow-md">
              <CardContent className="p-4">
                <div className="animate-pulse space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const currentLevel = user.level;
  const nextLevelXP = currentLevel * 100; // Changed from 1000 to 100 for easier progression
  const currentLevelXP = (currentLevel - 1) * 100;
  const progressToNext = ((user.xp_points - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100;

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 rounded-2xl p-6 text-white relative overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 opacity-20">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaXRuZXNzJTIwZGFzaGJvYXJkJTIwY2hhcnRzJTIwYW5hbHl0aWNzfGVufDF8fHx8MTc1ODM1MzM3NXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
            alt="Dashboard Analytics"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl mb-2">Welcome back, {user.name}!</h2>
              <p className="opacity-90">You're doing great! Keep up the momentum!</p>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-1">{user.level}</div>
              <div className="text-sm opacity-90">Level</div>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm mb-2">
              <span>Progress to Level {currentLevel + 1}</span>
              <span>{Math.max(0, user.xp_points - currentLevelXP)} / {nextLevelXP - currentLevelXP} XP</span>
            </div>
            <Progress value={Math.max(0, Math.min(progressToNext, 100))} className="h-2 bg-white/20" />
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {todaysGoals.map((goal, index) => {
          const Icon = goal.icon;
          const percentage = (goal.current / goal.target) * 100;
          return (
            <Card key={index} className="rounded-2xl shadow-md">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <Icon className={`w-5 h-5 ${goal.color}`} />
                  <Badge variant={percentage >= 100 ? "default" : "secondary"}>
                    {percentage.toFixed(0)}%
                  </Badge>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">{goal.label}</p>
                  <div className="flex items-baseline space-x-1">
                    <span className="text-2xl">{goal.current.toLocaleString()}</span>
                    <span className="text-sm text-muted-foreground">/ {goal.target.toLocaleString()}</span>
                  </div>
                  <Progress value={Math.min(percentage, 100)} className="h-2" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Progress Chart */}
        <Card className="rounded-2xl shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5" />
              <span>साप्ताहिक प्रगति</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={weeklyProgress}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="calories" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  name="Calories Burned"
                />
                <Line 
                  type="monotone" 
                  dataKey="workouts" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  name="Workouts"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Nutrition Breakdown */}
        <Card className="rounded-2xl shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Apple className="w-5 h-5" />
              <span>आज का न्यूट्रिशन</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={nutritionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {nutritionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value}%`, 'Percentage']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center space-x-6 mt-4">
              {nutritionData.map((item, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm">{item.name}: {item.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activities */}
      <Card className="rounded-2xl shadow-md">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="w-5 h-5" />
            <span>हाल की एक्टिविटीज</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {dashboardData?.recent_activities?.length > 0 || dashboardData?.recent_exercises?.length > 0 ? (
              [...(dashboardData.recent_activities || []), ...(dashboardData.recent_exercises || [])]
                .slice(0, 5)
                .map((activity, index) => (
                  <div key={index} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                      <Activity className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">
                            {activity.type || activity.name || 'Activity'}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(activity.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          {activity.calories && (
                            <p className="text-sm font-medium">{activity.calories} cal</p>
                          )}
                          {activity.duration && (
                            <p className="text-sm text-muted-foreground">{activity.duration} min</p>
                          )}
                          {activity.steps && (
                            <p className="text-sm text-muted-foreground">{activity.steps} steps</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg mb-2">अभी तक कोई एक्टिविटी नहीं!</p>
                <p className="text-sm">अपनी एक्टिविटीज ट्रैक करना शुरू करें।</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}