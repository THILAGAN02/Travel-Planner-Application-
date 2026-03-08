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
  const [actionType, setActionType] = useState(''); // 'approve' or 'reject'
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
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (booking, action) => {
    setSelectedBooking(booking);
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
        toast.error('Admin access required');
        setShowModal(false);
        return;
      }
      
      if (actionType === 'approve') {
        const response = await adminAPI.approveBooking(selectedBooking._id, adminNotes || '');
        if (response.success) {
          toast.success('Booking approved successfully!');
        } else {
          throw new Error(response.message || 'Failed to approve booking');
        }
      } else if (actionType === 'reject') {
        const response = await adminAPI.rejectBooking(selectedBooking._id, { 
          rejectionReason: rejectionReason.trim() 
        });
        if (response.success) {
          toast.success('Booking rejected successfully!');
        } else {
          throw new Error(response.message || 'Failed to reject booking');
        }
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
        toast.error('Authentication failed. Please login again.');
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Manage Bookings</h1>
              <p className="text-gray-600 mt-1">Review and manage customer bookings</p>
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
            <div className="text-lg font-bold text-primary-600">{formatCurrency(stats.totalRevenue)}</div>
            <div className="text-sm text-gray-600">Revenue</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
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
            <div>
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
            <div>
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
                className="input-field"
                placeholder="Start Date"
              />
            </div>
            <div>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
                className="input-field"
                placeholder="End Date"
              />
            </div>
            <div>
              <button
                onClick={() => setFilters({ search: '', status: '', packageId: '', startDate: '', endDate: '' })}
                className="w-full btn-outline flex items-center justify-center space-x-2"
              >
                <Filter className="h-4 w-4" />
                <span>Clear</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bookings List */}
        {loading ? (
          <LoadingSpinner size="lg" text="Loading bookings..." />
        ) : bookings.length === 0 ? (
          <div className="bg-white rounded-lg p-12 text-center">
            <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {filters.search || filters.status ? 'No bookings found' : 'No bookings yet'}
            </h3>
            <p className="text-gray-600">
              {filters.search || filters.status 
                ? 'Try adjusting your filters to see more results.'
                : 'New bookings will appear here when customers make reservations.'
              }
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Customer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Package
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Travel Details
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {bookings.map((booking) => (
                    <tr key={booking._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {booking.customerDetails.name}
                          </div>
                          <div className="text-sm text-gray-500 flex items-center">
                            <Mail className="h-3 w-3 mr-1" />
                            {booking.customerDetails.email}
                          </div>
                          <div className="text-sm text-gray-500 flex items-center">
                            <Phone className="h-3 w-3 mr-1" />
                            {formatPhoneNumber(booking.customerDetails.phone)}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {booking.packageId?.name || 'Package Not Found'}
                          </div>
                          <div className="text-sm text-gray-500 flex items-center">
                            <MapPin className="h-3 w-3 mr-1" />
                            {booking.packageId?.location}
                          </div>
                          <div className="text-xs text-gray-400">
                            Ref: {booking.bookingReference}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          <div className="flex items-center mb-1">
                            <Calendar className="h-3 w-3 mr-1" />
                            {formatDate(booking.travelDate)}
                          </div>
                          <div className="flex items-center mb-1">
                            <Clock className="h-3 w-3 mr-1" />
                            {getDurationDisplay(booking.duration)}
                          </div>
                          <div className="flex items-center">
                            <Users className="h-3 w-3 mr-1" />
                            {booking.numberOfPersons} person{booking.numberOfPersons > 1 ? 's' : ''}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-bold text-gray-900">
                          {formatCurrency(booking.totalCost)}
                        </div>
                        <div className="text-xs text-gray-500">
                          {booking.bookingType}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <BookingStatus status={booking.status} size="sm" />
                        {booking.status === 'Approved' && booking.approvedAt && (
                          <div className="text-xs text-gray-500 mt-1">
                            Approved: {formatDate(booking.approvedAt)}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          {booking.status === 'Pending' && (
                            <>
                              <button
                                onClick={() => handleAction(booking, 'approve')}
                                className="text-green-600 hover:text-green-900 flex items-center space-x-1"
                                title="Approve Booking"
                              >
                                <CheckCircle className="h-4 w-4" />
                                <span className="hidden sm:inline">Approve</span>
                              </button>
                              <button
                                onClick={() => handleAction(booking, 'reject')}
                                className="text-red-600 hover:text-red-900 flex items-center space-x-1"
                                title="Reject Booking"
                              >
                                <XCircle className="h-4 w-4" />
                                <span className="hidden sm:inline">Reject</span>
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => {
                              setSelectedBooking(booking);
                              setShowModal(true);
                              setActionType('view');
                            }}
                            className="text-primary-600 hover:text-primary-900 flex items-center space-x-1"
                            title="View Details"
                          >
                            <Eye className="h-4 w-4" />
                            <span className="hidden sm:inline">View</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Action Modal */}
      {showModal && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-screen overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">
                {actionType === 'approve' ? 'Approve Booking' :
                 actionType === 'reject' ? 'Reject Booking' : 'Booking Details'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6">
              {/* Booking Details */}
              <div className="space-y-6">
                {/* Customer Info */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Customer Information</h3>
                  <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                    <div><span className="font-medium">Name:</span> {selectedBooking.customerDetails.name}</div>
                    <div><span className="font-medium">Email:</span> {selectedBooking.customerDetails.email}</div>
                    <div><span className="font-medium">Phone:</span> {formatPhoneNumber(selectedBooking.customerDetails.phone)}</div>
                  </div>
                </div>

                {/* Package Info */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Package Information</h3>
                  <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                    <div><span className="font-medium">Package:</span> {selectedBooking.packageId?.name}</div>
                    <div><span className="font-medium">Location:</span> {selectedBooking.packageId?.location}</div>
                    <div><span className="font-medium">Duration:</span> {getDurationDisplay(selectedBooking.duration)}</div>
                    <div><span className="font-medium">Travel Date:</span> {formatDate(selectedBooking.travelDate)}</div>
                    <div><span className="font-medium">Travelers:</span> {selectedBooking.numberOfPersons} person{selectedBooking.numberOfPersons > 1 ? 's' : ''}</div>
                    <div><span className="font-medium">Transport:</span> {selectedBooking.transport}</div>
                    <div><span className="font-medium">Pickup:</span> {selectedBooking.pickup}</div>
                    <div><span className="font-medium">Drop:</span> {selectedBooking.drop}</div>
                  </div>
                </div>

                {/* Cost Breakdown */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Cost Breakdown</h3>
                  <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                    <div className="flex justify-between">
                      <span>Base Cost:</span>
                      <span>{formatCurrency(selectedBooking.costBreakdown.baseCost)}</span>
                    </div>
                    {selectedBooking.costBreakdown.durationCost > 0 && (
                      <div className="flex justify-between">
                        <span>Duration Extra:</span>
                        <span>{formatCurrency(selectedBooking.costBreakdown.durationCost)}</span>
                      </div>
                    )}
                    {selectedBooking.costBreakdown.transportCost > 0 && (
                      <div className="flex justify-between">
                        <span>Transport Cost:</span>
                        <span>{formatCurrency(selectedBooking.costBreakdown.transportCost)}</span>
                      </div>
                    )}
                    {selectedBooking.costBreakdown.pickupDropExtra > 0 && (
                      <div className="flex justify-between">
                        <span>Pickup/Drop Extra:</span>
                        <span>{formatCurrency(selectedBooking.costBreakdown.pickupDropExtra)}</span>
                      </div>
                    )}
                    {(selectedBooking.costBreakdown.foodCost + selectedBooking.costBreakdown.stayCost + 
                      selectedBooking.costBreakdown.activitiesCost + selectedBooking.costBreakdown.miscCost) > 0 && (
                      <div className="flex justify-between">
                        <span>Optional Expenses:</span>
                        <span>{formatCurrency(
                          selectedBooking.costBreakdown.foodCost + 
                          selectedBooking.costBreakdown.stayCost + 
                          selectedBooking.costBreakdown.activitiesCost + 
                          selectedBooking.costBreakdown.miscCost
                        )}</span>
                      </div>
                    )}
                    <div className="border-t pt-2 flex justify-between font-bold">
                      <span>Total Amount:</span>
                      <span className="text-primary-600">{formatCurrency(selectedBooking.totalCost)}</span>
                    </div>
                  </div>
                </div>

                {/* Special Requests */}
                {selectedBooking.specialRequests && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Special Requests</h3>
                    <div className="bg-gray-50 rounded-lg p-4">
                      {selectedBooking.specialRequests}
                    </div>
                  </div>
                )}

                {/* Rejection Reason - Only for reject action */}
                {actionType === 'reject' && (
                  <div>
                    <label className="label">
                      Rejection Reason *
                    </label>
                    <textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      className="input-field"
                      rows="3"
                      placeholder="Please provide a detailed reason for rejection (minimum 10 characters)..."
                      required
                    />
                    <div className="text-sm text-gray-500 mt-1">
                      {rejectionReason.length}/10 characters minimum
                    </div>
                  </div>
                )}

                {/* Admin Notes - Only for approve */}
                {actionType === 'approve' && (
                  <div>
                    <label className="label">
                      Admin Notes (Optional)
                    </label>
                    <textarea
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      className="input-field"
                      rows="2"
                      placeholder="Add any internal notes..."
                    />
                  </div>
                )}

                {/* Existing Admin Notes */}
                {selectedBooking.adminNotes && actionType === 'view' && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Admin Notes</h3>
                    <div className="bg-gray-50 rounded-lg p-4">
                      {selectedBooking.adminNotes}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-4 pt-6 border-t mt-6">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 btn-secondary"
                >
                  {actionType === 'view' ? 'Close' : 'Cancel'}
                </button>
                {(actionType === 'approve' || actionType === 'reject') && (
                  <button
                    onClick={confirmAction}
                    disabled={processing || (actionType === 'reject' && !adminNotes.trim())}
                    className={`flex-1 ${
                      actionType === 'approve' 
                        ? 'bg-green-600 hover:bg-green-700 text-white' 
                        : 'bg-red-600 hover:bg-red-700 text-white'
                    } font-medium py-2 px-4 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {processing ? (
                      <span className="flex items-center justify-center">
                        <div className="loading-spinner mr-2"></div>
                        Processing...
                      </span>
                    ) : (
                      actionType === 'approve' ? 'Approve Booking' : 'Reject Booking'
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBookings;
