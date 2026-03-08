import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  User, Calendar, MapPin, Clock, Eye, X, 
  Filter, Search, Plus, RefreshCw 
} from 'lucide-react';
import { bookingAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import BookingStatus from '../components/BookingStatus';
import { 
  formatCurrency, 
  formatDate, 
  formatDateTime,
  getDurationDisplay, 
  getStatusBadgeClass
} from '../utils/helpers';
import toast from 'react-hot-toast';

const UserDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    search: ''
  });

  // Get user data from localStorage
  const userId = localStorage.getItem('userId');
  const userEmail = localStorage.getItem('userEmail');
  const userName = localStorage.getItem('userName');

  useEffect(() => {
    if (userId) {
      fetchBookings();
    }
  }, [userId, filters]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.status) params.status = filters.status;
      
      const response = await bookingAPI.getUserBookings(userId, params);
      let bookingsData = response.data || [];
      
      // Apply search filter on frontend
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        bookingsData = bookingsData.filter(booking => 
          booking.packageId?.name?.toLowerCase().includes(searchTerm) ||
          booking.packageId?.location?.toLowerCase().includes(searchTerm) ||
          booking.bookingReference?.toLowerCase().includes(searchTerm)
        );
      }
      
      setBookings(bookingsData);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchBookings();
    setRefreshing(false);
    toast.success('Bookings refreshed!');
  };

  const handleEmailSubmit = (e) => {
    e.preventDefault();
    const email = e.target.email.value.trim();
    if (email) {
      setUserEmail(email);
      setUserEmailState(email);
      setShowEmailModal(false);
      toast.success('Email saved! Loading your bookings...');
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      await bookingAPI.cancel(bookingId);
      toast.success('Booking cancelled successfully');
      fetchBookings(); // Refresh the list
    } catch (error) {
      console.error('Error cancelling booking:', error);
      toast.error('Failed to cancel booking');
    }
  };

  const getStatusStats = () => {
    const stats = {
      total: bookings.length,
      pending: bookings.filter(b => b.status === 'Pending').length,
      approved: bookings.filter(b => b.status === 'Approved').length,
      rejected: bookings.filter(b => b.status === 'Rejected').length,
      cancelled: bookings.filter(b => b.status === 'Cancelled').length
    };
    return stats;
  };

  const stats = getStatusStats();

  // Email Modal
  if (showEmailModal) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full">
          <div className="text-center mb-6">
            <User className="h-12 w-12 text-primary-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900">Welcome to Your Dashboard</h2>
            <p className="text-gray-600 mt-2">
              Please enter your email to view your bookings
            </p>
          </div>
          
          <form onSubmit={handleEmailSubmit}>
            <div className="mb-4">
              <label className="label">Email Address</label>
              <input
                type="email"
                name="email"
                required
                className="input-field"
                placeholder="Enter your email address"
                defaultValue={userEmail}
              />
            </div>
            <button type="submit" className="w-full btn-primary">
              Access Dashboard
            </button>
          </form>
          
          <div className="mt-6 text-center">
            <Link to="/" className="text-primary-600 hover:text-primary-700 text-sm">
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
              <p className="text-gray-600 mt-1">
                Manage your travel bookings - {userEmail}
              </p>
            </div>
            <div className="flex space-x-3 mt-4 sm:mt-0">
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="btn-outline flex items-center space-x-2"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <Link to="/" className="btn-primary flex items-center space-x-2">
                <Plus className="h-4 w-4" />
                <span>New Booking</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-lg p-4 border">
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            <div className="text-sm text-gray-600">Total Bookings</div>
          </div>
          <div className="bg-white rounded-lg p-4 border">
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
            <div className="text-sm text-gray-600">Pending</div>
          </div>
          <div className="bg-white rounded-lg p-4 border">
            <div className="text-2xl font-bold text-green-600">{stats.approved}</div>
            <div className="text-sm text-gray-600">Approved</div>
          </div>
          <div className="bg-white rounded-lg p-4 border">
            <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
            <div className="text-sm text-gray-600">Rejected</div>
          </div>
          <div className="bg-white rounded-lg p-4 border">
            <div className="text-2xl font-bold text-gray-600">{stats.cancelled}</div>
            <div className="text-sm text-gray-600">Cancelled</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search bookings..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  className="pl-10 input-field"
                />
              </div>
            </div>
            <div className="sm:w-48">
              <select
                value={filters.status}
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                className="input-field"
              >
                <option value="">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
            <button
              onClick={() => setFilters({ status: '', search: '' })}
              className="btn-outline flex items-center space-x-2"
            >
              <Filter className="h-4 w-4" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        {/* Bookings List */}
        {loading ? (
          <LoadingSpinner size="lg" text="Loading your bookings..." />
        ) : bookings.length === 0 ? (
          <div className="bg-white rounded-lg p-12 text-center">
            <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {filters.status || filters.search ? 'No bookings found' : 'No bookings yet'}
            </h3>
            <p className="text-gray-600 mb-6">
              {filters.status || filters.search 
                ? 'Try adjusting your filters to see more results.'
                : 'Start planning your next adventure by booking a travel package.'
              }
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              {(filters.status || filters.search) && (
                <button
                  onClick={() => setFilters({ status: '', search: '' })}
                  className="btn-outline"
                >
                  Clear Filters
                </button>
              )}
              <Link to="/" className="btn-primary">
                Browse Packages
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {bookings.map((booking) => (
              <div key={booking._id} className="bg-white rounded-lg shadow-sm border overflow-hidden">
                <div className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-semibold text-gray-900 mb-1">
                            {booking.packageId?.name || 'Package Not Found'}
                          </h3>
                          <div className="flex items-center text-gray-600 mb-2">
                            <MapPin className="h-4 w-4 mr-1" />
                            <span className="text-sm">{booking.packageId?.location}</span>
                          </div>
                          <div className="text-sm text-gray-500">
                            Booking Ref: {booking.bookingReference}
                          </div>
                        </div>
                        <BookingStatus status={booking.status} size="sm" />
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          <div>
                            <div className="text-xs text-gray-500">Travel Date</div>
                            <div className="text-sm font-medium">{formatDate(booking.travelDate)}</div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Clock className="h-4 w-4 text-gray-400" />
                          <div>
                            <div className="text-xs text-gray-500">Duration</div>
                            <div className="text-sm font-medium">{getDurationDisplay(booking.duration)}</div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <User className="h-4 w-4 text-gray-400" />
                          <div>
                            <div className="text-xs text-gray-500">Travelers</div>
                            <div className="text-sm font-medium">{booking.numberOfPersons} person{booking.numberOfPersons > 1 ? 's' : ''}</div>
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500">Total Cost</div>
                          <div className="text-lg font-bold text-primary-600">{formatCurrency(booking.totalCost)}</div>
                        </div>
                      </div>

                      <div className="text-sm text-gray-600">
                        <span className="font-medium">Pickup:</span> {booking.pickup} • 
                        <span className="font-medium ml-2">Drop:</span> {booking.drop}
                      </div>

                      {/* Rejection Reason */}
                      {booking.status === 'Rejected' && booking.rejectionReason && (
                        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                          <div className="flex items-start space-x-2">
                            <div className="bg-red-100 rounded-full p-1">
                              <X className="h-3 w-3 text-red-600" />
                            </div>
                            <div>
                              <div className="text-sm font-medium text-red-800">Booking Rejected</div>
                              <div className="text-sm text-red-700 mt-1">{booking.rejectionReason}</div>
                              {booking.rejectedAt && (
                                <div className="text-xs text-red-600 mt-1">
                                  Rejected on {formatDateTime(booking.rejectedAt)}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 mt-4 lg:mt-0 lg:ml-6">
                      <Link
                        to={`/booking-confirmation/${booking._id}`}
                        className="btn-outline flex items-center justify-center space-x-2"
                      >
                        <Eye className="h-4 w-4" />
                        <span>View Details</span>
                      </Link>
                      {booking.status === 'Pending' && (
                        <button
                          onClick={() => handleCancelBooking(booking._id)}
                          className="btn-secondary flex items-center justify-center space-x-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <X className="h-4 w-4" />
                          <span>Cancel</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {booking.adminNotes && (
                    <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                      <div className="text-sm font-medium text-gray-900 mb-1">Admin Notes:</div>
                      <div className="text-sm text-gray-700">{booking.adminNotes}</div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Change Email */}
        <div className="mt-8 text-center">
          <button
            onClick={() => setShowEmailModal(true)}
            className="text-gray-500 hover:text-gray-700 text-sm"
          >
            Change Email Address
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
