'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { CheckCircle, XCircle, Loader2, Activity } from 'lucide-react';
import { storage } from '@/lib/storage';

interface APITest {
  name: string;
  endpoint: string;
  status: 'pending' | 'success' | 'error';
  message: string;
  responseTime?: number;
}

export function APIHealthCheck() {
  const [tests, setTests] = useState<APITest[]>([
    { name: 'Authentication Check', endpoint: '/api/auth/profile', status: 'pending', message: 'Not tested' },
    { name: 'Executive Summary', endpoint: '/api/bi/executive-summary', status: 'pending', message: 'Not tested' },
    { name: 'Stock Analytics', endpoint: '/api/bi/stock-analytics', status: 'pending', message: 'Not tested' },
    { name: 'Operations Live', endpoint: '/api/bi/operations-live', status: 'pending', message: 'Not tested' },
    { name: 'Monthly Trends', endpoint: '/api/bi/monthly-trends', status: 'pending', message: 'Not tested' },
  ]);
  const [testing, setTesting] = useState(false);

  const runTest = async (test: APITest): Promise<APITest> => {
    const startTime = Date.now();
    const token = storage.getToken();

    if (!token && test.endpoint !== '/api/auth/profile') {
      return {
        ...test,
        status: 'error',
        message: 'No authentication token found',
        responseTime: 0
      };
    }

    try {
      const response = await fetch(test.endpoint, {
        method: 'GET',
        headers: token ? {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        } : {
          'Content-Type': 'application/json',
        },
      });

      const responseTime = Date.now() - startTime;
      
      if (response.ok) {
        const data = await response.json();
        return {
          ...test,
          status: 'success',
          message: `✅ Success (${response.status}) - Data received`,
          responseTime
        };
      } else {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        return {
          ...test,
          status: 'error',
          message: `❌ Failed (${response.status}): ${errorData.error || response.statusText}`,
          responseTime
        };
      }
    } catch (error) {
      const responseTime = Date.now() - startTime;
      return {
        ...test,
        status: 'error',
        message: `💥 Network Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        responseTime
      };
    }
  };

  const runAllTests = async () => {
    setTesting(true);
    
    for (let i = 0; i < tests.length; i++) {
      const test = tests[i];
      
      // Update status to show current test
      setTests(prev => prev.map((t, index) => 
        index === i ? { ...t, status: 'pending' as const, message: 'Testing...' } : t
      ));

      const result = await runTest(test);
      
      // Update with result
      setTests(prev => prev.map((t, index) => 
        index === i ? result : t
      ));

      // Small delay between tests
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    setTesting(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-success" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-danger" />;
      default:
        return <Loader2 className="w-4 h-4 text-muted-foreground animate-spin" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return <Badge variant="success">Pass</Badge>;
      case 'error':
        return <Badge variant="danger">Fail</Badge>;
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  const successCount = tests.filter(t => t.status === 'success').length;
  const errorCount = tests.filter(t => t.status === 'error').length;
  const totalTests = tests.length;

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Activity className="h-5 w-5" />
            <span>API Health Check</span>
          </div>
          <div className="flex items-center space-x-2">
            {successCount > 0 && <Badge variant="success">{successCount} Pass</Badge>}
            {errorCount > 0 && <Badge variant="danger">{errorCount} Fail</Badge>}
            <Button 
              onClick={runAllTests} 
              disabled={testing}
              size="sm"
              className="ml-2"
            >
              {testing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Testing...
                </>
              ) : (
                'Run Tests'
              )}
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {tests.map((test, index) => (
            <div 
              key={test.name}
              className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
            >
              <div className="flex items-center space-x-3">
                {getStatusIcon(test.status)}
                <div>
                  <h4 className="font-medium text-sm">{test.name}</h4>
                  <p className="text-xs text-muted-foreground">{test.endpoint}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                {test.responseTime !== undefined && (
                  <span className="text-xs text-muted-foreground">
                    {test.responseTime}ms
                  </span>
                )}
                {getStatusBadge(test.status)}
              </div>
            </div>
          ))}
        </div>

        {/* Test Results Summary */}
        {(successCount > 0 || errorCount > 0) && (
          <div className="mt-4 p-3 bg-muted/30 rounded-lg">
            <h4 className="text-sm font-medium mb-2">Test Results Summary:</h4>
            <div className="text-xs text-muted-foreground space-y-1">
              <p>✅ Successful: {successCount}/{totalTests}</p>
              <p>❌ Failed: {errorCount}/{totalTests}</p>
              {errorCount > 0 && (
                <p className="text-danger mt-2">
                  Failed tests indicate API connectivity issues. Check the browser console for detailed error logs.
                </p>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}