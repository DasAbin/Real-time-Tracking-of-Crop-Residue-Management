import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { alertsAPI } from '../services/api';
import { Alert } from '../types';

const Alerts: React.FC = () => {
  const [filters, setFilters] = useState({
    status: '',
    severity: '',
    type: '',
  });

  const { data, isLoading } = useQuery(
    ['alerts', filters],
    () => alertsAPI.getAll(filters).then(res => res.data),
    { refetchInterval: 10000 }
  );

  const alerts: Alert[] = data?.alerts || [];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-danger-100 text-danger-800 border-danger-200';
      case 'high':
        return 'bg-danger-50 text-danger-700 border-danger-100';
      case 'medium':
        return 'bg-warning-100 text-warning-800 border-warning-200';
      case 'low':
        return 'bg-success-100 text-success-800 border-success-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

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
        <h1 className="text-2xl font-bold text-gray-900">Alerts</h1>
        <p className="mt-1 text-sm text-gray-500">
          Monitor and manage system alerts and notifications
        </p>
      </div>

      <div className="card">
        <div className="space-y-4">
          {alerts.map((alert) => (
            <div key={alert._id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h3 className="text-lg font-medium text-gray-900">{alert.title}</h3>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getSeverityColor(alert.severity)}`}>
                      {alert.severity}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{alert.description}</p>
                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <span>Machine: {alert.machine?.machineId}</span>
                    <span>Created: {new Date(alert.createdAt).toLocaleString()}</span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button className="btn-secondary text-xs">Acknowledge</button>
                  <button className="btn-primary text-xs">Resolve</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Alerts;


