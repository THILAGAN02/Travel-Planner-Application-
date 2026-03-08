import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Calculator, User, MapPin, Calendar, Car, Users, DollarSign } from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { packageAPI, bookingAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  formatCurrency, 
  getDurationDisplay, 
  isValidEmail, 
  isValidPhone, 
  getMinBookingDate,
  setUserEmail 
} from '../utils/helpers';
import toast from 'react-hot-toast';

const BookingForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [packageData, setPackageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [calculating, setCalculating] = useState(false);
  
  // Form data
  const [formData, setFormData] = useState({
    // Customer details
    customerDetails: {
      name: '',
      email: '',
      phone: ''
    },
    // Booking details
    duration: searchParams.get('duration') || '',
    pickup: '',
    drop: '',
    transport: 'Car',
    numberOfPersons: 1,
    travelDate: null,
    bookingType: searchParams.get('type') === 'advanced' ? 'Advanced Book' : 'Book Now',
    specialRequests: '',
    // Optional costs
    optionalCosts: {
      foodCost: 0,
      stayCost: 0,
      activitiesCost: 0,
      miscCost: 0
    }
  });
  
  const [costBreakdown, setCostBreakdown] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchPackageDetails();
  }, [id]);

  useEffect(() => {
    if (packageData && formData.duration && formData.transport && formData.numberOfPersons) {
      calculateCost();
    }
  }, [
    packageData, 
    formData.duration, 
    formData.transport, 
    formData.numberOfPersons,
    formData.pickup,
    formData.drop,
    formData.optionalCosts
  ]);

  const fetchPackageDetails = async () => {
    try {
      setLoading(true);
      const response = await packageAPI.getById(id);
      
      if (!response.data) {
        throw new Error('Package data not found');
      }
      
      setPackageData(response.data);
      
      // Set default duration if not provided
      if (!formData.duration && response.data.durationOptions?.length > 0) {
        setFormData(prev => ({
          ...prev,
          duration: response.data.durationOptions[0]
        }));
      }
    } catch (error) {
      console.error('Error fetching package details:', error);
      toast.error('Failed to load package details');
      navigate('/packages');
    } finally {
      setLoading(false);
    }
  };

  const calculateCost = async () => {
    if (!packageData) return;
    
    try {
      setCalculating(true);
      const response = await packageAPI.calculateCost({
        packageId: packageData._id,
        duration: formData.duration,
        transport: formData.transport,
        numberOfPersons: formData.numberOfPersons,
        pickup: formData.pickup,
        drop: formData.drop,
        ...formData.optionalCosts
      });
      setCostBreakdown(response.data.costBreakdown);
    } catch (error) {
      console.error('Error calculating cost:', error);
      toast.error('Failed to calculate cost');
    } finally {
      setCalculating(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Customer details validation
    if (!formData.customerDetails.name.trim()) {
      newErrors.name = 'Name is required';
    }
    if (!formData.customerDetails.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!isValidEmail(formData.customerDetails.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    if (!formData.customerDetails.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!isValidPhone(formData.customerDetails.phone)) {
      newErrors.phone = 'Please enter a valid 10-digit phone number';
    }

    // Booking details validation
    if (!formData.pickup.trim()) {
      newErrors.pickup = 'Pickup location is required';
    }
    if (!formData.drop.trim()) {
      newErrors.drop = 'Drop location is required';
    }
    if (!formData.travelDate) {
      newErrors.travelDate = 'Travel date is required';
    }
    if (formData.numberOfPersons < 1 || formData.numberOfPersons > 50) {
      newErrors.numberOfPersons = 'Number of persons must be between 1 and 50';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm() || !costBreakdown) {
      toast.error('Please fill all required fields correctly');
      return;
    }

    try {
      setSubmitting(true);
      
      const bookingData = {
        packageId: packageData._id,
        customerDetails: formData.customerDetails,
        duration: formData.duration,
        pickup: formData.pickup,
        drop: formData.drop,
        transport: formData.transport,
        numberOfPersons: formData.numberOfPersons,
        travelDate: formData.travelDate.toISOString(),
        bookingType: formData.bookingType,
        specialRequests: formData.specialRequests,
        costBreakdown: {
          baseCost: costBreakdown.baseCost,
          durationCost: costBreakdown.durationCost,
          transportCost: costBreakdown.transportCost,
          pickupDropExtra: costBreakdown.pickupDropExtra,
          foodCost: formData.optionalCosts.foodCost,
          stayCost: formData.optionalCosts.stayCost,
          activitiesCost: formData.optionalCosts.activitiesCost,
          miscCost: formData.optionalCosts.miscCost
        },
        totalCost: costBreakdown.totalCost
      };

      const response = await bookingAPI.create(bookingData);
      
      // Store user email for future use
      setUserEmail(formData.customerDetails.email);
      
      toast.success('Booking request submitted successfully!');
      navigate(`/booking-confirmation/${response.data._id}`);
      
    } catch (error) {
      console.error('Error creating booking:', error);
      toast.error(error.message || 'Failed to create booking');
    } finally {
      setSubmitting(false);
    }
  };

  const handleInputChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
    
    // Clear error when user starts typing
    if (errors[field.split('.').pop()]) {
      setErrors(prev => ({
        ...prev,
        [field.split('.').pop()]: ''
      }));
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" text="Loading booking form..." />;
  }

  if (!packageData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Package Not Found</h2>
          <button onClick={() => navigate('/')} className="btn-primary">
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <button 
            onClick={() => navigate(-1)}
            className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{packageData.name}</h1>
            <p className="text-gray-600 flex items-center mt-2">
              <MapPin className="h-4 w-4 mr-1" />
              {packageData.location}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Booking Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Customer Details */}
              <div className="card p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <User className="h-5 w-5 mr-2" />
                  Customer Details
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Full Name *</label>
                    <input
                      type="text"
                      value={formData.customerDetails.name}
                      onChange={(e) => handleInputChange('customerDetails.name', e.target.value)}
                      className={`input-field ${errors.name ? 'border-red-500' : ''}`}
                      placeholder="Enter your full name"
                    />
                    {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
                  </div>
                  <div>
                    <label className="label">Email Address *</label>
                    <input
                      type="email"
                      value={formData.customerDetails.email}
                      onChange={(e) => handleInputChange('customerDetails.email', e.target.value)}
                      className={`input-field ${errors.email ? 'border-red-500' : ''}`}
                      placeholder="Enter your email"
                    />
                    {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
                  </div>
                  <div className="md:col-span-2">
                    <label className="label">Phone Number *</label>
                    <input
                      type="tel"
                      value={formData.customerDetails.phone}
                      onChange={(e) => handleInputChange('customerDetails.phone', e.target.value)}
                      className={`input-field ${errors.phone ? 'border-red-500' : ''}`}
                      placeholder="Enter your 10-digit phone number"
                    />
                    {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
                  </div>
                </div>
              </div>

              {/* Trip Details */}
              <div className="card p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <Calendar className="h-5 w-5 mr-2" />
                  Trip Details
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Duration *</label>
                    <select
                      value={formData.duration}
                      onChange={(e) => handleInputChange('duration', e.target.value)}
                      className="input-field"
                    >
                      {packageData.durationOptions.map(duration => (
                        <option key={duration} value={duration}>
                          {getDurationDisplay(duration)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">Number of Persons *</label>
                    <input
                      type="number"
                      min="1"
                      max="50"
                      value={formData.numberOfPersons}
                      onChange={(e) => handleInputChange('numberOfPersons', parseInt(e.target.value) || 1)}
                      className={`input-field ${errors.numberOfPersons ? 'border-red-500' : ''}`}
                    />
                    {errors.numberOfPersons && <p className="text-red-500 text-sm mt-1">{errors.numberOfPersons}</p>}
                  </div>
                  <div>
                    <label className="label">Travel Date *</label>
                    <DatePicker
                      selected={formData.travelDate}
                      onChange={(date) => handleInputChange('travelDate', date)}
                      minDate={new Date(getMinBookingDate())}
                      className={`input-field ${errors.travelDate ? 'border-red-500' : ''}`}
                      placeholderText="Select travel date"
                      dateFormat="dd/MM/yyyy"
                    />
                    {errors.travelDate && <p className="text-red-500 text-sm mt-1">{errors.travelDate}</p>}
                  </div>
                  <div>
                    <label className="label">Transport Type *</label>
                    <select
                      value={formData.transport}
                      onChange={(e) => handleInputChange('transport', e.target.value)}
                      className="input-field"
                    >
                      {packageData.vehicles.map(vehicle => (
                        <option key={vehicle} value={vehicle}>{vehicle}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">Pickup Location *</label>
                    {packageData.pickupPoints && packageData.pickupPoints.length > 0 ? (
                      <select
                        value={formData.pickup}
                        onChange={(e) => handleInputChange('pickup', e.target.value)}
                        className={`input-field ${errors.pickup ? 'border-red-500' : ''}`}
                      >
                        <option value="">Select pickup location</option>
                        {packageData.pickupPoints.map((point, index) => (
                          <option key={index} value={point.name}>
                            {point.name} {point.extraCost > 0 && `(+${formatCurrency(point.extraCost)})`}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={formData.pickup}
                        onChange={(e) => handleInputChange('pickup', e.target.value)}
                        className={`input-field ${errors.pickup ? 'border-red-500' : ''}`}
                        placeholder="Enter pickup location"
                      />
                    )}
                    {errors.pickup && <p className="text-red-500 text-sm mt-1">{errors.pickup}</p>}
                  </div>
                  <div>
                    <label className="label">Drop Location *</label>
                    {packageData.dropPoints && packageData.dropPoints.length > 0 ? (
                      <select
                        value={formData.drop}
                        onChange={(e) => handleInputChange('drop', e.target.value)}
                        className={`input-field ${errors.drop ? 'border-red-500' : ''}`}
                      >
                        <option value="">Select drop location</option>
                        {packageData.dropPoints.map((point, index) => (
                          <option key={index} value={point.name}>
                            {point.name} {point.extraCost > 0 && `(+${formatCurrency(point.extraCost)})`}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={formData.drop}
                        onChange={(e) => handleInputChange('drop', e.target.value)}
                        className={`input-field ${errors.drop ? 'border-red-500' : ''}`}
                        placeholder="Enter drop location"
                      />
                    )}
                    {errors.drop && <p className="text-red-500 text-sm mt-1">{errors.drop}</p>}
                  </div>
                </div>
              </div>

              {/* Optional Expenses */}
              <div className="card p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <DollarSign className="h-5 w-5 mr-2" />
                  Optional Expenses
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Food Cost (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.optionalCosts.foodCost}
                      onChange={(e) => handleInputChange('optionalCosts.foodCost', parseFloat(e.target.value) || 0)}
                      className="input-field"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="label">Stay Cost (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.optionalCosts.stayCost}
                      onChange={(e) => handleInputChange('optionalCosts.stayCost', parseFloat(e.target.value) || 0)}
                      className="input-field"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="label">Activities Cost (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.optionalCosts.activitiesCost}
                      onChange={(e) => handleInputChange('optionalCosts.activitiesCost', parseFloat(e.target.value) || 0)}
                      className="input-field"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="label">Miscellaneous Cost (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.optionalCosts.miscCost}
                      onChange={(e) => handleInputChange('optionalCosts.miscCost', parseFloat(e.target.value) || 0)}
                      className="input-field"
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>

              {/* Special Requests */}
              <div className="card p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Special Requests</h2>
                <textarea
                  value={formData.specialRequests}
                  onChange={(e) => handleInputChange('specialRequests', e.target.value)}
                  className="input-field"
                  rows="4"
                  placeholder="Any special requirements or requests..."
                />
              </div>

              {/* Submit Button */}
              <div className="card p-6">
                <button
                  type="submit"
                  disabled={submitting || calculating || !costBreakdown}
                  className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <span className="flex items-center justify-center">
                      <div className="loading-spinner mr-2"></div>
                      Submitting Booking...
                    </span>
                  ) : (
                    `Submit ${formData.bookingType}`
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Cost Summary */}
          <div className="space-y-6">
            <div className="card p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <Calculator className="h-5 w-5 mr-2" />
                Cost Breakdown
              </h3>
              
              {calculating ? (
                <div className="text-center py-4">
                  <div className="loading-spinner mx-auto mb-2"></div>
                  <p className="text-sm text-gray-600">Calculating cost...</p>
                </div>
              ) : costBreakdown ? (
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Base Cost</span>
                    <span>{formatCurrency(costBreakdown.baseCost)}</span>
                  </div>
                  {costBreakdown.durationCost > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Duration Extra</span>
                      <span>{formatCurrency(costBreakdown.durationCost)}</span>
                    </div>
                  )}
                  {costBreakdown.transportCost > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Transport Cost</span>
                      <span>{formatCurrency(costBreakdown.transportCost)}</span>
                    </div>
                  )}
                  {(costBreakdown.pickupCost > 0 || costBreakdown.dropCost > 0) && (
                    <>
                      {costBreakdown.pickupCost > 0 && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Pickup Extra ({formData.pickup})</span>
                          <span>{formatCurrency(costBreakdown.pickupCost)}</span>
                        </div>
                      )}
                      {costBreakdown.dropCost > 0 && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Drop Extra ({formData.drop})</span>
                          <span>{formatCurrency(costBreakdown.dropCost)}</span>
                        </div>
                      )}
                    </>
                  )}
                  {costBreakdown.pickupDropExtra > 0 && (costBreakdown.pickupCost === 0 && costBreakdown.dropCost === 0) && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Pickup/Drop</span>
                      <span>{formatCurrency(costBreakdown.pickupDropExtra)}</span>
                    </div>
                  )}
                  {formData.optionalCosts.foodCost > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Food</span>
                      <span>{formatCurrency(formData.optionalCosts.foodCost)}</span>
                    </div>
                  )}
                  {formData.optionalCosts.stayCost > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Stay</span>
                      <span>{formatCurrency(formData.optionalCosts.stayCost)}</span>
                    </div>
                  )}
                  {formData.optionalCosts.activitiesCost > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Activities</span>
                      <span>{formatCurrency(formData.optionalCosts.activitiesCost)}</span>
                    </div>
                  )}
                  {formData.optionalCosts.miscCost > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Miscellaneous</span>
                      <span>{formatCurrency(formData.optionalCosts.miscCost)}</span>
                    </div>
                  )}
                  <div className="border-t pt-3">
                    <div className="flex justify-between">
                      <span className="font-bold text-gray-900">Total Cost</span>
                      <span className="font-bold text-primary-600 text-lg">
                        {formatCurrency(costBreakdown.totalCost)}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">
                  Fill the form to see cost breakdown
                </p>
              )}
            </div>

            {/* Booking Type Info */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                {formData.bookingType}
              </h3>
              <p className="text-sm text-gray-600">
                {formData.bookingType === 'Book Now' 
                  ? 'Immediate booking request. Admin approval required before confirmation.'
                  : 'Advanced booking with detailed planning. Admin will contact you for further arrangements.'
                }
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingForm;
