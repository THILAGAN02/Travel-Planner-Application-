# 🚀 Quick Start Guide - Travel Planner 2.0

## ⚡ Fastest Way to Run the Application

### Prerequisites Check
- ✅ Node.js installed? Run: `node --version` (should be v14+)
- ✅ MongoDB running? Check if MongoDB service is active

### Option 1: Using Batch Files (Windows)

1. **Start Backend** (Run first):
   - Double-click `start-backend.bat`
   - Wait for "Server running on port 5000" message

2. **Start Frontend** (Run second):
   - Double-click `start-frontend.bat` 
   - Browser will open automatically at `http://localhost:3000`

### Option 2: Manual Commands

**Terminal 1 (Backend):**
```bash
cd backend
npm install
npm run seed
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm install
npm start
```

## 🎯 First Steps After Setup

### 1. Browse Packages (User Side)
- Visit: `http://localhost:3000`
- Browse the 13 pre-loaded travel packages
- Search for destinations like "Goa", "Ooty", etc.

### 2. Test Booking Flow
- Click on any package → "Book Now"
- Fill customer details (use any email)
- Select travel date, transport, number of persons
- Add optional costs and see real-time calculation
- Submit booking request

### 3. Access User Dashboard
- Go to: `http://localhost:3000/dashboard`
- Enter the email you used for booking
- View your booking status and details

### 4. Try Admin Panel
- Visit: `http://localhost:3000/admin`
- View dashboard statistics
- Go to "Manage Bookings" to approve/reject requests
- Try "Manage Packages" to add new destinations

## 🔧 Troubleshooting

**Backend won't start?**
- Check if MongoDB is running
- Verify port 5000 is free

**Frontend won't start?**
- Check if port 3000 is free
- Ensure backend is running first

**Database issues?**
- Run `npm run seed` in backend folder
- Check MongoDB connection in `.env` file

## 📱 Test Features

### Cost Calculator
- Change duration options and see price updates
- Switch transport types (Car/Van/Bus/Bike)
- Add optional expenses (food, stay, activities)
- Modify number of persons

### Admin Workflow
1. Create a booking as user
2. Switch to admin panel
3. Approve the booking
4. Add admin notes
5. Check user dashboard for updates

## 🌟 Sample Data Included

**13 Travel Packages:**
- Hill Stations: Ooty, Kodaikanal, Munnar, Shimla, Darjeeling
- Beaches: Goa, Andaman Islands
- Cultural: Varanasi, Hyderabad, Mysore
- Adventure: Rishikesh
- Heritage: Kochi, Pondicherry

**Ready to Use!** 🎉

The application is fully functional with sample data. Start exploring and testing all features immediately!
