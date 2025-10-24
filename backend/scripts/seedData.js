const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('../models/User');
const Machine = require('../models/Machine');
const CustomHiringCentre = require('../models/CustomHiringCentre');
const Alert = require('../models/Alert');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/crm_tracking', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const seedData = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Machine.deleteMany({});
    await CustomHiringCentre.deleteMany({});
    await Alert.deleteMany({});

    console.log('🗑️  Cleared existing data');

    // Create admin user
    const adminUser = new User({
      name: 'System Administrator',
      email: 'admin@agriculture.gov.in',
      password: 'admin123',
      role: 'admin',
      department: 'DA&FW',
      phone: '9876543210',
    });
    await adminUser.save();
    console.log('👤 Created admin user');

    // Create CHC Manager
    const chcManager = new User({
      name: 'CHC Manager',
      email: 'chc@example.com',
      password: 'chc123',
      role: 'chc_manager',
      phone: '9876543211',
    });
    await chcManager.save();
    console.log('👤 Created CHC manager user');

    // Create Field Officer
    const fieldOfficer = new User({
      name: 'Field Officer',
      email: 'field@example.com',
      password: 'field123',
      role: 'field_officer',
      district: 'Ludhiana',
      state: 'Punjab',
      phone: '9876543212',
    });
    await fieldOfficer.save();
    console.log('👤 Created field officer user');

    // Create Custom Hiring Centres
    const chcs = [];
    const chcCount = 15;

    for (let i = 0; i < chcCount; i++) {
      const districts = [
        'Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda',
        'Hisar', 'Karnal', 'Rohtak', 'Gurugram', 'Faridabad'
      ];
      
      const district = districts[i % districts.length];
      const state = ['Punjab', 'Haryana'][Math.floor(i / 5)];

      const chc = new CustomHiringCentre({
        chcId: `CHC${String(i + 1).padStart(3, '0')}`,
        name: `${district} Custom Hiring Centre`,
        contactPerson: {
          name: `CHC Manager ${i + 1}`,
          phone: `9876543${String(i + 100).padStart(3, '0')}`,
          email: `chc${i + 1}@example.com`,
        },
        location: {
          address: `${district} Main Road, ${district}`,
          latitude: 30.7333 + (Math.random() - 0.5) * 2,
          longitude: 76.7794 + (Math.random() - 0.5) * 2,
          district,
          state,
          pincode: `${Math.floor(Math.random() * 900000) + 100000}`,
        },
        capacity: {
          totalMachines: Math.floor(Math.random() * 10) + 5,
          availableMachines: Math.floor(Math.random() * 5) + 2,
          activeMachines: Math.floor(Math.random() * 3) + 1,
          maintenanceMachines: Math.floor(Math.random() * 2),
        },
        services: [
          {
            type: 'Crop_Residue_Management',
            rate: Math.floor(Math.random() * 1000) + 500,
            unit: 'per_acre',
          },
          {
            type: 'Land_Preparation',
            rate: Math.floor(Math.random() * 500) + 300,
            unit: 'per_acre',
          },
        ],
        operatingHours: {
          start: '06:00',
          end: '18:00',
          workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        },
        performance: {
          totalBookings: Math.floor(Math.random() * 150) + 50,
          completedBookings: Math.floor(Math.random() * 120) + 40,
          averageRating: Math.random() * 2 + 3,
          totalRevenue: Math.floor(Math.random() * 150000) + 50000,
        },
        status: 'active',
        isActive: true,
        establishedDate: new Date(2020 + Math.floor(Math.random() * 4), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
        nextInspection: new Date(Date.now() + Math.floor(Math.random() * 90) * 24 * 60 * 60 * 1000),
      });

      await chc.save();
      chcs.push(chc);
    }

    console.log(`🏢 Created ${chcs.length} Custom Hiring Centres`);

    // Create machines
    const machines = [];
    const machineCount = 75;
    const machineTypes = [
      'Super_SMS', 'Happy_Seeder', 'Baler', 'Straw_Chopper', 'Rotavator', 'Zero_Till_Drill'
    ];
    const manufacturers = ['John Deere', 'Mahindra', 'Sonalika', 'New Holland', 'Case IH'];
    const statuses = ['active', 'idle', 'maintenance_required', 'offline'];

    for (let i = 0; i < machineCount; i++) {
      const chc = chcs[i % chcs.length];
      const machineType = machineTypes[i % machineTypes.length];
      const status = statuses[Math.floor(Math.random() * statuses.length)];

      const machine = new Machine({
        machineId: `CRM${String(i + 1).padStart(4, '0')}`,
        type: machineType,
        model: `${machineType} Model ${Math.floor(Math.random() * 900) + 100}`,
        manufacturer: manufacturers[Math.floor(Math.random() * manufacturers.length)],
        yearOfManufacture: 2018 + Math.floor(Math.random() * 6),
        capacity: `${Math.floor(Math.random() * 8) + 4}-${Math.floor(Math.random() * 4) + 8} feet`,
        status,
        currentLocation: {
          latitude: chc.location.latitude + (Math.random() - 0.5) * 0.1,
          longitude: chc.location.longitude + (Math.random() - 0.5) * 0.1,
          address: `${chc.location.district} Field Area`,
          district: chc.location.district,
          state: chc.location.state,
          lastUpdated: new Date(),
        },
        assignedCHC: chc._id,
        operator: {
          name: `Operator ${i + 1}`,
          phone: `9876543${String(i + 200).padStart(3, '0')}`,
          licenseNumber: `LIC${String(i + 1).padStart(6, '0')}`,
        },
        specifications: {
          engineHours: Math.floor(Math.random() * 2000) + 100,
          fuelCapacity: Math.floor(Math.random() * 150) + 50,
          currentFuelLevel: Math.floor(Math.random() * 100),
          powerRating: `${Math.floor(Math.random() * 50) + 25}-${Math.floor(Math.random() * 30) + 70} HP`,
        },
        maintenance: {
          lastServiceDate: new Date(Date.now() - Math.floor(Math.random() * 90) * 24 * 60 * 60 * 1000),
          nextServiceDue: new Date(Date.now() + Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000),
          serviceInterval: Math.floor(Math.random() * 60) + 30,
          totalServiceCount: Math.floor(Math.random() * 10),
        },
        utilization: {
          totalOperatingHours: Math.floor(Math.random() * 500) + 50,
          todayOperatingHours: Math.floor(Math.random() * 8),
          thisWeekOperatingHours: Math.floor(Math.random() * 40),
          thisMonthOperatingHours: Math.floor(Math.random() * 160),
          utilizationPercentage: Math.floor(Math.random() * 100),
        },
        isActive: true,
        lastSeen: new Date(),
        notes: Math.random() > 0.7 ? `Machine ${i + 1} notes` : undefined,
      });

      await machine.save();
      machines.push(machine);
    }

    console.log(`🚜 Created ${machines.length} machines`);

    // Create sample alerts
    const alerts = [];
    const alertCount = 10;

    for (let i = 0; i < alertCount; i++) {
      const machine = machines[Math.floor(Math.random() * machines.length)];
      const alertTypes = [
        'machine_offline', 'maintenance_due', 'underutilized_machine', 'fuel_low', 'idle_too_long'
      ];
      const severities = ['low', 'medium', 'high', 'critical'];

      const alert = new Alert({
        alertId: `ALT${Date.now()}${i}`,
        type: alertTypes[Math.floor(Math.random() * alertTypes.length)],
        severity: severities[Math.floor(Math.random() * severities.length)],
        status: 'active',
        title: `Alert for ${machine.machineId}`,
        description: `This is a sample alert for machine ${machine.machineId}`,
        machine: machine._id,
        data: {
          machineId: machine.machineId,
          machineType: machine.type,
          operatorName: machine.operator.name,
          operatorPhone: machine.operator.phone,
          lastSeen: machine.lastSeen,
          utilizationPercentage: machine.utilization.utilizationPercentage,
        },
        priority: severities.indexOf(severities[Math.floor(Math.random() * severities.length)]) + 1,
        isActive: true,
        createdAt: new Date(),
      });

      await alert.save();
      alerts.push(alert);
    }

    console.log(`🚨 Created ${alerts.length} alerts`);

    console.log('✅ Database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`👤 Users: 3 (admin, chc_manager, field_officer)`);
    console.log(`🏢 CHCs: ${chcs.length}`);
    console.log(`🚜 Machines: ${machines.length}`);
    console.log(`🚨 Alerts: ${alerts.length}`);

    console.log('\n🔑 Demo Credentials:');
    console.log('Admin: admin@agriculture.gov.in / admin123');
    console.log('CHC Manager: chc@example.com / chc123');
    console.log('Field Officer: field@example.com / field123');

  } catch (error) {
    console.error('❌ Seeding failed:', error);
  } finally {
    mongoose.connection.close();
  }
};

// Run seeding
seedData();


