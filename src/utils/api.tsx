import { projectId, publicAnonKey } from './supabase/info';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-cdd5007a`;

class ApiService {
  private accessToken: string | null = null;

  constructor() {
    console.log('ApiService initialized with base URL:', API_BASE_URL);
    console.log('Project ID:', projectId);
    console.log('Public Anon Key present:', !!publicAnonKey);
  }

  setAccessToken(token: string | null) {
    this.accessToken = token;
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': this.accessToken ? `Bearer ${this.accessToken}` : `Bearer ${publicAnonKey}`,
      ...options.headers,
    };

    const url = `${API_BASE_URL}${endpoint}`;
    console.log('Making API request to:', url);
    console.log('Headers:', headers);

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      console.log('API response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        console.log('API error response:', errorData);
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('API response data:', data);
      return data;
    } catch (error) {
      console.log('API request failed:', error);
      throw error;
    }
  }

  // Authentication
  async signup(userData: {
    email: string;
    password: string;
    name: string;
    age: string | number;
    gender: string;
    weight: string | number;
    height: string | number;
    goal: string;
  }) {
    // Validate required fields
    if (!userData.email || !userData.password || !userData.name) {
      throw new Error('Email, password, and name are required');
    }

    // Convert string numbers to numbers
    const processedData = {
      ...userData,
      age: typeof userData.age === 'string' ? parseInt(userData.age) : userData.age,
      weight: typeof userData.weight === 'string' ? parseFloat(userData.weight) : userData.weight,
      height: typeof userData.height === 'string' ? parseFloat(userData.height) : userData.height,
    };

    console.log('Processed signup data:', { ...processedData, password: '[HIDDEN]' });

    return this.request('/signup', {
      method: 'POST',
      body: JSON.stringify(processedData),
    });
  }

  // Profile management
  async getProfile() {
    return this.request('/profile');
  }

  async updateProfile(updates: any) {
    return this.request('/profile', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  // Activity tracking
  async createActivity(activity: {
    type: string;
    duration: number;
    calories?: number;
    distance?: number;
    steps?: number;
  }) {
    return this.request('/activities', {
      method: 'POST',
      body: JSON.stringify(activity),
    });
  }

  async getActivities() {
    return this.request('/activities');
  }

  // Exercise tracking
  async createExercise(exercise: {
    name: string;
    type: string;
    sets?: number;
    reps?: number;
    weight?: number;
    duration?: number;
  }) {
    return this.request('/exercises', {
      method: 'POST',
      body: JSON.stringify(exercise),
    });
  }

  async getExercises() {
    return this.request('/exercises');
  }

  // Nutrition tracking
  async createNutritionEntry(nutrition: {
    meal_type: string;
    food_name: string;
    calories: number;
    protein?: number;
    carbs?: number;
    fat?: number;
    serving_size?: string;
  }) {
    return this.request('/nutrition', {
      method: 'POST',
      body: JSON.stringify(nutrition),
    });
  }

  async getNutrition() {
    return this.request('/nutrition');
  }

  // Sleep tracking
  async createSleepEntry(sleep: {
    bedtime: string;
    wake_time: string;
    duration: number;
    quality: number;
  }) {
    return this.request('/sleep', {
      method: 'POST',
      body: JSON.stringify(sleep),
    });
  }

  async getSleep() {
    return this.request('/sleep');
  }

  // Challenges
  async getChallenges() {
    return this.request('/challenges');
  }

  // Dashboard data
  async getDashboardData() {
    return this.request('/dashboard');
  }
}

export const apiService = new ApiService();
export default apiService;