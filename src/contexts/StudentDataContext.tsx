import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { Student, PerformanceMetrics, DepartmentStats } from '@/types';
import { generateDepartmentStats, exportToCSV } from '@/lib/syntheticData';
import { predictPerformance } from '@/lib/mlEngine';
import { studentsAPI, StudentData } from '@/lib/api';

interface StudentDataContextType {
  students: Student[];
  isLoading: boolean;
  metrics: PerformanceMetrics;
  departmentStats: DepartmentStats[];
  addStudent: (student: Partial<Student>) => void;
  updateStudent: (id: string, updates: Partial<Student>) => void;
  deleteStudent: (id: string) => void;
  importFromCSV: (csvContent: string) => number;
  exportData: () => string;
  refreshPredictions: () => void;
  getStudentById: (id: string) => Student | undefined;
  getStudentsByDepartment: (department: string) => Student[];
  getAtRiskStudents: () => Student[];
  clearAllData: () => void;
  hasData: boolean;
}

const StudentDataContext = createContext<StudentDataContextType | undefined>(undefined);

function calculateMetrics(students: Student[]): PerformanceMetrics {
  if (students.length === 0) {
    return {
      averageGPA: 0,
      averageAttendance: 0,
      passRate: 0,
      atRiskCount: 0,
      totalStudents: 0,
      topPerformers: 0
    };
  }

  const avgGPA = students.reduce((sum, s) => sum + (s.currentGPA || s.previousGPA), 0) / students.length;
  const avgAttendance = students.reduce((sum, s) => sum + s.attendance, 0) / students.length;
  const passCount = students.filter(s => (s.predictedGPA || s.previousGPA) >= 5).length;
  const atRiskCount = students.filter(s => s.riskLevel === 'high').length;
  const topPerformers = students.filter(s => (s.currentGPA || s.previousGPA) >= 8.5).length;

  return {
    averageGPA: Math.round(avgGPA * 100) / 100,
    averageAttendance: Math.round(avgAttendance * 10) / 10,
    passRate: Math.round((passCount / students.length) * 100),
    atRiskCount,
    totalStudents: students.length,
    topPerformers
  };
}

// Map backend StudentData (snake_case) → frontend Student (camelCase)
function mapBackendStudent(s: StudentData): Student {
  const prediction = predictPerformance({
    attendance: s.attendance,
    internalMarks: s.internal_marks,
    assignmentScore: s.assignment_score,
    previousGPA: s.previous_gpa,
  });
  return {
    id: String(s.id ?? ''),
    rollNo: s.roll_no,
    name: s.name,
    email: s.email || '',
    department: s.department,
    semester: s.semester,
    batch: s.batch,
    attendance: s.attendance,
    internalMarks: s.internal_marks,
    assignmentScore: s.assignment_score,
    previousGPA: s.previous_gpa,
    currentGPA: s.current_gpa,
    predictedGPA: s.predicted_gpa ?? prediction.predictedGPA,
    riskLevel: s.risk_level ?? prediction.riskLevel,
    passFailProbability: s.pass_fail_probability ?? prediction.passFailProbability,
  };
}

export function StudentDataProvider({ children }: { children: ReactNode }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [metrics, setMetrics] = useState<PerformanceMetrics>(calculateMetrics([]));
  const [departmentStats, setDepartmentStats] = useState<DepartmentStats[]>(generateDepartmentStats([]));

  const hasData = students.length > 0;

  // ✅ Load from Flask API on mount
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        setIsLoading(true);
        const res = await studentsAPI.getAll();
        const mapped = res.students.map(mapBackendStudent);
        setStudents(mapped);
        setMetrics(calculateMetrics(mapped));
        setDepartmentStats(generateDepartmentStats(mapped));
      } catch (err) {
        console.error('Failed to fetch students from API:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStudents();
  }, []);

  const updateState = useCallback((newStudents: Student[]) => {
    setStudents(newStudents);
    setMetrics(calculateMetrics(newStudents));
    setDepartmentStats(generateDepartmentStats(newStudents));
  }, []);

  // Refresh data from API
  const refreshFromAPI = useCallback(async () => {
    try {
      const res = await studentsAPI.getAll();
      const mapped = res.students.map(mapBackendStudent);
      updateState(mapped);
    } catch (err) {
      console.error('Failed to refresh students:', err);
    }
  }, [updateState]);

  const addStudent = useCallback(async (studentData: Partial<Student>) => {
    try {
      await studentsAPI.add({
        roll_no: studentData.rollNo || `NEW${Date.now()}`,
        name: studentData.name || 'New Student',
        email: studentData.email,
        department: studentData.department || 'Computer Science',
        semester: studentData.semester || 1,
        batch: studentData.batch || '2024-2028',
        attendance: studentData.attendance || 0,
        internal_marks: studentData.internalMarks || 0,
        assignment_score: studentData.assignmentScore || 0,
        previous_gpa: studentData.previousGPA || 0,
      });
      await refreshFromAPI();
    } catch (err) {
      console.error('Failed to add student:', err);
    }
  }, [refreshFromAPI]);

  const updateStudent = useCallback(async (id: string, updates: Partial<Student>) => {
    try {
      await studentsAPI.update(Number(id), {
        attendance: updates.attendance,
        internal_marks: updates.internalMarks,
        assignment_score: updates.assignmentScore,
        previous_gpa: updates.previousGPA,
      });
      await refreshFromAPI();
    } catch (err) {
      console.error('Failed to update student:', err);
    }
  }, [refreshFromAPI]);

  const deleteStudent = useCallback(async (id: string) => {
    try {
      await studentsAPI.delete(Number(id));
      await refreshFromAPI();
    } catch (err) {
      console.error('Failed to delete student:', err);
    }
  }, [refreshFromAPI]);

  const importFromCSV = useCallback((_csvContent: string): number => {
    // CSV import is now handled directly by the upload endpoint on backend
    refreshFromAPI();
    return 0;
  }, [refreshFromAPI]);

  const exportData = useCallback((): string => {
    return exportToCSV(students);
  }, [students]);

  const refreshPredictions = useCallback(() => {
    refreshFromAPI();
  }, [refreshFromAPI]);

  const getStudentById = useCallback((id: string) => {
    return students.find(s => s.id === id);
  }, [students]);

  const getStudentsByDepartment = useCallback((department: string) => {
    return students.filter(s => s.department === department);
  }, [students]);

  const getAtRiskStudents = useCallback(() => {
    return students.filter(s => s.riskLevel === 'high');
  }, [students]);

  const clearAllData = useCallback(async () => {
    try {
      await studentsAPI.clear();
      updateState([]);
    } catch (err) {
      // If clear endpoint doesn't exist, just refresh
      await refreshFromAPI();
    }
  }, [updateState, refreshFromAPI]);

  return (
    <StudentDataContext.Provider value={{
      students,
      isLoading,
      metrics,
      departmentStats,
      addStudent,
      updateStudent,
      deleteStudent,
      importFromCSV,
      exportData,
      refreshPredictions,
      getStudentById,
      getStudentsByDepartment,
      getAtRiskStudents,
      clearAllData,
      hasData
    }}>
      {children}
    </StudentDataContext.Provider>
  );
}

export function useStudentData() {
  const context = useContext(StudentDataContext);
  if (context === undefined) {
    throw new Error('useStudentData must be used within a StudentDataProvider');
  }
  return context;
}

