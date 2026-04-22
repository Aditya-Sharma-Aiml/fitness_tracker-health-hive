import { useState } from 'react';
import { TrendingUp, Weight, Activity, Calendar, Plus, Download } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface User {
  id: number;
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

interface ProgressTrackerProps {
  user: User;
}

// Mock progress data
const weightData = [
  { date: '2024-01-01', weight: 78, bmi: 24.1 },
  { date: '2024-01-15', weight: 77.5, bmi: 23.9 },
  { date: '2024-02-01', weight: 77, bmi: 23.7 },
  { date: '2024-02-15', weight: 76.5, bmi: 23.6 },
  { date: '2024-03-01', weight: 75.8, bmi: 23.4 },
  { date: '2024-03-15', weight: 75.2, bmi: 23.2 },
  { date: '2024-04-01', weight: 75, bmi: 23.1 },
];

const activityData = [
  { month: 'Jan', calories: 18500, workouts: 20, steps: 285000 },
  { month: 'Feb', calories: 22000, workouts: 24, steps: 320000 },
  { month: 'Mar', calories: 19800, workouts: 22, steps: 298000 },
  { month: 'Apr', calories: 24500, workouts: 28, steps: 345000 },
  { month: 'May', calories: 26200, workouts: 30, steps: 378000 },
  { month: 'Jun', calories: 28100, workouts: 32, steps: 402000 },
];

export default function ProgressTracker({ user }: ProgressTrackerProps) {
  const [newWeight, setNewWeight] = useState('');
  const [isAddingWeight, setIsAddingWeight] = useState(false);

  const currentWeight = user.weight;
  const currentBMI = (currentWeight / ((user.height / 100) ** 2)).toFixed(1);
  const goalWeight = user.goal === 'Weight Loss' ? currentWeight - 5 : 
                    user.goal === 'Weight Gain' ? currentWeight + 5 : currentWeight;
  const weightProgress = ((Math.abs(goalWeight - 80) - Math.abs(goalWeight - currentWeight)) / Math.abs(goalWeight - 80)) * 100;

  const handleAddWeight = () => {
    if (newWeight) {
      // In real app, this would save to database
      console.log('Adding weight:', newWeight);
      setNewWeight('');
      setIsAddingWeight(false);
    }
  };

  const exportData = (format: string) => {
    // Mock export function
    alert(`Exporting progress data as ${format}...`);
  };

  return (
    <div className="space-y-6">
      {/* Header with Background Image */}
      <Card className="rounded-2xl shadow-md overflow-hidden relative">
        <div className="absolute inset-0">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1669504243706-1df1f8d5dacd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaXRuZXNzJTIwcHJvZ3Jlc3MlMjB0cmFuc2Zvcm1hdGlvbiUyMGJlZm9yZSUyMGFmdGVyfGVufDF8fHx8MTc1ODM1MzM4N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
            alt="Fitness Progress Transformation"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-orange-500/40 via-pink-500/40 to-purple-500/40"></div>
        </div>
        <CardContent className="relative z-10 p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl text-white mb-2">
                Progress Tracking
              </h1>
              <p className="text-white/90">Monitor your fitness journey and achievements</p>
            </div>
            <div className="flex gap-2">
              <Dialog open={isAddingWeight} onOpenChange={setIsAddingWeight}>
                <DialogTrigger asChild>
                  <Button className="bg-white text-gray-900 hover:bg-gray-100">
                    <Plus className="w-4 h-4 mr-2" />
                    Log Weight
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Log Your Weight</DialogTitle>
                    <DialogDescription>
                      Track your weight progress to monitor your fitness journey.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="weight">Weight (kg)</Label>
                      <Input
                        id="weight"
                        type="number"
                        placeholder="Enter your weight"
                        value={newWeight}
                        onChange={(e) => setNewWeight(e.target.value)}
                        className="rounded-xl"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={handleAddWeight} className="flex-1">
                        Save Weight
                      </Button>
                      <Button variant="outline" onClick={() => setIsAddingWeight(false)} className="flex-1">
                        Cancel
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
              
              <Button variant="outline" onClick={() => exportData('PDF')} className="bg-white/80 hover:bg-white">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Current Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="rounded-2xl shadow-md bg-gradient-to-br from-blue-50 to-cyan-50 border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Current Weight</p>
                <p className="text-3xl font-bold text-blue-600">{currentWeight}</p>
                <p className="text-sm text-muted-foreground">kg</p>
              </div>
              <Weight className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-md bg-gradient-to-br from-green-50 to-emerald-50 border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Goal Weight</p>
                <p className="text-3xl font-bold text-green-600">{goalWeight}</p>
                <p className="text-sm text-muted-foreground">kg</p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-md bg-gradient-to-br from-purple-50 to-indigo-50 border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Current BMI</p>
                <p className="text-3xl font-bold text-purple-600">{currentBMI}</p>
                <p className="text-sm text-muted-foreground">
                  {parseFloat(currentBMI) < 18.5 ? 'Underweight' : 
                   parseFloat(currentBMI) < 25 ? 'Normal' : 
                   parseFloat(currentBMI) < 30 ? 'Overweight' : 'Obese'}
                </p>
              </div>
              <Activity className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-md bg-gradient-to-br from-orange-50 to-red-50 border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Progress</p>
                <p className="text-3xl font-bold text-orange-600">{Math.max(0, weightProgress.toFixed(0))}%</p>
                <p className="text-sm text-muted-foreground">to goal</p>
              </div>
              <Calendar className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Weight & BMI Progress Chart */}
      <Card className="rounded-2xl shadow-md border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Weight className="w-5 h-5" />
            Weight & BMI Progress
          </CardTitle>
          <CardDescription>Track your weight and BMI changes over time</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={weightData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip 
                labelFormatter={(value) => new Date(value).toLocaleDateString()}
                formatter={(value, name) => [
                  name === 'weight' ? `${value} kg` : value,
                  name === 'weight' ? 'Weight' : 'BMI'
                ]}
              />
              <Line 
                yAxisId="left"
                type="monotone" 
                dataKey="weight" 
                stroke="#3b82f6" 
                strokeWidth={3}
                dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
              />
              <Line 
                yAxisId="right"
                type="monotone" 
                dataKey="bmi" 
                stroke="#10b981" 
                strokeWidth={3}
                dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Monthly Activity Summary */}
      <Card className="rounded-2xl shadow-md border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Monthly Activity Summary
          </CardTitle>
          <CardDescription>Overview of your monthly fitness activities</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={activityData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip 
                formatter={(value, name) => [
                  name === 'calories' ? `${value.toLocaleString()} cal` :
                  name === 'workouts' ? `${value} workouts` :
                  `${value.toLocaleString()} steps`,
                  name === 'calories' ? 'Calories Burned' :
                  name === 'workouts' ? 'Workouts' : 'Steps'
                ]}
              />
              <Area 
                type="monotone" 
                dataKey="calories" 
                stackId="1"
                stroke="#f97316" 
                fill="#f97316"
                fillOpacity={0.6}
              />
              <Area 
                type="monotone" 
                dataKey="steps" 
                stackId="2"
                stroke="#3b82f6" 
                fill="#3b82f6"
                fillOpacity={0.6}
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Progress Milestones */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Achievements */}
        <Card className="rounded-2xl shadow-md border-0">
          <CardHeader>
            <CardTitle>Recent Milestones</CardTitle>
            <CardDescription>Your latest achievements and progress markers</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-green-50 rounded-xl">
              <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                <Weight className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-medium">Weight Goal Milestone</p>
                <p className="text-sm text-muted-foreground">Lost 2.5kg in the last 3 months</p>
                <Badge variant="secondary" className="mt-1">+100 XP</Badge>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl">
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-medium">Activity Streak</p>
                <p className="text-sm text-muted-foreground">30 days of consistent workouts</p>
                <Badge variant="secondary" className="mt-1">+250 XP</Badge>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-xl">
              <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-medium">BMI Improvement</p>
                <p className="text-sm text-muted-foreground">Reached healthy BMI range</p>
                <Badge variant="secondary" className="mt-1">+150 XP</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Goals & Targets */}
        <Card className="rounded-2xl shadow-md border-0">
          <CardHeader>
            <CardTitle>Current Goals</CardTitle>
            <CardDescription>Your active fitness targets and objectives</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 border rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium">Weight Goal</h4>
                <Badge variant="outline">{user.goal}</Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Target: {goalWeight}kg (Current: {currentWeight}kg)
              </p>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.max(0, weightProgress))}%` }}
                ></div>
              </div>
            </div>
            
            <div className="p-4 border rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium">Monthly Workouts</h4>
                <Badge variant="outline">28/30</Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Complete 30 workouts this month
              </p>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full"
                  style={{ width: '93%' }}
                ></div>
              </div>
            </div>
            
            <div className="p-4 border rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium">Step Goal</h4>
                <Badge variant="outline">380k/400k</Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Walk 400,000 steps this month
              </p>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full"
                  style={{ width: '95%' }}
                ></div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}