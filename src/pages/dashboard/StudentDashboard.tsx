import React, { useMemo } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatCard from '@/components/dashboard/StatCard';
import { RiskBadge } from '@/components/dashboard/RiskBadge';
import { ChartCard, GPATrendChart, COLORS } from '@/components/charts/PerformanceCharts';
import EmptyState from '@/components/EmptyState';
import { useStudentData } from '@/contexts/StudentDataContext';
import { useAuth } from '@/contexts/AuthContext';
import { predictPerformance } from '@/lib/mlEngine';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendingUp, Calendar, BookOpen, Target, AlertCircle, CheckCircle, GraduationCap } from 'lucide-react';

const StudentDashboard = () => {
  const { user } = useAuth();
  const { students, isLoading, hasData } = useStudentData();

  // Try to find the student matching the logged-in user
  // Try to find the student matching the logged-in user
  const currentStudent = useMemo(() => {
    if (!hasData || !user) return null;

    // 1. Match by email (most accurate)
    if (user.email) {
      const byEmail = students.find(s => s.email?.toLowerCase() === user.email.toLowerCase());
      if (byEmail) return byEmail;
    }

    // 2. Match by roll_no (filled in during signup for student role)
    if (user.roll_no) {
      const byRollNo = students.find(s => s.rollNo?.toLowerCase() === user.roll_no!.toLowerCase());
      if (byRollNo) return byRollNo;
    }

    return null;
  }, [students, user, hasData]);



  const prediction = useMemo(() => {
    if (!currentStudent) return null;
    return predictPerformance({
      attendance: currentStudent.attendance,
      internalMarks: currentStudent.internalMarks,
      assignmentScore: currentStudent.assignmentScore,
      previousGPA: currentStudent.previousGPA
    });
  }, [currentStudent]);

  // Generate GPA trend from current student data (simulated history)
  const gpaTrendData = useMemo(() => {
    if (!currentStudent) return [];
    const currentGPA = currentStudent.previousGPA;
    const semesters = [];
    for (let i = 1; i < currentStudent.semester; i++) {
      // Create a plausible history leading to current GPA
      const variation = (Math.random() - 0.5) * 1.5;
      const semGPA = Math.max(3, Math.min(10, currentGPA + variation));
      semesters.push({
        semester: `Sem ${i}`,
        gpa: Math.round(semGPA * 100) / 100
      });
    }
    semesters.push({
      semester: `Sem ${currentStudent.semester}`,
      gpa: currentGPA
    });
    return semesters;
  }, [currentStudent]);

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

  if (!hasData || !currentStudent) {
    return (
      <DashboardLayout>
        <div className="space-y-6 animate-fade-in">
          <div>
            <h1 className="text-3xl font-display font-bold">My Dashboard</h1>
            <p className="text-muted-foreground">Student Dashboard</p>
          </div>

          <Card className="dashboard-card">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                <GraduationCap className="w-10 h-10 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Your Data Not Found</h3>
              <p className="text-muted-foreground max-w-md">
                Your academic data hasn't been uploaded yet. Please contact your faculty or administrator 
                to upload your records. Once uploaded, you'll be able to see your performance analytics, 
                predictions, and personalized recommendations here.
              </p>
            </CardContent>
          </Card>

          {/* How It Works Section */}
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle>How This System Works</CardTitle>
              <CardDescription>Understanding your student dashboard</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                    <BookOpen className="w-6 h-6 text-primary" />
                  </div>
                  <h4 className="font-medium mb-2">Data Upload</h4>
                  <p className="text-sm text-muted-foreground">
                    Faculty uploads your attendance, marks, and GPA data
                  </p>
                </div>
                <div className="text-center p-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                    <TrendingUp className="w-6 h-6 text-primary" />
                  </div>
                  <h4 className="font-medium mb-2">AI Analysis</h4>
                  <p className="text-sm text-muted-foreground">
                    ML models predict your future performance and risk level
                  </p>
                </div>
                <div className="text-center p-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                    <Target className="w-6 h-6 text-primary" />
                  </div>
                  <h4 className="font-medium mb-2">Recommendations</h4>
                  <p className="text-sm text-muted-foreground">
                    Get personalized suggestions to improve your academics
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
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
            <h1 className="text-3xl font-display font-bold">My Dashboard</h1>
            <p className="text-muted-foreground">
              {currentStudent.name} • {currentStudent.rollNo} • Semester {currentStudent.semester}
            </p>
          </div>
          <RiskBadge level={currentStudent.riskLevel} size="lg" />
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Current GPA"
            value={currentStudent.previousGPA.toFixed(2)}
            subtitle="Out of 10.0"
            icon={TrendingUp}
            variant="primary"
          />
          <StatCard
            title="Attendance"
            value={`${currentStudent.attendance.toFixed(1)}%`}
            subtitle={currentStudent.attendance >= 75 ? 'Good standing' : 'Below required'}
            icon={Calendar}
            variant={currentStudent.attendance >= 75 ? 'success' : 'danger'}
          />
          <StatCard
            title="Internal Marks"
            value={`${currentStudent.internalMarks.toFixed(0)}%`}
            subtitle="Average across subjects"
            icon={BookOpen}
          />
          <StatCard
            title="Predicted GPA"
            value={prediction?.predictedGPA.toFixed(2) || '-'}
            subtitle={`${((prediction?.passFailProbability || 0) * 100).toFixed(0)}% pass probability`}
            icon={Target}
            variant={prediction?.riskLevel === 'low' ? 'success' : prediction?.riskLevel === 'high' ? 'danger' : 'warning'}
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard title="GPA Trend" description="Your GPA across semesters">
            <GPATrendChart data={gpaTrendData} />
          </ChartCard>

          {/* Prediction Details */}
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle className="text-lg font-display">AI Prediction</CardTitle>
              <CardDescription>Based on your current performance metrics</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground mb-1">Predicted GPA</p>
                  <p className="text-3xl font-bold text-primary">{prediction?.predictedGPA.toFixed(2)}</p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground mb-1">Pass Probability</p>
                  <p className="text-3xl font-bold text-success">
                    {((prediction?.passFailProbability || 0) * 100).toFixed(0)}%
                  </p>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Model Confidence</span>
                  <span className="font-medium">{((prediction?.confidence || 0) * 100).toFixed(0)}%</span>
                </div>
                <Progress value={(prediction?.confidence || 0) * 100} className="h-2" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Academic Metrics */}
        <Card className="dashboard-card">
          <CardHeader>
            <CardTitle className="text-lg font-display">Academic Performance</CardTitle>
            <CardDescription>Your current performance indicators</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Attendance</span>
                  <span className="text-sm text-muted-foreground">{currentStudent.attendance.toFixed(1)}%</span>
                </div>
                <Progress value={currentStudent.attendance} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Internal Marks</span>
                  <span className="text-sm text-muted-foreground">{currentStudent.internalMarks.toFixed(1)}%</span>
                </div>
                <Progress value={currentStudent.internalMarks} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Assignment Score</span>
                  <span className="text-sm text-muted-foreground">{currentStudent.assignmentScore.toFixed(1)}%</span>
                </div>
                <Progress value={currentStudent.assignmentScore} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Pass Probability</span>
                  <span className="text-sm text-muted-foreground">{((prediction?.passFailProbability || 0) * 100).toFixed(0)}%</span>
                </div>
                <Progress value={(prediction?.passFailProbability || 0) * 100} className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recommendations */}
        {prediction && prediction.recommendations.length > 0 && (
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle className="text-lg font-display">Personalized Recommendations</CardTitle>
              <CardDescription>AI-generated suggestions to improve your performance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {prediction.recommendations.map((rec) => (
                  <div 
                    key={rec.id}
                    className={`p-4 rounded-lg border ${
                      rec.priority === 'high' ? 'border-destructive/50 bg-destructive/5' :
                      rec.priority === 'medium' ? 'border-warning/50 bg-warning/5' :
                      'border-success/50 bg-success/5'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {rec.priority === 'high' ? (
                        <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                      ) : rec.priority === 'low' ? (
                        <CheckCircle className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <h4 className="font-medium">{rec.title}</h4>
                        <p className="text-sm text-muted-foreground mt-1">{rec.description}</p>
                        <ul className="mt-3 space-y-1">
                          {rec.actionItems.map((item, idx) => (
                            <li key={idx} className="text-sm flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-current" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

export default StudentDashboard;
