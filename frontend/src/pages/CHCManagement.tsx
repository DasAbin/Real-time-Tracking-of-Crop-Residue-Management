import React from 'react';
import { useQuery } from 'react-query';
import { chcAPI } from '../services/api';

const CHCManagement: React.FC = () => {
  const { data, isLoading } = useQuery(
    'chcs',
    () => chcAPI.getAll().then(res => res.data),
    { refetchInterval: 30000 }
  );

  const chcs = data?.chcs || [];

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
        <h1 className="text-2xl font-bold text-gray-900">CHC Management</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage Custom Hiring Centres and their assigned machines
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {chcs.map((chc) => (
          <div key={chc._id} className="card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{chc.name}</h3>
                <p className="text-sm text-gray-500">{chc.chcId}</p>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                chc.status === 'active' ? 'bg-success-100 text-success-800' : 'bg-gray-100 text-gray-800'
              }`}>
                {chc.status}
              </span>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Location:</span>
                <span className="font-medium">{chc.location.district}, {chc.location.state}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Contact:</span>
                <span className="font-medium">{chc.contactPerson.name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Machines:</span>
                <span className="font-medium">{chc.capacity.totalMachines}</span>
              </div>
            </div>

            <div className="flex space-x-2">
              <button className="flex-1 btn-primary">View Details</button>
              <button className="btn-secondary">Edit</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CHCManagement;


