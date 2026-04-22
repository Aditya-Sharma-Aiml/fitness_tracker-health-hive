import { useState } from 'react';
import { Trophy, Star, Calendar, Clock, Target, CheckCircle, XCircle, Plus, Zap } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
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

interface ChallengesModuleProps {
  user: User;
}

interface Challenge {
  id: number;
  title: string;
  description: string;
  type: 'daily' | 'weekly' | 'monthly' | 'achievement';
  difficulty: 'easy' | 'medium' | 'hard';
  xp_reward: number;
  status: 'active' | 'completed' | 'failed';
  progress: number;
  target: number;
  daysLeft?: number;
  category: 'cardio' | 'strength' | 'nutrition' | 'sleep' | 'steps' | 'general';
}

const mockChallenges: Challenge[] = [
  {
    id: 1,
    title: "10K स्टेप्स डेली",
    description: "एक हफ्ते तक रोज 10,000 कदम चलें",
    type: 'weekly',
    difficulty: 'medium',
    xp_reward: 150,
    status: 'active',
    progress: 4,
    target: 7,
    daysLeft: 3,
    category: 'steps'
  },
  {
    id: 2,
    title: "मॉर्निंग योद्धा",
    description: "सुबह 9 बजे से पहले वर्कआउट पूरा करें",
    type: 'daily',
    difficulty: 'easy',
    xp_reward: 50,
    status: 'completed',
    progress: 1,
    target: 1,
    category: 'cardio'
  },
  {
    id: 3,
    title: "हाइड्रेशन हीरो",
    description: "आज 8 गिलास पानी पिएं",
    type: 'daily',
    difficulty: 'easy',
    xp_reward: 25,
    status: 'active',
    progress: 6,
    target: 8,
    category: 'nutrition'
  },
  {
    id: 4,
    title: "नींद का चैंपियन",
    description: "लगातार 5 रातों तक 8+ घंटे की नींद लें",
    type: 'weekly',
    difficulty: 'medium',
    xp_reward: 100,
    status: 'active',
    progress: 2,
    target: 5,
    daysLeft: 5,
    category: 'sleep'
  },
  {
    id: 5,
    title: "स्ट्रेंथ बिल्डर",
    description: "इस महीने 20 स्ट्रेंथ ट्रेनिंग सेशन पूरे करें",
    type: 'monthly',
    difficulty: 'hard',
    xp_reward: 300,
    status: 'active',
    progress: 12,
    target: 20,
    daysLeft: 8,
    category: 'strength'
  },
  {
    id: 6,
    title: "कार्डियो क्रशर",
    description: "एक वर्कआउट में 500+ कैलोरी बर्न करें",
    type: 'achievement',
    difficulty: 'hard',
    xp_reward: 200,
    status: 'failed',
    progress: 450,
    target: 500,
    category: 'cardio'
  },
  {
    id: 7,
    title: "योगा मास्टर",
    description: "सप्ताह में 5 दिन योगा करें",
    type: 'weekly',
    difficulty: 'easy',
    xp_reward: 75,
    status: 'active',
    progress: 3,
    target: 5,
    daysLeft: 4,
    category: 'cardio'
  },
  {
    id: 8,
    title: "हेल्दी ईटिंग",
    description: "रोज 5 फल और सब्जियां खाएं",
    type: 'daily',
    difficulty: 'medium',
    xp_reward: 40,
    status: 'active',
    progress: 3,
    target: 5,
    category: 'nutrition'
  }
];

