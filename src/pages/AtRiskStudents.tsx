import React, { useMemo, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { RiskBadge } from '@/components/dashboard/RiskBadge';
import EmptyState from '@/components/EmptyState';
import { useStudentData } from '@/contexts/StudentDataContext';
import { predictPerformance } from '@/lib/mlEngine';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Search, AlertTriangle, Mail, TrendingDown, Calendar, BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

const AtRiskStudents = () => {
  const { students, hasData } = useStudentData();
  const [search, setSearch] = useState('');

  const atRiskStudents = useMemo(() => {
    return students
      .filter(s => s.riskLevel === 'high' || s.riskLevel === 'medium')
      .sort((a, b) => {
        // Sort by risk level (high first), then by attendance
        if (a.riskLevel === 'high' && b.riskLevel !== 'high') return -1;
        if (b.riskLevel === 'high' && a.riskLevel !== 'high') return 1;
        return a.attendance - b.attendance;
      });
  }, [students]);

  const filteredStudents = useMemo(() => {
    if (!search) return atRiskStudents;
    const searchLower = search.toLowerCase();
    return atRiskStudents.filter(s =>
      s.name.toLowerCase().includes(searchLower) ||
      s.rollNo.toLowerCase().includes(searchLower) ||
      s.department.toLowerCase().includes(searchLower)
    );
  }, [atRiskStudents, search]);

  const highRiskCount = students.filter(s => s.riskLevel === 'high').length;
  const mediumRiskCount = students.filter(s => s.riskLevel === 'medium').length;

  const getRiskFactors = (student: typeof students[0]) => {
    const factors: string[] = [];
    if (student.attendance < 60) factors.push('Critical attendance');
    else if (student.attendance < 75) factors.push('Low attendance');
    if (student.internalMarks < 40) factors.push('Failing internal marks');
    else if (student.internalMarks < 50) factors.push('Low internal marks');
    if (student.previousGPA < 5) factors.push('Below passing GPA');
    else if (student.previousGPA < 6) factors.push('Low GPA');
    if (student.assignmentScore < 50) factors.push('Poor assignment performance');
    return factors;
  };

  if (!hasData) {
    return (
      <DashboardLayout>
        <div className="space-y-6 animate-fade-in">
          <div>
            <h1 className="text-3xl font-display font-bold">At-Risk Students</h1>
            <p className="text-muted-foreground">
              Students requiring immediate academic intervention
            </p>
          </div>
          <EmptyState 
            title="No Data to Analyze"
            description="Upload student data to identify at-risk students who may need additional support and intervention."
          />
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
            <h1 className="text-3xl font-display font-bold">At-Risk Students</h1>
            <p className="text-muted-foreground">
              Students requiring immediate academic intervention
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="dashboard-card border-destructive/50 bg-destructive/5">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">High Risk</p>
                  <p className="text-3xl font-bold text-destructive">{highRiskCount}</p>
                </div>
                <AlertTriangle className="w-10 h-10 text-destructive/50" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="dashboard-card border-warning/50 bg-warning/5">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Medium Risk</p>
                  <p className="text-3xl font-bold text-warning">{mediumRiskCount}</p>
                </div>
                <TrendingDown className="w-10 h-10 text-warning/50" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="dashboard-card">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total At-Risk</p>
                  <p className="text-3xl font-bold">{highRiskCount + mediumRiskCount}</p>
                </div>
                <p className="text-sm text-muted-foreground">
                  {students.length > 0 ? Math.round(((highRiskCount + mediumRiskCount) / students.length) * 100) : 0}% of total
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search students..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Student Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredStudents.length === 0 ? (
            <Card className="dashboard-card col-span-full">
              <CardContent className="py-12 text-center">
                <AlertTriangle className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-lg font-medium">No at-risk students found</p>
                <p className="text-muted-foreground">All students are performing well!</p>
              </CardContent>
            </Card>
          ) : (
            filteredStudents.map((student) => {
              const prediction = predictPerformance({
                attendance: student.attendance,
                internalMarks: student.internalMarks,
                assignmentScore: student.assignmentScore,
                previousGPA: student.previousGPA
              });
              const riskFactors = getRiskFactors(student);
              
              return (
                <Card 
                  key={student.id} 
                  className={cn(
                    "dashboard-card",
                    student.riskLevel === 'high' && "border-destructive/50"
                  )}
                >
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-12 w-12">
                          <AvatarFallback className={cn(
                            student.riskLevel === 'high' 
                              ? "bg-destructive/10 text-destructive"
                              : "bg-warning/10 text-warning"
                          )}>
                            {student.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-medium">{student.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {student.rollNo} • {student.department}
                          </p>
                        </div>
                      </div>
                      <RiskBadge level={student.riskLevel} />
                    </div>

                    {/* Risk Factors */}
                    <div className="mb-4">
                      <p className="text-sm font-medium mb-2">Risk Factors:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {riskFactors.map((factor, idx) => (
                          <Badge key={idx} variant="destructive" className="text-xs">
                            {factor}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Metrics */}
                    <div className="grid grid-cols-3 gap-3 mb-4">
                      <div className="text-center p-2 rounded-lg bg-muted/50">
                        <Calendar className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
                        <p className={cn(
                          "text-lg font-bold",
                          student.attendance < 75 ? "text-destructive" : "text-foreground"
                        )}>
                          {student.attendance.toFixed(0)}%
                        </p>
                        <p className="text-xs text-muted-foreground">Attendance</p>
                      </div>
                      
                      <div className="text-center p-2 rounded-lg bg-muted/50">
                        <BookOpen className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
                        <p className={cn(
                          "text-lg font-bold",
                          student.internalMarks < 50 ? "text-destructive" : "text-foreground"
                        )}>
                          {student.internalMarks.toFixed(0)}%
                        </p>
                        <p className="text-xs text-muted-foreground">Internal</p>
                      </div>
                      
                      <div className="text-center p-2 rounded-lg bg-muted/50">
                        <TrendingDown className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
                        <p className={cn(
                          "text-lg font-bold",
                          student.previousGPA < 6 ? "text-destructive" : "text-foreground"
                        )}>
                          {student.previousGPA.toFixed(1)}
                        </p>
                        <p className="text-xs text-muted-foreground">GPA</p>
                      </div>
                    </div>

                    {/* Prediction */}
                    <div className="p-3 rounded-lg bg-muted/50 mb-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Predicted GPA</span>
                        <span className="font-bold">{prediction.predictedGPA.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-sm text-muted-foreground">Pass Probability</span>
                        <span className={cn(
                          "font-bold",
                          prediction.passFailProbability < 0.5 ? "text-destructive" : "text-success"
                        )}>
                          {(prediction.passFailProbability * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>

                    {/* Action */}
                    <Button variant="outline" className="w-full">
                      <Mail className="w-4 h-4 mr-2" />
                      Send Intervention Email
                    </Button>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AtRiskStudents;
