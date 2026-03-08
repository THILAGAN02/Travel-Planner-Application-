# Admin Login Fix - Travel Planner 2.0

## 🚨 **Issue Identified**
You're currently logged in as a regular user (`user@travelplanner.com`) but trying to access admin functions. The error "Invalid token - user not found" occurs because admin routes require admin authentication.

## ✅ **Quick Fix Steps**

### **Step 1: Logout Current User**
1. Click on the user dropdown in the top right
2. Click "Sign Out"

### **Step 2: Login as Admin**
1. Go to the login page
2. Use these credentials:
   - **Email**: `admin@travelplanner.com`
   - **Password**: `admin123`

### **Step 3: Verify Admin Access**
1. After login, you should see "Admin User" in the top right
2. Navigate to "Manage Bookings"
3. Try rejecting a booking again

## 🔧 **Alternative: Quick Admin Login via Console**

If you want to quickly switch to admin without logging out:

1. **Open browser console** (F12)
2. **Run this command**:

```javascript
// Quick admin login
fetch('http://localhost:5001/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    email: 'admin@travelplanner.com',
    password: 'admin123'
  })
})
.then(res => res.json())
.then(data => {
  if (data.success) {
    localStorage.setItem('authToken', data.data.token);
    localStorage.setItem('userEmail', data.data.user.email);
    localStorage.setItem('userName', data.data.user.name);
    localStorage.setItem('userRole', data.data.user.role);
    console.log('✅ Admin login successful!');
    window.location.reload(); // Refresh the page
  } else {
    console.error('❌ Login failed:', data.message);
  }
})
.catch(err => console.error('❌ Login error:', err));
```

3. **Refresh the page** after running the command
4. **Try rejecting the booking again**

## 🎯 **Expected Result**

After logging in as admin, you should be able to:
- ✅ View all bookings in the admin panel
- ✅ Approve bookings with optional admin notes
- ✅ Reject bookings with rejection reason (no admin notes field)
- ✅ Access all admin functions

## 🔍 **Verification Steps**

1. **Check top-right corner** - should show "Admin User" instead of "Test User"
2. **Check browser console** - should show successful authentication logs
3. **Try booking rejection** - should work without 401 errors

The issue was simply a matter of user permissions - admin functions require admin login! 🎉
