import React from 'react';
import { useQuery } from 'react-query';
import { analyticsAPI } from '../services/api';

const Analytics: React.FC = () => {
  const { data: analytics, isLoading } = useQuery(
    'analytics',
    () => analyticsAPI.getDashboard().then(res => res.data),
    { refetchInterval: 30000 }
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="mt-1 text-sm text-gray-500">
          Comprehensive analytics and insights for CRM machine utilization
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Utilization Trends</h3>
          <div className="h-64 flex items-center justify-center text-gray-500">
            Chart visualization would go here
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Performance Metrics</h3>
          <div className="h-64 flex items-center justify-center text-gray-500">
            Performance metrics would go here
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;


