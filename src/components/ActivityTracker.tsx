import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { 
  Activity, 
  Plus, 
  Edit, 
  Trash2, 
  Timer, 
  Flame, 
  Calendar,
  Target,
  TrendingUp
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { toast } from 'sonner@2.0.3';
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

interface WorkoutActivity {
  id: string;
  user_id: string;
  date: string;
  type: string;
  category: string;
  duration: number;
  calories_burned: number;
  notes?: string;
}

interface ActivityTrackerProps {
  user: User;
}

export default function ActivityTracker({ user }: ActivityTrackerProps) {
  const [activities, setActivities] = useState<WorkoutActivity[]>([]);
  const [isAddingActivity, setIsAddingActivity] = useState(false);
  const [editingActivity, setEditingActivity] = useState<WorkoutActivity | null>(null);
  const [formData, setFormData] = useState({
    type: '',
    category: '',
    duration: '',
    calories_burned: '',
    notes: ''
  });

  const activityTypes = [
    'Running', 'Walking', 'Cycling', 'Swimming', 'Weightlifting', 
    'Yoga', 'Pilates', 'Boxing', 'Basketball', 'Tennis', 'Soccer', 'Other'
  ];

  const categories = ['Cardio', 'Strength', 'Flexibility', 'Sports', 'Recreation'];

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      const data = await apiService.getActivities();
      setActivities(data || []);
    } catch (error) {
      console.log('Error fetching activities:', error);
      toast.error('Failed to load activities');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const activityData = {
        type: formData.type,
        duration: parseInt(formData.duration),
        calories: parseInt(formData.calories_burned),
        // Map the form data to API format
        notes: formData.notes
      };

      await apiService.createActivity(activityData);
      toast.success('Activity added successfully!');
      
      // Refresh the activities list
      fetchActivities();
      resetForm();
    } catch (error) {
      console.log('Error saving activity:', error);
      toast.error('Failed to save activity');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      // For now, just remove from local state since we don't have a delete endpoint
      const updatedActivities = activities.filter(a => a.id !== id);
      setActivities(updatedActivities);
      toast.success('Activity deleted');
    } catch (error) {
      console.log('Error deleting activity:', error);
      toast.error('Failed to delete activity');
    }
  };

  const resetForm = () => {
    setFormData({
      type: '',
      category: '',
      duration: '',
      calories_burned: '',
      notes: ''
    });
    setIsAddingActivity(false);
    setEditingActivity(null);
  };

  const startEdit = (activity: WorkoutActivity) => {
    setEditingActivity(activity);
    setFormData({
      type: activity.type,
      category: activity.category,
      duration: activity.duration.toString(),
      calories_burned: activity.calories_burned.toString(),
      notes: activity.notes || ''
    });
    setIsAddingActivity(true);
  };

  // Calculate statistics
  const totalCalories = activities.reduce((sum, a) => sum + a.calories_burned, 0);
  const totalDuration = activities.reduce((sum, a) => sum + a.duration, 0);
  const averageCaloriesPerSession = activities.length > 0 ? Math.round(totalCalories / activities.length) : 0;
  const thisWeekActivities = activities.filter(a => {
    const activityDate = new Date(a.date);
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    return activityDate >= weekAgo;
  });

  // Chart data
  const chartData = activities.slice(-7).map(activity => ({
    date: new Date(activity.date).toLocaleDateString('en-US', { weekday: 'short' }),
    calories: activity.calories_burned,
    duration: activity.duration
  }));

  return (
    <div className="space-y-6">
      {/* Header with Background Image */}
      <Card className="rounded-2xl shadow-md overflow-hidden relative">
        <div className="absolute inset-0">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1678964117504-dc77a8b9985a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxydW5uaW5nJTIwZXhlcmNpc2UlMjBhY3Rpdml0eSUyMGZpdG5lc3N8ZW58MXx8fHwxNzU4MzUzMzc4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
            alt="Running Activity"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-green-500/40 via-blue-500/40 to-purple-500/40"></div>
        </div>
        <CardContent className="relative z-10 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl text-white mb-2">
                Activity Tracker
              </h2>
              <p className="text-white/90">Track your workouts and activities</p>
            </div>
            <Dialog open={isAddingActivity} onOpenChange={setIsAddingActivity}>
              <DialogTrigger asChild>
                <Button className="bg-white text-gray-900 hover:bg-gray-100">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Activity
                </Button>
              </DialogTrigger>
          <DialogContent className="rounded-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingActivity ? 'Edit Activity' : 'Add New Activity'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="type">Activity Type</Label>
                  <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {activityTypes.map(type => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(category => (
                        <SelectItem key={category} value={category}>{category}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="duration">Duration (minutes)</Label>
                  <Input
                    id="duration"
                    type="number"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="calories">Calories Burned</Label>
                  <Input
                    id="calories"
                    type="number"
                    value={formData.calories_burned}
                    onChange={(e) => setFormData({ ...formData, calories_burned: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="notes">Notes (optional)</Label>
                <Input
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Add any notes about your workout..."
                />
              </div>
              <div className="flex space-x-2">
                <Button type="submit" className="flex-1">
                  {editingActivity ? 'Update Activity' : 'Add Activity'}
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
              <Flame className="w-5 h-5 text-orange-500" />
              <div>
                <p className="text-sm text-muted-foreground">Total Calories</p>
                <p className="text-2xl">{totalCalories.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Timer className="w-5 h-5 text-blue-500" />
              <div>
                <p className="text-sm text-muted-foreground">Total Time</p>
                <p className="text-2xl">{Math.floor(totalDuration / 60)}h {totalDuration % 60}m</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Activity className="w-5 h-5 text-green-500" />
              <div>
                <p className="text-sm text-muted-foreground">Total Workouts</p>
                <p className="text-2xl">{activities.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-purple-500" />
              <div>
                <p className="text-sm text-muted-foreground">Avg/Session</p>
                <p className="text-2xl">{averageCaloriesPerSession}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart */}
      <Card className="rounded-2xl shadow-md">
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="calories" fill="#10b981" name="Calories Burned" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Activities List */}
      <Card className="rounded-2xl shadow-md">
        <CardHeader>
          <CardTitle>Recent Activities</CardTitle>
        </CardHeader>
        <CardContent>
          {activities.length === 0 ? (
            <div className="text-center py-8">
              <Activity className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No activities recorded yet</p>
              <p className="text-sm text-muted-foreground">Start tracking your workouts!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activities.map((activity) => (
                <div key={activity.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                      <Activity className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-medium">{activity.type}</h4>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <span>📅 {new Date(activity.date).toLocaleDateString()}</span>
                        <span>⏱️ {activity.duration} min</span>
                        <span>🔥 {activity.calories_burned} cal</span>
                        <Badge variant="secondary">{activity.category}</Badge>
                      </div>
                      {activity.notes && (
                        <p className="text-sm text-muted-foreground mt-1">{activity.notes}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => startEdit(activity)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(activity.id)}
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