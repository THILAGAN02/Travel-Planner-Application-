# Environment Setup - Travel Planner 2.0

## 🚨 **Critical: Environment Variables Required**

### **Step 1: Create .env File**
1. **Navigate to backend directory**:
   ```bash
   cd "C:\Users\Vinith\Desktop\TRAVEL PLANNER 2.0\backend"
   ```

2. **Copy the example file**:
   ```bash
   copy .env.example .env
   ```

3. **Or create .env manually** with this content:
   ```env
   PORT=5001
   MONGODB_URI=mongodb://localhost:27017/travel-planner
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-make-it-very-long-and-random-12345
   JWT_EXPIRES_IN=7d
   NODE_ENV=development
   ```

### **Step 2: Verify MongoDB Connection**
1. **Ensure MongoDB is running** on your system
2. **Check connection** by running:
   ```bash
   node -e "console.log('MongoDB URI:', process.env.MONGODB_URI || 'NOT SET')"
   ```

### **Step 3: Restart Backend Server**
1. **Stop the current backend** (Ctrl+C)
2. **Start again**:
   ```bash
   npm run dev
   ```

### **Step 4: Verify Admin User Exists**
Run the user seeding script:
```bash
node scripts/seedUsers.js
```

## ✅ **Corrections Applied**

### **Backend Fixes**:
- ✅ **CORS Configuration**: Added support for ports 3000-3003
- ✅ **Environment Check**: Added validation for required env vars
- ✅ **Debug Cleanup**: Removed console.log statements
- ✅ **Test Endpoint Removal**: Cleaned up temporary debug routes

### **Frontend Fixes**:
- ✅ **Debug Cleanup**: Removed console.log statements from AdminBookings
- ✅ **Error Handling**: Improved error messages and validation

### **Authentication Fixes**:
- ✅ **JWT Token**: Proper token generation and validation
- ✅ **Admin Middleware**: Correct role-based access control
- ✅ **User Seeding**: Ensures admin user exists with correct credentials

## 🎯 **Expected Results After Setup**

### **Backend Server Should Show**:
```
MongoDB Connected: localhost
Server running on port 5001
Environment: development
Health check: http://localhost:5001/api/health
```

### **Admin Login Should Work**:
- **Email**: `admin@travelplanner.com`
- **Password**: `admin123`
- **Role**: `admin`

### **Booking Rejection Should Work**:
- ✅ Login as admin
- ✅ Navigate to "Manage Bookings"
- ✅ Click "Reject" on any pending booking
- ✅ Enter rejection reason (min 10 characters)
- ✅ Successfully reject without errors

## 🔍 **Troubleshooting**

### **If Backend Won't Start**:
1. Check if `.env` file exists in backend directory
2. Verify MongoDB is running
3. Check if port 5001 is available

### **If Admin Login Fails**:
1. Run user seeding script: `node scripts/seedUsers.js`
2. Check database connection
3. Verify JWT_SECRET is set in .env

### **If Booking Rejection Fails**:
1. Ensure logged in as admin (not regular user)
2. Check browser console for specific errors
3. Verify backend is receiving requests in Network tab

The main issue was missing environment variables and authentication problems. These fixes should resolve all the core functionality issues! 🎉
