import React, { useMemo } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { ChartCard, GPATrendChart, DepartmentBarChart, RiskPieChart, AttendanceChart, PerformanceLineChart, COLORS } from '@/components/charts/PerformanceCharts';
import EmptyState from '@/components/EmptyState';
import { useStudentData } from '@/contexts/StudentDataContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart3, TrendingUp, Users, BookOpen } from 'lucide-react';

const Analytics = () => {
  const { students, departmentStats, metrics, hasData } = useStudentData();

  const semesterTrendData = useMemo(() => {
    const semesters = [1, 2, 3, 4, 5, 6, 7, 8];
    return semesters.map(sem => {
      const semStudents = students.filter(s => s.semester === sem);
      const avgGPA = semStudents.length > 0
        ? semStudents.reduce((sum, s) => sum + (s.currentGPA || s.previousGPA), 0) / semStudents.length
        : 0;
      return { semester: `Sem ${sem}`, gpa: Math.round(avgGPA * 100) / 100 };
    });
  }, [students]);

  const riskChartData = useMemo(() => [
    { name: 'Low', value: students.filter(s => s.riskLevel === 'low').length, color: COLORS.success },
    { name: 'Medium', value: students.filter(s => s.riskLevel === 'medium').length, color: COLORS.warning },
    { name: 'High', value: students.filter(s => s.riskLevel === 'high').length, color: COLORS.danger }
  ], [students]);

  const attendanceData = useMemo(() => {
    if (!hasData) return [];
    const months = ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'];
    return months.map(month => {
      const baseAttendance = metrics.averageAttendance;
      const variation = Math.random() * 10 - 5;
      return {
        month,
        present: Math.round(baseAttendance + variation),
        absent: Math.round(100 - baseAttendance - variation)
      };
    });
  }, [metrics.averageAttendance, hasData]);

  const performanceComparisonData = useMemo(() => {
    const semesters = ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6'];
    return semesters.map(sem => {
      const semNum = parseInt(sem.split(' ')[1]);
      const semStudents = students.filter(s => s.semester === semNum);
      return {
        name: sem,
        attendance: semStudents.length > 0 
          ? Math.round(semStudents.reduce((sum, s) => sum + s.attendance, 0) / semStudents.length)
          : 0,
        internal: semStudents.length > 0
          ? Math.round(semStudents.reduce((sum, s) => sum + s.internalMarks, 0) / semStudents.length)
          : 0,
        assignment: semStudents.length > 0
          ? Math.round(semStudents.reduce((sum, s) => sum + s.assignmentScore, 0) / semStudents.length)
          : 0
      };
    });
  }, [students]);

  const gpaDistributionData = useMemo(() => {
    const ranges = [
      { name: '9-10', min: 9, max: 10 },
      { name: '8-9', min: 8, max: 9 },
      { name: '7-8', min: 7, max: 8 },
      { name: '6-7', min: 6, max: 7 },
      { name: '5-6', min: 5, max: 6 },
      { name: '<5', min: 0, max: 5 }
    ];
    
    return ranges.map(range => ({
      name: range.name,
      value: students.filter(s => {
        const gpa = s.currentGPA || s.previousGPA;
        return gpa >= range.min && gpa < range.max;
      }).length,
      color: range.min >= 8 ? COLORS.success : range.min >= 6 ? COLORS.warning : COLORS.danger
    }));
  }, [students]);

  if (!hasData) {
    return (
      <DashboardLayout>
        <div className="space-y-6 animate-fade-in">
          <div>
            <h1 className="text-3xl font-display font-bold">Analytics</h1>
            <p className="text-muted-foreground">
              Comprehensive academic performance analytics and insights
            </p>
          </div>
          <EmptyState 
            title="No Data for Analytics"
            description="Upload student data to view performance analytics, department comparisons, and trend visualizations."
          />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-display font-bold">Analytics</h1>
          <p className="text-muted-foreground">
            Comprehensive academic performance analytics and insights
          </p>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="performance" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Performance
            </TabsTrigger>
            <TabsTrigger value="departments" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Departments
            </TabsTrigger>
            <TabsTrigger value="attendance" className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Attendance
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ChartCard title="GPA Trend by Semester" description="Average GPA across all semesters">
                <GPATrendChart data={semesterTrendData} />
              </ChartCard>

              <ChartCard title="Risk Distribution" description="Student risk level breakdown">
                <RiskPieChart data={riskChartData} />
              </ChartCard>

              <ChartCard title="Department Statistics" description="Students and GPA by department">
                <DepartmentBarChart data={departmentStats} />
              </ChartCard>

              <ChartCard title="GPA Distribution" description="Number of students in each GPA range">
                <RiskPieChart data={gpaDistributionData} height={280} />
              </ChartCard>
            </div>
          </TabsContent>

          {/* Performance Tab */}
          <TabsContent value="performance">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ChartCard title="Multi-Metric Performance" description="Attendance, Internal, and Assignment trends">
                <PerformanceLineChart 
                  data={performanceComparisonData}
                  lines={[
                    { dataKey: 'attendance', color: COLORS.primary, name: 'Attendance' },
                    { dataKey: 'internal', color: COLORS.success, name: 'Internal Marks' },
                    { dataKey: 'assignment', color: COLORS.warning, name: 'Assignments' }
                  ]}
                />
              </ChartCard>

              <ChartCard title="Semester-wise GPA" description="Average GPA progression">
                <GPATrendChart data={semesterTrendData} />
              </ChartCard>

              <Card className="dashboard-card lg:col-span-2">
                <CardHeader>
                  <CardTitle>Key Insights</CardTitle>
                  <CardDescription>Insights from the uploaded data</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-lg bg-success/10 border border-success/20">
                      <h4 className="font-medium text-success mb-2">Positive Trends</h4>
                      <ul className="text-sm space-y-1 text-muted-foreground">
                        <li>• {metrics.topPerformers} students above 8.5 GPA</li>
                        <li>• Pass rate at {metrics.passRate}%</li>
                        <li>• Avg attendance: {metrics.averageAttendance.toFixed(1)}%</li>
                      </ul>
                    </div>
                    <div className="p-4 rounded-lg bg-warning/10 border border-warning/20">
                      <h4 className="font-medium text-warning mb-2">Areas of Concern</h4>
                      <ul className="text-sm space-y-1 text-muted-foreground">
                        <li>• {metrics.atRiskCount} students at high risk</li>
                        <li>• {students.filter(s => s.attendance < 75).length} below 75% attendance</li>
                        <li>• Average GPA: {metrics.averageGPA.toFixed(2)}</li>
                      </ul>
                    </div>
                    <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                      <h4 className="font-medium text-primary mb-2">Recommendations</h4>
                      <ul className="text-sm space-y-1 text-muted-foreground">
                        <li>• Focus on at-risk students</li>
                        <li>• Improve attendance tracking</li>
                        <li>• Peer tutoring programs</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Departments Tab */}
          <TabsContent value="departments">
            <div className="space-y-6">
              <ChartCard title="Department Comparison" description="Students and average GPA by department">
                <DepartmentBarChart data={departmentStats} height={400} />
              </ChartCard>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {departmentStats.map((dept) => (
                  <Card key={dept.department} className="dashboard-card">
                    <CardContent className="pt-6">
                      <h4 className="font-medium mb-4">{dept.department}</h4>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Total Students</span>
                          <span className="font-medium">{dept.students}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Average GPA</span>
                          <span className="font-medium">{dept.averageGPA}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">At-Risk %</span>
                          <span className={`font-medium ${dept.atRiskPercentage > 20 ? 'text-destructive' : 'text-success'}`}>
                            {dept.atRiskPercentage}%
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Attendance Tab */}
          <TabsContent value="attendance">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ChartCard title="Monthly Attendance" description="Present vs Absent breakdown">
                <AttendanceChart data={attendanceData} />
              </ChartCard>

              <Card className="dashboard-card">
                <CardHeader>
                  <CardTitle>Attendance Statistics</CardTitle>
                  <CardDescription>Overall attendance metrics</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 rounded-lg bg-muted/50">
                    <div className="flex justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Average Attendance</span>
                      <span className="font-bold text-lg">{metrics.averageAttendance.toFixed(1)}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary rounded-full"
                        style={{ width: `${metrics.averageAttendance}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg bg-success/10 text-center">
                      <p className="text-2xl font-bold text-success">
                        {students.filter(s => s.attendance >= 75).length}
                      </p>
                      <p className="text-sm text-muted-foreground">Above 75%</p>
                    </div>
                    <div className="p-4 rounded-lg bg-destructive/10 text-center">
                      <p className="text-2xl font-bold text-destructive">
                        {students.filter(s => s.attendance < 75).length}
                      </p>
                      <p className="text-sm text-muted-foreground">Below 75%</p>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg border">
                    <h4 className="font-medium mb-2">Attendance Impact</h4>
                    <p className="text-sm text-muted-foreground">
                      Students with attendance ≥75% have an average GPA of{' '}
                      <span className="font-medium text-success">
                        {(students.filter(s => s.attendance >= 75)
                          .reduce((sum, s) => sum + (s.currentGPA || s.previousGPA), 0) /
                          (students.filter(s => s.attendance >= 75).length || 1)).toFixed(2)}
                      </span>{' '}
                      compared to{' '}
                      <span className="font-medium text-destructive">
                        {(students.filter(s => s.attendance < 75)
                          .reduce((sum, s) => sum + (s.currentGPA || s.previousGPA), 0) /
                          (students.filter(s => s.attendance < 75).length || 1)).toFixed(2)}
                      </span>{' '}
                      for those below 75%.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default Analytics;
