import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, Users, Car } from 'lucide-react';
import { formatCurrency, getDurationDisplay } from '../utils/helpers';

const PackageCard = ({ package: pkg }) => {
  const defaultImage = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';

  return (
    <div className="card hover:shadow-xl transition-shadow duration-300 group">
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={pkg.imageUrl || defaultImage}
          alt={pkg.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.target.src = defaultImage;
          }}
        />
        <div className="absolute top-4 right-4">
          <span className="bg-primary-600 text-white px-2 py-1 rounded-full text-xs font-medium">
            From {formatCurrency(pkg.baseCost)}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Header */}
        <div className="mb-4">
          <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors duration-200">
            {pkg.name}
          </h3>
          <div className="flex items-center text-gray-600 mb-2">
            <MapPin className="h-4 w-4 mr-1" />
            <span className="text-sm">{pkg.location}</span>
          </div>
        </div>

        {/* Description */}
        <p className="text-gray-600 text-sm mb-4 line-clamp-3">
          {pkg.description}
        </p>

        {/* Features */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex items-center text-gray-600">
            <Clock className="h-4 w-4 mr-2" />
            <span className="text-sm">
              {pkg.durationOptions?.length > 0 
                ? getDurationDisplay(pkg.durationOptions[0])
                : 'Multiple options'
              }
            </span>
          </div>
          <div className="flex items-center text-gray-600">
            <Car className="h-4 w-4 mr-2" />
            <span className="text-sm">
              {pkg.vehicles?.length > 0 
                ? `${pkg.vehicles.length} vehicle${pkg.vehicles.length > 1 ? 's' : ''}`
                : 'Transport included'
              }
            </span>
          </div>
        </div>

        {/* Highlights */}
        {pkg.highlights && pkg.highlights.length > 0 && (
          <div className="mb-4">
            <div className="flex flex-wrap gap-1">
              {pkg.highlights.slice(0, 3).map((highlight, index) => (
                <span
                  key={index}
                  className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs"
                >
                  {highlight}
                </span>
              ))}
              {pkg.highlights.length > 3 && (
                <span className="text-gray-500 text-xs px-2 py-1">
                  +{pkg.highlights.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex space-x-3">
          <Link
            to={`/package/${pkg._id}`}
            className="flex-1 btn-outline text-center"
          >
            View Details
          </Link>
          <Link
            to={`/book/${pkg._id}`}
            className="flex-1 btn-primary text-center"
          >
            Book Now
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PackageCard;
