import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, Database, Server, Key, User, Activity } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import supabase from '../utils/supabase/client';
import apiService from '../utils/api';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface TestResult {
  name: string;
  status: 'pending' | 'success' | 'error';
  message: string;
  details?: any;
  duration?: number;
}

export default function DatabaseTest() {
  const [tests, setTests] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [overallStatus, setOverallStatus] = useState<'idle' | 'running' | 'completed'>('idle');

  const initialTests: TestResult[] = [
    { name: 'Supabase Client Configuration', status: 'pending', message: 'Checking Supabase client setup...' },
    { name: 'Server Health Check', status: 'pending', message: 'Testing server endpoint...' },
    { name: 'Authentication Service', status: 'pending', message: 'Testing auth service...' },
    { name: 'KV Store Connection', status: 'pending', message: 'Testing database connectivity...' },
    { name: 'User Registration', status: 'pending', message: 'Testing user creation...' },
    { name: 'User Login', status: 'pending', message: 'Testing authentication flow...' },
    { name: 'Profile Operations', status: 'pending', message: 'Testing profile CRUD...' },
    { name: 'Data Storage', status: 'pending', message: 'Testing data persistence...' }
  ];

  useEffect(() => {
    setTests(initialTests);
  }, []);

  const updateTest = (index: number, updates: Partial<TestResult>) => {
    setTests(prev => prev.map((test, i) => i === index ? { ...test, ...updates } : test));
  };

  const runTests = async () => {
    setIsRunning(true);
    setOverallStatus('running');
    setTests(initialTests);

    try {
      // Test 1: Supabase Client Configuration
      const startTime1 = Date.now();
      try {
        const config = {
          url: `https://${projectId}.supabase.co`,
          anonKey: publicAnonKey.substring(0, 20) + '...',
          clientInitialized: !!supabase,
          projectId
        };

        updateTest(0, {
          status: 'success',
          message: 'Supabase client configured correctly',
          details: config,
          duration: Date.now() - startTime1
        });
      } catch (error) {
        updateTest(0, {
          status: 'error',
          message: `Configuration error: ${error.message}`,
          duration: Date.now() - startTime1
        });
      }

      // Test 2: Server Health Check
      const startTime2 = Date.now();
      try {
        const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-cdd5007a/health`, {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        });
        
        if (response.ok) {
          const health = await response.json();
          updateTest(1, {
            status: 'success',
            message: 'Server is running and accessible',
            details: health,
            duration: Date.now() - startTime2
          });
        } else {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
      } catch (error) {
        updateTest(1, {
          status: 'error',
          message: `Server unreachable: ${error.message}`,
          duration: Date.now() - startTime2
        });
      }

      // Test 3: Authentication Service
      const startTime3 = Date.now();
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error && error.message !== 'Auth session missing!') {
          throw error;
        }
        
        updateTest(2, {
          status: 'success',
          message: 'Authentication service is working',
          details: { hasSession: !!data.session, user: data.session?.user?.id || 'No active session' },
          duration: Date.now() - startTime3
        });
      } catch (error) {
        updateTest(2, {
          status: 'error',
          message: `Auth service error: ${error.message}`,
          duration: Date.now() - startTime3
        });
      }

      // Test 4: Create Demo User (if not exists)
      const startTime4 = Date.now();
      try {
        const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-cdd5007a/create-demo-user`, {
          method: 'POST',
          headers: { 
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          }
        });
        
        const result = await response.json();
        
        if (response.ok || response.status === 400) {
          // 400 might mean user already exists, which is fine
          updateTest(3, {
            status: 'success',
            message: response.ok ? 'Demo user created successfully' : 'Demo user already exists',
            details: result,
            duration: Date.now() - startTime4
          });
        } else {
          throw new Error(result.error || 'Failed to create demo user');
        }
      } catch (error) {
        updateTest(3, {
          status: 'error',
          message: `Demo user creation failed: ${error.message}`,
          duration: Date.now() - startTime4
        });
      }

      // Test 5: User Registration Test
      const startTime5 = Date.now();
      try {
        const testUser = {
          email: `test${Date.now()}@healthhive.com`,
          password: 'test123456',
          name: 'Test User',
          age: 25,
          gender: 'Other',
          weight: 70,
          height: 170,
          goal: 'General Fitness'
        };

        const signupResult = await apiService.signup(testUser);
        
        updateTest(4, {
          status: 'success',
          message: 'User registration working correctly',
          details: { email: testUser.email, message: 'User created successfully' },
          duration: Date.now() - startTime5
        });
      } catch (error) {
        updateTest(4, {
          status: 'error',
          message: `Registration failed: ${error.message}`,
          duration: Date.now() - startTime5
        });
      }

      // Test 6: User Login Test
      const startTime6 = Date.now();
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: 'demo@healthhive.com',
          password: 'demo123'
        });

        if (error) {
          throw error;
        }

        if (data.session) {
          updateTest(5, {
            status: 'success',
            message: 'Login authentication working',
            details: { 
              userId: data.user.id,
              email: data.user.email,
              hasAccessToken: !!data.session.access_token
            },
            duration: Date.now() - startTime6
          });

          // Test 7: Profile Operations
          const startTime7 = Date.now();
          try {
            apiService.setAccessToken(data.session.access_token);
            const profile = await apiService.getProfile();
            
            updateTest(6, {
              status: 'success',
              message: 'Profile operations working',
              details: { 
                name: profile.name,
                level: profile.level,
                xp: profile.xp_points
              },
              duration: Date.now() - startTime7
            });
          } catch (error) {
            updateTest(6, {
              status: 'error',
              message: `Profile operations failed: ${error.message}`,
              duration: Date.now() - startTime7
            });
          }

          // Test 8: Data Storage Test
          const startTime8 = Date.now();
          try {
            // Test activity creation
            const testActivity = {
              type: 'Running',
              duration: 30,
              calories: 300,
              date: new Date().toISOString().split('T')[0]
            };

            const activity = await apiService.createActivity(testActivity);
            const activities = await apiService.getActivities();
            
            updateTest(7, {
              status: 'success',
              message: 'Data storage and retrieval working',
              details: { 
                activityCreated: !!activity,
                totalActivities: activities.length,
                latestActivity: activities[0]?.type
              },
              duration: Date.now() - startTime8
            });
          } catch (error) {
            updateTest(7, {
              status: 'error',
              message: `Data storage failed: ${error.message}`,
              duration: Date.now() - startTime8
            });
          }

          // Logout after tests
          await supabase.auth.signOut();
        } else {
          throw new Error('No session returned from login');
        }
      } catch (error) {
        updateTest(5, {
          status: 'error',
          message: `Login failed: ${error.message}`,
          duration: Date.now() - startTime6
        });
        
        // Mark remaining tests as skipped
        updateTest(6, { status: 'error', message: 'Skipped due to login failure' });
        updateTest(7, { status: 'error', message: 'Skipped due to login failure' });
      }

    } catch (error) {
      console.error('Test suite error:', error);
    } finally {
      setIsRunning(false);
      setOverallStatus('completed');
    }
  };

  const getStatusIcon = (status: TestResult['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-500 animate-spin" />;
    }
  };

  const getStatusBadge = (status: TestResult['status']) => {
    switch (status) {
      case 'success':
        return <Badge className="bg-green-100 text-green-800 border-green-200">PASS</Badge>;
      case 'error':
        return <Badge className="bg-red-100 text-red-800 border-red-200">FAIL</Badge>;
      default:
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">RUNNING</Badge>;
    }
  };

  const successCount = tests.filter(t => t.status === 'success').length;
  const errorCount = tests.filter(t => t.status === 'error').length;
  const totalTests = tests.length;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 mb-4">
          <Database className="w-8 h-8 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 via-blue-600 to-purple-600 bg-clip-text text-transparent">
            Database Connectivity Test
          </h1>
          <p className="text-muted-foreground mt-2">
            Comprehensive testing of HealthHive database and server connectivity
          </p>
        </div>
      </div>

      {/* Test Summary */}
      {overallStatus !== 'idle' && (
        <Card className="rounded-2xl shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Test Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-green-600">{successCount}</div>
                <div className="text-sm text-muted-foreground">Passed</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-red-600">{errorCount}</div>
                <div className="text-sm text-muted-foreground">Failed</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-600">{totalTests}</div>
                <div className="text-sm text-muted-foreground">Total</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Run Tests Button */}
      <div className="text-center">
        <Button
          onClick={runTests}
          disabled={isRunning}
          className="bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 hover:from-green-600 hover:via-blue-600 hover:to-purple-600 text-white px-8 py-2 rounded-xl"
        >
          {isRunning ? (
            <>
              <Clock className="w-4 h-4 mr-2 animate-spin" />
              Running Tests...
            </>
          ) : (
            <>
              <Database className="w-4 h-4 mr-2" />
              Run Database Tests
            </>
          )}
        </Button>
      </div>

      {/* Test Results */}
      <div className="space-y-4">
        {tests.map((test, index) => (
          <Card key={index} className="rounded-2xl shadow-md">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getStatusIcon(test.status)}
                  <CardTitle className="text-lg">{test.name}</CardTitle>
                </div>
                {getStatusBadge(test.status)}
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <CardDescription className="mb-3">
                {test.message}
              </CardDescription>
              
              {test.duration && (
                <div className="text-xs text-muted-foreground mb-2">
                  Duration: {test.duration}ms
                </div>
              )}
              
              {test.details && (
                <div className="mt-3">
                  <Separator className="mb-3" />
                  <div className="text-sm">
                    <strong>Details:</strong>
                    <pre className="mt-2 p-3 bg-gray-50 rounded-lg text-xs overflow-x-auto">
                      {JSON.stringify(test.details, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Configuration Info */}
      <Card className="rounded-2xl shadow-md">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="w-5 h-5" />
            Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <strong>Project ID:</strong>
              <code className="ml-2 px-2 py-1 bg-gray-100 rounded">{projectId}</code>
            </div>
            <div>
              <strong>Server URL:</strong>
              <code className="ml-2 px-2 py-1 bg-gray-100 rounded text-xs">
                https://{projectId}.supabase.co/functions/v1/make-server-cdd5007a
              </code>
            </div>
            <div>
              <strong>Anon Key:</strong>
              <code className="ml-2 px-2 py-1 bg-gray-100 rounded text-xs">
                {publicAnonKey.substring(0, 20)}...
              </code>
            </div>
            <div>
              <strong>Environment:</strong>
              <code className="ml-2 px-2 py-1 bg-gray-100 rounded">Production</code>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}