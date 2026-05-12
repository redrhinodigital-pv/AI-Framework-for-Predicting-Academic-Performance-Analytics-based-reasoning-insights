import React, { useMemo } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatCard from '@/components/dashboard/StatCard';
import { RiskDistribution } from '@/components/dashboard/RiskBadge';
import { ChartCard, GPATrendChart, DepartmentBarChart, RiskPieChart, COLORS } from '@/components/charts/PerformanceCharts';
import EmptyState from '@/components/EmptyState';
import { useStudentData } from '@/contexts/StudentDataContext';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, TrendingUp, AlertTriangle, Award, Download, GraduationCap, BookOpen, Brain, Upload, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const { user } = useAuth();
  const { students, metrics, departmentStats, isLoading, exportData, hasData, clearAllData } = useStudentData();

  const riskChartData = useMemo(() => [
    { name: 'Low', value: students.filter(s => s.riskLevel === 'low').length, color: COLORS.success },
    { name: 'Medium', value: students.filter(s => s.riskLevel === 'medium').length, color: COLORS.warning },
    { name: 'High', value: students.filter(s => s.riskLevel === 'high').length, color: COLORS.danger }
  ], [students]);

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

  const handleExport = () => {
    const csvData = exportData();
    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'student_data.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Skeleton className="h-80 rounded-xl" />
            <Skeleton className="h-80 rounded-xl" />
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
            <h1 className="text-3xl font-display font-bold">Admin Dashboard</h1>
            <p className="text-muted-foreground">Welcome back, {user?.name}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/upload">
              <Button>
                <Upload className="w-4 h-4 mr-2" />
                Upload Data
              </Button>
            </Link>
            {hasData && (
              <>
                <Button variant="outline" onClick={handleExport}>
                  <Download className="w-4 h-4 mr-2" />
                  Export CSV
                </Button>
                <Button 
                  variant="outline" 
                  className="text-destructive hover:text-destructive"
                  onClick={() => {
                    if (confirm('Are you sure you want to clear all student data?')) {
                      clearAllData();
                    }
                  }}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear Data
                </Button>
              </>
            )}
          </div>
        </div>

        {!hasData ? (
          <EmptyState 
            title="No Student Data Yet"
            description="As an admin, you can upload student data via CSV file or add students manually. Once data is uploaded, you'll see analytics, predictions, and risk assessments here."
          />
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Total Students"
                value={metrics.totalStudents}
                subtitle={`Across ${departmentStats.length} departments`}
                icon={Users}
                variant="primary"
              />
              <StatCard
                title="Average GPA"
                value={metrics.averageGPA.toFixed(2)}
                subtitle={`${metrics.passRate}% pass rate`}
                icon={TrendingUp}
                variant="success"
              />
              <StatCard
                title="At-Risk Students"
                value={metrics.atRiskCount}
                subtitle={`${Math.round((metrics.atRiskCount / metrics.totalStudents) * 100)}% of total`}
                icon={AlertTriangle}
                variant="danger"
              />
              <StatCard
                title="Top Performers"
                value={metrics.topPerformers}
                subtitle="GPA ≥ 8.5"
                icon={Award}
                variant="warning"
              />
            </div>

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ChartCard title="GPA Trend by Semester" description="Average GPA across all semesters">
                <GPATrendChart data={semesterTrendData} />
              </ChartCard>
              
              <ChartCard title="Risk Distribution" description="Student risk level overview">
                <RiskDistribution students={students} />
                <div className="mt-4">
                  <RiskPieChart data={riskChartData} height={200} />
                </div>
              </ChartCard>
            </div>

            {/* Charts Row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ChartCard title="Department Statistics" description="Students and average GPA by department">
                <DepartmentBarChart data={departmentStats} />
              </ChartCard>

              <Card className="dashboard-card">
                <CardHeader>
                  <CardTitle className="text-lg font-display">Quick Actions</CardTitle>
                  <CardDescription>Common administrative tasks</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Link to="/students" className="block">
                    <Button variant="outline" className="w-full justify-start h-12">
                      <Users className="w-5 h-5 mr-3 text-primary" />
                      <div className="text-left">
                        <p className="font-medium">View All Students</p>
                        <p className="text-xs text-muted-foreground">Browse and manage student records</p>
                      </div>
                    </Button>
                  </Link>
                  <Link to="/upload" className="block">
                    <Button variant="outline" className="w-full justify-start h-12">
                      <GraduationCap className="w-5 h-5 mr-3 text-success" />
                      <div className="text-left">
                        <p className="font-medium">Upload Student Data</p>
                        <p className="text-xs text-muted-foreground">Import CSV or add manually</p>
                      </div>
                    </Button>
                  </Link>
                  <Link to="/at-risk" className="block">
                    <Button variant="outline" className="w-full justify-start h-12">
                      <AlertTriangle className="w-5 h-5 mr-3 text-destructive" />
                      <div className="text-left">
                        <p className="font-medium">At-Risk Students</p>
                        <p className="text-xs text-muted-foreground">{metrics.atRiskCount} students need attention</p>
                      </div>
                    </Button>
                  </Link>
                  <Link to="/predictions" className="block">
                    <Button variant="outline" className="w-full justify-start h-12">
                      <Brain className="w-5 h-5 mr-3 text-purple-500" />
                      <div className="text-left">
                        <p className="font-medium">ML Predictions</p>
                        <p className="text-xs text-muted-foreground">View model performance and predictions</p>
                      </div>
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>

            {/* Department Overview */}
            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle className="text-lg font-display">Department Overview</CardTitle>
                <CardDescription>Performance summary by department</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {departmentStats.map((dept) => (
                    <div 
                      key={dept.department}
                      className="p-4 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-sm">{dept.department}</h4>
                        <BookOpen className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Students</span>
                          <span className="font-medium">{dept.students}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Avg GPA</span>
                          <span className="font-medium">{dept.averageGPA}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">At-Risk</span>
                          <span className={`font-medium ${dept.atRiskPercentage > 20 ? 'text-destructive' : 'text-success'}`}>
                            {dept.atRiskPercentage}%
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
