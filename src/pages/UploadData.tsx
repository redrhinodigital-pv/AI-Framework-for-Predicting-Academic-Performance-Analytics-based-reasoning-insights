import React, { useState, useRef } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useStudentData } from '@/contexts/StudentDataContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Upload, FileUp, UserPlus, CheckCircle, AlertCircle, Download } from 'lucide-react';

const departments = [
  'Computer Science',
  'Information Technology',
  'Electronics & Communication',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering'
];

const batches = ['2021-2025', '2022-2026', '2023-2027', '2024-2028'];

const UploadData = () => {
  const { addStudent, importFromCSV } = useStudentData();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    rollNo: '',
    name: '',
    email: '',
    department: '',
    semester: '',
    batch: '',
    attendance: '',
    internalMarks: '',
    assignmentScore: '',
    previousGPA: ''
  });
  
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [uploadedCount, setUploadedCount] = useState(0);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.rollNo || !formData.department) {
      toast({
        title: 'Missing Required Fields',
        description: 'Please fill in name, roll number, and department.',
        variant: 'destructive'
      });
      return;
    }

    addStudent({
      rollNo: formData.rollNo,
      name: formData.name,
      email: formData.email || `${formData.name.toLowerCase().replace(' ', '.')}@university.edu`,
      department: formData.department,
      semester: parseInt(formData.semester) || 1,
      batch: formData.batch || '2024-2028',
      attendance: parseFloat(formData.attendance) || 0,
      internalMarks: parseFloat(formData.internalMarks) || 0,
      assignmentScore: parseFloat(formData.assignmentScore) || 0,
      previousGPA: parseFloat(formData.previousGPA) || 0
    });

    toast({
      title: 'Student Added',
      description: `${formData.name} has been added successfully.`
    });

    // Reset form
    setFormData({
      rollNo: '',
      name: '',
      email: '',
      department: '',
      semester: '',
      batch: '',
      attendance: '',
      internalMarks: '',
      assignmentScore: '',
      previousGPA: ''
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const csvContent = event.target?.result as string;
        const count = importFromCSV(csvContent);
        
        if (count > 0) {
          setUploadStatus('success');
          setUploadedCount(count);
          toast({
            title: 'Upload Successful',
            description: `${count} students have been imported.`
          });
        } else {
          setUploadStatus('error');
          toast({
            title: 'Upload Failed',
            description: 'No valid student records found in the CSV.',
            variant: 'destructive'
          });
        }
      } catch (error) {
        setUploadStatus('error');
        toast({
          title: 'Upload Error',
          description: 'Failed to parse the CSV file.',
          variant: 'destructive'
        });
      }
    };
    reader.readAsText(file);
  };

  const downloadSampleCSV = () => {
    const sampleCSV = `roll_no,name,email,department,semester,batch,attendance,internal_marks,assignment_score,previous_gpa
2024CS001,John Doe,john.doe@university.edu,Computer Science,3,2022-2026,85.5,78,82,7.8
2024CS002,Jane Smith,jane.smith@university.edu,Computer Science,3,2022-2026,92.3,88,90,8.5
2024IT001,Bob Wilson,bob.wilson@university.edu,Information Technology,2,2023-2027,75.0,65,70,6.5`;
    
    const blob = new Blob([sampleCSV], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_student_data.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-display font-bold">Upload Data</h1>
          <p className="text-muted-foreground">Add student records via CSV upload or manual entry</p>
        </div>

        <Tabs defaultValue="upload" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="upload" className="flex items-center gap-2">
              <FileUp className="w-4 h-4" />
              CSV Upload
            </TabsTrigger>
            <TabsTrigger value="manual" className="flex items-center gap-2">
              <UserPlus className="w-4 h-4" />
              Manual Entry
            </TabsTrigger>
          </TabsList>

          {/* CSV Upload Tab */}
          <TabsContent value="upload">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="dashboard-card">
                <CardHeader>
                  <CardTitle>Upload CSV File</CardTitle>
                  <CardDescription>
                    Upload a CSV file with student data. The file should include columns for
                    roll number, name, department, and academic metrics.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div 
                    className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".csv"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <Upload className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <p className="font-medium">Click to upload or drag and drop</p>
                    <p className="text-sm text-muted-foreground mt-1">CSV files only</p>
                  </div>

                  {uploadStatus === 'success' && (
                    <div className="flex items-center gap-2 p-4 rounded-lg bg-success/10 text-success">
                      <CheckCircle className="w-5 h-5" />
                      <span>{uploadedCount} students imported successfully!</span>
                    </div>
                  )}

                  {uploadStatus === 'error' && (
                    <div className="flex items-center gap-2 p-4 rounded-lg bg-destructive/10 text-destructive">
                      <AlertCircle className="w-5 h-5" />
                      <span>Failed to import students. Check file format.</span>
                    </div>
                  )}

                  <Button variant="outline" onClick={downloadSampleCSV} className="w-full">
                    <Download className="w-4 h-4 mr-2" />
                    Download Sample CSV
                  </Button>
                </CardContent>
              </Card>

              <Card className="dashboard-card">
                <CardHeader>
                  <CardTitle>CSV Format Guide</CardTitle>
                  <CardDescription>Required and optional columns</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium text-sm mb-2">Required Columns</h4>
                      <ul className="text-sm space-y-1 text-muted-foreground">
                        <li>• <code className="bg-muted px-1 rounded">roll_no</code> - Student roll number</li>
                        <li>• <code className="bg-muted px-1 rounded">name</code> - Student full name</li>
                      </ul>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-sm mb-2">Optional Columns</h4>
                      <ul className="text-sm space-y-1 text-muted-foreground">
                        <li>• <code className="bg-muted px-1 rounded">email</code> - Email address</li>
                        <li>• <code className="bg-muted px-1 rounded">department</code> - Department name</li>
                        <li>• <code className="bg-muted px-1 rounded">semester</code> - Current semester (1-8)</li>
                        <li>• <code className="bg-muted px-1 rounded">batch</code> - Batch year (e.g., 2022-2026)</li>
                        <li>• <code className="bg-muted px-1 rounded">attendance</code> - Attendance % (0-100)</li>
                        <li>• <code className="bg-muted px-1 rounded">internal_marks</code> - Internal marks % (0-100)</li>
                        <li>• <code className="bg-muted px-1 rounded">assignment_score</code> - Assignment % (0-100)</li>
                        <li>• <code className="bg-muted px-1 rounded">previous_gpa</code> - Previous GPA (0-10)</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Manual Entry Tab */}
          <TabsContent value="manual">
            <Card className="dashboard-card max-w-2xl">
              <CardHeader>
                <CardTitle>Add Student Manually</CardTitle>
                <CardDescription>Enter student details to add a new record</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleManualSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="rollNo">Roll Number *</Label>
                      <Input
                        id="rollNo"
                        value={formData.rollNo}
                        onChange={(e) => handleInputChange('rollNo', e.target.value)}
                        placeholder="e.g., 2024CS001"
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        placeholder="Student name"
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        placeholder="student@university.edu"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="department">Department *</Label>
                      <Select 
                        value={formData.department} 
                        onValueChange={(v) => handleInputChange('department', v)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select department" />
                        </SelectTrigger>
                        <SelectContent>
                          {departments.map(dept => (
                            <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="semester">Semester</Label>
                      <Select 
                        value={formData.semester} 
                        onValueChange={(v) => handleInputChange('semester', v)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select semester" />
                        </SelectTrigger>
                        <SelectContent>
                          {[1,2,3,4,5,6,7,8].map(sem => (
                            <SelectItem key={sem} value={sem.toString()}>Semester {sem}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="batch">Batch</Label>
                      <Select 
                        value={formData.batch} 
                        onValueChange={(v) => handleInputChange('batch', v)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select batch" />
                        </SelectTrigger>
                        <SelectContent>
                          {batches.map(batch => (
                            <SelectItem key={batch} value={batch}>{batch}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <h4 className="font-medium mb-4">Academic Metrics</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="attendance">Attendance (%)</Label>
                        <Input
                          id="attendance"
                          type="number"
                          min="0"
                          max="100"
                          step="0.1"
                          value={formData.attendance}
                          onChange={(e) => handleInputChange('attendance', e.target.value)}
                          placeholder="e.g., 85"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="internalMarks">Internal Marks (%)</Label>
                        <Input
                          id="internalMarks"
                          type="number"
                          min="0"
                          max="100"
                          step="0.1"
                          value={formData.internalMarks}
                          onChange={(e) => handleInputChange('internalMarks', e.target.value)}
                          placeholder="e.g., 75"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="assignmentScore">Assignment Score (%)</Label>
                        <Input
                          id="assignmentScore"
                          type="number"
                          min="0"
                          max="100"
                          step="0.1"
                          value={formData.assignmentScore}
                          onChange={(e) => handleInputChange('assignmentScore', e.target.value)}
                          placeholder="e.g., 80"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="previousGPA">Previous GPA (0-10)</Label>
                        <Input
                          id="previousGPA"
                          type="number"
                          min="0"
                          max="10"
                          step="0.01"
                          value={formData.previousGPA}
                          onChange={(e) => handleInputChange('previousGPA', e.target.value)}
                          placeholder="e.g., 7.5"
                        />
                      </div>
                    </div>
                  </div>

                  <Button type="submit" className="w-full">
                    <UserPlus className="w-4 h-4 mr-2" />
                    Add Student
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default UploadData;
