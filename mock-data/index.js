const axios = require('axios');
const io = require('socket.io-client');
const { faker } = require('@faker-js/faker');
const moment = require('moment');

// Configuration
const CONFIG = {
  API_BASE_URL: process.env.API_BASE_URL || 'http://localhost:5000/api',
  WS_URL: process.env.WS_URL || 'http://localhost:5000',
  MACHINE_COUNT: parseInt(process.env.MACHINE_COUNT) || 75,
  UPDATE_INTERVAL: parseInt(process.env.UPDATE_INTERVAL) || 5000,
  SIMULATION_SPEED: parseFloat(process.env.SIMULATION_SPEED) || 1.0,
};

// Punjab and Haryana coordinates (approximate boundaries)
const PUNJAB_COORDINATES = {
  minLat: 29.5,
  maxLat: 32.5,
  minLng: 73.5,
  maxLng: 77.0,
};

const HARYANA_COORDINATES = {
  minLat: 28.0,
  maxLat: 30.5,
  minLng: 74.5,
  maxLng: 77.5,
};

// Machine types and their characteristics
const MACHINE_TYPES = [
  { type: 'Super_SMS', capacity: '8-12 feet', powerRating: '45-75 HP' },
  { type: 'Happy_Seeder', capacity: '6-9 feet', powerRating: '35-55 HP' },
  { type: 'Baler', capacity: '4-6 feet', powerRating: '25-45 HP' },
  { type: 'Straw_Chopper', capacity: '6-8 feet', powerRating: '30-50 HP' },
  { type: 'Rotavator', capacity: '5-7 feet', powerRating: '35-60 HP' },
  { type: 'Zero_Till_Drill', capacity: '8-12 feet', powerRating: '40-70 HP' },
];

const DISTRICTS = [
  // Punjab
  'Amritsar', 'Barnala', 'Bathinda', 'Faridkot', 'Fatehgarh Sahib',
  'Firozpur', 'Gurdaspur', 'Hoshiarpur', 'Jalandhar', 'Kapurthala',
  'Ludhiana', 'Mansa', 'Moga', 'Muktsar', 'Patiala', 'Rupnagar',
  'Sangrur', 'SAS Nagar', 'Tarn Taran',
  // Haryana
  'Ambala', 'Bhiwani', 'Charkhi Dadri', 'Faridabad', 'Fatehabad',
  'Gurugram', 'Hisar', 'Jhajjar', 'Jind', 'Kaithal', 'Karnal',
  'Kurukshetra', 'Mahendragarh', 'Nuh', 'Palwal', 'Panchkula',
  'Panipat', 'Rewari', 'Rohtak', 'Sirsa', 'Sonipat', 'Yamunanagar'
];

const STATES = ['Punjab', 'Haryana'];

// Initialize WebSocket connection
let socket = null;

// Machine data storage
let machines = [];
let chcs = [];

// Initialize simulation
async function initializeSimulation() {
  console.log('🚀 Starting CRM Machine Tracking Simulation...');
  console.log(`📊 Simulating ${CONFIG.MACHINE_COUNT} machines`);
  console.log(`⏱️  Update interval: ${CONFIG.UPDATE_INTERVAL}ms`);
  
  try {
    // Connect to WebSocket
    await connectWebSocket();
    
    // Create CHCs first
    await createCHCs();
    
    // Create machines
    await createMachines();
    
    // Start simulation
    startSimulation();
    
    console.log('✅ Simulation started successfully!');
  } catch (error) {
    console.error('❌ Failed to initialize simulation:', error.message);
    process.exit(1);
  }
}

// Connect to WebSocket server
async function connectWebSocket() {
  return new Promise((resolve, reject) => {
    socket = io(CONFIG.WS_URL, {
      transports: ['websocket', 'polling'],
      timeout: 10000,
    });

    socket.on('connect', () => {
      console.log('🔌 Connected to WebSocket server');
      resolve();
    });

    socket.on('connect_error', (error) => {
      console.error('🔌 WebSocket connection error:', error.message);
      reject(error);
    });

    socket.on('disconnect', (reason) => {
      console.log('🔌 Disconnected from WebSocket server:', reason);
    });
  });
}

