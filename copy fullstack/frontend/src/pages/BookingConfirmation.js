import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  CheckCircle, Clock, MapPin, Calendar, Users, Car, 
  Phone, Mail, Download, Share2, ArrowLeft 
} from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { bookingAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import BookingStatus from '../components/BookingStatus';
import { 
  formatCurrency, 
  formatDate, 
  getDurationDisplay, 
  getStatusBadgeClass,
  formatPhoneNumber 
} from '../utils/helpers';
import toast from 'react-hot-toast';

const BookingConfirmation = () => {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const printRef = useRef();

  useEffect(() => {
    fetchBookingDetails();
  }, [bookingId]);

  const fetchBookingDetails = async () => {
    try {
      setLoading(true);
      const response = await bookingAPI.getById(bookingId);
      setBooking(response.data);
    } catch (error) {
      console.error('Error fetching booking details:', error);
      toast.error('Failed to load booking details');
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        const packageName = booking.packageId?.name || 'Travel Package';
        const shareTitle = `Travel Booking - ${packageName}`;
        const shareText = `My travel booking${packageName !== 'Travel Package' ? ` for ${packageName}` : ''} has been confirmed!`;

        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      toast.success('Booking link copied to clipboard!');
    }
  };

  const handleDownload = async () => {
    if (!booking || downloading) return;
    
    let pdfHeader = null;
    
    try {
      setDownloading(true);
      toast.loading('Generating PDF...', { id: 'pdf-download' });

      // Get the element to convert to PDF
      const element = printRef.current;
      if (!element) {
        throw new Error('Unable to find content to download');
      }

      // Show PDF header and footer temporarily
      pdfHeader = element.querySelector('.print-header');
      const pdfFooter = element.querySelector('.print-footer');
      if (pdfHeader) {
        pdfHeader.style.display = 'block';
      }
      if (pdfFooter) {
        pdfFooter.style.display = 'block';
      }

      // Wait a bit for the DOM to update
      await new Promise(resolve => setTimeout(resolve, 100));

      // Configure html2canvas options
      const canvas = await html2canvas(element, {
        scale: 2, // Higher quality
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        width: element.scrollWidth,
        height: element.scrollHeight,
      });

      // Calculate PDF dimensions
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
      const fileName = `booking-confirmation-${booking.bookingReference || bookingId}.pdf`;
      
      // Save the PDF
      pdf.save(fileName);
      
      toast.success('PDF downloaded successfully!', { id: 'pdf-download' });
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error('Failed to generate PDF. Please try again.', { id: 'pdf-download' });
    } finally {
      // Always hide PDF header and footer again
      const element = printRef.current;
      if (element) {
        const header = element.querySelector('.print-header');
        const footer = element.querySelector('.print-footer');
        if (header) header.style.display = 'none';
        if (footer) footer.style.display = 'none';
      }
      setDownloading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" text="Loading booking details..." />;
  }

  if (!booking.packageId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Package Information Unavailable</h2>
          <p className="text-gray-600 mb-6">The package details for this booking are not available. This might be because the package was removed or there's a data issue.</p>
          <div className="space-y-3">
            <Link to="/dashboard" className="btn-primary">
              Back to Dashboard
            </Link>
            <div className="text-sm text-gray-500">
              <p>Booking Reference: {booking.bookingReference || booking._id?.slice(-8) || 'N/A'}</p>
              <p>Status: {booking.status}</p>
              <p>Customer: {booking.customerDetails?.name}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const statusMessages = {
    'Pending': {
      title: 'Booking Request Submitted!',
      message: 'Your booking request has been submitted successfully. Our team will review and approve it shortly.',
      icon: Clock,
      color: 'text-yellow-600'
    },
    'Approved': {
      title: 'Booking Confirmed!',
      message: booking.packageId
        ? `Congratulations! Your booking for ${booking.packageId.name} has been approved. Get ready for an amazing trip!`
        : 'Congratulations! Your booking has been approved. Get ready for an amazing trip!',
      icon: CheckCircle,
      color: 'text-green-600'
    },
    'Rejected': {
      title: 'Booking Request Declined',
      message: 'Unfortunately, your booking request has been declined. Please contact us for more information.',
      icon: Clock,
      color: 'text-red-600'
    },
    'Cancelled': {
      title: 'Booking Cancelled',
      message: 'Your booking has been cancelled. If you have any questions, please contact our support team.',
      icon: Clock,
      color: 'text-gray-600'
    }
  };
  const statusInfo = statusMessages[booking.status] || statusMessages['Pending'];
  const StatusIcon = statusInfo.icon;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Styles for PDF generation */}
      <style jsx>{`
        .print-header {
          display: none;
        }
        @media print {
          .print-header {
            display: block !important;
          }
        }
      `}</style>

      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
            <div className="flex items-center space-x-4">
              <Link 
                to="/dashboard" 
                className="text-gray-500 hover:text-gray-700 flex items-center space-x-2"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Dashboard</span>
              </Link>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={handleShare}
                className="btn-outline flex items-center space-x-2"
              >
                <Share2 className="h-4 w-4" />
                <span>Share</span>
              </button>
              <button
                onClick={handleDownload}
                disabled={downloading}
                className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {downloading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    <span>Download</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div ref={printRef} className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-white">
        {/* PDF Header - Only visible in PDF */}
        <div className="print-header mb-8 text-center border-b pb-4" style={{ display: 'none' }}>
          <h1 className="text-3xl font-bold text-blue-600 mb-2">Travel Planner 2.0</h1>
          <p className="text-gray-600 text-lg">Booking Confirmation</p>
          <p className="text-sm text-gray-500 mt-2">
            Reference: {booking.bookingReference || booking._id?.slice(-8) || 'N/A'}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Generated on {new Date().toLocaleDateString()}
          </p>
        </div>

        {/* Status Card */}
        <div className="card p-8 mb-8 text-center">
          <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${
            booking.status === 'Approved' ? 'bg-green-100' :
            booking.status === 'Rejected' ? 'bg-red-100' :
            booking.status === 'Cancelled' ? 'bg-gray-100' :
            'bg-yellow-100'
          }`}>
            <StatusIcon className={`h-8 w-8 ${statusInfo.color}`} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{statusInfo.title}</h2>
          <p className="text-gray-600 mb-4 max-w-2xl mx-auto">{statusInfo.message}</p>
          <BookingStatus status={booking.status} size="lg" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Package Details - Only show if package data exists */}
          {booking.packageId && (
            <div className="card p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Package Details</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900">{booking.packageId.name}</h4>
                  <div className="flex items-center text-gray-600 mt-1">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span className="text-sm">{booking.packageId.location}</span>
                  </div>
                </div>
                <p className="text-gray-700 text-sm">{booking.packageId.description}</p>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    <div>
                      <div className="text-sm font-medium text-gray-900">Duration</div>
                      <div className="text-sm text-gray-600">{getDurationDisplay(booking.duration)}</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4 text-gray-400" />
                    <div>
                      <div className="text-sm font-medium text-gray-900">Travelers</div>
                      <div className="text-sm text-gray-600">{booking.numberOfPersons} person{booking.numberOfPersons > 1 ? 's' : ''}</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Car className="h-4 w-4 text-gray-400" />
                    <div>
                      <div className="text-sm font-medium text-gray-900">Transport</div>
                      <div className="text-sm text-gray-600">{booking.transport}</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    <div>
                      <div className="text-sm font-medium text-gray-900">Travel Date</div>
                      <div className="text-sm text-gray-600">{formatDate(booking.travelDate)}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Customer Details - Always show */}
          <div className="card p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Customer Details</h3>
            <div className="space-y-3">
              <div>
                <div className="text-sm font-medium text-gray-900">Name</div>
                <div className="text-sm text-gray-600">{booking.customerDetails?.name || 'N/A'}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-900">Email</div>
                <div className="text-sm text-gray-600">{booking.customerDetails?.email || 'N/A'}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-900">Phone</div>
                <div className="text-sm text-gray-600">{formatPhoneNumber(booking.customerDetails?.phone || '')}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-900">Pickup Location</div>
                <div className="text-sm text-gray-600">{booking.pickup || 'N/A'}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-900">Drop Location</div>
                <div className="text-sm text-gray-600">{booking.drop || 'N/A'}</div>
              </div>
              {booking.specialRequests && (
                <div>
                  <div className="text-sm font-medium text-gray-900">Special Requests</div>
                  <div className="text-sm text-gray-600">{booking.specialRequests}</div>
                </div>
              )}
            </div>
          </div>

          {/* Cost Breakdown */}
          <div className="card p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Cost Breakdown</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Base Cost</span>
                <span className="font-medium">{formatCurrency(booking.costBreakdown.baseCost)}</span>
              </div>
              {booking.costBreakdown.durationCost > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Duration Extra</span>
                  <span className="font-medium">{formatCurrency(booking.costBreakdown.durationCost)}</span>
                </div>
              )}
              {booking.costBreakdown.transportCost > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Transport Cost</span>
                  <span className="font-medium">{formatCurrency(booking.costBreakdown.transportCost)}</span>
                </div>
              )}
              {booking.costBreakdown.pickupDropExtra > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Pickup/Drop Extra</span>
                  <span className="font-medium">{formatCurrency(booking.costBreakdown.pickupDropExtra)}</span>
                </div>
              )}
              {booking.costBreakdown.foodCost > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Food Cost</span>
                  <span className="font-medium">{formatCurrency(booking.costBreakdown.foodCost)}</span>
                </div>
              )}
              {booking.costBreakdown.stayCost > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Stay Cost</span>
                  <span className="font-medium">{formatCurrency(booking.costBreakdown.stayCost)}</span>
                </div>
              )}
              {booking.costBreakdown.activitiesCost > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Activities Cost</span>
                  <span className="font-medium">{formatCurrency(booking.costBreakdown.activitiesCost)}</span>
                </div>
              )}
              {booking.costBreakdown.miscCost > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Miscellaneous Cost</span>
                  <span className="font-medium">{formatCurrency(booking.costBreakdown.miscCost)}</span>
                </div>
              )}
              <div className="border-t pt-3">
                <div className="flex justify-between">
                  <span className="font-bold text-gray-900">Total Amount</span>
                  <span className="font-bold text-primary-600 text-lg">
                    {formatCurrency(booking.totalCost)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Booking Information */}
          <div className="card p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Booking Information</h3>
            <div className="space-y-3">
              <div>
                <div className="text-sm font-medium text-gray-900">Booking Type</div>
                <div className="text-sm text-gray-600">{booking.bookingType}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-900">Booking Date</div>
                <div className="text-sm text-gray-600">{formatDate(booking.createdAt)}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-900">Status</div>
                <div className="mt-1">
                  <BookingStatus status={booking.status} size="sm" />
                </div>
              </div>
              {booking.approvedAt && (
                <div>
                  <div className="text-sm font-medium text-gray-900">Approved Date</div>
                  <div className="text-sm text-gray-600">{formatDate(booking.approvedAt)}</div>
                </div>
              )}
              {booking.adminNotes && (
                <div>
                  <div className="text-sm font-medium text-gray-900">Admin Notes</div>
                  <div className="text-sm text-gray-600">{booking.adminNotes}</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Next Steps */}
        <div className="card p-6 mt-8">
          <h3 className="text-xl font-bold text-gray-900 mb-4">What's Next?</h3>
          <div className="space-y-4">
            {booking.status === 'Pending' && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-semibold text-yellow-800 mb-2">Awaiting Admin Approval</h4>
                <p className="text-yellow-700 text-sm">
                  Your booking request is currently being reviewed by our team. You will receive an email notification 
                  once your booking is approved or if we need any additional information.
                </p>
              </div>
            )}
            
            {booking.status === 'Approved' && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-semibold text-green-800 mb-2">Booking Confirmed!</h4>
                <p className="text-green-700 text-sm">
                  Your booking has been confirmed. Our team will contact you 2-3 days before your travel date 
                  with detailed instructions and final arrangements.
                </p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/dashboard" className="btn-primary text-center">
                View All Bookings
              </Link>
              <Link to="/" className="btn-outline text-center">
                Book Another Trip
              </Link>
            </div>
          </div>
        </div>

        {/* Contact Support */}
        <div className="card p-6 mt-8">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Need Help?</h3>
          <p className="text-gray-600 mb-4">
            If you have any questions about your booking, please don't hesitate to contact our support team.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <a
              href="tel:+919876543210"
              className="flex items-center justify-center space-x-2 btn-outline"
            >
              <Phone className="h-4 w-4" />
              <span>Call Support</span>
            </a>
            <a
              href="mailto:info@travelplanner.com"
              className="flex items-center justify-center space-x-2 btn-outline"
            >
              <Mail className="h-4 w-4" />
              <span>Email Support</span>
            </a>
          </div>
        </div>

        {/* PDF Footer - Only visible in PDF */}
        <div className="print-footer mt-8 pt-4 border-t text-center text-xs text-gray-500" style={{ display: 'none' }}>
          <div className="mb-2">
            <strong>Travel Planner 2.0</strong> - Your trusted travel companion
          </div>
          <div className="flex justify-center space-x-4 mb-2">
            <span>📞 +91-98765-43210</span>
            <span>✉️ info@travelplanner.com</span>
            <span>🌐 www.travelplanner.com</span>
          </div>
          <div>
            Thank you for choosing Travel Planner 2.0. Have a wonderful journey!
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmation;
