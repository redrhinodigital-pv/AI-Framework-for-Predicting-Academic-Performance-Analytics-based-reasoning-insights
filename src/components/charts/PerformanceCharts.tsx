import React from 'react';
import { 
  AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const COLORS = {
  primary: 'hsl(234, 89%, 54%)',
  success: 'hsl(142, 76%, 36%)',
  warning: 'hsl(38, 92%, 50%)',
  danger: 'hsl(0, 84%, 60%)',
  purple: 'hsl(280, 67%, 53%)',
  blue: 'hsl(199, 89%, 48%)',
  muted: 'hsl(220, 9%, 46%)'
};

interface ChartCardProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export const ChartCard: React.FC<ChartCardProps> = ({ title, description, children, className }) => (
  <Card className={cn("dashboard-card", className)}>
    <CardHeader className="pb-2">
      <CardTitle className="text-lg font-display">{title}</CardTitle>
      {description && <CardDescription>{description}</CardDescription>}
    </CardHeader>
    <CardContent>{children}</CardContent>
  </Card>
);

interface GPATrendChartProps {
  data: Array<{ semester: string; gpa: number; attendance?: number }>;
  height?: number;
}

export const GPATrendChart: React.FC<GPATrendChartProps> = ({ data, height = 300 }) => (
  <ResponsiveContainer width="100%" height={height}>
    <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
      <defs>
        <linearGradient id="gpaGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.3} />
          <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0} />
        </linearGradient>
      </defs>
      <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 91%)" />
      <XAxis dataKey="semester" tick={{ fontSize: 12 }} stroke={COLORS.muted} />
      <YAxis domain={[0, 10]} tick={{ fontSize: 12 }} stroke={COLORS.muted} />
      <Tooltip 
        contentStyle={{ 
          backgroundColor: 'hsl(0, 0%, 100%)', 
          border: '1px solid hsl(220, 13%, 91%)',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }} 
      />
      <Area 
        type="monotone" 
        dataKey="gpa" 
        stroke={COLORS.primary} 
        strokeWidth={2}
        fill="url(#gpaGradient)" 
      />
    </AreaChart>
  </ResponsiveContainer>
);

interface DepartmentBarChartProps {
  data: Array<{ department: string; students: number; averageGPA: number }>;
  height?: number;
}

export const DepartmentBarChart: React.FC<DepartmentBarChartProps> = ({ data, height = 300 }) => (
  <ResponsiveContainer width="100%" height={height}>
    <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 60 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 91%)" />
      <XAxis 
        dataKey="department" 
        tick={{ fontSize: 10 }} 
        stroke={COLORS.muted}
        angle={-45}
        textAnchor="end"
        interval={0}
      />
      <YAxis tick={{ fontSize: 12 }} stroke={COLORS.muted} />
      <Tooltip 
        contentStyle={{ 
          backgroundColor: 'hsl(0, 0%, 100%)', 
          border: '1px solid hsl(220, 13%, 91%)',
          borderRadius: '8px'
        }} 
      />
      <Legend />
      <Bar dataKey="students" fill={COLORS.primary} name="Students" radius={[4, 4, 0, 0]} />
      <Bar dataKey="averageGPA" fill={COLORS.success} name="Avg GPA" radius={[4, 4, 0, 0]} />
    </BarChart>
  </ResponsiveContainer>
);

interface RiskPieChartProps {
  data: Array<{ name: string; value: number; color: string }>;
  height?: number;
}

export const RiskPieChart: React.FC<RiskPieChartProps> = ({ data, height = 250 }) => (
  <ResponsiveContainer width="100%" height={height}>
    <PieChart>
      <Pie
        data={data}
        cx="50%"
        cy="50%"
        innerRadius={60}
        outerRadius={90}
        paddingAngle={2}
        dataKey="value"
        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
        labelLine={false}
      >
        {data.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={entry.color} />
        ))}
      </Pie>
      <Tooltip 
        contentStyle={{ 
          backgroundColor: 'hsl(0, 0%, 100%)', 
          border: '1px solid hsl(220, 13%, 91%)',
          borderRadius: '8px'
        }} 
      />
    </PieChart>
  </ResponsiveContainer>
);

interface AttendanceChartProps {
  data: Array<{ month: string; present: number; absent: number }>;
  height?: number;
}

export const AttendanceChart: React.FC<AttendanceChartProps> = ({ data, height = 300 }) => (
  <ResponsiveContainer width="100%" height={height}>
    <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 91%)" />
      <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke={COLORS.muted} />
      <YAxis tick={{ fontSize: 12 }} stroke={COLORS.muted} />
      <Tooltip 
        contentStyle={{ 
          backgroundColor: 'hsl(0, 0%, 100%)', 
          border: '1px solid hsl(220, 13%, 91%)',
          borderRadius: '8px'
        }} 
      />
      <Legend />
      <Bar dataKey="present" stackId="a" fill={COLORS.success} name="Present" radius={[4, 4, 0, 0]} />
      <Bar dataKey="absent" stackId="a" fill={COLORS.danger} name="Absent" radius={[4, 4, 0, 0]} />
    </BarChart>
  </ResponsiveContainer>
);

interface PerformanceLineChartProps {
  data: Array<{ name: string; [key: string]: string | number }>;
  lines: Array<{ dataKey: string; color: string; name: string }>;
  height?: number;
}

export const PerformanceLineChart: React.FC<PerformanceLineChartProps> = ({ data, lines, height = 300 }) => (
  <ResponsiveContainer width="100%" height={height}>
    <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 91%)" />
      <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke={COLORS.muted} />
      <YAxis tick={{ fontSize: 12 }} stroke={COLORS.muted} />
      <Tooltip 
        contentStyle={{ 
          backgroundColor: 'hsl(0, 0%, 100%)', 
          border: '1px solid hsl(220, 13%, 91%)',
          borderRadius: '8px'
        }} 
      />
      <Legend />
      {lines.map((line) => (
        <Line 
          key={line.dataKey}
          type="monotone" 
          dataKey={line.dataKey} 
          stroke={line.color} 
          strokeWidth={2}
          name={line.name}
          dot={{ fill: line.color, strokeWidth: 2 }}
        />
      ))}
    </LineChart>
  </ResponsiveContainer>
);

interface ModelComparisonChartProps {
  data: Array<{ model: string; accuracy: number; rmse: number }>;
  height?: number;
}

export const ModelComparisonChart: React.FC<ModelComparisonChartProps> = ({ data, height = 300 }) => (
  <ResponsiveContainer width="100%" height={height}>
    <BarChart data={data} layout="vertical" margin={{ top: 10, right: 30, left: 80, bottom: 0 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 91%)" />
      <XAxis type="number" domain={[0, 1]} tick={{ fontSize: 12 }} stroke={COLORS.muted} />
      <YAxis dataKey="model" type="category" tick={{ fontSize: 11 }} stroke={COLORS.muted} width={80} />
      <Tooltip 
        contentStyle={{ 
          backgroundColor: 'hsl(0, 0%, 100%)', 
          border: '1px solid hsl(220, 13%, 91%)',
          borderRadius: '8px'
        }}
        formatter={(value: number) => `${(value * 100).toFixed(1)}%`}
      />
      <Legend />
      <Bar dataKey="accuracy" fill={COLORS.primary} name="Accuracy" radius={[0, 4, 4, 0]} />
    </BarChart>
  </ResponsiveContainer>
);

export { COLORS };
