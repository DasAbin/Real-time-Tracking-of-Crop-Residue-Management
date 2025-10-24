#!/bin/bash

# CRM Machine Tracking System Setup Script
# Smart India Hackathon 2025

echo "🚜 CRM Machine Tracking System Setup"
echo "====================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 16+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    print_error "Node.js version 16+ is required. Current version: $(node -v)"
    exit 1
fi

print_status "Node.js $(node -v) detected"

# Check if MongoDB is running
if ! command -v mongod &> /dev/null; then
    print_warning "MongoDB is not installed. Please install MongoDB first."
    print_info "You can install MongoDB from: https://docs.mongodb.com/manual/installation/"
    exit 1
fi

# Check if MongoDB is running
if ! pgrep -x "mongod" > /dev/null; then
    print_warning "MongoDB is not running. Please start MongoDB first."
    print_info "Start MongoDB with: mongod"
    exit 1
fi

print_status "MongoDB is running"

# Install root dependencies
print_info "Installing root dependencies..."
npm install

# Install backend dependencies
print_info "Installing backend dependencies..."
cd backend
npm install
cd ..

# Install frontend dependencies
print_info "Installing frontend dependencies..."
cd frontend
npm install
cd ..

# Install mock data dependencies
print_info "Installing mock data dependencies..."
cd mock-data
npm install
cd ..

# Create environment files
print_info "Creating environment files..."

# Backend .env
if [ ! -f "backend/.env" ]; then
    cp backend/env.example backend/.env
    print_status "Created backend/.env file"
else
    print_warning "backend/.env already exists"
fi

# Frontend .env
if [ ! -f "frontend/.env" ]; then
    cp frontend/env.example frontend/.env
    print_status "Created frontend/.env file"
else
    print_warning "frontend/.env already exists"
fi

# Seed the database
print_info "Seeding database with sample data..."
cd backend
npm run seed
cd ..

print_status "Database seeded successfully"

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "📋 Next Steps:"
echo "1. Start the backend server:"
echo "   cd backend && npm run dev"
echo ""
echo "2. Start the frontend server (in a new terminal):"
echo "   cd frontend && npm start"
echo ""
echo "3. Start the mock data simulation (in a new terminal):"
echo "   cd mock-data && npm run simulate"
echo ""
echo "4. Access the application:"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:5000"
echo ""
echo "🔑 Demo Credentials:"
echo "   Admin: admin@agriculture.gov.in / admin123"
echo "   CHC Manager: chc@example.com / chc123"
echo "   Field Officer: field@example.com / field123"
echo ""
echo "📚 Documentation:"
echo "   API Docs: docs/API.md"
echo "   Architecture: docs/ARCHITECTURE.md"
echo ""
echo "🚀 Happy coding for Smart India Hackathon 2025!"


