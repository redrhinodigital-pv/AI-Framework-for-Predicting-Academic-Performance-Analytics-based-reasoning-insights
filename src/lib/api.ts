/**
 * API Service Layer for connecting to Flask Backend
 * Base URL: http://localhost:5000/api
 */

const API_BASE_URL = 'http://127.0.0.1:5000/api';

// Token management
export const getToken = (): string | null => {
  return localStorage.getItem('access_token');
};

export const setTokens = (accessToken: string, refreshToken?: string): void => {
  localStorage.setItem('access_token', accessToken);
  if (refreshToken) {
    localStorage.setItem('refresh_token', refreshToken);
  }
};

export const clearTokens = (): void => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('user');
};

// Generic fetch wrapper with auth
async function fetchAPI<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });
  
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || 'An error occurred');
  }
  
  return data;
}

// Auth API
export interface SignupData {
  email: string;
  password: string;
  name: string;
  role: 'admin' | 'faculty' | 'student';
  department?: string;
  phone?: string;
  employee_id?: string;
  roll_no?: string;
  semester?: number;
  batch?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  user: User;
  access_token: string;
  refresh_token: string;
}

export interface User {
  id: number;
  email: string;
  name: string;
  role: 'admin' | 'faculty' | 'student';
  department?: string;
  phone?: string;
  employee_id?: string;
  roll_no?: string;
  semester?: number;
  batch?: string;
  created_at?: string;
  updated_at?: string;
}

export const authAPI = {
  signup: (data: SignupData): Promise<AuthResponse> => 
    fetchAPI('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    
  login: (data: LoginData): Promise<AuthResponse> => 
    fetchAPI('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    
  getProfile: (): Promise<{ user: User }> => 
    fetchAPI('/auth/profile'),
    
  updateProfile: (data: Partial<User>): Promise<{ message: string; user: User }> => 
    fetchAPI('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    
  refresh: (): Promise<{ access_token: string }> => 
    fetchAPI('/auth/refresh', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('refresh_token')}`,
      },
    }),
};

// Students API
export interface StudentData {
  id?: number;
  roll_no: string;
  name: string;
  email?: string;
  department: string;
  semester: number;
  batch: string;
  attendance: number;
  internal_marks: number;
  assignment_score: number;
  previous_gpa: number;
  current_gpa?: number;
  predicted_gpa?: number;
  risk_level?: 'low' | 'medium' | 'high';
  pass_fail_probability?: number;
}

export interface StudentsResponse {
  students: StudentData[];
  total: number;
}

export interface StatsResponse {
  total_students: number;
  risk_distribution: {
    high: number;
    medium: number;
    low: number;
  };
  averages: {
    attendance: number;
    internal_marks: number;
    gpa: number;
  };
}

export const studentsAPI = {
  getAll: (): Promise<StudentsResponse> => 
    fetchAPI('/students'),
    
  getById: (id: number): Promise<{ student: StudentData }> => 
    fetchAPI(`/students/${id}`),
    
  add: (data: StudentData): Promise<{ message: string; student: StudentData }> => 
    fetchAPI('/students', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    
  update: (id: number, data: Partial<StudentData>): Promise<{ message: string; student: StudentData }> => 
    fetchAPI(`/students/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    
  delete: (id: number): Promise<{ message: string }> => 
    fetchAPI(`/students/${id}`, {
      method: 'DELETE',
    }),
    
  clear: (): Promise<{ message: string }> => 
    fetchAPI('/students/clear', {
      method: 'DELETE',
    }),
    
  getStats: (): Promise<StatsResponse> => 
    fetchAPI('/students/stats'),
    
  uploadCSV: async (file: File): Promise<{ message: string; added: number; skipped: number; errors: string[] }> => {
    const token = getToken();
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`${API_BASE_URL}/students/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Upload failed');
    }
    
    return data;
  },
};

// Users API (admin only)
export const usersAPI = {
  getAll: (role?: string): Promise<{ users: User[]; total: number }> => 
    fetchAPI(`/users${role ? `?role=${role}` : ''}`),
    
  getById: (id: number): Promise<{ user: User }> => 
    fetchAPI(`/users/${id}`),
    
  update: (id: number, data: Partial<User>): Promise<{ message: string; user: User }> => 
    fetchAPI(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    
  delete: (id: number): Promise<{ message: string }> => 
    fetchAPI(`/users/${id}`, {
      method: 'DELETE',
    }),
    
  getFaculty: (): Promise<{ faculty: User[]; total: number }> => 
    fetchAPI('/users/faculty'),
    
  getStudents: (): Promise<{ students: User[]; total: number }> => 
    fetchAPI('/users/students'),
};

// Health check
export const healthCheck = (): Promise<{ status: string; message: string }> => 
  fetchAPI('/health');
