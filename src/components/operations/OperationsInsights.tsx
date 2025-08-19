'use client';

import { useOperationsLive, useExecutiveSummary } from '@/hooks/useBIData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { 
  TrendingUp, 
  TrendingDown,
  Target,
  AlertCircle,
  CheckCircle,
  Clock,
  Lightbulb
} from 'lucide-react';
import { motion } from 'framer-motion';

export function OperationsInsights() {
  const { data: operationsData, loading: opsLoading } = useOperationsLive(30000);
  const { data: executiveData, loading: execLoading } = useExecutiveSummary();

  const loading = opsLoading || execLoading;

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="animate-pulse space-y-3">
                <div className="h-4 bg-muted rounded w-1/2"></div>
                <div className="h-20 bg-muted rounded"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  // Calculate insights
  const insights = [];

  if (operationsData && executiveData) {
    // Processing Efficiency Insight
    const processingRate = operationsData.today_metrics.orders_created > 0 
      ? (operationsData.today_metrics.orders_billed / operationsData.today_metrics.orders_created) * 100
      : 0;

    if (processingRate >= 80) {
      insights.push({
        id: 'processing-good',
        type: 'success',
        icon: CheckCircle,
        title: 'Excellent Processing Rate',
        description: `${processingRate.toFixed(0)}% of orders processed today`,
        recommendation: 'Maintain current operational efficiency standards.',
        priority: 'low'
      });
    } else if (processingRate >= 60) {
      insights.push({
        id: 'processing-average',
        type: 'warning',
        icon: Target,
        title: 'Processing Rate Needs Attention',
        description: `${processingRate.toFixed(0)}% processing rate is below optimal`,
        recommendation: 'Consider reviewing bottlenecks in the billing process.',
        priority: 'medium'
      });
    } else {
      insights.push({
        id: 'processing-poor',
        type: 'danger',
        icon: AlertCircle,
        title: 'Low Processing Efficiency',
        description: `Only ${processingRate.toFixed(0)}% of orders processed`,
        recommendation: 'Immediate review of operational workflow required.',
        priority: 'high'
      });
    }

    // Pending Actions Insight
    const totalPending = operationsData.pending_actions.pending_mrn + 
                        operationsData.pending_actions.pending_billing + 
                        operationsData.pending_actions.overdue_orders;

    if (totalPending > 30) {
      insights.push({
        id: 'pending-high',
        type: 'danger',
        icon: Clock,
        title: 'High Pending Actions',
        description: `${totalPending} actions require immediate attention`,
        recommendation: 'Prioritize processing overdue orders and pending MRNs.',
        priority: 'high'
      });
    } else if (totalPending > 15) {
      insights.push({
        id: 'pending-medium',
        type: 'warning',
        icon: Clock,
        title: 'Moderate Pending Load',
        description: `${totalPending} pending actions in the system`,
        recommendation: 'Monitor pending actions to prevent backlog.',
        priority: 'medium'
      });
    }

    // Fleet Utilization Insight
    const fleetUtilization = executiveData.kpis.active_vehicles > 0
      ? (executiveData.kpis.vehicles_with_stock / executiveData.kpis.active_vehicles) * 100
      : 0;

    if (fleetUtilization < 30) {
      insights.push({
        id: 'fleet-underutilized',
        type: 'info',
        icon: TrendingDown,
        title: 'Fleet Underutilization',
        description: `Only ${fleetUtilization.toFixed(0)}% of vehicles carrying stock`,
        recommendation: 'Consider optimizing vehicle allocation and stock distribution.',
        priority: 'low'
      });
    } else if (fleetUtilization > 80) {
      insights.push({
        id: 'fleet-optimized',
        type: 'success',
        icon: TrendingUp,
        title: 'Optimal Fleet Utilization',
        description: `${fleetUtilization.toFixed(0)}% fleet utilization achieved`,
        recommendation: 'Excellent resource optimization. Maintain current standards.',
        priority: 'low'
      });
    }

    // Completion Rate Insight
    if (executiveData.trends.efficiency_trend === 'improving') {
      insights.push({
        id: 'trend-positive',
        type: 'success',
        icon: TrendingUp,
        title: 'Improving Efficiency Trend',
        description: 'Operations efficiency is trending upward',
        recommendation: 'Continue current operational strategies.',
        priority: 'low'
      });
    } else if (executiveData.trends.efficiency_trend === 'declining') {
      insights.push({
        id: 'trend-negative',
        type: 'warning',
        icon: TrendingDown,
        title: 'Declining Efficiency Trend',
        description: 'Operations efficiency is trending downward',
        recommendation: 'Review recent changes and identify improvement areas.',
        priority: 'medium'
      });
    }
  }

  // Default insight if no data
  if (insights.length === 0) {
    insights.push({
      id: 'no-data',
      type: 'info',
      icon: Lightbulb,
      title: 'Insights Loading',
      description: 'Gathering operational data for insights...',
      recommendation: 'Insights will appear as data becomes available.',
      priority: 'low'
    });
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'success': return 'success';
      case 'warning': return 'warning';
      case 'danger': return 'danger';
      default: return 'info';
    }
  };

  const getPriorityBorder = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-4 border-l-danger';
      case 'medium': return 'border-l-4 border-l-warning';
      default: return 'border-l-4 border-l-success';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Operations Insights</h2>
          <p className="text-sm text-muted-foreground">
            AI-powered recommendations and performance analysis
          </p>
        </div>
        <Badge variant="info">
          {insights.length} Insights
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {insights.map((insight, index) => {
          const InsightIcon = insight.icon;
          const typeColor = getTypeColor(insight.type);
          const priorityBorder = getPriorityBorder(insight.priority);
          
          return (
            <motion.div
              key={insight.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className={`hover:shadow-md transition-shadow ${priorityBorder}`}>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center space-x-2 text-base">
                    <div className={`p-1.5 rounded-full bg-${typeColor}/20`}>
                      <InsightIcon className={`w-4 h-4 text-${typeColor}`} />
                    </div>
                    <span>{insight.title}</span>
                    <Badge 
                      variant={typeColor as 'success' | 'warning' | 'danger' | 'info'}
                      className="ml-auto text-xs"
                    >
                      {insight.priority}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground">
                      {insight.description}
                    </p>
                    
                    <div className="bg-muted/50 rounded-lg p-3">
                      <div className="flex items-start space-x-2">
                        <Lightbulb className="w-4 h-4 text-warning mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-xs font-medium text-foreground mb-1">
                            Recommendation:
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {insight.recommendation}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}