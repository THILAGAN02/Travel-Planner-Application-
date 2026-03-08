import React from 'react';
import { MapPin, Mail, Phone, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <MapPin className="h-8 w-8 text-primary-400" />
              <span className="text-xl font-bold">Travel Planner 2.0</span>
            </div>
            <p className="text-gray-300 mb-4 max-w-md">
              Your ultimate destination for planning amazing trips across India. 
              We offer carefully curated travel packages to the most beautiful 
              destinations in the country.
            </p>
            <div className="flex space-x-4">
              <div className="flex items-center space-x-2 text-gray-300">
                <Mail className="h-4 w-4" />
                <span className="text-sm">info@travelplanner.com</span>
              </div>
            </div>
            <div className="flex items-center space-x-2 text-gray-300 mt-2">
              <Phone className="h-4 w-4" />
              <span className="text-sm">+91 98765 43210</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <a href="/" className="text-gray-300 hover:text-white transition-colors duration-200">
                  Home
                </a>
              </li>
              <li>
                <a href="/dashboard" className="text-gray-300 hover:text-white transition-colors duration-200">
                  My Bookings
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-white transition-colors duration-200">
                  About Us
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-white transition-colors duration-200">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Popular Destinations */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Popular Destinations</h3>
            <ul className="space-y-2">
              <li>
                <span className="text-gray-300">Goa</span>
              </li>
              <li>
                <span className="text-gray-300">Ooty</span>
              </li>
              <li>
                <span className="text-gray-300">Munnar</span>
              </li>
              <li>
                <span className="text-gray-300">Shimla</span>
              </li>
              <li>
                <span className="text-gray-300">Andaman Islands</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              © 2024 Travel Planner 2.0. All rights reserved.
            </p>
            <div className="flex items-center space-x-1 text-gray-400 text-sm mt-4 md:mt-0">
              <span>Made with</span>
              <Heart className="h-4 w-4 text-red-500" />
              <span>for travelers</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
