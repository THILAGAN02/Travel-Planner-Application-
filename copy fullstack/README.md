# Travel Planner 2.0

A full-stack travel planning application built with React, Node.js, Express, and MongoDB.

## Features

### User Features
- Browse travel packages for famous Indian destinations
- Dynamic cost estimation based on duration, transport, and group size
- Real-time booking with approval workflow
- User dashboard to track booking status

### Admin Features
- Manage travel packages (Add/Edit/Delete)
- Approve or reject booking requests
- View detailed booking information and cost breakdowns

## Tech Stack

- **Frontend**: React.js with TailwindCSS
- **Backend**: Node.js with Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (if needed)

## Project Structure

```
travel-planner-2.0/
├── backend/          # Node.js + Express API
├── frontend/         # React.js application
└── README.md         # This file
```

## Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Backend Setup
```bash
cd backend
npm install
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

## API Endpoints

### Packages
- `GET /api/packages` - Get all packages
- `POST /api/packages` - Create new package (Admin)
- `PUT /api/packages/:id` - Update package (Admin)
- `DELETE /api/packages/:id` - Delete package (Admin)

### Bookings
- `POST /api/bookings` - Create booking request
- `GET /api/bookings/user/:id` - Get user bookings
- `GET /api/admin/bookings` - Get all bookings (Admin)
- `PUT /api/admin/bookings/:id/approve` - Approve booking
- `PUT /api/admin/bookings/:id/reject` - Reject booking

## Cost Calculation Formula

```
totalCost = baseCost 
          + durationCost 
          + pickupDropExtra 
          + (baseCost * transportMultiplier) 
          * numberOfPersons 
          + optionalExpenses
```

## Destinations Included

- Ooty, Kodaikanal, Munnar, Kochi, Pondicherry
- Mysore, Goa, Shimla, Darjeeling, Rishikesh
- Varanasi, Hyderabad, Andaman Islands
