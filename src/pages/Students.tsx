import React from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StudentTable from '@/components/students/StudentTable';
import EmptyState from '@/components/EmptyState';
import { useStudentData } from '@/contexts/StudentDataContext';
import { Button } from '@/components/ui/button';
import { Download, Upload, UserPlus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const Students = () => {
  const { exportData, hasData, clearAllData, students } = useStudentData();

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

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold">Students</h1>
            <p className="text-muted-foreground">
              {hasData 
                ? `${students.length} students in the system` 
                : 'Upload student data to get started'
              }
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/upload">
              <Button variant="outline">
                <Upload className="w-4 h-4 mr-2" />
                Upload Data
              </Button>
            </Link>
            {hasData && (
              <>
                <Button variant="outline" onClick={handleExport}>
                  <Download className="w-4 h-4 mr-2" />
                  Export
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
                  Clear All
                </Button>
              </>
            )}
            <Link to="/upload">
              <Button>
                <UserPlus className="w-4 h-4 mr-2" />
                Add Student
              </Button>
            </Link>
          </div>
        </div>

        {/* Content */}
        {!hasData ? (
          <EmptyState />
        ) : (
          <StudentTable 
            showActions={true}
            onViewStudent={(student) => console.log('View:', student)}
            onEditStudent={(student) => console.log('Edit:', student)}
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default Students;
