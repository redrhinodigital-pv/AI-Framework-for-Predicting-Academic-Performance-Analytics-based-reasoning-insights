import { Student, DepartmentStats } from '@/types';
import { predictPerformance } from './mlEngine';

// Generate department statistics from existing students
export function generateDepartmentStats(students: Student[]): DepartmentStats[] {
  if (students.length === 0) return [];
  
  const deptMap = new Map<string, { students: Student[] }>();
  
  students.forEach(student => {
    if (!deptMap.has(student.department)) {
      deptMap.set(student.department, { students: [] });
    }
    deptMap.get(student.department)!.students.push(student);
  });
  
  const stats: DepartmentStats[] = [];
  
  deptMap.forEach((data, department) => {
    const avgGPA = data.students.reduce((sum, s) => sum + (s.currentGPA || s.previousGPA), 0) / data.students.length;
    const atRiskCount = data.students.filter(s => s.riskLevel === 'high').length;
    
    stats.push({
      department,
      students: data.students.length,
      averageGPA: Math.round(avgGPA * 100) / 100,
      atRiskPercentage: Math.round((atRiskCount / data.students.length) * 100)
    });
  });
  
  return stats;
}

// Parse CSV data - this is the main way to import student data
export function parseCSV(csvContent: string): Partial<Student>[] {
  const lines = csvContent.trim().split('\n');
  if (lines.length < 2) return [];
  
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/"/g, ''));
  const students: Partial<Student>[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    // Handle CSV values that might contain quotes
    const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
    const student: Partial<Student> = { id: crypto.randomUUID() as string };
    
    headers.forEach((header, index) => {
      const value = values[index];
      if (!value) return;
      
      switch (header) {
        case 'rollno':
        case 'roll_no':
        case 'roll':
        case 'roll number':
        case 'rollnumber':
          student.rollNo = value;
          break;
        case 'name':
        case 'student_name':
        case 'studentname':
        case 'full_name':
        case 'fullname':
          student.name = value;
          break;
        case 'email':
        case 'email_id':
        case 'emailid':
          student.email = value;
          break;
        case 'department':
        case 'dept':
        case 'branch':
          student.department = value;
          break;
        case 'semester':
        case 'sem':
          student.semester = parseInt(value) || 1;
          break;
        case 'batch':
        case 'year':
          student.batch = value;
          break;
        case 'attendance':
        case 'attendance_percentage':
        case 'attendancepercentage':
          student.attendance = parseFloat(value) || 0;
          break;
        case 'internal_marks':
        case 'internalmarks':
        case 'internal':
        case 'internals':
          student.internalMarks = parseFloat(value) || 0;
          break;
        case 'assignment_score':
        case 'assignmentscore':
        case 'assignment':
        case 'assignments':
          student.assignmentScore = parseFloat(value) || 0;
          break;
        case 'previous_gpa':
        case 'previousgpa':
        case 'gpa':
        case 'cgpa':
          student.previousGPA = parseFloat(value) || 0;
          break;
        case 'current_gpa':
        case 'currentgpa':
          student.currentGPA = parseFloat(value) || undefined;
          break;
      }
    });
    
    // Only add if we have required fields
    if (student.name && student.rollNo) {
      // Set defaults for missing optional fields
      student.email = student.email || `${student.name.toLowerCase().replace(/\s+/g, '.')}@university.edu`;
      student.department = student.department || 'General';
      student.semester = student.semester || 1;
      student.batch = student.batch || '2024-2028';
      student.attendance = student.attendance || 0;
      student.internalMarks = student.internalMarks || 0;
      student.assignmentScore = student.assignmentScore || 0;
      student.previousGPA = student.previousGPA || 0;
      
      // Calculate predictions
      const prediction = predictPerformance({
        attendance: student.attendance,
        internalMarks: student.internalMarks,
        assignmentScore: student.assignmentScore,
        previousGPA: student.previousGPA
      });
      student.riskLevel = prediction.riskLevel;
      student.predictedGPA = prediction.predictedGPA;
      student.passFailProbability = prediction.passFailProbability;
      
      students.push(student);
    }
  }
  
  return students;
}

// Export students to CSV
export function exportToCSV(students: Student[]): string {
  const headers = [
    'Roll No', 'Name', 'Email', 'Department', 'Semester', 'Batch',
    'Attendance', 'Internal Marks', 'Assignment Score', 'Previous GPA',
    'Current GPA', 'Predicted GPA', 'Risk Level', 'Pass Probability'
  ];
  
  const rows = students.map(s => [
    s.rollNo,
    s.name,
    s.email,
    s.department,
    s.semester,
    s.batch,
    s.attendance,
    s.internalMarks,
    s.assignmentScore,
    s.previousGPA,
    s.currentGPA || '',
    s.predictedGPA || '',
    s.riskLevel,
    s.passFailProbability || ''
  ]);
  
  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
}
