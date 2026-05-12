import React from 'react';
import { RiskLevel, Student } from '@/types';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle, AlertCircle } from 'lucide-react';

interface RiskBadgeProps {
  level: RiskLevel;
  showIcon?: boolean;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ 
  level, 
  showIcon = true, 
  showLabel = true,
  size = 'md' 
}) => {
  const config = {
    low: {
      label: 'Low Risk',
      icon: CheckCircle,
      className: 'risk-low border'
    },
    medium: {
      label: 'Medium Risk',
      icon: AlertCircle,
      className: 'risk-medium border'
    },
    high: {
      label: 'High Risk',
      icon: AlertTriangle,
      className: 'risk-high border'
    }
  };

  const sizeStyles = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
    lg: 'text-base px-3 py-1.5'
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5'
  };

  const { label, icon: Icon, className } = config[level];

  return (
    <span className={cn(
      "inline-flex items-center gap-1.5 rounded-full font-medium",
      className,
      sizeStyles[size]
    )}>
      {showIcon && <Icon className={iconSizes[size]} />}
      {showLabel && label}
    </span>
  );
};

interface RiskDistributionProps {
  students: Student[];
  className?: string;
}

export const RiskDistribution: React.FC<RiskDistributionProps> = ({ students, className }) => {
  const distribution = {
    low: students.filter(s => s.riskLevel === 'low').length,
    medium: students.filter(s => s.riskLevel === 'medium').length,
    high: students.filter(s => s.riskLevel === 'high').length
  };

  const total = students.length;
  const getPercentage = (count: number) => total > 0 ? Math.round((count / total) * 100) : 0;

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex h-3 rounded-full overflow-hidden bg-muted">
        <div 
          className="bg-success transition-all duration-500"
          style={{ width: `${getPercentage(distribution.low)}%` }}
        />
        <div 
          className="bg-warning transition-all duration-500"
          style={{ width: `${getPercentage(distribution.medium)}%` }}
        />
        <div 
          className="bg-destructive transition-all duration-500"
          style={{ width: `${getPercentage(distribution.high)}%` }}
        />
      </div>
      
      <div className="grid grid-cols-3 gap-4">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-1">
            <div className="w-3 h-3 rounded-full bg-success" />
            <span className="text-sm text-muted-foreground">Low Risk</span>
          </div>
          <p className="text-2xl font-bold text-success">{distribution.low}</p>
          <p className="text-xs text-muted-foreground">{getPercentage(distribution.low)}%</p>
        </div>
        
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-1">
            <div className="w-3 h-3 rounded-full bg-warning" />
            <span className="text-sm text-muted-foreground">Medium</span>
          </div>
          <p className="text-2xl font-bold text-warning">{distribution.medium}</p>
          <p className="text-xs text-muted-foreground">{getPercentage(distribution.medium)}%</p>
        </div>
        
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-1">
            <div className="w-3 h-3 rounded-full bg-destructive" />
            <span className="text-sm text-muted-foreground">High Risk</span>
          </div>
          <p className="text-2xl font-bold text-destructive">{distribution.high}</p>
          <p className="text-xs text-muted-foreground">{getPercentage(distribution.high)}%</p>
        </div>
      </div>
    </div>
  );
};

export default RiskBadge;