// Create Custom Hiring Centres
async function createCHCs() {
  console.log('🏢 Creating Custom Hiring Centres...');
  
  const chcCount = Math.ceil(CONFIG.MACHINE_COUNT / 5); // 5 machines per CHC on average
  
  for (let i = 0; i < chcCount; i++) {
      const district = faker.helpers.arrayElement(DISTRICTS);
    const state = district.includes('Punjab') ? 'Punjab' : 'Haryana';
    
    const coordinates = getRandomCoordinates(state);
    
    const chc = {
      chcId: `CHC${String(i + 1).padStart(3, '0')}`,
      name: `${district} Custom Hiring Centre`,
      contactPerson: {
        name: faker.person.fullName(),
        phone: faker.phone.number('6########'),
        email: faker.internet.email(),
      },
      location: {
        address: faker.address.streetAddress(),
        latitude: coordinates.lat,
        longitude: coordinates.lng,
        district,
        state,
        pincode: faker.address.zipCode('######'),
      },
      capacity: {
        totalMachines: 0,
        availableMachines: 0,
        activeMachines: 0,
        maintenanceMachines: 0,
      },
      services: [
        {
          type: 'Crop_Residue_Management',
          rate: faker.number.int({ min: 500, max: 1500 }),
          unit: 'per_acre',
        },
        {
          type: 'Land_Preparation',
          rate: faker.number.int({ min: 300, max: 800 }),
          unit: 'per_acre',
        },
      ],
      operatingHours: {
        start: '06:00',
        end: '18:00',
        workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      },
      performance: {
        totalBookings: faker.number.int({ min: 50, max: 200 }),
        completedBookings: faker.number.int({ min: 40, max: 180 }),
        averageRating: faker.number.float({ min: 3.0, max: 5.0, fractionDigits: 1 }),
        totalRevenue: faker.number.int({ min: 50000, max: 200000 }),
      },
      status: 'active',
      isActive: true,
      establishedDate: faker.date.past(5),
      nextInspection: faker.date.future(0.5),
    };

    chcs.push(chc);
  }
  
  console.log(`✅ Created ${chcs.length} Custom Hiring Centres`);
}

// Create machines
async function createMachines() {
  console.log('🚜 Creating machines...');
  
  for (let i = 0; i < CONFIG.MACHINE_COUNT; i++) {
    const machineType = faker.helpers.arrayElement(MACHINE_TYPES);
    const chc = faker.helpers.arrayElement(chcs);
    const district = chc.location.district;
    const state = chc.location.state;
    const coordinates = getRandomCoordinates(state);
    
    const machine = {
      machineId: `CRM${String(i + 1).padStart(4, '0')}`,
      type: machineType.type,
      model: `${machineType.type} Model ${faker.number.int({ min: 100, max: 999 })}`,
      manufacturer: faker.helpers.arrayElement(['John Deere', 'Mahindra', 'Sonalika', 'New Holland', 'Case IH']),
      yearOfManufacture: faker.number.int({ min: 2018, max: 2024 }),
      capacity: machineType.capacity,
      status: faker.helpers.arrayElement(['active', 'idle', 'maintenance_required', 'offline']),
      currentLocation: {
        latitude: coordinates.lat,
        longitude: coordinates.lng,
        address: faker.address.streetAddress(),
        district,
        state,
        lastUpdated: new Date(),
      },
      assignedCHC: chc._id || `chc_${i % chcs.length}`,
      operator: {
        name: faker.person.fullName(),
        phone: faker.phone.number('6########'),
        licenseNumber: faker.string.alphanumeric(10).toUpperCase(),
      },
      specifications: {
        engineHours: faker.number.int({ min: 100, max: 2000 }),
        fuelCapacity: faker.number.int({ min: 50, max: 200 }),
        currentFuelLevel: faker.number.int({ min: 10, max: 100 }),
        powerRating: machineType.powerRating,
      },
      maintenance: {
        lastServiceDate: faker.date.past(1),
        nextServiceDue: faker.date.future(0.2),
        serviceInterval: faker.number.int({ min: 30, max: 90 }),
        totalServiceCount: faker.number.int({ min: 1, max: 10 }),
      },
      utilization: {
        totalOperatingHours: faker.number.int({ min: 50, max: 500 }),
        todayOperatingHours: faker.number.int({ min: 0, max: 8 }),
        thisWeekOperatingHours: faker.number.int({ min: 0, max: 40 }),
        thisMonthOperatingHours: faker.number.int({ min: 0, max: 160 }),
        utilizationPercentage: faker.number.int({ min: 0, max: 100 }),
      },
      isActive: true,
      lastSeen: new Date(),
      notes: faker.datatype.boolean() ? faker.lorem.sentence() : undefined,
    };

    machines.push(machine);
  }
  
  console.log(`✅ Created ${machines.length} machines`);
}

