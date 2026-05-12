import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Upload, FileUp, Users } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  showUploadButton?: boolean;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  title = "No Student Data Available",
  description = "Upload student data via CSV or add students manually to get started with analytics and predictions.",
  showUploadButton = true
}) => {
  return (
    <Card className="dashboard-card">
      <CardContent className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
          <Users className="w-10 h-10 text-primary" />
        </div>
        <h3 className="text-xl font-semibold mb-2">{title}</h3>
        <p className="text-muted-foreground max-w-md mb-6">{description}</p>
        
        {showUploadButton && (
          <div className="flex flex-col sm:flex-row gap-3">
            <Link to="/upload">
              <Button className="gap-2">
                <FileUp className="w-4 h-4" />
                Upload CSV Data
              </Button>
            </Link>
            <Link to="/upload">
              <Button variant="outline" className="gap-2">
                <Upload className="w-4 h-4" />
                Add Student Manually
              </Button>
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default EmptyState;
