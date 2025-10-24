import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import {
  CogIcon,
  CheckCircleIcon,
  ClockIcon,
  WrenchScrewdriverIcon,
  XCircleIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  PlusIcon
} from '@heroicons/react/24/outline';
import { machinesAPI } from '../services/api';
import { Machine } from '../types';

const Machines: React.FC = () => {
  const [filters, setFilters] = useState({
    status: '',
    type: '',
    district: '',
    search: '',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('lastSeen');
  const [sortOrder, setSortOrder] = useState('desc');

  const { data, isLoading, error } = useQuery(
    ['machines', filters, currentPage, sortBy, sortOrder],
    () => machinesAPI.getAll({
      ...filters,
      page: currentPage,
      limit: 20,
      sortBy,
      sortOrder,
    }).then(res => res.data),
    { refetchInterval: 30000 }
  );

  const machines: Machine[] = data?.machines || [];
  const pagination = data?.pagination;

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

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-success-100 text-success-800 border-success-200';
      case 'idle':
        return 'bg-warning-100 text-warning-800 border-warning-200';
      case 'maintenance_required':
      case 'repair':
        return 'bg-danger-100 text-danger-800 border-danger-200';
      case 'offline':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters({ ...filters, [key]: value });
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters({ status: '', type: '', district: '', search: '' });
    setCurrentPage(1);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Failed to load machines. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Machines</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage and monitor CRM machines across the region
          </p>
        </div>
        <button className="btn-primary">
          <PlusIcon className="h-5 w-5 mr-2" />
          Add Machine
        </button>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-64">
            <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="input-field pl-10"
                placeholder="Search by machine ID, model, or operator..."
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="input-field"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="idle">Idle</option>
              <option value="maintenance_required">Maintenance Required</option>
              <option value="offline">Offline</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
            <select
              value={filters.type}
              onChange={(e) => handleFilterChange('type', e.target.value)}
              className="input-field"
            >
              <option value="">All Types</option>
              <option value="Super_SMS">Super SMS</option>
              <option value="Happy_Seeder">Happy Seeder</option>
              <option value="Baler">Baler</option>
              <option value="Straw_Chopper">Straw Chopper</option>
              <option value="Rotavator">Rotavator</option>
              <option value="Zero_Till_Drill">Zero Till Drill</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">District</label>
            <select
              value={filters.district}
              onChange={(e) => handleFilterChange('district', e.target.value)}
              className="input-field"
            >
              <option value="">All Districts</option>
              <option value="Ludhiana">Ludhiana</option>
              <option value="Amritsar">Amritsar</option>
              <option value="Jalandhar">Jalandhar</option>
              <option value="Patiala">Patiala</option>
              <option value="Bathinda">Bathinda</option>
              <option value="Hisar">Hisar</option>
              <option value="Karnal">Karnal</option>
              <option value="Rohtak">Rohtak</option>
            </select>
          </div>

          <div className="flex items-end space-x-2">
            <button
              onClick={clearFilters}
              className="btn-secondary"
            >
              <FunnelIcon className="h-4 w-4 mr-2" />
              Clear
            </button>
          </div>
        </div>
      </div>

      {/* Sort Options */}
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <label className="text-sm font-medium text-gray-700">Sort by:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input-field"
          >
            <option value="lastSeen">Last Seen</option>
            <option value="machineId">Machine ID</option>
            <option value="status">Status</option>
            <option value="utilizationPercentage">Utilization</option>
            <option value="createdAt">Created Date</option>
          </select>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="input-field"
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </div>
        <div className="text-sm text-gray-500">
          Showing {machines.length} of {pagination?.total || 0} machines
        </div>
      </div>

      {/* Machines Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {machines.map((machine) => (
          <div key={machine._id} className="card hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                {getStatusIcon(machine.status)}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{machine.machineId}</h3>
                  <p className="text-sm text-gray-500">{machine.type}</p>
                </div>
              </div>
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusClass(machine.status)}`}>
                {machine.status.replace('_', ' ')}
              </span>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Operator:</span>
                <span className="font-medium">{machine.operator.name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Location:</span>
                <span className="font-medium">{machine.currentLocation.district}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Utilization:</span>
                <span className="font-medium">{machine.utilization.utilizationPercentage}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Fuel Level:</span>
                <span className="font-medium">{machine.specifications.currentFuelLevel}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Last Seen:</span>
                <span className="font-medium text-xs">
                  {new Date(machine.lastSeen).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="flex space-x-2">
              <Link
                to={`/machines/${machine._id}`}
                className="flex-1 btn-primary text-center"
              >
                View Details
              </Link>
              <button className="btn-secondary">
                <CogIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-500">
            Page {pagination.current} of {pagination.pages}
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === pagination.pages}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {machines.length === 0 && (
        <div className="text-center py-12">
          <CogIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No machines found</h3>
          <p className="mt-1 text-sm text-gray-500">
            Try adjusting your filters or search criteria.
          </p>
        </div>
      )}
    </div>
  );
};

export default Machines;


