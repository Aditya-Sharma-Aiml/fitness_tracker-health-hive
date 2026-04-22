import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  Apple, 
  Plus, 
  Edit, 
  Trash2, 
  Utensils,
  Zap,
  Target,
  Clock,
  Search
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';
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

interface NutritionEntry {
  id: string;
  user_id: string;
  date: string;
  food_name: string;
  meal_type: string;
  quantity: number;
  unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber?: number;
  sodium?: number;
}

interface FoodDatabase {
  name: string;
  calories_per_100g: number;
  protein_per_100g: number;
  carbs_per_100g: number;
  fats_per_100g: number;
  fiber_per_100g?: number;
  sodium_per_100g?: number;
}

interface NutritionTrackerProps {
  user: User;
}

export default function NutritionTracker({ user }: NutritionTrackerProps) {
  const [entries, setEntries] = useState<NutritionEntry[]>([]);
  const [isAddingEntry, setIsAddingEntry] = useState(false);
  const [editingEntry, setEditingEntry] = useState<NutritionEntry | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [formData, setFormData] = useState({
    food_name: '',
    meal_type: '',
    quantity: '',
    unit: 'g',
    calories: '',
    protein: '',
    carbs: '',
    fats: '',
    fiber: '',
    sodium: ''
  });

  const foodDatabase: FoodDatabase[] = [
    { name: 'Chicken Breast', calories_per_100g: 165, protein_per_100g: 31, carbs_per_100g: 0, fats_per_100g: 3.6 },
    { name: 'Brown Rice', calories_per_100g: 111, protein_per_100g: 2.6, carbs_per_100g: 23, fats_per_100g: 0.9 },
    { name: 'Broccoli', calories_per_100g: 34, protein_per_100g: 2.8, carbs_per_100g: 7, fats_per_100g: 0.4 },
    { name: 'Salmon', calories_per_100g: 208, protein_per_100g: 25, carbs_per_100g: 0, fats_per_100g: 12 },
    { name: 'Sweet Potato', calories_per_100g: 86, protein_per_100g: 1.6, carbs_per_100g: 20, fats_per_100g: 0.1 },
    { name: 'Almonds', calories_per_100g: 579, protein_per_100g: 21, carbs_per_100g: 22, fats_per_100g: 50 },
    { name: 'Greek Yogurt', calories_per_100g: 59, protein_per_100g: 10, carbs_per_100g: 3.6, fats_per_100g: 0.4 },
    { name: 'Banana', calories_per_100g: 89, protein_per_100g: 1.1, carbs_per_100g: 23, fats_per_100g: 0.3 },
    { name: 'Oats', calories_per_100g: 389, protein_per_100g: 17, carbs_per_100g: 66, fats_per_100g: 7 },
    { name: 'Spinach', calories_per_100g: 23, protein_per_100g: 2.9, carbs_per_100g: 3.6, fats_per_100g: 0.4 }
  ];

  const mealTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

  useEffect(() => {
    // Mock data for demonstration
    const mockEntries: NutritionEntry[] = [
      {
        id: '1',
        user_id: user.id.toString(),
        date: new Date().toISOString().split('T')[0],
        food_name: 'Oatmeal with Berries',
        meal_type: 'Breakfast',
        quantity: 150,
        unit: 'g',
        calories: 320,
        protein: 12,
        carbs: 58,
        fats: 6
      },
      {
        id: '2',
        user_id: user.id.toString(),
        date: new Date().toISOString().split('T')[0],
        food_name: 'Grilled Chicken Salad',
        meal_type: 'Lunch',
        quantity: 250,
        unit: 'g',
        calories: 285,
        protein: 35,
        carbs: 12,
        fats: 8
      },
      {
        id: '3',
        user_id: user.id.toString(),
        date: new Date().toISOString().split('T')[0],
        food_name: 'Greek Yogurt with Almonds',
        meal_type: 'Snack',
        quantity: 200,
        unit: 'g',
        calories: 180,
        protein: 15,
        carbs: 8,
        fats: 12
      }
    ];
    setEntries(mockEntries);
  }, [user.id]);

  const saveEntries = (newEntries: NutritionEntry[]) => {
    setEntries(newEntries);
  };

  const handleFoodSelect = (food: FoodDatabase) => {
    const quantity = parseFloat(formData.quantity) || 100;
    const multiplier = quantity / 100;
    
    setFormData({
      ...formData,
      food_name: food.name,
      calories: (food.calories_per_100g * multiplier).toFixed(0),
      protein: (food.protein_per_100g * multiplier).toFixed(1),
      carbs: (food.carbs_per_100g * multiplier).toFixed(1),
      fats: (food.fats_per_100g * multiplier).toFixed(1),
      fiber: food.fiber_per_100g ? (food.fiber_per_100g * multiplier).toFixed(1) : '',
      sodium: food.sodium_per_100g ? (food.sodium_per_100g * multiplier).toFixed(1) : ''
    });
    setSearchQuery('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newEntry: NutritionEntry = {
      id: editingEntry?.id || Date.now().toString(),
      user_id: user.id.toString(),
      date: selectedDate,
      food_name: formData.food_name,
      meal_type: formData.meal_type,
      quantity: parseFloat(formData.quantity),
      unit: formData.unit,
      calories: parseInt(formData.calories),
      protein: parseFloat(formData.protein),
      carbs: parseFloat(formData.carbs),
      fats: parseFloat(formData.fats),
      fiber: formData.fiber ? parseFloat(formData.fiber) : undefined,
      sodium: formData.sodium ? parseFloat(formData.sodium) : undefined
    };

    let updatedEntries;
    if (editingEntry) {
      updatedEntries = entries.map(e => e.id === editingEntry.id ? newEntry : e);
    } else {
      updatedEntries = [...entries, newEntry];
    }

    saveEntries(updatedEntries);
    resetForm();
  };

  const handleDelete = (id: string) => {
    const updatedEntries = entries.filter(e => e.id !== id);
    saveEntries(updatedEntries);
  };

  const resetForm = () => {
    setFormData({
      food_name: '',
      meal_type: '',
      quantity: '',
      unit: 'g',
      calories: '',
      protein: '',
      carbs: '',
      fats: '',
      fiber: '',
      sodium: ''
    });
    setIsAddingEntry(false);
    setEditingEntry(null);
    setSearchQuery('');
  };

  const startEdit = (entry: NutritionEntry) => {
    setEditingEntry(entry);
    setFormData({
      food_name: entry.food_name,
      meal_type: entry.meal_type,
      quantity: entry.quantity.toString(),
      unit: entry.unit,
      calories: entry.calories.toString(),
      protein: entry.protein.toString(),
      carbs: entry.carbs.toString(),
      fats: entry.fats.toString(),
      fiber: entry.fiber?.toString() || '',
      sodium: entry.sodium?.toString() || ''
    });
    setSelectedDate(entry.date);
    setIsAddingEntry(true);
  };

  // Calculate daily totals for selected date
  const dailyEntries = entries.filter(e => e.date === selectedDate);
  const dailyTotals = dailyEntries.reduce((totals, entry) => ({
    calories: totals.calories + entry.calories,
    protein: totals.protein + entry.protein,
    carbs: totals.carbs + entry.carbs,
    fats: totals.fats + entry.fats
  }), { calories: 0, protein: 0, carbs: 0, fats: 0 });

  // Calculate daily goals (basic recommendations)
  const dailyGoals = {
    calories: user.weight * 25, // Simple calculation
    protein: user.weight * 1.6,
    carbs: user.weight * 3,
    fats: user.weight * 1
  };

  // Macros data for pie chart
  const macrosData = [
    { name: 'Protein', value: dailyTotals.protein * 4, color: '#10b981' },
    { name: 'Carbs', value: dailyTotals.carbs * 4, color: '#3b82f6' },
    { name: 'Fats', value: dailyTotals.fats * 9, color: '#8b5cf6' }
  ];

  // Weekly trend data
  const weeklyData = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    const dayEntries = entries.filter(e => e.date === dateStr);
    const dayCalories = dayEntries.reduce((sum, e) => sum + e.calories, 0);
    
    return {
      date: date.toLocaleDateString('en-US', { weekday: 'short' }),
      calories: dayCalories
    };
  }).reverse();

  const filteredFoods = searchQuery
    ? foodDatabase.filter(food => 
        food.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  return (
    <div className="space-y-6">
      {/* Header with Background Image */}
      <Card className="rounded-2xl shadow-md overflow-hidden relative">
        <div className="absolute inset-0">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1744116432674-e6ff2b6d9544?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHxoZWFsdGh5JTIwZm9vZCUyMG51dHJpdGlvbiUyMG1lYWwlMjBwbGF0ZXxlbnwxfHx8fDE3NTgzNTMzODF8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
            alt="Healthy Food Nutrition"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-green-500/40 via-blue-500/40 to-purple-500/40"></div>
        </div>
        <CardContent className="relative z-10 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl text-white mb-2">
                Nutrition Tracker
              </h2>
              <p className="text-white/90">Track your meals and nutrition</p>
            </div>
            <div className="flex items-center space-x-4">
              <div>
                <Label htmlFor="date" className="text-white">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-auto bg-white/90"
                />
              </div>
              <Dialog open={isAddingEntry} onOpenChange={setIsAddingEntry}>
                <DialogTrigger asChild>
                  <Button className="bg-white text-gray-900 hover:bg-gray-100">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Food
                  </Button>
                </DialogTrigger>
                <DialogContent className="rounded-2xl max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>
                      {editingEntry ? 'Edit Food Entry' : 'Add Food Entry'}
                    </DialogTitle>
                  </DialogHeader>
                  
                  <Tabs defaultValue="search" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="search">Search Foods</TabsTrigger>
                      <TabsTrigger value="manual">Manual Entry</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="search" className="space-y-4">
                      <div className="relative">
                        <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                        <Input
                          placeholder="Search for foods..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                      
                      {filteredFoods.length > 0 && (
                        <div className="grid grid-cols-2 gap-3 max-h-48 overflow-y-auto">
                          {filteredFoods.map((food, index) => (
                            <Card 
                              key={index} 
                              className="cursor-pointer transition-all hover:shadow-md"
                              onClick={() => handleFoodSelect(food)}
                            >
                              <CardContent className="p-3">
                                <h4 className="font-medium text-sm">{food.name}</h4>
                                <p className="text-xs text-muted-foreground">
                                  {food.calories_per_100g} cal per 100g
                                </p>
                                <div className="grid grid-cols-3 gap-1 mt-1">
                                  <span className="text-xs">P: {food.protein_per_100g}g</span>
                                  <span className="text-xs">C: {food.carbs_per_100g}g</span>
                                  <span className="text-xs">F: {food.fats_per_100g}g</span>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      )}
                    </TabsContent>
                    
                    <TabsContent value="manual">
                      <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="food_name">Food Name</Label>
                            <Input
                              id="food_name"
                              value={formData.food_name}
                              onChange={(e) => setFormData({ ...formData, food_name: e.target.value })}
                              required
                            />
                          </div>
                          <div>
                            <Label htmlFor="meal_type">Meal</Label>
                            <select
                              id="meal_type"
                              value={formData.meal_type}
                              onChange={(e) => setFormData({ ...formData, meal_type: e.target.value })}
                              className="w-full p-2 border border-input rounded-md"
                              required
                            >
                              <option value="">Select meal</option>
                              {mealTypes.map(meal => (
                                <option key={meal} value={meal}>{meal}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <Label htmlFor="quantity">Quantity</Label>
                            <Input
                              id="quantity"
                              type="number"
                              step="0.1"
                              value={formData.quantity}
                              onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                              required
                            />
                          </div>
                          <div>
                            <Label htmlFor="unit">Unit</Label>
                            <select
                              id="unit"
                              value={formData.unit}
                              onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                              className="w-full p-2 border border-input rounded-md"
                            >
                              <option value="g">grams</option>
                              <option value="ml">ml</option>
                              <option value="cup">cup</option>
                              <option value="piece">piece</option>
                            </select>
                          </div>
                          <div>
                            <Label htmlFor="calories">Calories</Label>
                            <Input
                              id="calories"
                              type="number"
                              value={formData.calories}
                              onChange={(e) => setFormData({ ...formData, calories: e.target.value })}
                              required
                            />
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <Label htmlFor="protein">Protein (g)</Label>
                            <Input
                              id="protein"
                              type="number"
                              step="0.1"
                              value={formData.protein}
                              onChange={(e) => setFormData({ ...formData, protein: e.target.value })}
                              required
                            />
                          </div>
                          <div>
                            <Label htmlFor="carbs">Carbs (g)</Label>
                            <Input
                              id="carbs"
                              type="number"
                              step="0.1"
                              value={formData.carbs}
                              onChange={(e) => setFormData({ ...formData, carbs: e.target.value })}
                              required
                            />
                          </div>
                          <div>
                            <Label htmlFor="fats">Fats (g)</Label>
                            <Input
                              id="fats"
                              type="number"
                              step="0.1"
                              value={formData.fats}
                              onChange={(e) => setFormData({ ...formData, fats: e.target.value })}
                              required
                            />
                          </div>
                        </div>
                        
                        <div className="flex space-x-2">
                          <Button type="submit" className="flex-1">
                            {editingEntry ? 'Update Entry' : 'Add Entry'}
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
          </div>
        </CardContent>
      </Card>

      {/* Daily Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="rounded-2xl shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Zap className="w-5 h-5 text-orange-500" />
                <span className="text-sm text-muted-foreground">Calories</span>
              </div>
              <Badge variant={dailyTotals.calories >= dailyGoals.calories ? "default" : "secondary"}>
                {((dailyTotals.calories / dailyGoals.calories) * 100).toFixed(0)}%
              </Badge>
            </div>
            <div className="space-y-2">
              <div className="flex items-baseline space-x-1">
                <span className="text-2xl">{dailyTotals.calories}</span>
                <span className="text-sm text-muted-foreground">/ {dailyGoals.calories.toFixed(0)}</span>
              </div>
              <Progress 
                value={Math.min((dailyTotals.calories / dailyGoals.calories) * 100, 100)} 
                className="h-2" 
              />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Target className="w-5 h-5 text-green-500" />
                <span className="text-sm text-muted-foreground">Protein</span>
              </div>
              <Badge variant={dailyTotals.protein >= dailyGoals.protein ? "default" : "secondary"}>
                {((dailyTotals.protein / dailyGoals.protein) * 100).toFixed(0)}%
              </Badge>
            </div>
            <div className="space-y-2">
              <div className="flex items-baseline space-x-1">
                <span className="text-2xl">{dailyTotals.protein.toFixed(1)}g</span>
                <span className="text-sm text-muted-foreground">/ {dailyGoals.protein.toFixed(0)}g</span>
              </div>
              <Progress 
                value={Math.min((dailyTotals.protein / dailyGoals.protein) * 100, 100)} 
                className="h-2" 
              />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Apple className="w-5 h-5 text-blue-500" />
                <span className="text-sm text-muted-foreground">Carbs</span>
              </div>
              <Badge variant={dailyTotals.carbs >= dailyGoals.carbs ? "default" : "secondary"}>
                {((dailyTotals.carbs / dailyGoals.carbs) * 100).toFixed(0)}%
              </Badge>
            </div>
            <div className="space-y-2">
              <div className="flex items-baseline space-x-1">
                <span className="text-2xl">{dailyTotals.carbs.toFixed(1)}g</span>
                <span className="text-sm text-muted-foreground">/ {dailyGoals.carbs.toFixed(0)}g</span>
              </div>
              <Progress 
                value={Math.min((dailyTotals.carbs / dailyGoals.carbs) * 100, 100)} 
                className="h-2" 
              />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-purple-500" />
                <span className="text-sm text-muted-foreground">Fats</span>
              </div>
              <Badge variant={dailyTotals.fats >= dailyGoals.fats ? "default" : "secondary"}>
                {((dailyTotals.fats / dailyGoals.fats) * 100).toFixed(0)}%
              </Badge>
            </div>
            <div className="space-y-2">
              <div className="flex items-baseline space-x-1">
                <span className="text-2xl">{dailyTotals.fats.toFixed(1)}g</span>
                <span className="text-sm text-muted-foreground">/ {dailyGoals.fats.toFixed(0)}g</span>
              </div>
              <Progress 
                value={Math.min((dailyTotals.fats / dailyGoals.fats) * 100, 100)} 
                className="h-2" 
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Macros Breakdown */}
        <Card className="rounded-2xl shadow-md">
          <CardHeader>
            <CardTitle>Macros Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={macrosData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {macrosData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${Math.round(Number(value))} cal`, 'Calories']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center space-x-6 mt-4">
              {macrosData.map((item, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm">{item.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Weekly Calories */}
        <Card className="rounded-2xl shadow-md">
          <CardHeader>
            <CardTitle>Weekly Calorie Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="calories" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  name="Calories"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Food Entries List */}
      <Card className="rounded-2xl shadow-md">
        <CardHeader>
          <CardTitle>Today's Meals</CardTitle>
        </CardHeader>
        <CardContent>
          {dailyEntries.length === 0 ? (
            <div className="text-center py-8">
              <Utensils className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No meals logged for this date</p>
              <p className="text-sm text-muted-foreground">Start tracking your nutrition!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {mealTypes.map(mealType => {
                const mealEntries = dailyEntries.filter(e => e.meal_type === mealType);
                if (mealEntries.length === 0) return null;
                
                return (
                  <div key={mealType} className="space-y-2">
                    <h4 className="font-medium text-lg flex items-center space-x-2">
                      <Utensils className="w-4 h-4" />
                      <span>{mealType}</span>
                    </h4>
                    {mealEntries.map((entry) => (
                      <div key={entry.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                            <Apple className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <h5 className="font-medium">{entry.food_name}</h5>
                            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                              <span>📏 {entry.quantity}{entry.unit}</span>
                              <span>🔥 {entry.calories} cal</span>
                              <span>🥩 {entry.protein}g protein</span>
                              <span>🍞 {entry.carbs}g carbs</span>
                              <span>🥑 {entry.fats}g fats</span>
                            </div>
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
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}