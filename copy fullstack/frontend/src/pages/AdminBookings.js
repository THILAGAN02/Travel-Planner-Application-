import React, { useState, useEffect } from 'react';
import { 
  Search, Filter, Eye, CheckCircle, XCircle, 
  Calendar, MapPin, Users, DollarSign, Clock,
  Phone, Mail, MessageSquare, X, AlertTriangle
} from 'lucide-react';
import { adminAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import BookingStatus from '../components/BookingStatus';
import { 
  formatCurrency, 
  formatDate, 
  formatDateTime,
  getDurationDisplay, 
  getStatusBadgeClass,
  formatPhoneNumber 
} from '../utils/helpers';
import toast from 'react-hot-toast';

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [actionType, setActionType] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [processing, setProcessing] = useState(false);

  const [filters, setFilters] = useState({
    search: '',
    status: '',
    packageId: '',
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    fetchBookings();
  }, [filters]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.packageId) params.packageId = filters.packageId;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      
      const response = await adminAPI.getBookings(params);
      let bookingsData = response.data || [];
      
      // Apply search filter
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        bookingsData = bookingsData.filter(booking => 
          booking.customerDetails.name.toLowerCase().includes(searchTerm) ||
          booking.customerDetails.email.toLowerCase().includes(searchTerm) ||
          booking.packageId?.name?.toLowerCase().includes(searchTerm) ||
          booking.bookingReference?.toLowerCase().includes(searchTerm)
        );
      }
      
      setBookings(bookingsData);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast.error('Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (booking, action) => {
    setSelectedBooking(booking);
    setActionType(action);
    setAdminNotes('');
    setRejectionReason('');
    setShowModal(true);
  };

  const handleBookingAction = async () => {
    if (!selectedBooking) {
      toast.error('No booking selected');
      return;
    }
    
    // Validation for rejection
    if (actionType === 'reject') {
      if (!rejectionReason || !rejectionReason.trim()) {
        toast.error('Please provide a reason for rejection');
        return;
      }
      if (rejectionReason.trim().length < 10) {
        toast.error('Rejection reason must be at least 10 characters long');
        return;
      }
    }
    
    try {
      setProcessing(true);
      
      // Check authentication
      const token = localStorage.getItem('authToken');
      const userRole = localStorage.getItem('userRole');
      
      if (!token) {
        toast.error('Please login to continue');
        setShowModal(false);
        return;
      }
      
      if (userRole !== 'admin') {
        toast.error('Admin access required. Please login as admin.');
        setShowModal(false);
        return;
      }
      
      let response;
      
      if (actionType === 'approve') {
        response = await adminAPI.approveBooking(selectedBooking._id, adminNotes || '');
        toast.success('Booking approved successfully!');
      } else if (actionType === 'reject') {
        response = await adminAPI.rejectBooking(selectedBooking._id, { 
          rejectionReason: rejectionReason.trim() 
        });
        toast.success('Booking rejected successfully!');
      }
      
      // Reset form and close modal
      setShowModal(false);
      setAdminNotes('');
      setRejectionReason('');
      setSelectedBooking(null);
      setActionType('');
      
      // Refresh bookings
      await fetchBookings();
      
    } catch (error) {
      console.error('Error processing booking:', error);
      
      // Handle specific error types
      if (error.status === 401) {
        toast.error('Authentication failed. Please login as admin.');
        localStorage.clear();
        window.location.href = '/login';
      } else if (error.status === 403) {
        toast.error('Access denied. Admin privileges required.');
      } else if (error.status === 404) {
        toast.error('Booking not found');
      } else if (error.status === 400) {
        toast.error(error.message || 'Invalid request data');
      } else {
        toast.error(error.message || 'Failed to process booking. Please try again.');
      }
    } finally {
      setProcessing(false);
    }
  };

  const getStats = () => {
    return {
      total: bookings.length,
      pending: bookings.filter(b => b.status === 'Pending').length,
      approved: bookings.filter(b => b.status === 'Approved').length,
      rejected: bookings.filter(b => b.status === 'Rejected').length,
      totalRevenue: bookings
        .filter(b => b.status === 'Approved')
        .reduce((sum, b) => sum + b.totalCost, 0)
    };
  };

  const stats = getStats();

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Booking Management</h1>
          <p className="mt-2 text-gray-600">Manage and process customer bookings</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Users className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Bookings</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.total}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Clock className="h-8 w-8 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Pending</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.pending}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Approved</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.approved}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <XCircle className="h-8 w-8 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Rejected</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.rejected}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <DollarSign className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Revenue</p>
                <p className="text-2xl font-semibold text-gray-900">{formatCurrency(stats.totalRevenue)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow mb-6 p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search bookings..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  className="pl-10 w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Bookings Table */}
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {bookings.length === 0 ? (
              <li className="px-6 py-12 text-center">
                <div className="text-gray-500">
                  <Users className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No bookings found</h3>
                  <p className="mt-1 text-sm text-gray-500">No bookings match your current filters.</p>
                </div>
              </li>
            ) : (
              bookings.map((booking) => (
                <li key={booking._id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {booking.customerDetails.name}
                          </p>
                          <p className="text-sm text-gray-500">
                            {booking.packageId?.name || 'Package not found'}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <BookingStatus status={booking.status} />
                        </div>
                      </div>
                      
                      <div className="mt-2 flex items-center text-sm text-gray-500 space-x-4">
                        <div className="flex items-center">
                          <Mail className="flex-shrink-0 mr-1.5 h-4 w-4" />
                          {booking.customerDetails.email}
                        </div>
                        <div className="flex items-center">
                          <Phone className="flex-shrink-0 mr-1.5 h-4 w-4" />
                          {formatPhoneNumber(booking.customerDetails.phone)}
                        </div>
                        <div className="flex items-center">
                          <Calendar className="flex-shrink-0 mr-1.5 h-4 w-4" />
                          {formatDate(booking.travelDate)}
                        </div>
                        <div className="flex items-center">
                          <DollarSign className="flex-shrink-0 mr-1.5 h-4 w-4" />
                          {formatCurrency(booking.totalCost)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 ml-4">
                      <button
                        onClick={() => handleAction(booking, 'view')}
                        className="inline-flex items-center px-3 py-1 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </button>
                      
                      {booking.status === 'Pending' && (
                        <>
                          <button
                            onClick={() => handleAction(booking, 'approve')}
                            className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Approve
                          </button>
                          
                          <button
                            onClick={() => handleAction(booking, 'reject')}
                            className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                          >
                            <XCircle className="h-4 w-4 mr-1" />
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>

        {/* Action Modal */}
        {showModal && selectedBooking && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 lg:w-1/3 shadow-lg rounded-md bg-white">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  {actionType === 'approve' && 'Approve Booking'}
                  {actionType === 'reject' && 'Reject Booking'}
                  {actionType === 'view' && 'Booking Details'}
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="mb-4">
                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <h4 className="font-medium text-gray-900 mb-2">Customer Details</h4>
                  <p className="text-sm text-gray-600">Name: {selectedBooking.customerDetails.name}</p>
                  <p className="text-sm text-gray-600">Email: {selectedBooking.customerDetails.email}</p>
                  <p className="text-sm text-gray-600">Phone: {formatPhoneNumber(selectedBooking.customerDetails.phone)}</p>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <h4 className="font-medium text-gray-900 mb-2">Booking Details</h4>
                  <p className="text-sm text-gray-600">Package: {selectedBooking.packageId?.name || 'N/A'}</p>
                  <p className="text-sm text-gray-600">Duration: {getDurationDisplay(selectedBooking.duration)}</p>
                  <p className="text-sm text-gray-600">Travel Date: {formatDate(selectedBooking.travelDate)}</p>
                  <p className="text-sm text-gray-600">Persons: {selectedBooking.numberOfPersons}</p>
                  <p className="text-sm text-gray-600">Transport: {selectedBooking.transport}</p>
                  <p className="text-sm text-gray-600">Pickup: {selectedBooking.pickup}</p>
                  <p className="text-sm text-gray-600">Drop: {selectedBooking.drop}</p>
                </div>

                <div className="bg-blue-50 rounded-lg p-4 mb-4">
                  <h4 className="font-medium text-gray-900 mb-2">Total Amount</h4>
                  <p className="text-xl font-bold text-blue-600">{formatCurrency(selectedBooking.totalCost)}</p>
                </div>

                {/* Rejection Reason Input */}
                {actionType === 'reject' && (
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rejection Reason <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      className={`w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 ${
                        rejectionReason.length > 0 && rejectionReason.length < 10 ? 'border-red-300' : ''
                      }`}
                      rows="3"
                      placeholder="Please provide a detailed reason for rejection (minimum 10 characters)..."
                      required
                    />
                    <div className="text-sm text-gray-500 mt-1">
                      {rejectionReason.length}/10 characters minimum
                    </div>
                    {rejectionReason.length > 0 && rejectionReason.length < 10 && (
                      <div className="text-sm text-red-500 mt-1 flex items-center">
                        <AlertTriangle className="h-4 w-4 mr-1" />
                        Rejection reason must be at least 10 characters long
                      </div>
                    )}
                  </div>
                )}

                {/* Admin Notes - Only for approve */}
                {actionType === 'approve' && (
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Admin Notes (Optional)
                    </label>
                    <textarea
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      rows="2"
                      placeholder="Add any internal notes..."
                    />
                  </div>
                )}

                {/* Existing Admin Notes */}
                {selectedBooking.adminNotes && actionType === 'view' && (
                  <div className="mb-4">
                    <h4 className="font-medium text-gray-900 mb-2">Admin Notes</h4>
                    <div className="bg-gray-50 rounded-lg p-4">
                      {selectedBooking.adminNotes}
                    </div>
                  </div>
                )}

                {/* Rejection Reason Display */}
                {selectedBooking.rejectionReason && actionType === 'view' && (
                  <div className="mb-4">
                    <h4 className="font-medium text-gray-900 mb-2">Rejection Reason</h4>
                    <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                      <p className="text-red-800">{selectedBooking.rejectionReason}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  disabled={processing}
                >
                  Cancel
                </button>
                
                {actionType !== 'view' && (
                  <button
                    onClick={handleBookingAction}
                    disabled={processing || (actionType === 'reject' && rejectionReason.trim().length < 10)}
                    className={`px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                      actionType === 'approve'
                        ? 'bg-green-600 hover:bg-green-700 focus:ring-green-500'
                        : 'bg-red-600 hover:bg-red-700 focus:ring-red-500'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {processing ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Processing...
                      </div>
                    ) : (
                      <>
                        {actionType === 'approve' && 'Approve Booking'}
                        {actionType === 'reject' && 'Reject Booking'}
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminBookings;
