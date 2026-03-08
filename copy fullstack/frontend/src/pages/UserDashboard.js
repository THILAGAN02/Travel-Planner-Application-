import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  User, Calendar, MapPin, Clock, Eye, X, 
  Filter, Search, Plus, RefreshCw, Download 
} from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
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
  const [downloading, setDownloading] = useState(null); // Track which booking is being downloaded
  const [filters, setFilters] = useState({
    status: '',
    search: ''
  });
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Get user data from localStorage
  const userId = localStorage.getItem('userId');
  const userEmail = localStorage.getItem('userEmail');
  const userName = localStorage.getItem('userName');

  useEffect(() => {
    if (userId) {
      fetchBookings();
    } else {
      setLoading(false);
      toast.error('Please login to view your bookings');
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
      toast.error('Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchBookings();
    setRefreshing(false);
    toast.success('Bookings refreshed');
  };

  const handleViewBooking = (booking) => {
    setSelectedBooking(booking);
    setShowModal(true);
  };

  const handleDownloadBooking = (booking) => {
    // Navigate to booking confirmation page which has download functionality
    window.open(`/booking-confirmation/${booking._id}`, '_blank');
  };

  const handleDownloadPDF = async (booking) => {
    if (downloading) return;

    try {
      setDownloading(booking._id);
      toast.loading('Generating PDF...', { id: `pdf-${booking._id}` });

      // Create a simple booking details element for PDF generation
      const element = document.createElement('div');
      element.style.cssText = `
        font-family: Arial, sans-serif;
        max-width: 800px;
        margin: 0 auto;
        padding: 40px;
        line-height: 1.6;
        background: white;
        color: #333;
      `;

      // Add content
      element.innerHTML = `
        <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid #3b82f6; padding-bottom: 20px;">
          <h1 style="color: #3b82f6; margin-bottom: 10px;">Travel Planner 2.0</h1>
          <h2 style="margin-bottom: 10px;">Booking Confirmation</h2>
          <p style="color: #666; margin-bottom: 5px;">Reference: ${booking.bookingReference || booking._id.slice(-8)}</p>
          <p style="color: #999; font-size: 12px;">Generated on ${new Date().toLocaleDateString()}</p>
        </div>

        <div style="margin-bottom: 30px; text-align: center; padding: 20px; background: ${booking.status === 'Approved' ? '#dcfce7' : booking.status === 'Rejected' ? '#fecaca' : '#fef3c7'}; border-radius: 8px; border-left: 4px solid ${booking.status === 'Approved' ? '#16a34a' : booking.status === 'Rejected' ? '#dc2626' : '#eab308'};">
          <h3 style="margin: 0 0 10px 0; color: ${booking.status === 'Approved' ? '#15803d' : booking.status === 'Rejected' ? '#991b1b' : '#a16207'};">
            ${booking.status === 'Approved' ? 'Booking Confirmed!' : booking.status === 'Rejected' ? 'Booking Declined' : 'Booking Pending'}
          </h3>
          <p style="margin: 0; color: ${booking.status === 'Approved' ? '#166534' : booking.status === 'Rejected' ? '#7f1d1d' : '#92400e'};">
            ${booking.status === 'Approved' ? 'Your booking has been approved. Get ready for an amazing trip!' :
              booking.status === 'Rejected' ? 'Unfortunately, your booking request has been declined.' :
              'Your booking request is being reviewed by our team.'}
          </p>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 30px;">
          <div style="background: #f8fafc; padding: 20px; border-radius: 8px;">
            <h4 style="margin: 0 0 15px 0; color: #1e293b; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px;">Package Details</h4>
            <p style="margin: 5px 0;"><strong>Package:</strong> ${booking.packageId?.name || 'N/A'}</p>
            <p style="margin: 5px 0;"><strong>Location:</strong> ${booking.packageId?.location || 'N/A'}</p>
            <p style="margin: 5px 0;"><strong>Duration:</strong> ${getDurationDisplay(booking.duration)}</p>
            <p style="margin: 5px 0;"><strong>Travel Date:</strong> ${formatDate(booking.travelDate)}</p>
          </div>

          <div style="background: #f8fafc; padding: 20px; border-radius: 8px;">
            <h4 style="margin: 0 0 15px 0; color: #1e293b; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px;">Customer Details</h4>
            <p style="margin: 5px 0;"><strong>Name:</strong> ${booking.customerDetails?.name || 'N/A'}</p>
            <p style="margin: 5px 0;"><strong>Email:</strong> ${booking.customerDetails?.email || 'N/A'}</p>
            <p style="margin: 5px 0;"><strong>Phone:</strong> ${booking.customerDetails?.phone || 'N/A'}</p>
            <p style="margin: 5px 0;"><strong>Travelers:</strong> ${booking.numberOfPersons} person${booking.numberOfPersons > 1 ? 's' : ''}</p>
          </div>
        </div>

        <div style="background: #f1f5f9; padding: 20px; border-radius: 8px; margin-bottom: 30px;">
          <h4 style="margin: 0 0 15px 0; color: #1e293b;">Cost Breakdown</h4>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <div><strong>Base Cost:</strong> ${formatCurrency(booking.costBreakdown?.baseCost || 0)}</div>
            ${booking.costBreakdown?.durationCost > 0 ? `<div><strong>Duration Extra:</strong> ${formatCurrency(booking.costBreakdown.durationCost)}</div>` : ''}
            ${booking.costBreakdown?.transportCost > 0 ? `<div><strong>Transport:</strong> ${formatCurrency(booking.costBreakdown.transportCost)}</div>` : ''}
            ${booking.costBreakdown?.pickupDropExtra > 0 ? `<div><strong>Pickup/Drop:</strong> ${formatCurrency(booking.costBreakdown.pickupDropExtra)}</div>` : ''}
          </div>
          <div style="border-top: 2px solid #1e293b; margin-top: 15px; padding-top: 10px; text-align: right;">
            <strong style="font-size: 18px; color: #3b82f6;">Total: ${formatCurrency(booking.totalCost)}</strong>
          </div>
        </div>

        <div style="background: #f8fafc; padding: 20px; border-radius: 8px; text-align: center; border: 1px solid #e2e8f0;">
          <h4 style="margin: 0 0 10px 0; color: #1e293b;">Need Help?</h4>
          <p style="margin: 5px 0; color: #64748b;">📞 +91-98765-43210</p>
          <p style="margin: 5px 0; color: #64748b;">✉️ info@travelplanner.com</p>
          <p style="margin: 5px 0; color: #64748b;">🌐 www.travelplanner.com</p>
        </div>

        <div style="margin-top: 30px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 15px;">
          <p>Thank you for choosing Travel Planner 2.0. Have a wonderful journey!</p>
        </div>
      `;

      // Temporarily add to DOM for html2canvas
      document.body.appendChild(element);

      // Generate canvas
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        width: 800,
        height: element.scrollHeight,
      });

      // Remove from DOM
      document.body.removeChild(element);

      // Create PDF
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;

      // Calculate scaling to fit the page
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const scaledWidth = imgWidth * ratio;
      const scaledHeight = imgHeight * ratio;

      // Center the image on the page
      const x = (pdfWidth - scaledWidth) / 2;
      const y = (pdfHeight - scaledHeight) / 2;

      // Add image to PDF
      pdf.addImage(imgData, 'PNG', x, y, scaledWidth, scaledHeight);

      // Generate filename
      const fileName = `booking-${booking.bookingReference || booking._id.slice(-8)}.pdf`;

      // Save the PDF
      pdf.save(fileName);

      toast.success('PDF downloaded successfully!', { id: `pdf-${booking._id}` });
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error('Failed to generate PDF. Please try again.', { id: `pdf-${booking._id}` });
    } finally {
      setDownloading(null);
    }
  };

  const getStatusStats = () => {
    return {
      total: bookings.length,
      pending: bookings.filter(b => b.status === 'Pending').length,
      approved: bookings.filter(b => b.status === 'Approved').length,
      rejected: bookings.filter(b => b.status === 'Rejected').length,
      cancelled: bookings.filter(b => b.status === 'Cancelled').length
    };
  };

  const stats = getStatusStats();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!userId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
          <User className="h-12 w-12 text-primary-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Login Required</h2>
          <p className="text-gray-600 mb-6">Please login to view your bookings</p>
          <Link to="/login" className="btn-primary">
            Go to Login
          </Link>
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
              <h1 className="text-2xl font-bold text-gray-900">My Bookings</h1>
              <p className="text-gray-600 mt-1">
                Manage your travel bookings - {userEmail}
              </p>
            </div>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            <div className="text-sm text-gray-500">Total Bookings</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
            <div className="text-sm text-gray-500">Pending</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-2xl font-bold text-green-600">{stats.approved}</div>
            <div className="text-sm text-gray-500">Approved</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
            <div className="text-sm text-gray-500">Rejected</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-2xl font-bold text-gray-600">{stats.cancelled}</div>
            <div className="text-sm text-gray-500">Cancelled</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow mb-6 p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search bookings..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  className="pl-10 w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                />
              </div>
            </div>
            <div className="sm:w-48">
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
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
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Bookings List */}
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          {bookings.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No bookings yet</h3>
              <p className="mt-1 text-sm text-gray-500">
                Start planning your next adventure by booking a travel package.
              </p>
              <div className="mt-6">
                <Link
                  to="/packages"
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Browse Packages
                </Link>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-gray-200">
              {bookings.map((booking) => (
                <li key={booking._id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {booking.packageId?.name || 'Package not found'}
                          </p>
                          <p className="text-sm text-gray-500">
                            Booking Reference: {booking.bookingReference || booking._id.slice(-8)}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <BookingStatus status={booking.status} />
                        </div>
                      </div>
                      
                      <div className="mt-2 flex items-center text-sm text-gray-500 space-x-4">
                        <div className="flex items-center">
                          <Calendar className="flex-shrink-0 mr-1.5 h-4 w-4" />
                          {formatDate(booking.travelDate)}
                        </div>
                        <div className="flex items-center">
                          <MapPin className="flex-shrink-0 mr-1.5 h-4 w-4" />
                          {booking.packageId?.location || 'N/A'}
                        </div>
                        <div className="flex items-center">
                          <Clock className="flex-shrink-0 mr-1.5 h-4 w-4" />
                          {getDurationDisplay(booking.duration)}
                        </div>
                        <div className="flex items-center font-medium text-gray-900">
                          {formatCurrency(booking.totalCost)}
                        </div>
                      </div>

                      {booking.rejectionReason && (
                        <div className="mt-2 p-2 bg-red-50 rounded-md">
                          <p className="text-sm text-red-800">
                            <strong>Rejection Reason:</strong> {booking.rejectionReason}
                          </p>
                        </div>
                      )}

                      {booking.adminNotes && (
                        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                          <div className="text-sm font-medium text-gray-900 mb-1">Admin Notes:</div>
                          <div className="text-sm text-gray-700">{booking.adminNotes}</div>
                        </div>
                      )}
                    </div>

                    <div className="ml-4 flex space-x-2">
                      <button
                        onClick={() => handleViewBooking(booking)}
                        className="inline-flex items-center px-3 py-1 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </button>
                      <button
                        onClick={() => handleDownloadPDF(booking)}
                        disabled={downloading === booking._id}
                        className="inline-flex items-center px-3 py-1 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
                        title="Download PDF"
                      >
                        {downloading === booking._id ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-700"></div>
                        ) : (
                          <Download className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Booking Details Modal */}
      {showModal && selectedBooking && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 lg:w-1/3 shadow-lg rounded-md bg-white">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Booking Details</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-2">Package Information</h4>
                <p className="text-sm text-gray-600">Name: {selectedBooking.packageId?.name || 'N/A'}</p>
                <p className="text-sm text-gray-600">Location: {selectedBooking.packageId?.location || 'N/A'}</p>
                <p className="text-sm text-gray-600">Duration: {getDurationDisplay(selectedBooking.duration)}</p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-2">Travel Details</h4>
                <p className="text-sm text-gray-600">Travel Date: {formatDate(selectedBooking.travelDate)}</p>
                <p className="text-sm text-gray-600">Number of Persons: {selectedBooking.numberOfPersons}</p>
                <p className="text-sm text-gray-600">Transport: {selectedBooking.transport}</p>
                <p className="text-sm text-gray-600">Pickup: {selectedBooking.pickup}</p>
                <p className="text-sm text-gray-600">Drop: {selectedBooking.drop}</p>
              </div>

              <div className="bg-blue-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-2">Booking Status</h4>
                <div className="flex items-center space-x-2">
                  <BookingStatus status={selectedBooking.status} />
                  <span className="text-sm text-gray-600">
                    Booked on {formatDateTime(selectedBooking.createdAt)}
                  </span>
                </div>
              </div>

              <div className="bg-green-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-2">Total Cost</h4>
                <p className="text-xl font-bold text-green-600">{formatCurrency(selectedBooking.totalCost)}</p>
              </div>

              {selectedBooking.rejectionReason && (
                <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                  <h4 className="font-medium text-gray-900 mb-2">Rejection Reason</h4>
                  <p className="text-red-800">{selectedBooking.rejectionReason}</p>
                </div>
              )}

              {selectedBooking.adminNotes && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">Admin Notes</h4>
                  <p className="text-gray-700">{selectedBooking.adminNotes}</p>
                </div>
              )}
            </div>

            <div className="flex justify-end mt-6 space-x-3">
              <button
                onClick={() => handleDownloadPDF(selectedBooking)}
                disabled={downloading === selectedBooking._id}
                className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 flex items-center space-x-2"
              >
                {downloading === selectedBooking._id ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    <span>Download PDF</span>
                  </>
                )}
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
