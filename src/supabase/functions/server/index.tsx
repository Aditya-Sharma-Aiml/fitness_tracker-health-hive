import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Helper function to verify user authentication
async function verifyUser(request: Request) {
  const accessToken = request.headers.get('Authorization')?.split(' ')[1];
  if (!accessToken) {
    return null;
  }
  
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  if (error || !user) {
    return null;
  }
  
  return user;
}

// Health check endpoint
app.get("/make-server-cdd5007a/health", (c) => {
  console.log('Health check called');
  return c.json({ 
    status: "ok", 
    timestamp: new Date().toISOString(),
    environment: {
      supabase_url: !!Deno.env.get('SUPABASE_URL'),
      service_role_key: !!Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    }
  });
});

// Test endpoint to create a demo user
app.post("/make-server-cdd5007a/create-demo-user", async (c) => {
  try {
    console.log('Creating demo user...');
    
    const demoUserData = {
      email: 'demo@healthhive.com',
      password: 'demo123',
      name: 'Demo User',
      age: 28,
      gender: 'Other',
      weight: 70,
      height: 170,
      goal: 'General Fitness'
    };

    const { data, error } = await supabase.auth.admin.createUser({
      email: demoUserData.email,
      password: demoUserData.password,
      user_metadata: { 
        name: demoUserData.name, 
        age: demoUserData.age, 
        gender: demoUserData.gender, 
        weight: demoUserData.weight, 
        height: demoUserData.height, 
        goal: demoUserData.goal,
        xp_points: 1250,
        level: 5
      },
      email_confirm: true
    });

    if (error) {
      console.log('Demo user creation error:', error);
      return c.json({ error: error.message }, 400);
    }

    // Save profile to KV store
    const userId = data.user.id;
    await kv.set(`user:${userId}:profile`, {
      id: userId,
      name: demoUserData.name,
      email: demoUserData.email,
      age: demoUserData.age,
      gender: demoUserData.gender,
      weight: demoUserData.weight,
      height: demoUserData.height,
      goal: demoUserData.goal,
      xp_points: 1250,
      level: 5,
      created_at: new Date().toISOString()
    });

    console.log('Demo user created successfully');
    return c.json({ message: "Demo user created successfully", user: data.user });
  } catch (error) {
    console.log('Error creating demo user:', error);
    return c.json({ error: error.message }, 500);
  }
});

// User signup endpoint
app.post("/make-server-cdd5007a/signup", async (c) => {
  try {
    console.log('Signup endpoint called');
    const requestBody = await c.req.json();
    console.log('Signup request body:', { ...requestBody, password: '[HIDDEN]' });
    
    const { email, password, name, age, gender, weight, height, goal } = requestBody;
    
    // Validate required fields
    if (!email || !password || !name) {
      console.log('Missing required fields');
      return c.json({ error: 'Email, password, and name are required' }, 400);
    }

    console.log('Creating user with Supabase admin...');
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { 
        name, 
        age: typeof age === 'string' ? parseInt(age) : age, 
        gender, 
        weight: typeof weight === 'string' ? parseFloat(weight) : weight, 
        height: typeof height === 'string' ? parseFloat(height) : height, 
        goal,
        xp_points: 0,
        level: 1
      },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.log('Supabase signup error:', error);
      return c.json({ error: `Signup failed: ${error.message}` }, 400);
    }

    console.log('User created successfully, saving to KV store...');
    // Initialize user data in KV store
    const userId = data.user.id;
    const profileData = {
      id: userId,
      name,
      email,
      age: typeof age === 'string' ? parseInt(age) : age,
      gender,
      weight: typeof weight === 'string' ? parseFloat(weight) : weight,
      height: typeof height === 'string' ? parseFloat(height) : height,
      goal,
      xp_points: 0,
      level: 1,
      created_at: new Date().toISOString()
    };

    await kv.set(`user:${userId}:profile`, profileData);
    console.log('Profile saved to KV store');

    return c.json({ message: "User created successfully", user: data.user });
  } catch (error) {
    console.log('Signup error during user creation:', error);
    return c.json({ error: `Signup failed: ${error.message || 'Unknown error'}` }, 500);
  }
});

