import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CogIcon,
  MapIcon,
  ExclamationTriangleIcon,
  ChartBarIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  WrenchScrewdriverIcon
} from '@heroicons/react/24/outline';
import { useQuery } from 'react-query';
import { machinesAPI, analyticsAPI, alertsAPI } from '../services/api';
import { DashboardStats, Machine, Alert } from '../types';
import { toast } from 'react-hot-toast';

const Dashboard: React.FC = () => {
  const [recentAlerts, setRecentAlerts] = useState<Alert[]>([]);
  const [recentMachines, setRecentMachines] = useState<Machine[]>([]);

  // Fetch dashboard data
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>(
    'dashboard-stats',
    () => machinesAPI.getStats().then(res => res.data),
    { refetchInterval: 30000 }
  );

  const { data: analytics, isLoading: analyticsLoading } = useQuery(
    'dashboard-analytics',
    () => analyticsAPI.getDashboard().then(res => res.data),
    { refetchInterval: 30000 }
  );

  const { data: alerts, isLoading: alertsLoading } = useQuery(
    'recent-alerts',
    () => alertsAPI.getAll({ limit: 5, status: 'active' }).then(res => res.data.alerts),
    { refetchInterval: 10000 }
  );

  const { data: machines, isLoading: machinesLoading } = useQuery(
    'recent-machines',
    () => machinesAPI.getAll({ limit: 5, sortBy: 'lastSeen', sortOrder: 'desc' }).then(res => res.data.machines),
    { refetchInterval: 30000 }
  );

  useEffect(() => {
    if (alerts) setRecentAlerts(alerts);
    if (machines) setRecentMachines(machines);
  }, [alerts, machines]);

  // Listen for real-time updates
  useEffect(() => {
    const handleMachineUpdate = (event: CustomEvent) => {
      toast.success(`Machine ${event.detail.machineId} status updated`);
      // Refresh data
      window.location.reload();
    };

    const handleNewAlert = (event: CustomEvent) => {
      setRecentAlerts(prev => [event.detail, ...prev.slice(0, 4)]);
    };

    window.addEventListener('machine-update', handleMachineUpdate as EventListener);
    window.addEventListener('alert-created', handleNewAlert as EventListener);

    return () => {
      window.removeEventListener('machine-update', handleMachineUpdate as EventListener);
      window.removeEventListener('alert-created', handleNewAlert as EventListener);
    };
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircleIcon className="h-5 w-5 text-success-500" />;
      case 'idle':
        return <ClockIcon className="h-5 w-5 text-warning-500" />;
      case 'maintenance_required':
      case 'repair':
        return <WrenchScrewdriverIcon className="h-5 w-5 text-danger-500" />;
      case 'offline':
        return <XCircleIcon className="h-5 w-5 text-gray-500" />;
      default:
        return <CogIcon className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'status-active';
      case 'idle':
        return 'status-idle';
      case 'maintenance_required':
      case 'repair':
        return 'status-maintenance';
      case 'offline':
        return 'status-offline';
      default:
        return 'status-offline';
    }
  };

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

  if (statsLoading || analyticsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Real-time overview of CRM machine tracking system
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CogIcon className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Total Machines
                </dt>
                <dd className="text-lg font-medium text-gray-900">
                  {stats?.overview.totalMachines || 0}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CheckCircleIcon className="h-8 w-8 text-success-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Active Machines
                </dt>
                <dd className="text-lg font-medium text-gray-900">
                  {stats?.overview.activeMachines || 0}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <WrenchScrewdriverIcon className="h-8 w-8 text-danger-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Maintenance Required
                </dt>
                <dd className="text-lg font-medium text-gray-900">
                  {stats?.overview.maintenanceMachines || 0}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ChartBarIcon className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Avg Utilization
                </dt>
                <dd className="text-lg font-medium text-gray-900">
                  {Math.round(stats?.utilization.avgUtilization || 0)}%
                </dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          to="/map"
          className="card hover:shadow-md transition-shadow cursor-pointer"
        >
          <div className="flex items-center">
            <MapIcon className="h-8 w-8 text-primary-600" />
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Live Map</h3>
              <p className="text-sm text-gray-500">View real-time machine locations</p>
            </div>
          </div>
        </Link>

        <Link
          to="/machines"
          className="card hover:shadow-md transition-shadow cursor-pointer"
        >
          <div className="flex items-center">
            <CogIcon className="h-8 w-8 text-primary-600" />
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Machines</h3>
              <p className="text-sm text-gray-500">Manage and monitor machines</p>
            </div>
          </div>
        </Link>

        <Link
          to="/alerts"
          className="card hover:shadow-md transition-shadow cursor-pointer"
        >
          <div className="flex items-center">
            <ExclamationTriangleIcon className="h-8 w-8 text-danger-600" />
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Alerts</h3>
              <p className="text-sm text-gray-500">View and manage alerts</p>
            </div>
          </div>
        </Link>

        <Link
          to="/analytics"
          className="card hover:shadow-md transition-shadow cursor-pointer"
        >
          <div className="flex items-center">
            <ChartBarIcon className="h-8 w-8 text-primary-600" />
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Analytics</h3>
              <p className="text-sm text-gray-500">View detailed analytics</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Alerts */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Recent Alerts</h3>
            <Link
              to="/alerts"
              className="text-sm text-primary-600 hover:text-primary-500"
            >
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {alertsLoading ? (
              <div className="flex items-center justify-center py-4">
                <div className="loading-spinner"></div>
              </div>
            ) : recentAlerts.length > 0 ? (
              recentAlerts.map((alert) => (
                <div key={alert._id} className="flex items-start space-x-3">
                  <div className={`flex-shrink-0 w-2 h-2 rounded-full mt-2 ${
                    alert.severity === 'critical' ? 'bg-danger-500' :
                    alert.severity === 'high' ? 'bg-danger-400' :
                    alert.severity === 'medium' ? 'bg-warning-500' : 'bg-success-500'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {alert.title}
                    </p>
                    <p className="text-xs text-gray-500">
                      {alert.machine?.machineId} • {alert.severity.toUpperCase()}
                    </p>
                  </div>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getSeverityColor(alert.severity)}`}>
                    {alert.severity}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500">No recent alerts</p>
            )}
          </div>
        </div>

        {/* Recent Machines */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
            <Link
              to="/machines"
              className="text-sm text-primary-600 hover:text-primary-500"
            >
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {machinesLoading ? (
              <div className="flex items-center justify-center py-4">
                <div className="loading-spinner"></div>
              </div>
            ) : recentMachines.length > 0 ? (
              recentMachines.map((machine) => (
                <div key={machine._id} className="flex items-center space-x-3">
                  {getStatusIcon(machine.status)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {machine.machineId}
                    </p>
                    <p className="text-xs text-gray-500">
                      {machine.type} • {machine.currentLocation.district}
                    </p>
                  </div>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(machine.status)}`}>
                    {machine.status.replace('_', ' ')}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500">No recent activity</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;


