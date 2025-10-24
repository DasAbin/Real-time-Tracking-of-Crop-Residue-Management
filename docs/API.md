# CRM Machine Tracking System - API Documentation

## Overview
RESTful API for the Real-Time Crop Residue Management Machine Tracking System.

## Base URL
```
http://localhost:5000/api
```

## Authentication
All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## Endpoints

### Authentication

#### POST /auth/login
Login user and get JWT token.

**Request:**
```json
{
  "email": "admin@agriculture.gov.in",
  "password": "admin123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user_id",
    "name": "Admin User",
    "email": "admin@agriculture.gov.in",
    "role": "admin"
  }
}
```

#### POST /auth/register
Register a new user (Admin only).

#### GET /auth/me
Get current user profile.

### Machines

#### GET /machines
Get all machines with filtering and pagination.

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 20)
- `status` (string): Filter by status
- `type` (string): Filter by machine type
- `district` (string): Filter by district
- `state` (string): Filter by state
- `search` (string): Search term

**Response:**
```json
{
  "machines": [...],
  "pagination": {
    "current": 1,
    "pages": 5,
    "total": 100
  }
}
```

#### GET /machines/:id
Get single machine by ID.

#### PUT /machines/:id
Update machine details.

#### POST /machines/:id/location
Update machine location.

#### POST /machines/:id/status
Update machine status.

#### GET /machines/stats/overview
Get machine statistics overview.

### Locations

#### GET /locations/machines
Get all machine locations for map view.

### Alerts

#### GET /alerts
Get all alerts with filtering.

#### POST /alerts/:id/acknowledge
Acknowledge an alert.

#### POST /alerts/:id/resolve
Resolve an alert.

### Reports

#### GET /reports/utilization
Generate utilization report.

**Query Parameters:**
- `format` (string): 'json' or 'csv'
- `period` (string): 'day', 'week', 'month', 'year'

### Analytics

#### GET /analytics/dashboard
Get dashboard analytics.

## WebSocket Events

### Connection
Connect to WebSocket server:
```javascript
const socket = io('http://localhost:5000');
```

### Events

#### machine-update
Emitted when a machine status or location is updated.
```json
{
  "machineId": "CRM0001",
  "status": "active",
  "location": {
    "latitude": 30.7333,
    "longitude": 76.7794,
    "address": "Ludhiana Field"
  },
  "timestamp": "2024-01-01T12:00:00Z"
}
```

#### location-update
Emitted when a machine location is updated.
```json
{
  "machineId": "CRM0001",
  "location": {
    "latitude": 30.7333,
    "longitude": 76.7794,
    "timestamp": "2024-01-01T12:00:00Z"
  }
}
```

#### alert-created
Emitted when a new alert is created.
```json
{
  "alertId": "ALT123456",
  "type": "maintenance_due",
  "severity": "high",
  "title": "Maintenance due for CRM0001",
  "machine": {
    "machineId": "CRM0001",
    "type": "Super_SMS"
  }
}
```

## Error Responses

All error responses follow this format:
```json
{
  "error": "Error message",
  "message": "Detailed error description"
}
```

## Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Rate Limiting

API requests are rate limited to 100 requests per 15 minutes per IP address.