// Get user profile
app.get("/make-server-cdd5007a/profile", async (c) => {
  const user = await verifyUser(c.req.raw);
  if (!user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  try {
    const profile = await kv.get(`user:${user.id}:profile`);
    if (!profile) {
      // Create default profile if not exists
      const defaultProfile = {
        id: user.id,
        name: user.user_metadata?.name || 'User',
        email: user.email,
        age: user.user_metadata?.age || 25,
        gender: user.user_metadata?.gender || 'Other',
        weight: user.user_metadata?.weight || 70,
        height: user.user_metadata?.height || 170,
        goal: user.user_metadata?.goal || 'General Fitness',
        xp_points: user.user_metadata?.xp_points || 0,
        level: user.user_metadata?.level || 1,
        created_at: new Date().toISOString()
      };
      await kv.set(`user:${user.id}:profile`, defaultProfile);
      return c.json(defaultProfile);
    }
    return c.json(profile);
  } catch (error) {
    console.log('Error fetching user profile:', error);
    return c.json({ error: 'Failed to fetch profile' }, 500);
  }
});

// Update user profile
app.put("/make-server-cdd5007a/profile", async (c) => {
  const user = await verifyUser(c.req.raw);
  if (!user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  try {
    const updates = await c.req.json();
    const currentProfile = await kv.get(`user:${user.id}:profile`);
    
    const updatedProfile = {
      ...currentProfile,
      ...updates,
      updated_at: new Date().toISOString()
    };
    
    await kv.set(`user:${user.id}:profile`, updatedProfile);
    return c.json(updatedProfile);
  } catch (error) {
    console.log('Error updating user profile:', error);
    return c.json({ error: 'Failed to update profile' }, 500);
  }
});

// Activity tracking endpoints
app.post("/make-server-cdd5007a/activities", async (c) => {
  const user = await verifyUser(c.req.raw);
  if (!user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  try {
    const activity = await c.req.json();
    const activityId = `activity:${user.id}:${Date.now()}`;
    const activityData = {
      ...activity,
      id: activityId,
      user_id: user.id,
      created_at: new Date().toISOString()
    };
    
    await kv.set(activityId, activityData);
    
    // Award XP points
    const profile = await kv.get(`user:${user.id}:profile`);
    if (profile) {
      const xpGain = Math.floor(activity.duration / 10); // 1 XP per 10 minutes
      profile.xp_points += xpGain;
      profile.level = Math.floor(profile.xp_points / 100) + 1;
      await kv.set(`user:${user.id}:profile`, profile);
    }
    
    return c.json(activityData);
  } catch (error) {
    console.log('Error creating activity:', error);
    return c.json({ error: 'Failed to create activity' }, 500);
  }
});

app.get("/make-server-cdd5007a/activities", async (c) => {
  const user = await verifyUser(c.req.raw);
  if (!user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  try {
    const activities = await kv.getByPrefix(`activity:${user.id}:`);
    return c.json(activities.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
  } catch (error) {
    console.log('Error fetching activities:', error);
    return c.json({ error: 'Failed to fetch activities' }, 500);
  }
});

// Exercise tracking endpoints
app.post("/make-server-cdd5007a/exercises", async (c) => {
  const user = await verifyUser(c.req.raw);
  if (!user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  try {
    const exercise = await c.req.json();
    const exerciseId = `exercise:${user.id}:${Date.now()}`;
    const exerciseData = {
      ...exercise,
      id: exerciseId,
      user_id: user.id,
      created_at: new Date().toISOString()
    };
    
    await kv.set(exerciseId, exerciseData);
    
    // Award XP points
    const profile = await kv.get(`user:${user.id}:profile`);
    if (profile) {
      const xpGain = exercise.sets * exercise.reps || 10;
      profile.xp_points += xpGain;
      profile.level = Math.floor(profile.xp_points / 100) + 1;
      await kv.set(`user:${user.id}:profile`, profile);
    }
    
    return c.json(exerciseData);
  } catch (error) {
    console.log('Error creating exercise:', error);
    return c.json({ error: 'Failed to create exercise' }, 500);
  }
});

app.get("/make-server-cdd5007a/exercises", async (c) => {
  const user = await verifyUser(c.req.raw);
  if (!user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  try {
    const exercises = await kv.getByPrefix(`exercise:${user.id}:`);
    return c.json(exercises.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
  } catch (error) {
    console.log('Error fetching exercises:', error);
    return c.json({ error: 'Failed to fetch exercises' }, 500);
  }
});

// Nutrition tracking endpoints
app.post("/make-server-cdd5007a/nutrition", async (c) => {
  const user = await verifyUser(c.req.raw);
  if (!user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  try {
    const nutrition = await c.req.json();
    const nutritionId = `nutrition:${user.id}:${Date.now()}`;
    const nutritionData = {
      ...nutrition,
      id: nutritionId,
      user_id: user.id,
      created_at: new Date().toISOString()
    };
    
    await kv.set(nutritionId, nutritionData);
    
    // Award XP points
    const profile = await kv.get(`user:${user.id}:profile`);
    if (profile) {
      const xpGain = 5; // 5 XP per meal logged
      profile.xp_points += xpGain;
      profile.level = Math.floor(profile.xp_points / 100) + 1;
      await kv.set(`user:${user.id}:profile`, profile);
    }
    
    return c.json(nutritionData);
  } catch (error) {
    console.log('Error creating nutrition entry:', error);
    return c.json({ error: 'Failed to create nutrition entry' }, 500);
  }
});

app.get("/make-server-cdd5007a/nutrition", async (c) => {
  const user = await verifyUser(c.req.raw);
  if (!user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  try {
    const nutrition = await kv.getByPrefix(`nutrition:${user.id}:`);
    return c.json(nutrition.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
  } catch (error) {
    console.log('Error fetching nutrition entries:', error);
    return c.json({ error: 'Failed to fetch nutrition entries' }, 500);
  }
});

// Sleep tracking endpoints
app.post("/make-server-cdd5007a/sleep", async (c) => {
  const user = await verifyUser(c.req.raw);
  if (!user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  try {
    const sleep = await c.req.json();
    const sleepId = `sleep:${user.id}:${Date.now()}`;
    const sleepData = {
      ...sleep,
      id: sleepId,
      user_id: user.id,
      created_at: new Date().toISOString()
    };
    
    await kv.set(sleepId, sleepData);
    
    // Award XP points for good sleep (7+ hours)
    const profile = await kv.get(`user:${user.id}:profile`);
    if (profile && sleep.duration >= 7) {
      const xpGain = 10; // 10 XP for good sleep
      profile.xp_points += xpGain;
      profile.level = Math.floor(profile.xp_points / 100) + 1;
      await kv.set(`user:${user.id}:profile`, profile);
    }
    
    return c.json(sleepData);
  } catch (error) {
    console.log('Error creating sleep entry:', error);
    return c.json({ error: 'Failed to create sleep entry' }, 500);
  }
});

app.get("/make-server-cdd5007a/sleep", async (c) => {
  const user = await verifyUser(c.req.raw);
  if (!user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  try {
    const sleep = await kv.getByPrefix(`sleep:${user.id}:`);
    return c.json(sleep.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
  } catch (error) {
    console.log('Error fetching sleep entries:', error);
    return c.json({ error: 'Failed to fetch sleep entries' }, 500);
  }
});

// Challenge endpoints
app.get("/make-server-cdd5007a/challenges", async (c) => {
  const user = await verifyUser(c.req.raw);
  if (!user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  try {
    const userChallenges = await kv.getByPrefix(`challenge:${user.id}:`);
    
    // Default challenges if none exist
    if (userChallenges.length === 0) {
      const defaultChallenges = [
        {
          id: `challenge:${user.id}:daily_steps`,
          user_id: user.id,
          title: "Daily Steps Goal",
          description: "Walk 10,000 steps today",
          type: "daily",
          target: 10000,
          current: 0,
          xp_reward: 50,
          completed: false,
          created_at: new Date().toISOString()
        },
        {
          id: `challenge:${user.id}:workout_streak`,
          user_id: user.id,
          title: "Workout Streak",
          description: "Complete 7 workouts this week",
          type: "weekly",
          target: 7,
          current: 0,
          xp_reward: 200,
          completed: false,
          created_at: new Date().toISOString()
        },
        {
          id: `challenge:${user.id}:nutrition_log`,
          user_id: user.id,
          title: "Nutrition Tracker",
          description: "Log all meals for 5 days",
          type: "weekly",
          target: 5,
          current: 0,
          xp_reward: 100,
          completed: false,
          created_at: new Date().toISOString()
        }
      ];
      
      for (const challenge of defaultChallenges) {
        await kv.set(challenge.id, challenge);
      }
      
      return c.json(defaultChallenges);
    }
    
    return c.json(userChallenges);
  } catch (error) {
    console.log('Error fetching challenges:', error);
    return c.json({ error: 'Failed to fetch challenges' }, 500);
  }
});

// Analytics/Dashboard data endpoint
app.get("/make-server-cdd5007a/dashboard", async (c) => {
  const user = await verifyUser(c.req.raw);
  if (!user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  try {
    const [profile, activities, exercises, nutrition, sleep, challenges] = await Promise.all([
      kv.get(`user:${user.id}:profile`),
      kv.getByPrefix(`activity:${user.id}:`),
      kv.getByPrefix(`exercise:${user.id}:`),
      kv.getByPrefix(`nutrition:${user.id}:`),
      kv.getByPrefix(`sleep:${user.id}:`),
      kv.getByPrefix(`challenge:${user.id}:`)
    ]);

    // Calculate today's stats
    const today = new Date().toISOString().split('T')[0];
    const todayActivities = activities.filter(a => a.created_at.startsWith(today));
    const todayExercises = exercises.filter(e => e.created_at.startsWith(today));
    const todayNutrition = nutrition.filter(n => n.created_at.startsWith(today));
    
    const dashboardData = {
      profile,
      stats: {
        total_activities: activities.length,
        total_exercises: exercises.length,
        total_nutrition_entries: nutrition.length,
        total_sleep_entries: sleep.length,
        today_activities: todayActivities.length,
        today_exercises: todayExercises.length,
        today_calories: todayNutrition.reduce((sum, n) => sum + (n.calories || 0), 0),
        current_streak: Math.min(challenges.filter(c => c.completed).length, 7)
      },
      recent_activities: activities.slice(0, 5),
      recent_exercises: exercises.slice(0, 5),
      active_challenges: challenges.filter(c => !c.completed),
      completed_challenges: challenges.filter(c => c.completed)
    };

    return c.json(dashboardData);
  } catch (error) {
    console.log('Error fetching dashboard data:', error);
    return c.json({ error: 'Failed to fetch dashboard data' }, 500);
  }
});

Deno.serve(app.fetch);