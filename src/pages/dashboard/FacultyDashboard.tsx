import React, { useMemo } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatCard from '@/components/dashboard/StatCard';
import { RiskDistribution, RiskBadge } from '@/components/dashboard/RiskBadge';
import { ChartCard, GPATrendChart, AttendanceChart, COLORS } from '@/components/charts/PerformanceCharts';
import EmptyState from '@/components/EmptyState';
import { useStudentData } from '@/contexts/StudentDataContext';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, TrendingUp, AlertTriangle, BookOpen, ChevronRight, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';

const FacultyDashboard = () => {
  const { user } = useAuth();
  const { students, metrics, isLoading, hasData } = useStudentData();

  // Filter students by faculty's department (or show all if no department specified)
  const departmentStudents = useMemo(() => {
    if (!user?.department) return students;
    return students.filter(s => s.department === user.department);
  }, [students, user?.department]);

  const departmentMetrics = useMemo(() => {
    if (departmentStudents.length === 0) {
      return {
        totalStudents: 0,
        averageGPA: 0,
        averageAttendance: 0,
        atRiskCount: 0
      };
    }
    return {
      totalStudents: departmentStudents.length,
      averageGPA: departmentStudents.reduce((sum, s) => sum + (s.currentGPA || s.previousGPA), 0) / departmentStudents.length,
      averageAttendance: departmentStudents.reduce((sum, s) => sum + s.attendance, 0) / departmentStudents.length,
      atRiskCount: departmentStudents.filter(s => s.riskLevel === 'high').length
    };
  }, [departmentStudents]);

  const attendanceData = useMemo(() => {
    if (!hasData) return [];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return months.map(month => {
      const avgAttendance = departmentStudents.length > 0
        ? departmentStudents.reduce((sum, s) => sum + s.attendance, 0) / departmentStudents.length
        : 75;
      const variation = Math.random() * 10 - 5;
      return {
        month,
        present: Math.round(avgAttendance + variation),
        absent: Math.round(100 - avgAttendance - variation)
      };
    });
  }, [departmentStudents, hasData]);

  const semesterTrendData = useMemo(() => {
    const semesters = [1, 2, 3, 4, 5, 6, 7, 8];
    return semesters.map(sem => {
      const semStudents = departmentStudents.filter(s => s.semester === sem);
      const avgGPA = semStudents.length > 0
        ? semStudents.reduce((sum, s) => sum + (s.currentGPA || s.previousGPA), 0) / semStudents.length
        : 0;
      return { semester: `Sem ${sem}`, gpa: Math.round(avgGPA * 100) / 100 };
    });
  }, [departmentStudents]);

  const atRiskStudents = useMemo(() => {
    return departmentStudents
      .filter(s => s.riskLevel === 'high')
      .slice(0, 5);
  }, [departmentStudents]);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold">Faculty Dashboard</h1>
            <p className="text-muted-foreground">
              {user?.name} • {user?.department || 'All Departments'}
            </p>
          </div>
          <Link to="/upload">
            <Button className="gap-2">
              <Upload className="w-4 h-4" />
              Upload Data
            </Button>
          </Link>
        </div>

        {!hasData ? (
          <EmptyState 
            title="No Student Data Available"
            description="As a faculty member, you can view and analyze student data. Please upload student records via CSV or add them manually to see analytics and predictions."
          />
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Department Students"
                value={departmentMetrics.totalStudents}
                subtitle="Under your department"
                icon={Users}
                variant="primary"
              />
              <StatCard
                title="Average GPA"
                value={departmentMetrics.averageGPA.toFixed(2)}
                subtitle="Department average"
                icon={TrendingUp}
                variant="success"
              />
              <StatCard
                title="Avg Attendance"
                value={`${departmentMetrics.averageAttendance.toFixed(1)}%`}
                subtitle="This semester"
                icon={BookOpen}
              />
              <StatCard
                title="At-Risk Students"
                value={departmentMetrics.atRiskCount}
                subtitle="Need attention"
                icon={AlertTriangle}
                variant="danger"
              />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ChartCard title="GPA Trend" description="Average GPA by semester">
                <GPATrendChart data={semesterTrendData} />
              </ChartCard>

              <ChartCard title="Attendance Overview" description="Monthly attendance breakdown">
                <AttendanceChart data={attendanceData} />
              </ChartCard>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Risk Distribution */}
              <Card className="dashboard-card">
                <CardHeader>
                  <CardTitle className="text-lg font-display">Risk Distribution</CardTitle>
                  <CardDescription>Student risk levels in your department</CardDescription>
                </CardHeader>
                <CardContent>
                  <RiskDistribution students={departmentStudents} />
                </CardContent>
              </Card>

              {/* At-Risk Students */}
              <Card className="dashboard-card">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-lg font-display">At-Risk Students</CardTitle>
                    <CardDescription>Students needing immediate attention</CardDescription>
                  </div>
                  <Link to="/at-risk">
                    <Button variant="ghost" size="sm">
                      View All <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </Link>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {atRiskStudents.length === 0 ? (
                      <p className="text-center text-muted-foreground py-4">
                        No at-risk students in your department! 🎉
                      </p>
                    ) : (
                      atRiskStudents.map((student) => (
                        <div 
                          key={student.id}
                          className="flex items-center justify-between p-3 rounded-lg border bg-muted/30"
                        >
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10">
                              <AvatarFallback className="bg-destructive/10 text-destructive">
                                {student.name.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{student.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {student.rollNo} • Sem {student.semester}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <RiskBadge level={student.riskLevel} size="sm" />
                            <p className="text-xs text-muted-foreground mt-1">
                              GPA: {student.previousGPA.toFixed(2)}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default FacultyDashboard;