export default function ChallengesModule({ user }: ChallengesModuleProps) {
  const [challenges, setChallenges] = useState<Challenge[]>(mockChallenges);
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const activeChallenges = challenges.filter(c => c.status === 'active');
  const completedChallenges = challenges.filter(c => c.status === 'completed');
  const failedChallenges = challenges.filter(c => c.status === 'failed');

  const totalXPEarned = completedChallenges.reduce((sum, c) => sum + c.xp_reward, 0);
  const completionRate = Math.round((completedChallenges.length / challenges.length) * 100);

  const markCompleted = (challengeId: number) => {
    setChallenges(prev => prev.map(c => 
      c.id === challengeId 
        ? { ...c, status: 'completed' as const, progress: c.target }
        : c
    ));
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'hard': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'cardio': return <Zap className="w-4 h-4" />;
      case 'strength': return <Target className="w-4 h-4" />;
      case 'nutrition': return <Star className="w-4 h-4" />;
      case 'sleep': return <Clock className="w-4 h-4" />;
      case 'steps': return <Target className="w-4 h-4" />;
      default: return <Trophy className="w-4 h-4" />;
    }
  };

  const renderChallengeCard = (challenge: Challenge) => (
    <Card key={challenge.id} className="rounded-2xl shadow-md border-0 hover:shadow-lg transition-all duration-200">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white ${getDifficultyColor(challenge.difficulty)}`}>
              {getCategoryIcon(challenge.category)}
            </div>
            <div>
              <h3 className="font-semibold text-lg">{challenge.title}</h3>
              <p className="text-sm text-muted-foreground">{challenge.description}</p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge variant={challenge.status === 'completed' ? 'default' : challenge.status === 'failed' ? 'destructive' : 'secondary'}>
              {challenge.status}
            </Badge>
            <div className="flex items-center gap-1 text-sm">
              <Star className="w-4 h-4 text-yellow-500" />
              <span>{challenge.xp_reward} XP</span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span>Progress</span>
            <span>{challenge.progress} / {challenge.target}</span>
          </div>
          <Progress value={(challenge.progress / challenge.target) * 100} className="h-2" />
          
          {challenge.daysLeft && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span>{challenge.daysLeft} days left</span>
            </div>
          )}
        </div>

        {challenge.status === 'active' && challenge.progress < challenge.target && (
          <div className="flex gap-2 mt-4">
            <Button 
              size="sm" 
              className="flex-1"
              onClick={() => markCompleted(challenge.id)}
            >
              <CheckCircle className="w-4 h-4 mr-1" />
              पूर्ण मार्क करें
            </Button>
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => setSelectedChallenge(challenge)}
            >
              विवरण
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header with Background Image */}
      <Card className="rounded-2xl shadow-md overflow-hidden relative">
        <div className="absolute inset-0">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1689099480160-5c94d5954a98?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaXRuZXNzJTIwY2hhbGxlbmdlJTIwbW90aXZhdGlvbiUyMHRyb3BoeXxlbnwxfHx8fDE3NTgzNTMzODl8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
            alt="Fitness Challenge Trophy"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/40 via-orange-500/40 to-red-500/40"></div>
        </div>
        <CardContent className="relative z-10 p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl text-white mb-2">
                चैलेंजेस और उपलब्धियां
              </h1>
              <p className="text-white/90">चैलेंजेस पूरे करें और XP कमाकर लेवल अप करें!</p>
            </div>
            
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <Button className="bg-white text-gray-900 hover:bg-gray-100">
                  <Plus className="w-4 h-4 mr-2" />
                  चैलेंज बनाएं
                </Button>
              </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>कस्टम चैलेंज बनाएं</DialogTitle>
              <DialogDescription>
                अपना खुद का फिटनेस चैलेंज डिज़ाइन करें।
              </DialogDescription>
            </DialogHeader>
            <div className="text-center py-8 text-muted-foreground">
              कस्टम चैलेंज बनाने की सुविधा जल्द आएगी!
            </div>
          </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="rounded-2xl shadow-md bg-gradient-to-br from-yellow-50 to-orange-50 border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">एक्टिव चैलेंजेस</p>
                <p className="text-3xl font-bold text-yellow-600">{activeChallenges.length}</p>
              </div>
              <Trophy className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-md bg-gradient-to-br from-green-50 to-emerald-50 border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">पूर्ण किए गए</p>
                <p className="text-3xl font-bold text-green-600">{completedChallenges.length}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-md bg-gradient-to-br from-blue-50 to-cyan-50 border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">XP कमाया</p>
                <p className="text-3xl font-bold text-blue-600">{totalXPEarned}</p>
              </div>
              <Star className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-md bg-gradient-to-br from-purple-50 to-indigo-50 border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">सफलता दर</p>
                <p className="text-3xl font-bold text-purple-600">{completionRate}%</p>
              </div>
              <Target className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Challenges Tabs */}
      <Tabs defaultValue="active" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="active">एक्टिव ({activeChallenges.length})</TabsTrigger>
          <TabsTrigger value="completed">पूर्ण ({completedChallenges.length})</TabsTrigger>
          <TabsTrigger value="failed">असफल ({failedChallenges.length})</TabsTrigger>
          <TabsTrigger value="all">सभी चैलेंजेस</TabsTrigger>
        </TabsList>
        
        <TabsContent value="active" className="space-y-4 mt-6">
          {activeChallenges.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {activeChallenges.map(renderChallengeCard)}
            </div>
          ) : (
            <Card className="rounded-2xl shadow-md border-0">
              <CardContent className="p-12 text-center">
                <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">कोई एक्टिव चैलेंज नहीं</h3>
                <p className="text-muted-foreground">
                  XP कमाने और लेवल अप करने के लिए नया चैलेंज शुरू करें!
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
        
        <TabsContent value="completed" className="space-y-4 mt-6">
          {completedChallenges.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {completedChallenges.map(renderChallengeCard)}
            </div>
          ) : (
            <Card className="rounded-2xl shadow-md border-0">
              <CardContent className="p-12 text-center">
                <CheckCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">कोई पूर्ण चैलेंज नहीं</h3>
                <p className="text-muted-foreground">
                  कुछ चैलेंजेस पूरे करें और यहां देखें!
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="failed" className="space-y-4 mt-6">
          {failedChallenges.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {failedChallenges.map(renderChallengeCard)}
            </div>
          ) : (
            <Card className="rounded-2xl shadow-md border-0">
              <CardContent className="p-12 text-center">
                <XCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">कोई असफल चैलेंज नहीं</h3>
                <p className="text-muted-foreground">
                  शानदार काम! यहां कोई असफलता नहीं।
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="all" className="space-y-4 mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {challenges.map(renderChallengeCard)}
          </div>
        </TabsContent>
      </Tabs>

      {/* Level Progress */}
      <Card className="rounded-2xl shadow-md border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="w-5 h-5" />
            लेवल प्रगति
          </CardTitle>
          <CardDescription>आपका वर्तमान लेवल और अगले लेवल तक की प्रगति</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className="w-20 h-20 rounded-full bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 flex items-center justify-center text-white text-2xl font-bold mb-2">
                {user.level}
              </div>
              <p className="text-sm text-muted-foreground">लेवल</p>
            </div>
            
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">लेवल {user.level + 1} तक प्रगति</span>
                <span className="text-sm text-muted-foreground">{user.xp_points} / {(user.level + 1) * 1000} XP</span>
              </div>
              <Progress 
                value={(user.xp_points % 1000) / 10} 
                className="h-3"
              />
              <p className="text-xs text-muted-foreground mt-2">
                अगले लेवल के लिए {((user.level + 1) * 1000) - user.xp_points} XP चाहिए
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Challenge Detail Dialog */}
      {selectedChallenge && (
        <Dialog open={!!selectedChallenge} onOpenChange={() => setSelectedChallenge(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {getCategoryIcon(selectedChallenge.category)}
                {selectedChallenge.title}
              </DialogTitle>
              <DialogDescription>
                {selectedChallenge.description}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium">Difficulty</p>
                  <Badge className={getDifficultyColor(selectedChallenge.difficulty)}>
                    {selectedChallenge.difficulty}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm font-medium">XP Reward</p>
                  <p className="text-lg font-bold">{selectedChallenge.xp_reward}</p>
                </div>
              </div>
              
              <div>
                <p className="text-sm font-medium mb-2">Progress</p>
                <Progress value={(selectedChallenge.progress / selectedChallenge.target) * 100} />
                <p className="text-sm text-muted-foreground mt-1">
                  {selectedChallenge.progress} / {selectedChallenge.target}
                </p>
              </div>

              {selectedChallenge.daysLeft && (
                <div>
                  <p className="text-sm font-medium">Time Remaining</p>
                  <p className="text-lg">{selectedChallenge.daysLeft} days</p>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}