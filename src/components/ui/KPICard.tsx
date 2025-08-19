'use client';

import { forwardRef, ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './Card';
import { Badge } from './Badge';
import { clsx } from 'clsx';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  change?: {
    value: number;
    label: string;
    type: 'increase' | 'decrease';
  };
  icon?: LucideIcon;
  description?: string;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  loading?: boolean;
  className?: string;
}

const KPICard = forwardRef<HTMLDivElement, KPICardProps>(
  ({ 
    title, 
    value, 
    change, 
    icon: Icon, 
    description, 
    variant = 'default',
    loading = false,
    className 
  }, ref) => {
    const formatValue = (val: string | number): string => {
      if (typeof val === 'number') {
        if (val >= 1000000) {
          return `${(val / 1000000).toFixed(1)}M`;
        } else if (val >= 1000) {
          return `${(val / 1000).toFixed(1)}K`;
        }
        return val.toLocaleString();
      }
      return val;
    };

    const getVariantStyles = () => {
      switch (variant) {
        case 'success':
          return 'border-l-4 border-l-success';
        case 'warning':
          return 'border-l-4 border-l-warning';
        case 'danger':
          return 'border-l-4 border-l-danger';
        case 'info':
          return 'border-l-4 border-l-info';
        default:
          return 'border-l-4 border-l-primary';
      }
    };

    if (loading) {
      return (
        <Card ref={ref} className={clsx('animate-pulse', className)}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="h-4 bg-muted rounded w-1/2"></div>
            <div className="h-5 w-5 bg-muted rounded"></div>
          </CardHeader>
          <CardContent>
            <div className="h-8 bg-muted rounded w-1/3 mb-2"></div>
            <div className="h-4 bg-muted rounded w-2/3"></div>
          </CardContent>
        </Card>
      );
    }

    return (
      <Card ref={ref} className={clsx(getVariantStyles(), 'hover:shadow-md transition-shadow', className)}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {title}
          </CardTitle>
          {Icon && (
            <Icon className="h-5 w-5 text-muted-foreground" />
          )}
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-card-foreground mb-1">
            {formatValue(value)}
          </div>
          
          {change && (
            <div className="flex items-center gap-2">
              <Badge 
                variant={change.type === 'increase' ? 'success' : 'danger'}
                className="text-xs"
              >
                {change.type === 'increase' ? (
                  <TrendingUp className="w-3 h-3 mr-1" />
                ) : (
                  <TrendingDown className="w-3 h-3 mr-1" />
                )}
                {change.value > 0 ? '+' : ''}{change.value}%
              </Badge>
              <span className="text-xs text-muted-foreground">
                {change.label}
              </span>
            </div>
          )}

          {description && (
            <p className="text-xs text-muted-foreground mt-2">
              {description}
            </p>
          )}
        </CardContent>
      </Card>
    );
  }
);

KPICard.displayName = 'KPICard';

export { KPICard };