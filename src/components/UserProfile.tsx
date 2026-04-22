import { useState } from 'react';
import { User, Edit3, Save, X, Camera, Shield, Bell, Settings, Trash2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';

interface UserData {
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

interface UserProfileProps {
  user: UserData;
  onUserUpdate: (user: UserData) => void;
}

export default function UserProfile({ user, onUserUpdate }: UserProfileProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedUser, setEditedUser] = useState<UserData>(user);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // Settings state
  const [settings, setSettings] = useState({
    notifications: {
      workoutReminders: true,
      mealLogging: true,
      sleepTracking: false,
      challengeUpdates: true
    },
    privacy: {
      profileVisibility: 'friends',
      shareProgress: true,
      showInLeaderboards: true
    }
  });

  const handleSave = () => {
    onUserUpdate(editedUser);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedUser(user);
    setIsEditing(false);
  };

  const calculateBMI = (weight: number, height: number) => {
    return (weight / ((height / 100) ** 2)).toFixed(1);
  };

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { category: 'Underweight', color: 'bg-blue-500' };
    if (bmi < 25) return { category: 'Normal', color: 'bg-green-500' };
    if (bmi < 30) return { category: 'Overweight', color: 'bg-yellow-500' };
    return { category: 'Obese', color: 'bg-red-500' };
  };

  const userBMI = parseFloat(calculateBMI(editedUser.weight, editedUser.height));
  const bmiInfo = getBMICategory(userBMI);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 via-blue-600 to-purple-600 bg-clip-text text-transparent">
            Profile Settings
          </h1>
          <p className="text-muted-foreground mt-1">Manage your account and preferences</p>
        </div>
        
        <div className="flex gap-2">
          {isEditing ? (
            <>
              <Button onClick={handleSave} className="bg-green-500 hover:bg-green-600">
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </Button>
              <Button onClick={handleCancel} variant="outline">
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </>
          ) : (
            <Button onClick={() => setIsEditing(true)} className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600">
              <Edit3 className="w-4 h-4 mr-2" />
              Edit Profile
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <Card className="lg:col-span-1 rounded-2xl shadow-md border-0">
          <CardHeader className="text-center">
            <div className="relative inline-block mb-4">
              <Avatar className="w-24 h-24 mx-auto">
                <AvatarImage src="/api/placeholder/96/96" alt={user.name} />
                <AvatarFallback className="text-2xl">
                  {user.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              {isEditing && (
                <Button size="sm" className="absolute -bottom-2 -right-2 rounded-full w-8 h-8 p-0">
                  <Camera className="w-4 h-4" />
                </Button>
              )}
            </div>
            <CardTitle className="text-xl">{user.name}</CardTitle>
            <CardDescription>{user.email}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <div className="flex items-center justify-center gap-4 mb-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{user.level}</div>
                  <div className="text-sm text-muted-foreground">Level</div>
                </div>
                <Separator orientation="vertical" className="h-12" />
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{user.xp_points}</div>
                  <div className="text-sm text-muted-foreground">XP</div>
                </div>
              </div>
              
              <Badge variant="secondary" className="mb-2">
                Goal: {user.goal}
              </Badge>
              
              <div className="pt-4 border-t">
                <p className="text-sm text-muted-foreground mb-2">BMI Status</p>
                <div className="flex items-center justify-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${bmiInfo.color}`}></div>
                  <span className="font-medium">{userBMI}</span>
                  <span className="text-sm text-muted-foreground">({bmiInfo.category})</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Personal Information */}
        <Card className="lg:col-span-2 rounded-2xl shadow-md border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Personal Information
            </CardTitle>
            <CardDescription>Your basic profile information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={editedUser.name}
                  onChange={(e) => setEditedUser({ ...editedUser, name: e.target.value })}
                  disabled={!isEditing}
                  className="rounded-xl"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={editedUser.email}
                  onChange={(e) => setEditedUser({ ...editedUser, email: e.target.value })}
                  disabled={!isEditing}
                  className="rounded-xl"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="age">Age</Label>
                <Input
                  id="age"
                  type="number"
                  value={editedUser.age}
                  onChange={(e) => setEditedUser({ ...editedUser, age: parseInt(e.target.value) })}
                  disabled={!isEditing}
                  className="rounded-xl"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="gender">Gender</Label>
                <Select
                  value={editedUser.gender}
                  onValueChange={(value) => setEditedUser({ ...editedUser, gender: value })}
                  disabled={!isEditing}
                >
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                    <SelectItem value="Prefer not to say">Prefer not to say</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="weight">Weight (kg)</Label>
                <Input
                  id="weight"
                  type="number"
                  value={editedUser.weight}
                  onChange={(e) => setEditedUser({ ...editedUser, weight: parseFloat(e.target.value) })}
                  disabled={!isEditing}
                  className="rounded-xl"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="height">Height (cm)</Label>
                <Input
                  id="height"
                  type="number"
                  value={editedUser.height}
                  onChange={(e) => setEditedUser({ ...editedUser, height: parseFloat(e.target.value) })}
                  disabled={!isEditing}
                  className="rounded-xl"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="goal">Fitness Goal</Label>
              <Select
                value={editedUser.goal}
                onValueChange={(value) => setEditedUser({ ...editedUser, goal: value })}
                disabled={!isEditing}
              >
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Weight Loss">Weight Loss</SelectItem>
                  <SelectItem value="Weight Gain">Weight Gain</SelectItem>
                  <SelectItem value="Muscle Building">Muscle Building</SelectItem>
                  <SelectItem value="Endurance">Endurance</SelectItem>
                  <SelectItem value="General Fitness">General Fitness</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Settings and Preferences */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Notification Settings */}
        <Card className="rounded-2xl shadow-md border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Notification Settings
            </CardTitle>
            <CardDescription>Manage your notification preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Workout Reminders</p>
                <p className="text-sm text-muted-foreground">Get reminded about your scheduled workouts</p>
              </div>
              <Switch
                checked={settings.notifications.workoutReminders}
                onCheckedChange={(checked) => 
                  setSettings(prev => ({
                    ...prev,
                    notifications: { ...prev.notifications, workoutReminders: checked }
                  }))
                }
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Meal Logging</p>
                <p className="text-sm text-muted-foreground">Reminders to log your meals</p>
              </div>
              <Switch
                checked={settings.notifications.mealLogging}
                onCheckedChange={(checked) => 
                  setSettings(prev => ({
                    ...prev,
                    notifications: { ...prev.notifications, mealLogging: checked }
                  }))
                }
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Sleep Tracking</p>
                <p className="text-sm text-muted-foreground">Bedtime reminders and sleep insights</p>
              </div>
              <Switch
                checked={settings.notifications.sleepTracking}
                onCheckedChange={(checked) => 
                  setSettings(prev => ({
                    ...prev,
                    notifications: { ...prev.notifications, sleepTracking: checked }
                  }))
                }
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Challenge Updates</p>
                <p className="text-sm text-muted-foreground">Updates about new challenges and achievements</p>
              </div>
              <Switch
                checked={settings.notifications.challengeUpdates}
                onCheckedChange={(checked) => 
                  setSettings(prev => ({
                    ...prev,
                    notifications: { ...prev.notifications, challengeUpdates: checked }
                  }))
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* Privacy Settings */}
        <Card className="rounded-2xl shadow-md border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Privacy Settings
            </CardTitle>
            <CardDescription>Control your privacy and data sharing</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Profile Visibility</Label>
              <Select
                value={settings.privacy.profileVisibility}
                onValueChange={(value) => 
                  setSettings(prev => ({
                    ...prev,
                    privacy: { ...prev.privacy, profileVisibility: value }
                  }))
                }
              >
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">Public</SelectItem>
                  <SelectItem value="friends">Friends Only</SelectItem>
                  <SelectItem value="private">Private</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Share Progress</p>
                <p className="text-sm text-muted-foreground">Allow others to see your progress</p>
              </div>
              <Switch
                checked={settings.privacy.shareProgress}
                onCheckedChange={(checked) => 
                  setSettings(prev => ({
                    ...prev,
                    privacy: { ...prev.privacy, shareProgress: checked }
                  }))
                }
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Show in Leaderboards</p>
                <p className="text-sm text-muted-foreground">Appear in community leaderboards</p>
              </div>
              <Switch
                checked={settings.privacy.showInLeaderboards}
                onCheckedChange={(checked) => 
                  setSettings(prev => ({
                    ...prev,
                    privacy: { ...prev.privacy, showInLeaderboards: checked }
                  }))
                }
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Account Actions */}
      <Card className="rounded-2xl shadow-md border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Account Actions
          </CardTitle>
          <CardDescription>Manage your account and data</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <Button variant="outline" className="flex-1">
              Export Data
            </Button>
            <Button variant="outline" className="flex-1">
              Reset Progress
            </Button>
            
            <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
              <DialogTrigger asChild>
                <Button variant="destructive" className="flex-1">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Account
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Delete Account</DialogTitle>
                  <DialogDescription>
                    Are you sure you want to delete your account? This action cannot be undone.
                    All your data, progress, and achievements will be permanently lost.
                  </DialogDescription>
                </DialogHeader>
                <div className="flex gap-2">
                  <Button variant="destructive" className="flex-1">
                    Yes, Delete Account
                  </Button>
                  <Button variant="outline" onClick={() => setShowDeleteDialog(false)} className="flex-1">
                    Cancel
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}