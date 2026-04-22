import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { 
  Moon, 
  Plus, 
  Edit, 
  Trash2, 
  Clock,
  Star,
  Sunrise,
  Sunset,
  Bed,
  Coffee
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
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

interface SleepEntry {
  id: string;
  user_id: string;
  date: string;
  bedtime: string;
  wake_time: string;
  sleep_duration: number; // in hours
  sleep_quality: number; // 1-10 scale
  sleep_stages?: {
    deep: number;
    light: number;
    rem: number;
  };
  notes?: string;
}

interface SleepTrackerProps {
  user: User;
}

export default function SleepTracker({ user }: SleepTrackerProps) {
  const [sleepEntries, setSleepEntries] = useState<SleepEntry[]>([]);
  const [isAddingEntry, setIsAddingEntry] = useState(false);
  const [editingEntry, setEditingEntry] = useState<SleepEntry | null>(null);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    bedtime: '',
    wake_time: '',
    sleep_quality: '7',
    notes: ''
  });

  const sleepGoal = 8; // 8 hours recommended sleep

  useEffect(() => {
    // Mock data for demonstration
    const mockEntries: SleepEntry[] = [
      {
        id: '1',
        user_id: user.id.toString(),
        date: new Date().toISOString().split('T')[0],
        bedtime: '22:30',
        wake_time: '07:00',
        sleep_duration: 8.5,
        sleep_quality: 8,
        sleep_stages: { deep: 2.1, light: 4.2, rem: 2.2 },
        notes: 'Felt well rested'
      },
      {
        id: '2',
        user_id: user.id.toString(),
        date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
        bedtime: '23:15',
        wake_time: '06:45',
        sleep_duration: 7.5,
        sleep_quality: 6,
        sleep_stages: { deep: 1.8, light: 3.9, rem: 1.8 },
        notes: 'Woke up a few times'
      },
      {
        id: '3',
        user_id: user.id.toString(),
        date: new Date(Date.now() - 172800000).toISOString().split('T')[0],
        bedtime: '23:00',
        wake_time: '07:30',
        sleep_duration: 8.5,
        sleep_quality: 9,
        sleep_stages: { deep: 2.3, light: 4.1, rem: 2.1 },
        notes: 'Perfect night of sleep'
      }
    ];
    setSleepEntries(mockEntries);
  }, []);

  const saveEntries = (newEntries: SleepEntry[]) => {
    setSleepEntries(newEntries);
  };

  const calculateSleepDuration = (bedtime: string, wakeTime: string, date: string): number => {
    if (!bedtime || !wakeTime) return 0;
    
    const bedDateTime = new Date(`${date}T${bedtime}`);
    let wakeDateTime = new Date(`${date}T${wakeTime}`);
    
    // If wake time is earlier than bedtime, it's the next day
    if (wakeDateTime <= bedDateTime) {
      wakeDateTime.setDate(wakeDateTime.getDate() + 1);
    }
    
    const diffMs = wakeDateTime.getTime() - bedDateTime.getTime();
    return Math.round((diffMs / (1000 * 60 * 60)) * 10) / 10; // Round to 1 decimal
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const sleepDuration = calculateSleepDuration(formData.bedtime, formData.wake_time, formData.date);
    
    const newEntry: SleepEntry = {
      id: editingEntry?.id || Date.now().toString(),
      user_id: user.id.toString(),
      date: formData.date,
      bedtime: formData.bedtime,
      wake_time: formData.wake_time,
      sleep_duration: sleepDuration,
      sleep_quality: parseInt(formData.sleep_quality),
      // Mock sleep stages calculation
      sleep_stages: {
        deep: sleepDuration * 0.25,
        light: sleepDuration * 0.50,
        rem: sleepDuration * 0.25
      },
      notes: formData.notes
    };

    let updatedEntries;
    if (editingEntry) {
      updatedEntries = sleepEntries.map(e => e.id === editingEntry.id ? newEntry : e);
    } else {
      updatedEntries = [...sleepEntries, newEntry];
    }

    saveEntries(updatedEntries);
    resetForm();
  };

  const handleDelete = (id: string) => {
    const updatedEntries = sleepEntries.filter(e => e.id !== id);
    saveEntries(updatedEntries);
  };

  const resetForm = () => {
    setFormData({
      date: new Date().toISOString().split('T')[0],
      bedtime: '',
      wake_time: '',
      sleep_quality: '7',
      notes: ''
    });
    setIsAddingEntry(false);
    setEditingEntry(null);
  };

  const startEdit = (entry: SleepEntry) => {
    setEditingEntry(entry);
    setFormData({
      date: entry.date,
      bedtime: entry.bedtime,
      wake_time: entry.wake_time,
      sleep_quality: entry.sleep_quality.toString(),
      notes: entry.notes || ''
    });
    setIsAddingEntry(true);
  };

  // Calculate statistics
  const recentEntries = sleepEntries.slice(-7);
  const avgSleepDuration = recentEntries.length > 0 
    ? recentEntries.reduce((sum, e) => sum + e.sleep_duration, 0) / recentEntries.length 
    : 0;
  const avgSleepQuality = recentEntries.length > 0 
    ? recentEntries.reduce((sum, e) => sum + e.sleep_quality, 0) / recentEntries.length 
    : 0;
  const sleepDebt = recentEntries.reduce((debt, e) => debt + Math.max(0, sleepGoal - e.sleep_duration), 0);
  const goodSleepNights = recentEntries.filter(e => e.sleep_duration >= sleepGoal && e.sleep_quality >= 7).length;

  // Chart data for the last 7 days
  const chartData = recentEntries.map(entry => ({
    date: new Date(entry.date).toLocaleDateString('en-US', { weekday: 'short' }),
    duration: entry.sleep_duration,
    quality: entry.sleep_quality,
    goal: sleepGoal
  }));

  const getQualityColor = (quality: number) => {
    if (quality >= 8) return 'text-green-500';
    if (quality >= 6) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getQualityLabel = (quality: number) => {
    if (quality >= 8) return 'Excellent';
    if (quality >= 7) return 'Good';
    if (quality >= 5) return 'Fair';
    return 'Poor';
  };

  return (
    <div className="space-y-6">
      {/* Header with Background Image */}
      <Card className="rounded-2xl shadow-md overflow-hidden relative">
        <div className="absolute inset-0">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1758273239288-9b60777397c5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZWFjZWZ1bCUyMGJlZHJvb20lMjBzbGVlcCUyMHdlbGxuZXNzJTIwcmVsYXhhdGlvbnxlbnwxfHx8fDE3NTgzNTM2NzB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
            alt="Peaceful Sleep Wellness"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/40 via-blue-500/40 to-indigo-500/40"></div>
        </div>
        <CardContent className="relative z-10 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl text-white mb-2">
                Sleep Tracker
              </h2>
              <p className="text-white/90">Monitor your sleep patterns and quality</p>
            </div>
            <Dialog open={isAddingEntry} onOpenChange={setIsAddingEntry}>
              <DialogTrigger asChild>
                <Button className="bg-white text-gray-900 hover:bg-gray-100">
                  <Plus className="w-4 h-4 mr-2" />
                  Log Sleep
                </Button>
              </DialogTrigger>
          <DialogContent className="rounded-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingEntry ? 'Edit Sleep Entry' : 'Log Sleep'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="bedtime">Bedtime</Label>
                  <Input
                    id="bedtime"
                    type="time"
                    value={formData.bedtime}
                    onChange={(e) => setFormData({ ...formData, bedtime: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="wake_time">Wake Time</Label>
                  <Input
                    id="wake_time"
                    type="time"
                    value={formData.wake_time}
                    onChange={(e) => setFormData({ ...formData, wake_time: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="sleep_quality">Sleep Quality (1-10)</Label>
                <div className="flex items-center space-x-4">
                  <Input
                    id="sleep_quality"
                    type="range"
                    min="1"
                    max="10"
                    value={formData.sleep_quality}
                    onChange={(e) => setFormData({ ...formData, sleep_quality: e.target.value })}
                    className="flex-1"
                  />
                  <Badge variant="secondary" className="min-w-[60px] text-center">
                    {formData.sleep_quality}/10
                  </Badge>
                </div>
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>Poor</span>
                  <span>Excellent</span>
                </div>
              </div>
              {formData.bedtime && formData.wake_time && (
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-700">
                    Calculated sleep duration: {calculateSleepDuration(formData.bedtime, formData.wake_time, formData.date)} hours
                  </p>
                </div>
              )}
              <div>
                <Label htmlFor="notes">Notes (optional)</Label>
                <Input
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="How did you sleep? Any observations?"
                />
              </div>
              <div className="flex space-x-2">
                <Button type="submit" className="flex-1">
                  {editingEntry ? 'Update Entry' : 'Log Sleep'}
                </Button>
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="rounded-2xl shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="w-5 h-5 text-blue-500" />
              <div>
                <p className="text-sm text-muted-foreground">Avg Duration</p>
                <p className="text-2xl">{avgSleepDuration.toFixed(1)}h</p>
                <div className="flex items-center space-x-1 mt-1">
                  <div className="text-xs text-muted-foreground">
                    Goal: {sleepGoal}h
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Star className="w-5 h-5 text-yellow-500" />
              <div>
                <p className="text-sm text-muted-foreground">Avg Quality</p>
                <p className="text-2xl">{avgSleepQuality.toFixed(1)}/10</p>
                <Badge 
                  variant="secondary" 
                  className={`text-xs ${getQualityColor(avgSleepQuality)}`}
                >
                  {getQualityLabel(avgSleepQuality)}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Moon className="w-5 h-5 text-purple-500" />
              <div>
                <p className="text-sm text-muted-foreground">Sleep Debt</p>
                <p className="text-2xl">{sleepDebt.toFixed(1)}h</p>
                <div className="text-xs text-muted-foreground">
                  Last 7 days
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Bed className="w-5 h-5 text-green-500" />
              <div>
                <p className="text-sm text-muted-foreground">Good Nights</p>
                <p className="text-2xl">{goodSleepNights}/7</p>
                <div className="text-xs text-muted-foreground">
                  Quality sleep nights
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sleep Trend Chart */}
      <Card className="rounded-2xl shadow-md">
        <CardHeader>
          <CardTitle>Sleep Patterns (Last 7 Days)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={[0, 'dataMax + 1']} />
              <Tooltip 
                formatter={(value, name) => [
                  name === 'duration' ? `${value}h` : `${value}/10`,
                  name === 'duration' ? 'Sleep Duration' : name === 'quality' ? 'Sleep Quality' : 'Goal'
                ]}
              />
              <Line 
                type="monotone" 
                dataKey="duration" 
                stroke="#3b82f6" 
                strokeWidth={2}
                name="duration"
              />
              <Line 
                type="monotone" 
                dataKey="quality" 
                stroke="#10b981" 
                strokeWidth={2}
                name="quality"
              />
              <Line 
                type="monotone" 
                dataKey="goal" 
                stroke="#ef4444" 
                strokeDasharray="5 5"
                strokeWidth={1}
                name="goal"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Sleep Entries List */}
      <Card className="rounded-2xl shadow-md">
        <CardHeader>
          <CardTitle>Recent Sleep Logs</CardTitle>
        </CardHeader>
        <CardContent>
          {sleepEntries.length === 0 ? (
            <div className="text-center py-8">
              <Moon className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No sleep entries recorded yet</p>
              <p className="text-sm text-muted-foreground">Start tracking your sleep!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {sleepEntries.map((entry) => (
                <div key={entry.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                      <Moon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="font-medium">
                          {new Date(entry.date).toLocaleDateString('en-US', { 
                            weekday: 'short', 
                            month: 'short', 
                            day: 'numeric' 
                          })}
                        </h4>
                        <Badge 
                          variant="secondary" 
                          className={getQualityColor(entry.sleep_quality)}
                        >
                          {getQualityLabel(entry.sleep_quality)}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <span className="flex items-center space-x-1">
                          <Sunset className="w-3 h-3" />
                          <span>{entry.bedtime}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Sunrise className="w-3 h-3" />
                          <span>{entry.wake_time}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>{entry.sleep_duration}h</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Star className="w-3 h-3" />
                          <span>{entry.sleep_quality}/10</span>
                        </span>
                      </div>
                      {entry.sleep_stages && (
                        <div className="flex items-center space-x-4 text-xs text-muted-foreground mt-1">
                          <span>Deep: {entry.sleep_stages.deep.toFixed(1)}h</span>
                          <span>Light: {entry.sleep_stages.light.toFixed(1)}h</span>
                          <span>REM: {entry.sleep_stages.rem.toFixed(1)}h</span>
                        </div>
                      )}
                      {entry.notes && (
                        <p className="text-sm text-muted-foreground mt-1">{entry.notes}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => startEdit(entry)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(entry.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}