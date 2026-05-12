import React, { useState, useMemo } from 'react';
import { Student } from '@/types';
import { useStudentData } from '@/contexts/StudentDataContext';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { RiskBadge } from '@/components/dashboard/RiskBadge';
import { Search, ChevronLeft, ChevronRight, Eye, Edit, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StudentTableProps {
  onViewStudent?: (student: Student) => void;
  onEditStudent?: (student: Student) => void;
  filterDepartment?: string;
  showActions?: boolean;
}

const StudentTable: React.FC<StudentTableProps> = ({
  onViewStudent,
  onEditStudent,
  filterDepartment,
  showActions = true
}) => {
  const { students, deleteStudent } = useStudentData();
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<keyof Student>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [riskFilter, setRiskFilter] = useState<string>('all');
  const pageSize = 10;

  const filteredStudents = useMemo(() => {
    let result = [...students];

    // Filter by department
    if (filterDepartment) {
      result = result.filter(s => s.department === filterDepartment);
    }

    // Filter by risk
    if (riskFilter !== 'all') {
      result = result.filter(s => s.riskLevel === riskFilter);
    }

    // Search
    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(s =>
        s.name.toLowerCase().includes(searchLower) ||
        s.rollNo.toLowerCase().includes(searchLower) ||
        s.email.toLowerCase().includes(searchLower) ||
        s.department.toLowerCase().includes(searchLower)
      );
    }

    // Sort
    result.sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortOrder === 'asc' 
          ? aVal.localeCompare(bVal) 
          : bVal.localeCompare(aVal);
      }
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
      }
      return 0;
    });

    return result;
  }, [students, search, sortBy, sortOrder, filterDepartment, riskFilter]);

  const paginatedStudents = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredStudents.slice(start, start + pageSize);
  }, [filteredStudents, page]);

  const totalPages = Math.ceil(filteredStudents.length / pageSize);

  const handleSort = (column: keyof Student) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  const getGPAColor = (gpa: number) => {
    if (gpa >= 8) return 'text-success';
    if (gpa >= 6) return 'text-warning';
    return 'text-destructive';
  };

  const getAttendanceColor = (attendance: number) => {
    if (attendance >= 75) return 'text-success';
    if (attendance >= 60) return 'text-warning';
    return 'text-destructive';
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, roll no, email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-10"
          />
        </div>
        
        <Select value={riskFilter} onValueChange={(v) => { setRiskFilter(v); setPage(1); }}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Risk Level" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Risks</SelectItem>
            <SelectItem value="low">Low Risk</SelectItem>
            <SelectItem value="medium">Medium Risk</SelectItem>
            <SelectItem value="high">High Risk</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="rounded-lg border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead 
                className="cursor-pointer hover:text-foreground"
                onClick={() => handleSort('rollNo')}
              >
                Roll No {sortBy === 'rollNo' && (sortOrder === 'asc' ? '↑' : '↓')}
              </TableHead>
              <TableHead 
                className="cursor-pointer hover:text-foreground"
                onClick={() => handleSort('name')}
              >
                Name {sortBy === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
              </TableHead>
              <TableHead className="hidden md:table-cell">Department</TableHead>
              <TableHead className="hidden sm:table-cell">Semester</TableHead>
              <TableHead 
                className="cursor-pointer hover:text-foreground text-center"
                onClick={() => handleSort('attendance')}
              >
                Attendance {sortBy === 'attendance' && (sortOrder === 'asc' ? '↑' : '↓')}
              </TableHead>
              <TableHead 
                className="cursor-pointer hover:text-foreground text-center hidden sm:table-cell"
                onClick={() => handleSort('previousGPA')}
              >
                GPA {sortBy === 'previousGPA' && (sortOrder === 'asc' ? '↑' : '↓')}
              </TableHead>
              <TableHead className="text-center">Risk</TableHead>
              {showActions && <TableHead className="text-right">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedStudents.length === 0 ? (
              <TableRow>
                <TableCell colSpan={showActions ? 8 : 7} className="text-center py-8 text-muted-foreground">
                  No students found
                </TableCell>
              </TableRow>
            ) : (
              paginatedStudents.map((student) => (
                <TableRow key={student.id} className="hover:bg-muted/50">
                  <TableCell className="font-mono text-sm">{student.rollNo}</TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{student.name}</p>
                      <p className="text-xs text-muted-foreground">{student.email}</p>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <Badge variant="secondary" className="font-normal">
                      {student.department}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-center">
                    Sem {student.semester}
                  </TableCell>
                  <TableCell className="text-center">
                    <span className={cn("font-medium", getAttendanceColor(student.attendance))}>
                      {student.attendance.toFixed(1)}%
                    </span>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-center">
                    <span className={cn("font-medium", getGPAColor(student.previousGPA))}>
                      {student.previousGPA.toFixed(2)}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    <RiskBadge level={student.riskLevel} showLabel={false} size="sm" />
                  </TableCell>
                  {showActions && (
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {onViewStudent && (
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => onViewStudent(student)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        )}
                        {onEditStudent && (
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => onEditStudent(student)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                        )}
                        <Button 
                          variant="ghost" 
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => deleteStudent(student.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {((page - 1) * pageSize) + 1} to {Math.min(page * pageSize, filteredStudents.length)} of {filteredStudents.length} students
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default StudentTable;