// Get random coordinates within state boundaries
function getRandomCoordinates(state) {
  const bounds = state === 'Punjab' ? PUNJAB_COORDINATES : HARYANA_COORDINATES;
  
  return {
    lat: faker.number.int({ 
      min: bounds.minLat * 100, 
      max: bounds.maxLat * 100 
    }) / 100,
    lng: faker.number.int({ 
      min: bounds.minLng * 100, 
      max: bounds.maxLng * 100 
    }) / 100,
  };
}

// Start the simulation
function startSimulation() {
  console.log('🔄 Starting real-time simulation...');
  
  setInterval(() => {
    updateMachines();
  }, CONFIG.UPDATE_INTERVAL);
}

// Update machine statuses and locations
function updateMachines() {
  const updateCount = Math.floor(CONFIG.MACHINE_COUNT * 0.1); // Update 10% of machines each cycle
  const machinesToUpdate = faker.helpers.arrayElements(machines, updateCount);
  
  machinesToUpdate.forEach(machine => {
    // Randomly change status (with weighted probabilities)
    const statusWeights = {
      active: 0.4,
      idle: 0.3,
      maintenance_required: 0.1,
      offline: 0.2,
    };
    
    const newStatus = getWeightedRandomStatus(statusWeights);
    machine.status = newStatus;
    
    // Update location (small random movement)
    if (newStatus === 'active') {
      const latOffset = (faker.number.int({ min: -10, max: 10 }) / 10000) * CONFIG.SIMULATION_SPEED;
      const lngOffset = (faker.number.int({ min: -10, max: 10 }) / 10000) * CONFIG.SIMULATION_SPEED;
      
      machine.currentLocation.latitude += latOffset;
      machine.currentLocation.longitude += lngOffset;
      machine.currentLocation.lastUpdated = new Date();
    }
    
    // Update utilization
    if (newStatus === 'active') {
      machine.utilization.todayOperatingHours += 0.1 * CONFIG.SIMULATION_SPEED;
      machine.utilization.thisWeekOperatingHours += 0.1 * CONFIG.SIMULATION_SPEED;
      machine.utilization.thisMonthOperatingHours += 0.1 * CONFIG.SIMULATION_SPEED;
      machine.utilization.utilizationPercentage = Math.min(
        (machine.utilization.thisMonthOperatingHours / 160) * 100,
        100
      );
    }
    
    // Update last seen
    machine.lastSeen = new Date();
    
    // Emit real-time updates
    if (socket && socket.connected) {
      socket.emit('machine-status-update', {
        machineId: machine.machineId,
        status: machine.status,
        location: machine.currentLocation,
        timestamp: new Date().toISOString(),
      });
      
      if (machine.status === 'active') {
        socket.emit('location-update', {
          machineId: machine.machineId,
          location: {
            latitude: machine.currentLocation.latitude,
            longitude: machine.currentLocation.longitude,
            address: machine.currentLocation.address,
            timestamp: new Date().toISOString(),
          },
        });
      }
    }
  });
  
  // Generate occasional alerts
  if (Math.random() < 0.1) { // 10% chance per update cycle
    generateRandomAlert();
  }
}

