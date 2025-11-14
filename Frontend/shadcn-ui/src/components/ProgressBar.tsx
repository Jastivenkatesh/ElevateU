import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface ProgressBarProps {
  percentage: number;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function ProgressBar({ 
  percentage, 
  showLabel = true, 
  size = 'md',
  className 
}: ProgressBarProps) {
  const getColorClass = (percent: number) => {
    if (percent >= 80) return 'bg-green-500';
    if (percent >= 50) return 'bg-blue-500';
    if (percent >= 30) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const sizeClasses = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4',
  };

  return (
    <div className={cn('w-full space-y-1', className)}>
      <div className="relative">
        <Progress 
          value={percentage} 
          className={cn(sizeClasses[size], 'bg-gray-200')}
        />
        <div 
          className={cn(
            'absolute top-0 left-0 h-full rounded-full transition-all duration-500',
            getColorClass(percentage)
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>{percentage}% Complete</span>
          <span className="font-medium">{percentage >= 100 ? 'Completed!' : 'In Progress'}</span>
        </div>
      )}
    </div>
  );
}