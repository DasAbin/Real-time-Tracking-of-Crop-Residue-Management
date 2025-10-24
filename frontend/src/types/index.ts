// User types
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'chc_manager' | 'field_officer';
  department?: string;
  assignedCHC?: string;
  district?: string;
  state?: string;
  phone: string;
  isActive: boolean;
  lastLogin?: string;
  profileImage?: string;
}

// Machine types
export interface Machine {
  _id: string;
  machineId: string;
  type: 'Super_SMS' | 'Happy_Seeder' | 'Baler' | 'Straw_Chopper' | 'Rotavator' | 'Zero_Till_Drill';
  model: string;
  manufacturer: string;
  yearOfManufacture: number;
  capacity: string;
  status: 'active' | 'idle' | 'maintenance_required' | 'offline' | 'repair';
  currentLocation: {
    latitude: number;
    longitude: number;
    address?: string;
    district: string;
    state: string;
    lastUpdated: string;
  };
  assignedCHC: {
    _id: string;
    chcId: string;
    name: string;
    contactPerson: {
      name: string;
      phone: string;
      email: string;
    };
    location: {
      address: string;
      latitude: number;
      longitude: number;
      district: string;
      state: string;
      pincode: string;
    };
  };
  operator: {
    name: string;
    phone: string;
    licenseNumber?: string;
  };
  specifications: {
    engineHours: number;
    fuelCapacity: number;
    currentFuelLevel: number;
    powerRating: string;
  };
  maintenance: {
    lastServiceDate?: string;
    nextServiceDue: string;
    serviceInterval: number;
    totalServiceCount: number;
  };
  utilization: {
    totalOperatingHours: number;
    todayOperatingHours: number;
    thisWeekOperatingHours: number;
    thisMonthOperatingHours: number;
    utilizationPercentage: number;
  };
  isActive: boolean;
  lastSeen: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Custom Hiring Centre types
export interface CustomHiringCentre {
  _id: string;
  chcId: string;
  name: string;
  contactPerson: {
    name: string;
    phone: string;
    email: string;
  };
  location: {
    address: string;
    latitude: number;
    longitude: number;
    district: string;
    state: string;
    pincode: string;
  };
  capacity: {
    totalMachines: number;
    availableMachines: number;
    activeMachines: number;
    maintenanceMachines: number;
  };
  services: Array<{
    type: string;
    rate: number;
    unit: string;
  }>;
  operatingHours: {
    start: string;
    end: string;
    workingDays: string[];
  };
  performance: {
    totalBookings: number;
    completedBookings: number;
    averageRating: number;
    totalRevenue: number;
  };
  status: 'active' | 'inactive' | 'suspended' | 'under_maintenance';
  isActive: boolean;
  establishedDate: string;
  lastInspection?: string;
  nextInspection: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Usage Log types
export interface UsageLog {
  _id: string;
  machine: string;
  chc: string;
  sessionId: string;
  startTime: string;
  endTime?: string;
  duration: number;
  status: 'active' | 'completed' | 'interrupted' | 'cancelled';
  location: {
    start: {
      latitude: number;
      longitude: number;
      address?: string;
      timestamp: string;
    };
    end?: {
      latitude: number;
      longitude: number;
      address?: string;
      timestamp: string;
    };
    waypoints: Array<{
      latitude: number;
      longitude: number;
      timestamp: string;
      speed?: number;
      fuelLevel?: number;
    }>;
  };
  operational: {
    engineHours: {
      start: number;
      end?: number;
      total: number;
    };
    fuelConsumption: {
      start: number;
      end?: number;
      consumed: number;
    };
    averageSpeed: number;
    maxSpeed: number;
    distanceTraveled: number;
  };
  workDetails: {
    workType: string;
    areaCovered: number;
    unit: string;
    cropType?: string;
    soilType?: string;
    weatherConditions: string;
  };
  performance: {
    efficiency: number;
    quality: string;
    issues: Array<{
      type: string;
      description: string;
      severity: string;
      timestamp: string;
      resolved: boolean;
    }>;
  };
  operator: {
    name: string;
    phone: string;
  };
  customer: {
    name: string;
    phone: string;
    address: string;
  };
  billing: {
    rate: number;
    unit: string;
    totalAmount: number;
    paid: boolean;
    paymentDate?: string;
  };
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Alert types
export interface Alert {
  _id: string;
  alertId: string;
  type: 'machine_offline' | 'maintenance_due' | 'underutilized_machine' | 'fuel_low' | 'idle_too_long' | 'location_anomaly' | 'performance_issue' | 'system_error' | 'booking_conflict' | 'weather_alert';
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'acknowledged' | 'resolved' | 'dismissed';
  title: string;
  description: string;
  machine?: {
    _id: string;
    machineId: string;
    type: string;
    status: string;
    currentLocation: {
      latitude: number;
      longitude: number;
      district: string;
      state: string;
    };
  };
  chc?: {
    _id: string;
    chcId: string;
    name: string;
    location: {
      address: string;
      district: string;
      state: string;
    };
  };
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
    district?: string;
    state?: string;
  };
  data: Record<string, any>;
  priority: number;
  assignedTo?: string;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  resolvedBy?: string;
  resolvedAt?: string;
  resolution?: string;
  escalation: {
    level: number;
    escalatedAt?: string;
    escalatedTo?: string;
    escalationReason?: string;
  };
  notifications: Array<{
    type: string;
    recipient: string;
    sentAt: string;
    status: string;
    response?: string;
  }>;
  tags: string[];
  isActive: boolean;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

// API Response types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
  pagination?: {
    current: number;
    pages: number;
    total: number;
  };
}

// Dashboard types
export interface DashboardStats {
  overview: {
    totalMachines: number;
    activeMachines: number;
    idleMachines: number;
    maintenanceMachines: number;
    offlineMachines: number;
    underutilizedMachines: number;
  };
  utilization: {
    avgUtilization: number;
    maxUtilization: number;
    minUtilization: number;
  };
}

// Map types
export interface MapMarker {
  id: string;
  position: [number, number];
  type: string;
  status: string;
  data: Machine;
}

// Chart data types
export interface ChartData {
  name: string;
  value: number;
  color?: string;
}

export interface TimeSeriesData {
  date: string;
  value: number;
  label?: string;
}

// Filter types
export interface MachineFilters {
  status?: string;
  type?: string;
  district?: string;
  state?: string;
  chc?: string;
  search?: string;
}

export interface AlertFilters {
  status?: string;
  severity?: string;
  type?: string;
}

// Form types
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  name: string;
  email: string;
  password: string;
  role: string;
  department?: string;
  assignedCHC?: string;
  district?: string;
  state?: string;
  phone: string;
}

// WebSocket event types
export interface WebSocketEvents {
  'machine-update': {
    machineId: string;
    status: string;
    location: {
      latitude: number;
      longitude: number;
      address?: string;
    };
    timestamp: string;
  };
  'location-update': {
    machineId: string;
    location: {
      latitude: number;
      longitude: number;
      address?: string;
      timestamp: string;
    };
  };
  'alert-created': Alert;
  'alert-updated': Alert;
}


