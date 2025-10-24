import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from 'react-query';
import { machinesAPI } from '../services/api';

const MachineDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  
  const { data: machineData, isLoading } = useQuery(
    ['machine', id],
    () => machinesAPI.getById(id!).then(res => res.data),
    { enabled: !!id }
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  const machine = machineData?.machine;

  if (!machine) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Machine not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{machine.machineId}</h1>
        <p className="mt-1 text-sm text-gray-500">{machine.type} • {machine.model}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Machine Information</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-500">Machine ID:</span>
              <span className="font-medium">{machine.machineId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Type:</span>
              <span className="font-medium">{machine.type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Model:</span>
              <span className="font-medium">{machine.model}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Manufacturer:</span>
              <span className="font-medium">{machine.manufacturer}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Year:</span>
              <span className="font-medium">{machine.yearOfManufacture}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Capacity:</span>
              <span className="font-medium">{machine.capacity}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Current Status</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-500">Status:</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                machine.status === 'active' ? 'bg-success-100 text-success-800' :
                machine.status === 'idle' ? 'bg-warning-100 text-warning-800' :
                'bg-danger-100 text-danger-800'
              }`}>
                {machine.status.replace('_', ' ')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Location:</span>
              <span className="font-medium">{machine.currentLocation.district}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Last Seen:</span>
              <span className="font-medium">{new Date(machine.lastSeen).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Utilization:</span>
              <span className="font-medium">{machine.utilization.utilizationPercentage}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MachineDetails;


