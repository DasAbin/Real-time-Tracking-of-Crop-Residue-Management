# Real-Time Crop Residue Management (CRM) Machine Tracking System

## 🚜 Smart India Hackathon 2025 - Ministry of Agriculture & Farmers Welfare

### Project Overview
A comprehensive real-time tracking system for monitoring 3.23+ lakh CRM machines distributed across India to combat stubble burning and improve machine utilization.

### 🎯 Problem Statement
- Under-utilization of CRM machines leading to continued stubble burning
- Lack of real-time visibility into machine status and location
- Need for data-driven policy making and accountability

### ✨ Key Features
- **Real-time GPS Tracking**: Live visualization of machine locations and status
- **Utilization Analytics**: Comprehensive usage patterns and performance metrics
- **Smart Alerts**: Maintenance reminders and underutilization warnings
- **Custom Hiring Centre Management**: Equipment availability and assignment tracking
- **Government Reports**: Automated report generation for policy decisions
- **Multi-role Access**: Admin, CHC Manager, and Field Officer dashboards

### 🛠️ Tech Stack

**Frontend:**
- React.js with TypeScript
- Leaflet for interactive maps
- Recharts for data visualization
- Socket.io-client for real-time updates
- Tailwind CSS for responsive design

**Backend:**
- Node.js with Express.js
- Socket.io for real-time communication
- MongoDB for data storage
- JWT for authentication
- Multer for file uploads

**Deployment:**
- Frontend: Vercel/Netlify
- Backend: Railway/Render
- Database: MongoDB Atlas

### 📊 Data Points Tracked
- Machine ID, type, and specifications
- Real-time GPS coordinates
- Operational status (active/idle/maintenance/offline)
- Usage hours and fuel consumption
- Maintenance schedules and alerts
- Custom Hiring Centre assignments

### 🚀 Quick Start

1. **Clone and Install Dependencies**
   ```bash
   git clone <repository-url>
   cd sih
   npm install
   ```

2. **Environment Setup**
   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```

3. **Start Development Servers**
   ```bash
   # Terminal 1: Backend
   cd backend && npm run dev
   
   # Terminal 2: Frontend
   cd frontend && npm start
   
   # Terminal 3: Mock Data Simulation
   cd mock-data && npm run simulate
   ```

4. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - Admin Login: admin@agriculture.gov.in / admin123
   - CHC Manager: chc@example.com / chc123

### 📁 Project Structure
```
sih/
├── frontend/          # React TypeScript application
├── backend/           # Node.js Express API server
├── mock-data/         # Data simulation and seeding
├── docs/             # API documentation and architecture
└── README.md         # This file
```

### 🎮 Demo Features
- Live machine tracking with 50+ simulated machines
- Real-time status updates and notifications
- Interactive analytics dashboard
- Mobile-responsive design
- One-click report generation

### 📈 Success Metrics
- Real-time updates with <2 second latency
- Dashboard loads in <2 seconds
- Support for 100+ concurrent machines
- 99.9% uptime for critical operations

### 🤝 Contributing
This project is developed for Smart India Hackathon 2025. For questions or contributions, please contact the development team.

### 📄 License
Developed for Ministry of Agriculture & Farmers Welfare, Government of India.

