# Travel Planner 2.0 - Setup Instructions

## Prerequisites

Before running the application, make sure you have the following installed:

- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- **MongoDB** (local installation or MongoDB Atlas) - [Download here](https://www.mongodb.com/try/download/community)
- **npm** or **yarn** package manager

## Installation Steps

### 1. Clone/Download the Project

If you downloaded the project as a ZIP file, extract it to your desired location.

### 2. Backend Setup

1. Open a terminal and navigate to the backend directory:
   ```bash
   cd "C:\Users\Vinith\Desktop\TRAVEL PLANNER 2.0\backend"
   ```

2. Install backend dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   - The `.env` file is already created with default values
   - If using MongoDB Atlas, update the `MONGODB_URI` in the `.env` file:
     ```
     MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/travel-planner
     ```
   - For local MongoDB, keep the default:
     ```
     MONGODB_URI=mongodb://localhost:27017/travel-planner
     ```

4. Seed the database with sample data:
   ```bash
   npm run seed
   ```

5. Start the backend server:
   ```bash
   npm run dev
   ```
   
   The backend will run on `http://localhost:5000`

### 3. Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd "C:\Users\Vinith\Desktop\TRAVEL PLANNER 2.0\frontend"
   ```

2. Install frontend dependencies:
   ```bash
   npm install
   ```

3. Start the frontend development server:
   ```bash
   npm start
   ```
   
   The frontend will run on `http://localhost:3000`

## Accessing the Application

### User Interface
- **Home Page**: `http://localhost:3000`
- **Browse Packages**: Available on the home page
- **Book a Package**: Click on any package to view details and book
- **User Dashboard**: `http://localhost:3000/dashboard` (enter your email to access)

### Admin Interface
- **Admin Dashboard**: `http://localhost:3000/admin`
- **Manage Packages**: `http://localhost:3000/admin/packages`
- **Manage Bookings**: `http://localhost:3000/admin/bookings`

## Default Data

The application comes pre-loaded with 13 travel packages covering popular Indian destinations:
- Ooty, Kodaikanal, Munnar, Kochi, Pondicherry
- Mysore, Goa, Shimla, Darjeeling, Rishikesh
- Varanasi, Hyderabad, Andaman Islands

## Testing the Application

### User Flow:
1. Visit the home page and browse packages
2. Click on a package to view details
3. Click "Book Now" to start the booking process
4. Fill in customer details, travel preferences, and optional costs
5. Submit the booking request
6. View booking confirmation and status
7. Check booking status in the user dashboard

### Admin Flow:
1. Go to the admin dashboard
2. View booking statistics and recent bookings
3. Manage packages (add, edit, deactivate)
4. Review and approve/reject booking requests
5. Add admin notes for customers

## Troubleshooting

### Common Issues:

1. **MongoDB Connection Error**:
   - Ensure MongoDB is running locally, or check your Atlas connection string
   - Verify the `MONGODB_URI` in the `.env` file

2. **Port Already in Use**:
   - Backend (5000): Change the `PORT` in `.env` file
   - Frontend (3000): React will automatically suggest an alternative port

3. **Dependencies Installation Failed**:
   - Delete `node_modules` folder and `package-lock.json`
   - Run `npm install` again

4. **CORS Issues**:
   - Ensure the backend is running on port 5000
   - Check the proxy setting in frontend's `package.json`

### API Endpoints

The backend provides the following main endpoints:

- `GET /api/health` - Health check
- `GET /api/packages` - Get all packages
- `GET /api/packages/:id` - Get package by ID
- `POST /api/packages/calculate-cost` - Calculate booking cost
- `POST /api/bookings` - Create booking
- `GET /api/bookings/user/:userId` - Get user bookings
- `GET /api/admin/packages` - Admin: Get all packages
- `POST /api/admin/packages` - Admin: Create package
- `GET /api/admin/bookings` - Admin: Get all bookings
- `PUT /api/admin/bookings/:id/approve` - Admin: Approve booking
- `PUT /api/admin/bookings/:id/reject` - Admin: Reject booking

## Production Deployment

### Backend Deployment:
1. Set `NODE_ENV=production` in environment variables
2. Use a production MongoDB instance
3. Set a secure `JWT_SECRET`
4. Deploy to services like Heroku, Railway, or DigitalOcean

### Frontend Deployment:
1. Build the production version: `npm run build`
2. Deploy the `build` folder to services like Netlify, Vercel, or AWS S3
3. Update the API URL in the frontend environment variables

## Support

If you encounter any issues:
1. Check the console logs for error messages
2. Ensure all dependencies are installed correctly
3. Verify MongoDB connection
4. Check that both frontend and backend servers are running

## Features Included

✅ **User Features**:
- Browse travel packages with search and filtering
- View detailed package information
- Dynamic cost calculation based on preferences
- Real-time booking with cost breakdown
- Booking confirmation and status tracking
- User dashboard to manage bookings

✅ **Admin Features**:
- Comprehensive admin dashboard with statistics
- Package management (CRUD operations)
- Booking management with approve/reject functionality
- Cost breakdown analysis
- Customer communication through admin notes

✅ **Technical Features**:
- Responsive design with TailwindCSS
- Real-time cost calculation
- Form validation and error handling
- Loading states and user feedback
- MongoDB integration with proper indexing
- RESTful API design
- Error handling and logging

The application is now ready to use! 🚀
