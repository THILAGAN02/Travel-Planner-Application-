import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  MapPin, Clock, Users, Car, Star, Check, X, 
  Calendar, Phone, Mail, ArrowLeft, Download
} from 'lucide-react';
import { packageAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency, getDurationDisplay } from '../utils/helpers';
import toast from 'react-hot-toast';
import Map from '../components/Map';
import Itinerary from '../components/Itinerary';
import ErrorBoundary from '../components/ErrorBoundary';

const PackageDetails = () => {
  const { id } = useParams();
  const [packageData, setPackageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDuration, setSelectedDuration] = useState('');

  useEffect(() => {
    fetchPackageDetails();
  }, [id]);

  const fetchPackageDetails = async () => {
    try {
      setLoading(true);
      const response = await packageAPI.getById(id);
      
      if (!response.data) {
        throw new Error('Package data not found');
      }
      
      setPackageData(response.data);
      if (response.data.durationOptions?.length > 0) {
        setSelectedDuration(response.data.durationOptions[0]);
      }
    } catch (error) {
      console.error('Error fetching package details:', error);
      toast.error('Failed to load package details');
      setPackageData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    try {
      const baseURL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await fetch(`${baseURL}/packages/${id}/pdf`);
      if (!response.ok) {
        throw new Error('Failed to generate document');
      }

      const htmlContent = await response.text();
      const url = window.URL.createObjectURL(new Blob([htmlContent], { type: 'text/html' }));
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `${packageData.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_details.html`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success('Document downloaded successfully!');
    } catch (error) {
      console.error('Error downloading document:', error);
      toast.error('Failed to download document');
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" text="Loading package details..." />;
  }

  if (!packageData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Package Not Found</h2>
          <p className="text-gray-600 mb-6">The package you're looking for doesn't exist.</p>
          <Link to="/" className="btn-primary">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const defaultImage = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80';
  const selectedDurationCost = packageData.durationCosts?.[selectedDuration] || 0;
  const totalBaseCost = packageData.baseCost + selectedDurationCost;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Back Button */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link 
            to="/" 
            className="inline-flex items-center text-gray-600 hover:text-gray-900 transition-colors duration-200"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Packages
          </Link>
        </div>
      </div>

      {/* Hero Image */}
      <div className="relative h-96 overflow-hidden">
        <img
          src={packageData.imageUrl || defaultImage}
          alt={packageData.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.src = defaultImage;
          }}
        />
        <div className="absolute inset-0 bg-black bg-opacity-40"></div>
        <div className="absolute bottom-8 left-8 text-white">
          <h1 className="text-4xl font-bold mb-2">{packageData.name}</h1>
          <div className="flex items-center text-lg">
            <MapPin className="h-5 w-5 mr-2" />
            {packageData.location}
          </div>
        </div>
        <div className="absolute top-8 right-8 bg-white rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-primary-600">
            {formatCurrency(totalBaseCost)}
          </div>
          <div className="text-sm text-gray-600">per person</div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Overview */}
            <div className="card p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Overview</h2>
              <p className="text-gray-700 leading-relaxed">{packageData.description}</p>
            </div>

            {/* Duration Options */}
            <div className="card p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Duration Options</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {packageData.durationOptions.map((duration) => {
                  const durationCost = packageData.durationCosts?.[duration] || 0;
                  const cost = packageData.baseCost + durationCost;
                  const isSelected = selectedDuration === duration;
                  
                  return (
                    <button
                      key={duration}
                      onClick={() => setSelectedDuration(duration)}
                      className={`p-4 rounded-lg border-2 transition-colors duration-200 ${
                        isSelected
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-center">
                        <div className="font-semibold text-gray-900">
                          {getDurationDisplay(duration)}
                        </div>
                        <div className="text-primary-600 font-bold">
                          {formatCurrency(cost)}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Travel Plan */}
            <div className="card p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Travel Plan</h2>
              <div className="prose prose-gray max-w-none">
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                  {packageData.travelPlan}
                </p>
              </div>
            </div>

            {/* Highlights */}
            {packageData.highlights && packageData.highlights.length > 0 && (
              <div className="card p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Highlights</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {packageData.highlights.map((highlight, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <Star className="h-5 w-5 text-yellow-500 flex-shrink-0" />
                      <span className="text-gray-700">{highlight}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Inclusions & Exclusions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Inclusions */}
              {packageData.inclusions && packageData.inclusions.length > 0 && (
                <div className="card p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                    <Check className="h-5 w-5 text-green-500 mr-2" />
                    Inclusions
                  </h3>
                  <ul className="space-y-2">
                    {packageData.inclusions.map((inclusion, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700 text-sm">{inclusion}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Exclusions */}
              {packageData.exclusions && packageData.exclusions.length > 0 && (
                <div className="card p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                    <X className="h-5 w-5 text-red-500 mr-2" />
                    Exclusions
                  </h3>
                  <ul className="space-y-2">
                    {packageData.exclusions.map((exclusion, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <X className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700 text-sm">{exclusion}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Stay Details */}
            <div className="card p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Accommodation</h2>
              <p className="text-gray-700 leading-relaxed">{packageData.stayDetails}</p>
            </div>

            {/* Location Map */}
            <div className="card p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                <MapPin className="h-6 w-6 text-primary-600 mr-2" />
                Location & Attractions
              </h2>
              <div className="mb-4">
                <p className="text-gray-600 mb-4">
                  Explore the beautiful destination and discover nearby attractions you'll visit during your trip.
                </p>
                <ErrorBoundary fallbackMessage="Unable to load map. Please try refreshing the page.">
                  <Map
                    latitude={packageData.coordinates?.latitude || 20.5937}
                    longitude={packageData.coordinates?.longitude || 78.9629}
                    locationName={packageData.location || 'Unknown Location'}
                    attractions={packageData.attractions || []}
                    height="400px"
                    zoom={packageData.coordinates?.latitude ? 10 : 5}
                  />
                </ErrorBoundary>
              </div>
              {packageData.attractions && packageData.attractions.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-semibold text-gray-900 mb-3">Key Attractions</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {packageData.attractions.map((attraction, index) => (
                      <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                        <div className="bg-primary-100 text-primary-600 rounded-full p-1.5">
                          <MapPin className="h-3 w-3" />
                        </div>
                        <div>
                          <h5 className="font-medium text-gray-900">{attraction.name}</h5>
                          {attraction.description && (
                            <p className="text-sm text-gray-600 mt-1">{attraction.description}</p>
                          )}
                          {attraction.type && (
                            <span className="inline-block bg-primary-100 text-primary-800 text-xs px-2 py-1 rounded-full mt-1">
                              {attraction.type}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Detailed Itinerary */}
            {selectedDuration && (
              <div className="card p-6">
                <ErrorBoundary fallbackMessage="Unable to load itinerary. Please try selecting a different duration.">
                  <Itinerary duration={selectedDuration} packageData={packageData} />
                </ErrorBoundary>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Info */}
            <div className="card p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Info</h3>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Clock className="h-5 w-5 text-gray-400" />
                  <div>
                    <div className="font-medium text-gray-900">Duration</div>
                    <div className="text-sm text-gray-600">
                      {selectedDuration ? getDurationDisplay(selectedDuration) : 'Multiple options'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Car className="h-5 w-5 text-gray-400" />
                  <div>
                    <div className="font-medium text-gray-900">Transport</div>
                    <div className="text-sm text-gray-600">
                      {packageData.vehicles.join(', ')}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Users className="h-5 w-5 text-gray-400" />
                  <div>
                    <div className="font-medium text-gray-900">Group Size</div>
                    <div className="text-sm text-gray-600">1-50 persons</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Pricing */}
            <div className="card p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Pricing</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Base Cost</span>
                  <span className="font-medium">{formatCurrency(packageData.baseCost)}</span>
                </div>
                {selectedDurationCost > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Duration Extra</span>
                    <span className="font-medium">{formatCurrency(selectedDurationCost)}</span>
                  </div>
                )}
                <div className="border-t pt-3">
                  <div className="flex justify-between">
                    <span className="font-semibold text-gray-900">Total per person</span>
                    <span className="font-bold text-primary-600 text-lg">
                      {formatCurrency(totalBaseCost)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-4 text-xs text-gray-500">
                * Final cost may vary based on transport, group size, and optional services
              </div>
            </div>

            {/* Booking Actions */}
            <div className="card p-6">
              <div className="space-y-3">
                <Link
                  to={`/book/${packageData._id}?duration=${selectedDuration}`}
                  className="w-full btn-primary text-center block"
                >
                  Book Now
                </Link>
                <Link
                  to={`/book/${packageData._id}?duration=${selectedDuration}&type=advanced`}
                  className="w-full btn-outline text-center block"
                >
                  Advanced Booking
                </Link>
                <button
                  onClick={handleDownloadPDF}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold px-4 py-3 rounded-lg transition-colors duration-200 flex items-center justify-center"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download Details
                </button>
              </div>
            </div>

            {/* Contact Info */}
            <div className="card p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Need Help?</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Phone className="h-5 w-5 text-gray-400" />
                  <div>
                    <div className="font-medium text-gray-900">Call Us</div>
                    <div className="text-sm text-gray-600">+91 98765 43210</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Mail className="h-5 w-5 text-gray-400" />
                  <div>
                    <div className="font-medium text-gray-900">Email Us</div>
                    <div className="text-sm text-gray-600">info@travelplanner.com</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PackageDetails;
