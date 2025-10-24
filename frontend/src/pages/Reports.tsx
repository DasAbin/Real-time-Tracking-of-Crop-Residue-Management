import React from 'react';
import { useQuery } from 'react-query';
import { reportsAPI } from '../services/api';

const Reports: React.FC = () => {
  const { data: reports, isLoading } = useQuery(
    'reports',
    () => reportsAPI.getUtilization().then(res => res.data),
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
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
        <p className="mt-1 text-sm text-gray-500">
          Generate and download comprehensive reports for policy making
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Utilization Report</h3>
          <p className="text-sm text-gray-600 mb-4">
            Download detailed utilization report for all machines
          </p>
          <button className="btn-primary">
            Download CSV
          </button>
        </div>

        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Performance Report</h3>
          <p className="text-sm text-gray-600 mb-4">
            Generate performance metrics and analytics report
          </p>
          <button className="btn-primary">
            Generate PDF
          </button>
        </div>
      </div>
    </div>
  );
};

export default Reports;


