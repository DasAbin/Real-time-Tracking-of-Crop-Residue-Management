import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import { Icon, LatLng } from 'leaflet';
import { 
  CogIcon, 
  MapPinIcon, 
  ClockIcon, 
  CheckCircleIcon,
  ExclamationTriangleIcon,
  WrenchScrewdriverIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';
import { useQuery } from 'react-query';
import { locationsAPI } from '../services/api';
import { Machine } from '../types';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in react-leaflet
delete (Icon.Default.prototype as any)._getIconUrl;
Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

// Custom machine marker icons
const createMachineIcon = (status: string) => {
  const getColor = (status: string) => {
    switch (status) {
      case 'active': return '#22c55e';
      case 'idle': return '#f59e0b';
      case 'maintenance_required':
      case 'repair': return '#ef4444';
      case 'offline': return '#6b7280';
      default: return '#6b7280';
    }
  };

  return new Icon({
    iconUrl: `data:image/svg+xml;base64,${btoa(`
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="10" fill="${getColor(status)}" stroke="white" stroke-width="2"/>
        <path d="M8 12h8M12 8v8" stroke="white" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `)}`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12],
  });
};

// Machine marker component
const MachineMarker: React.FC<{ machine: Machine }> = ({ machine }) => {
  const icon = createMachineIcon(machine.status);
  
  return (
    <Marker
      position={[machine.currentLocation.latitude, machine.currentLocation.longitude]}
      icon={icon}
    >
      <Popup>
        <div className="p-2 min-w-[250px]">
          <div className="flex items-center space-x-2 mb-2">
            {getStatusIcon(machine.status)}
            <span className="font-semibold text-gray-900">{machine.machineId}</span>
          </div>
          
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Type:</span>
              <span className="font-medium">{machine.type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Status:</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusClass(machine.status)}`}>
                {machine.status.replace('_', ' ')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Operator:</span>
              <span className="font-medium">{machine.operator.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Utilization:</span>
              <span className="font-medium">{machine.utilization.utilizationPercentage}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Location:</span>
              <span className="font-medium">{machine.currentLocation.district}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Last Seen:</span>
              <span className="font-medium text-xs">
                {new Date(machine.lastSeen).toLocaleTimeString()}
              </span>
            </div>
          </div>
          
          <div className="mt-3 pt-2 border-t border-gray-200">
            <div className="flex space-x-2">
              <button className="flex-1 bg-primary-600 text-white text-xs py-1 px-2 rounded hover:bg-primary-700 transition-colors">
                View Details
              </button>
              <button className="flex-1 bg-gray-200 text-gray-700 text-xs py-1 px-2 rounded hover:bg-gray-300 transition-colors">
                Track
              </button>
            </div>
          </div>
        </div>
      </Popup>
    </Marker>
  );
};

// Map events handler
const MapEvents: React.FC<{ onMapClick: (lat: number, lng: number) => void }> = ({ onMapClick }) => {
  useMapEvents({
    click: (e) => {
      const { lat, lng } = e.latlng;
      onMapClick(lat, lng);
    },
  });
  return null;
};

const MapView: React.FC = () => {
  const [selectedMachine, setSelectedMachine] = useState<Machine | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([30.7333, 76.7794]); // Punjab/Haryana center
  const [zoom, setZoom] = useState(8);
  const [filters, setFilters] = useState({
    status: '',
    type: '',
    district: '',
  });

  // Fetch machine locations
  const { data: machinesData, isLoading, refetch } = useQuery(
    ['machine-locations', filters],
    () => locationsAPI.getMachines(filters).then(res => res.data),
    { refetchInterval: 10000 }
  );

  const machines: Machine[] = machinesData?.machines || [];

  // Listen for real-time updates
  useEffect(() => {
    const handleMachineUpdate = (event: CustomEvent) => {
      console.log('Machine update received:', event.detail);
      refetch();
    };

    const handleLocationUpdate = (event: CustomEvent) => {
      console.log('Location update received:', event.detail);
      refetch();
    };

    window.addEventListener('machine-update', handleMachineUpdate as EventListener);
    window.addEventListener('location-update', handleLocationUpdate as EventListener);

    return () => {
      window.removeEventListener('machine-update', handleMachineUpdate as EventListener);
      window.removeEventListener('location-update', handleLocationUpdate as EventListener);
    };
  }, [refetch]);

  const handleMapClick = (lat: number, lng: number) => {
    console.log('Map clicked at:', lat, lng);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircleIcon className="h-4 w-4 text-success-500" />;
      case 'idle':
        return <ClockIcon className="h-4 w-4 text-warning-500" />;
      case 'maintenance_required':
      case 'repair':
        return <WrenchScrewdriverIcon className="h-4 w-4 text-danger-500" />;
      case 'offline':
        return <XCircleIcon className="h-4 w-4 text-gray-500" />;
      default:
        return <CogIcon className="h-4 w-4 text-gray-500" />;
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

  const getStatusCounts = () => {
    const counts = {
      active: 0,
      idle: 0,
      maintenance: 0,
      offline: 0,
    };

    machines.forEach(machine => {
      switch (machine.status) {
        case 'active':
          counts.active++;
          break;
        case 'idle':
          counts.idle++;
          break;
        case 'maintenance_required':
        case 'repair':
          counts.maintenance++;
          break;
        case 'offline':
          counts.offline++;
          break;
      }
    });

    return counts;
  };

  const statusCounts = getStatusCounts();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Live Machine Tracking</h1>
        <p className="mt-1 text-sm text-gray-500">
          Real-time GPS tracking of CRM machines across Punjab and Haryana
        </p>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="card">
          <div className="flex items-center">
            <CheckCircleIcon className="h-8 w-8 text-success-600" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Active</p>
              <p className="text-2xl font-bold text-gray-900">{statusCounts.active}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <ClockIcon className="h-8 w-8 text-warning-600" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Idle</p>
              <p className="text-2xl font-bold text-gray-900">{statusCounts.idle}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <WrenchScrewdriverIcon className="h-8 w-8 text-danger-600" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Maintenance</p>
              <p className="text-2xl font-bold text-gray-900">{statusCounts.maintenance}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <XCircleIcon className="h-8 w-8 text-gray-600" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Offline</p>
              <p className="text-2xl font-bold text-gray-900">{statusCounts.offline}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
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
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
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
              onChange={(e) => setFilters({ ...filters, district: e.target.value })}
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

          <div className="flex items-end">
            <button
              onClick={() => setFilters({ status: '', type: '', district: '' })}
              className="btn-secondary"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Map */}
      <div className="card p-0 overflow-hidden">
        <div className="h-96 w-full">
          <MapContainer
            center={mapCenter}
            zoom={zoom}
            style={{ height: '100%', width: '100%' }}
            className="z-0"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            <MapEvents onMapClick={handleMapClick} />
            
            {machines.map((machine) => (
              <MachineMarker key={machine._id} machine={machine} />
            ))}
          </MapContainer>
        </div>
      </div>

      {/* Machine List */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Machine Locations ({machines.length})</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Machine
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Operator
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Utilization
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Seen
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {machines.slice(0, 10).map((machine) => (
                <tr key={machine._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {getStatusIcon(machine.status)}
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">{machine.machineId}</div>
                        <div className="text-sm text-gray-500">{machine.type}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusClass(machine.status)}`}>
                      {machine.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{machine.currentLocation.district}</div>
                    <div className="text-sm text-gray-500">{machine.currentLocation.state}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {machine.operator.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{machine.utilization.utilizationPercentage}%</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(machine.lastSeen).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MapView;


