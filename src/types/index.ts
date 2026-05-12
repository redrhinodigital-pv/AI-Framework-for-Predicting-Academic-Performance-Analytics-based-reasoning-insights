// User and Authentication Types
export type UserRole = 'admin' | 'faculty' | 'student';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  phone?: string;
  employee_id?: string;
  roll_no?: string;
  semester?: number;
  batch?: string;
  created_at?: string;
  updated_at?: string;
}

// Student Data Types (for local/uploaded data)
export interface Student {
  id: string; // UUID for local data
  rollNo: string;
  name: string;
  email?: string;
  department: string;
  semester: number;
  batch: string;
  attendance: number;
  internalMarks: number;
  assignmentScore: number;
  previousGPA: number;
  currentGPA?: number;
  riskLevel: RiskLevel;
  predictedGPA?: number;
  passFailProbability?: number;
}

export type RiskLevel = 'low' | 'medium' | 'high';

// Academic Performance Types
export interface SemesterPerformance {
  semester: number;
  gpa: number;
  attendance: number;
  credits: number;
}

export interface SubjectPerformance {
  subjectCode: string;
  subjectName: string;
  internalMarks: number;
  externalMarks?: number;
  totalMarks: number;
  grade: string;
  credits: number;
}

// Analytics Types
export interface PerformanceMetrics {
  averageGPA: number;
  averageAttendance: number;
  passRate: number;
  atRiskCount: number;
  totalStudents: number;
  topPerformers: number;
}

export interface DepartmentStats {
  department: string;
  students: number;
  averageGPA: number;
  atRiskPercentage: number;
}

// Prediction Types
export interface PredictionInput {
  attendance: number;
  internalMarks: number;
  assignmentScore: number;
  previousGPA: number;
}

export interface PredictionResult {
  predictedGPA: number;
  passFailProbability: number;
  riskLevel: RiskLevel;
  confidence: number;
  recommendations: Recommendation[];
}

// Model Types
export type MLModel = 'linear_regression' | 'logistic_regression' | 'random_forest' | 'decision_tree';

export interface ModelMetrics {
  model: MLModel;
  accuracy: number;
  rmse: number;
  precision?: number;
  recall?: number;
  f1Score?: number;
}

// Chart Data Types
export interface ChartDataPoint {
  name: string;
  value: number;
  [key: string]: string | number;
}

// Recommendation Types
export interface Recommendation {
  id: string;
  type: 'attendance' | 'academic' | 'assignment' | 'general';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  actionItems: string[];
}
