import React, { useState, useEffect } from 'react';
import { 
  Plus, Edit, Trash2, Eye, Search, Filter, 
  MapPin, Clock, DollarSign, Users, X 
} from 'lucide-react';
import { adminAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency, getDurationDisplay } from '../utils/helpers';
import toast from 'react-hot-toast';

const AdminPackages = () => {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPackage, setEditingPackage] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    isActive: ''
  });

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    durationOptions: ['1D1N'],
    baseCost: '',
    location: '',
    travelPlan: '',
    vehicles: ['Car'],
    stayDetails: '',
    imageUrl: '',
    highlights: [''],
    inclusions: [''],
    exclusions: [''],
    durationCosts: {},
    pickupDropExtra: 500,
    isActive: true
  });

  useEffect(() => {
    fetchPackages();
  }, [filters]);

  const fetchPackages = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.isActive !== '') params.isActive = filters.isActive;
      
      const response = await adminAPI.packages.getAll(params);
      let packagesData = response.data || [];
      
      // Apply search filter
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        packagesData = packagesData.filter(pkg => 
          pkg.name.toLowerCase().includes(searchTerm) ||
          pkg.location.toLowerCase().includes(searchTerm) ||
          pkg.description.toLowerCase().includes(searchTerm)
        );
      }
      
      setPackages(packagesData);
    } catch (error) {
      console.error('Error fetching packages:', error);
      toast.error('Failed to load packages');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Prepare data
      const packageData = {
        ...formData,
        baseCost: parseFloat(formData.baseCost),
        pickupDropExtra: parseFloat(formData.pickupDropExtra),
        highlights: formData.highlights.filter(h => h.trim()),
        inclusions: formData.inclusions.filter(i => i.trim()),
        exclusions: formData.exclusions.filter(e => e.trim()),
        durationCosts: Object.fromEntries(Object.entries(formData.durationCosts).map(([k, v]) => [k, parseFloat(v) || 0]))
      };

      if (editingPackage) {
        await adminAPI.packages.update(editingPackage._id, packageData);
        toast.success('Package updated successfully!');
      } else {
        await adminAPI.packages.create(packageData);
        toast.success('Package created successfully!');
      }
      
      setShowModal(false);
      resetForm();
      fetchPackages();
    } catch (error) {
      console.error('Error saving package:', error);
      toast.error(error.message || 'Failed to save package');
    }
  };

  const handleEdit = (pkg) => {
    setEditingPackage(pkg);
    setFormData({
      name: pkg.name,
      description: pkg.description,
      durationOptions: pkg.durationOptions,
      baseCost: pkg.baseCost.toString(),
      location: pkg.location,
      travelPlan: pkg.travelPlan,
      vehicles: pkg.vehicles,
      stayDetails: pkg.stayDetails,
      imageUrl: pkg.imageUrl || '',
      highlights: pkg.highlights?.length ? pkg.highlights : [''],
      inclusions: pkg.inclusions?.length ? pkg.inclusions : [''],
      exclusions: pkg.exclusions?.length ? pkg.exclusions : [''],
      durationCosts: pkg.durationCosts || {},
      pickupDropExtra: pkg.pickupDropExtra || 500,
      isActive: pkg.isActive
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to deactivate this package?')) {
      return;
    }

    try {
      await adminAPI.packages.delete(id);
      toast.success('Package deactivated successfully!');
      fetchPackages();
    } catch (error) {
      console.error('Error deleting package:', error);
      toast.error('Failed to deactivate package');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      durationOptions: ['1D1N'],
      baseCost: '',
      location: '',
      travelPlan: '',
      vehicles: ['Car'],
      stayDetails: '',
      imageUrl: '',
      highlights: [''],
      inclusions: [''],
      exclusions: [''],
      durationCosts: {},
      pickupDropExtra: 500,
      isActive: true
    });
    setEditingPackage(null);
  };

  const addArrayField = (field) => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], '']
    }));
  };

  const removeArrayField = (field, index) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  const updateArrayField = (field, index, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }));
  };

  const durationOptions = ['1D1N', '2D1N', '3D2N', '4D3N', '5D4N', '6D5N'];
  const vehicleOptions = ['Car', 'Van', 'Bus', 'Bike'];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Manage Packages</h1>
              <p className="text-gray-600 mt-1">Create and manage travel packages</p>
            </div>
            <button
              onClick={() => {
                resetForm();
                setShowModal(true);
              }}
              className="btn-primary flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Add Package</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="bg-white rounded-lg p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search packages..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  className="pl-10 input-field"
                />
              </div>
            </div>
            <div className="sm:w-48">
              <select
                value={filters.isActive}
                onChange={(e) => setFilters(prev => ({ ...prev, isActive: e.target.value }))}
                className="input-field"
              >
                <option value="">All Packages</option>
                <option value="true">Active Only</option>
                <option value="false">Inactive Only</option>
              </select>
            </div>
            <button
              onClick={() => setFilters({ search: '', isActive: '' })}
              className="btn-outline flex items-center space-x-2"
            >
              <Filter className="h-4 w-4" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        {/* Packages List */}
        {loading ? (
          <LoadingSpinner size="lg" text="Loading packages..." />
        ) : packages.length === 0 ? (
          <div className="bg-white rounded-lg p-12 text-center">
            <MapPin className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {filters.search || filters.isActive ? 'No packages found' : 'No packages yet'}
            </h3>
            <p className="text-gray-600 mb-6">
              {filters.search || filters.isActive 
                ? 'Try adjusting your filters to see more results.'
                : 'Create your first travel package to get started.'
              }
            </p>
            <button
              onClick={() => {
                resetForm();
                setShowModal(true);
              }}
              className="btn-primary"
            >
              Create Package
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {packages.map((pkg) => (
              <div key={pkg._id} className="bg-white rounded-lg shadow-sm border overflow-hidden">
                <div className="relative h-48">
                  <img
                    src={pkg.imageUrl || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'}
                    alt={pkg.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';
                    }}
                  />
                  <div className="absolute top-4 right-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      pkg.isActive 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {pkg.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{pkg.name}</h3>
                  <div className="flex items-center text-gray-600 mb-3">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span className="text-sm">{pkg.location}</span>
                  </div>
                  
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{pkg.description}</p>
                  
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center space-x-2">
                      <DollarSign className="h-4 w-4 text-gray-400" />
                      <div>
                        <div className="text-xs text-gray-500">Base Cost</div>
                        <div className="text-sm font-medium">{formatCurrency(pkg.baseCost)}</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-gray-400" />
                      <div>
                        <div className="text-xs text-gray-500">Durations</div>
                        <div className="text-sm font-medium">{pkg.durationOptions.length} options</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEdit(pkg)}
                      className="flex-1 btn-outline flex items-center justify-center space-x-1"
                    >
                      <Edit className="h-4 w-4" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleDelete(pkg._id)}
                      className="btn-secondary text-red-600 hover:text-red-700 hover:bg-red-50 flex items-center justify-center"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-screen overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">
                {editingPackage ? 'Edit Package' : 'Create New Package'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="label">Package Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="input-field"
                    placeholder="Enter package name"
                  />
                </div>
                <div>
                  <label className="label">Location *</label>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                    className="input-field"
                    placeholder="Enter location"
                  />
                </div>
              </div>

              <div>
                <label className="label">Description *</label>
                <textarea
                  required
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="input-field"
                  rows="3"
                  placeholder="Enter package description"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="label">Base Cost (₹) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.baseCost}
                    onChange={(e) => setFormData(prev => ({ ...prev, baseCost: e.target.value }))}
                    className="input-field"
                    placeholder="Enter base cost"
                  />
                </div>
                <div>
                  <label className="label">Pickup/Drop Extra (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.pickupDropExtra}
                    onChange={(e) => setFormData(prev => ({ ...prev, pickupDropExtra: e.target.value }))}
                    className="input-field"
                    placeholder="Enter pickup/drop extra cost"
                  />
                </div>
              </div>

              <div>
                <label className="label">Image URL</label>
                <input
                  type="url"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData(prev => ({ ...prev, imageUrl: e.target.value }))}
                  className="input-field"
                  placeholder="Enter image URL"
                />
              </div>

              {/* Duration Options */}
              <div>
                <label className="label">Duration Options *</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {durationOptions.map(duration => (
                    <label key={duration} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.durationOptions.includes(duration)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFormData(prev => ({
                              ...prev,
                              durationOptions: [...prev.durationOptions, duration]
                            }));
                          } else {
                            setFormData(prev => ({
                              ...prev,
                              durationOptions: prev.durationOptions.filter(d => d !== duration)
                            }));
                          }
                        }}
                        className="rounded border-gray-300"
                      />
                      <span className="text-sm">{getDurationDisplay(duration)}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Vehicle Options */}
              <div>
                <label className="label">Vehicle Options *</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {vehicleOptions.map(vehicle => (
                    <label key={vehicle} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.vehicles.includes(vehicle)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFormData(prev => ({
                              ...prev,
                              vehicles: [...prev.vehicles, vehicle]
                            }));
                          } else {
                            setFormData(prev => ({
                              ...prev,
                              vehicles: prev.vehicles.filter(v => v !== vehicle)
                            }));
                          }
                        }}
                        className="rounded border-gray-300"
                      />
                      <span className="text-sm">{vehicle}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="label">Travel Plan *</label>
                <textarea
                  required
                  value={formData.travelPlan}
                  onChange={(e) => setFormData(prev => ({ ...prev, travelPlan: e.target.value }))}
                  className="input-field"
                  rows="4"
                  placeholder="Enter detailed travel plan"
                />
              </div>

              <div>
                <label className="label">Stay Details *</label>
                <textarea
                  required
                  value={formData.stayDetails}
                  onChange={(e) => setFormData(prev => ({ ...prev, stayDetails: e.target.value }))}
                  className="input-field"
                  rows="3"
                  placeholder="Enter accommodation details"
                />
              </div>

              {/* Dynamic Arrays */}
              {['highlights', 'inclusions', 'exclusions'].map(field => (
                <div key={field}>
                  <div className="flex justify-between items-center mb-2">
                    <label className="label capitalize">{field}</label>
                    <button
                      type="button"
                      onClick={() => addArrayField(field)}
                      className="text-primary-600 hover:text-primary-700 text-sm"
                    >
                      + Add {field.slice(0, -1)}
                    </button>
                  </div>
                  <div className="space-y-2">
                    {formData[field].map((item, index) => (
                      <div key={index} className="flex space-x-2">
                        <input
                          type="text"
                          value={item}
                          onChange={(e) => updateArrayField(field, index, e.target.value)}
                          className="input-field flex-1"
                          placeholder={`Enter ${field.slice(0, -1)}`}
                        />
                        {formData[field].length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeArrayField(field, index)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                  className="rounded border-gray-300"
                />
                <label htmlFor="isActive" className="text-sm font-medium text-gray-700">
                  Package is active
                </label>
              </div>

              <div className="flex space-x-4 pt-6 border-t">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="flex-1 btn-primary">
                  {editingPackage ? 'Update Package' : 'Create Package'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPackages;
