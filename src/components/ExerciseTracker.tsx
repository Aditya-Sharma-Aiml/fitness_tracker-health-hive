import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  Dumbbell, 
  Plus, 
  Edit, 
  Trash2, 
  TrendingUp,
  Target,
  Zap,
  Calendar,
  BarChart3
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

interface Exercise {
  id: string;
  user_id: string;
  date: string;
  exercise_name: string;
  type: string;
  sets?: number;
  reps?: number;
  weight?: number;
  duration?: number;
  distance?: number;
  calories_burned: number;
  notes?: string;
}

interface ExerciseTemplate {
  name: string;
  type: string;
  muscle_groups: string[];
  equipment: string;
}

interface ExerciseTrackerProps {
  user: User;
}

export default function ExerciseTracker({ user }: ExerciseTrackerProps) {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [isAddingExercise, setIsAddingExercise] = useState(false);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<ExerciseTemplate | null>(null);
  const [formData, setFormData] = useState({
    exercise_name: '',
    type: '',
    sets: '',
    reps: '',
    weight: '',
    duration: '',
    distance: '',
    calories_burned: '',
    notes: ''
  });

  const exerciseTemplates: ExerciseTemplate[] = [
    { name: 'Push-ups', type: 'Bodyweight', muscle_groups: ['Chest', 'Triceps', 'Shoulders'], equipment: 'None' },
    { name: 'Squats', type: 'Bodyweight', muscle_groups: ['Quadriceps', 'Glutes', 'Hamstrings'], equipment: 'None' },
    { name: 'Bench Press', type: 'Strength', muscle_groups: ['Chest', 'Triceps', 'Shoulders'], equipment: 'Barbell' },
    { name: 'Deadlift', type: 'Strength', muscle_groups: ['Back', 'Glutes', 'Hamstrings'], equipment: 'Barbell' },
    { name: 'Pull-ups', type: 'Bodyweight', muscle_groups: ['Back', 'Biceps'], equipment: 'Pull-up Bar' },
    { name: 'Plank', type: 'Core', muscle_groups: ['Core', 'Shoulders'], equipment: 'None' },
    { name: 'Burpees', type: 'Cardio', muscle_groups: ['Full Body'], equipment: 'None' },
    { name: 'Lunges', type: 'Bodyweight', muscle_groups: ['Quadriceps', 'Glutes'], equipment: 'None' }
  ];

  const exerciseTypes = ['Strength', 'Cardio', 'Bodyweight', 'Core', 'Flexibility', 'Sports'];

  useEffect(() => {
    // Mock data for demonstration
    const mockExercises: Exercise[] = [
      {
        id: '1',
        user_id: user.id.toString(),
        date: new Date().toISOString().split('T')[0],
        exercise_name: 'Bench Press',
        type: 'Strength',
        sets: 3,
        reps: 10,
        weight: 80,
        calories_burned: 120,
        notes: 'Good form, felt strong'
      },
      {
        id: '2',
        user_id: user.id.toString(),
        date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
        exercise_name: 'Running',
        type: 'Cardio',
        duration: 30,
        distance: 5,
        calories_burned: 320,
        notes: 'Morning run'
      },
      {
        id: '3',
        user_id: user.id.toString(),
        date: new Date(Date.now() - 172800000).toISOString().split('T')[0],
        exercise_name: 'Squats',
        type: 'Strength',
        sets: 4,
        reps: 12,
        weight: 100,
        calories_burned: 180,
        notes: 'Leg day intensity'
      }
    ];
    setExercises(mockExercises);
  }, [user.id]);

  const saveExercises = (newExercises: Exercise[]) => {
    setExercises(newExercises);
  };

  const handleTemplateSelect = (template: ExerciseTemplate) => {
    setSelectedTemplate(template);
    setFormData({
      ...formData,
      exercise_name: template.name,
      type: template.type
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newExercise: Exercise = {
      id: editingExercise?.id || Date.now().toString(),
      user_id: user.id.toString(),
      date: new Date().toISOString().split('T')[0],
      exercise_name: formData.exercise_name,
      type: formData.type,
      sets: formData.sets ? parseInt(formData.sets) : undefined,
      reps: formData.reps ? parseInt(formData.reps) : undefined,
      weight: formData.weight ? parseFloat(formData.weight) : undefined,
      duration: formData.duration ? parseInt(formData.duration) : undefined,
      distance: formData.distance ? parseFloat(formData.distance) : undefined,
      calories_burned: parseInt(formData.calories_burned),
      notes: formData.notes
    };

    let updatedExercises;
    if (editingExercise) {
      updatedExercises = exercises.map(e => e.id === editingExercise.id ? newExercise : e);
    } else {
      updatedExercises = [...exercises, newExercise];
    }

    saveExercises(updatedExercises);
    resetForm();
  };

  const handleDelete = (id: string) => {
    const updatedExercises = exercises.filter(e => e.id !== id);
    saveExercises(updatedExercises);
  };

  const resetForm = () => {
    setFormData({
      exercise_name: '',
      type: '',
      sets: '',
      reps: '',
      weight: '',
      duration: '',
      distance: '',
      calories_burned: '',
      notes: ''
    });
    setIsAddingExercise(false);
    setEditingExercise(null);
    setSelectedTemplate(null);
  };

  const startEdit = (exercise: Exercise) => {
    setEditingExercise(exercise);
    setFormData({
      exercise_name: exercise.exercise_name,
      type: exercise.type,
      sets: exercise.sets?.toString() || '',
      reps: exercise.reps?.toString() || '',
      weight: exercise.weight?.toString() || '',
      duration: exercise.duration?.toString() || '',
      distance: exercise.distance?.toString() || '',
      calories_burned: exercise.calories_burned.toString(),
      notes: exercise.notes || ''
    });
    setIsAddingExercise(true);
  };

  // Calculate statistics
  const totalCalories = exercises.reduce((sum, e) => sum + e.calories_burned, 0);
  const totalSets = exercises.reduce((sum, e) => sum + (e.sets || 0), 0);
  const strengthExercises = exercises.filter(e => e.type === 'Strength').length;
  const cardioExercises = exercises.filter(e => e.type === 'Cardio').length;

  // Progress tracking data
  const exerciseProgress = exercises
    .filter(e => e.weight)
    .reduce((acc, exercise) => {
      const key = exercise.exercise_name;
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push({
        date: exercise.date,
        weight: exercise.weight,
        reps: exercise.reps
      });
      return acc;
    }, {} as Record<string, Array<{ date: string; weight: number; reps?: number }>>);

  // Chart data for recent exercises
  const chartData = exercises.slice(-7).map(exercise => ({
    date: new Date(exercise.date).toLocaleDateString('en-US', { weekday: 'short' }),
    calories: exercise.calories_burned,
    volume: exercise.sets && exercise.reps && exercise.weight 
      ? exercise.sets * exercise.reps * exercise.weight 
      : 0
  }));

  return (
    <div className="space-y-6">
      {/* Header with Background Image */}
      <Card className="rounded-2xl shadow-md overflow-hidden relative">
        <div className="absolute inset-0">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1610456756490-0f7069c202d7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHxneW0lMjBlcXVpcG1lbnQlMjB3b3Jrb3V0JTIwZXhlcmNpc2V8ZW58MXx8fHwxNzU4MzUzMzkyfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
            alt="Gym Equipment Workout"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-green-500/40 via-blue-500/40 to-purple-500/40"></div>
        </div>
        <CardContent className="relative z-10 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl text-white mb-2">
                Exercise Tracker
              </h2>
              <p className="text-white/90">Track your exercises and monitor progress</p>
            </div>
            <Dialog open={isAddingExercise} onOpenChange={setIsAddingExercise}>
              <DialogTrigger asChild>
                <Button className="bg-white text-gray-900 hover:bg-gray-100">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Exercise
                </Button>
              </DialogTrigger>
          <DialogContent className="rounded-2xl max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingExercise ? 'Edit Exercise' : 'Add New Exercise'}
              </DialogTitle>
            </DialogHeader>
            
            <Tabs defaultValue="form" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="templates">Exercise Templates</TabsTrigger>
                <TabsTrigger value="form">Exercise Form</TabsTrigger>
              </TabsList>
              
              <TabsContent value="templates" className="space-y-4">
                <div className="grid grid-cols-2 gap-3 max-h-64 overflow-y-auto">
                  {exerciseTemplates.map((template, index) => (
                    <Card 
                      key={index} 
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        selectedTemplate?.name === template.name ? 'ring-2 ring-blue-500' : ''
                      }`}
                      onClick={() => handleTemplateSelect(template)}
                    >
                      <CardContent className="p-3">
                        <h4 className="font-medium">{template.name}</h4>
                        <div className="space-y-1">
                          <Badge variant="secondary" className="text-xs">{template.type}</Badge>
                          <p className="text-xs text-muted-foreground">
                            {template.muscle_groups.join(', ')}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Equipment: {template.equipment}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
              
              <TabsContent value="form">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="exercise_name">Exercise Name</Label>
                      <Input
                        id="exercise_name"
                        value={formData.exercise_name}
                        onChange={(e) => setFormData({ ...formData, exercise_name: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="type">Type</Label>
                      <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          {exerciseTypes.map(type => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  {/* Strength Training Fields */}
                  {(formData.type === 'Strength' || formData.type === 'Bodyweight') && (
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="sets">Sets</Label>
                        <Input
                          id="sets"
                          type="number"
                          value={formData.sets}
                          onChange={(e) => setFormData({ ...formData, sets: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="reps">Reps</Label>
                        <Input
                          id="reps"
                          type="number"
                          value={formData.reps}
                          onChange={(e) => setFormData({ ...formData, reps: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="weight">Weight (kg)</Label>
                        <Input
                          id="weight"
                          type="number"
                          step="0.5"
                          value={formData.weight}
                          onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                        />
                      </div>
                    </div>
                  )}
                  
                  {/* Cardio Fields */}
                  {formData.type === 'Cardio' && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="duration">Duration (minutes)</Label>
                        <Input
                          id="duration"
                          type="number"
                          value={formData.duration}
                          onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="distance">Distance (km)</Label>
                        <Input
                          id="distance"
                          type="number"
                          step="0.1"
                          value={formData.distance}
                          onChange={(e) => setFormData({ ...formData, distance: e.target.value })}
                        />
                      </div>
                    </div>
                  )}
                  
                  <div>
                    <Label htmlFor="calories_burned">Calories Burned</Label>
                    <Input
                      id="calories_burned"
                      type="number"
                      value={formData.calories_burned}
                      onChange={(e) => setFormData({ ...formData, calories_burned: e.target.value })}
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="notes">Notes</Label>
                    <Input
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="How did it feel? Any observations?"
                    />
                  </div>
                  
                  <div className="flex space-x-2">
                    <Button type="submit" className="flex-1">
                      {editingExercise ? 'Update Exercise' : 'Add Exercise'}
                    </Button>
                    <Button type="button" variant="outline" onClick={resetForm}>
                      Cancel
                    </Button>
                  </div>
                </form>
              </TabsContent>
            </Tabs>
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
              <Zap className="w-5 h-5 text-yellow-500" />
              <div>
                <p className="text-sm text-muted-foreground">Total Calories</p>
                <p className="text-2xl">{totalCalories}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Target className="w-5 h-5 text-blue-500" />
              <div>
                <p className="text-sm text-muted-foreground">Total Sets</p>
                <p className="text-2xl">{totalSets}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Dumbbell className="w-5 h-5 text-green-500" />
              <div>
                <p className="text-sm text-muted-foreground">Strength</p>
                <p className="text-2xl">{strengthExercises}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-purple-500" />
              <div>
                <p className="text-sm text-muted-foreground">Cardio</p>
                <p className="text-2xl">{cardioExercises}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Progress Chart */}
      <Card className="rounded-2xl shadow-md">
        <CardHeader>
          <CardTitle>Exercise Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="calories" fill="#10b981" name="Calories" />
              <Bar dataKey="volume" fill="#3b82f6" name="Volume" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Exercises List */}
      <Card className="rounded-2xl shadow-md">
        <CardHeader>
          <CardTitle>Recent Exercises</CardTitle>
        </CardHeader>
        <CardContent>
          {exercises.length === 0 ? (
            <div className="text-center py-8">
              <Dumbbell className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No exercises recorded yet</p>
              <p className="text-sm text-muted-foreground">Start tracking your workouts!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {exercises.map((exercise) => (
                <div key={exercise.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                      <Dumbbell className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-medium">{exercise.exercise_name}</h4>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <span>📅 {new Date(exercise.date).toLocaleDateString()}</span>
                        {exercise.sets && exercise.reps && (
                          <span>🏋️ {exercise.sets} × {exercise.reps}</span>
                        )}
                        {exercise.weight && (
                          <span>⚖️ {exercise.weight}kg</span>
                        )}
                        {exercise.duration && (
                          <span>⏱️ {exercise.duration}min</span>
                        )}
                        <span>🔥 {exercise.calories_burned} cal</span>
                        <Badge variant="secondary">{exercise.type}</Badge>
                      </div>
                      {exercise.notes && (
                        <p className="text-sm text-muted-foreground mt-1">{exercise.notes}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => startEdit(exercise)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(exercise.id)}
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