// Get weighted random status
function getWeightedRandomStatus(weights) {
  const random = Math.random();
  let cumulative = 0;
  
  for (const [status, weight] of Object.entries(weights)) {
    cumulative += weight;
    if (random <= cumulative) {
      return status;
    }
  }
  
  return 'idle';
}

// Generate random alerts
function generateRandomAlert() {
  const machine = faker.helpers.arrayElement(machines);
  const alertTypes = [
    'machine_offline',
    'maintenance_due',
    'underutilized_machine',
    'fuel_low',
    'idle_too_long',
  ];
  
  const alertType = faker.helpers.arrayElement(alertTypes);
  const severity = faker.helpers.arrayElement(['low', 'medium', 'high', 'critical']);
  
  const alert = {
    alertId: `ALT${Date.now()}${Math.random().toString(36).substr(2, 5)}`.toUpperCase(),
    type: alertType,
    severity,
    status: 'active',
    title: getAlertTitle(alertType, machine.machineId),
    description: getAlertDescription(alertType, machine),
    machine: {
      _id: machine.machineId,
      machineId: machine.machineId,
      type: machine.type,
      status: machine.status,
      currentLocation: machine.currentLocation,
    },
    data: {
      machineId: machine.machineId,
      machineType: machine.type,
      operatorName: machine.operator.name,
      operatorPhone: machine.operator.phone,
      lastSeen: machine.lastSeen,
      utilizationPercentage: machine.utilization.utilizationPercentage,
    },
    priority: severity === 'critical' ? 4 : severity === 'high' ? 3 : severity === 'medium' ? 2 : 1,
    isActive: true,
    createdAt: new Date().toISOString(),
  };
  
  if (socket && socket.connected) {
    socket.emit('alert-created', alert);
  }
  
  console.log(`🚨 Generated alert: ${alert.title} (${alert.severity})`);
}

// Get alert title based on type
function getAlertTitle(type, machineId) {
  const titles = {
    machine_offline: `Machine ${machineId} is offline`,
    maintenance_due: `Maintenance due for ${machineId}`,
    underutilized_machine: `Machine ${machineId} is underutilized`,
    fuel_low: `Low fuel level in ${machineId}`,
    idle_too_long: `Machine ${machineId} has been idle for too long`,
  };
  
  return titles[type] || `Alert for ${machineId}`;
}

// Get alert description based on type
function getAlertDescription(type, machine) {
  const descriptions = {
    machine_offline: `Machine ${machine.machineId} has not been seen for more than 2 hours. Last seen at ${machine.currentLocation.address}.`,
    maintenance_due: `Machine ${machine.machineId} requires maintenance. Next service due: ${machine.maintenance.nextServiceDue}.`,
    underutilized_machine: `Machine ${machine.machineId} has low utilization (${machine.utilization.utilizationPercentage}%). Consider reassignment.`,
    fuel_low: `Machine ${machine.machineId} has low fuel level (${machine.specifications.currentFuelLevel}%). Please refuel.`,
    idle_too_long: `Machine ${machine.machineId} has been idle for an extended period. Check if it needs attention.`,
  };
  
  return descriptions[type] || `Alert generated for machine ${machine.machineId}`;
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down simulation...');
  if (socket) {
    socket.disconnect();
  }
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Shutting down simulation...');
  if (socket) {
    socket.disconnect();
  }
  process.exit(0);
});

// Start the simulation
initializeSimulation().catch(error => {
  console.error('❌ Simulation failed:', error);
  process.exit(1);
});
