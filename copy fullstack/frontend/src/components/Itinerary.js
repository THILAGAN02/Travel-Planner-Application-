import React, { useState } from 'react';
import { 
  Clock, MapPin, Camera, Utensils, Bed, 
  Activity, ChevronDown, ChevronUp, Star 
} from 'lucide-react';

const Itinerary = ({ duration, packageData }) => {
  const [expandedDays, setExpandedDays] = useState({});

  // Validate inputs
  if (!duration || !packageData) {
    return (
      <div className="text-center py-8">
        <Clock className="h-8 w-8 mx-auto mb-2 text-gray-400" />
        <p className="text-gray-500">Please select a duration to view the itinerary</p>
      </div>
    );
  }

  const toggleDay = (dayIndex) => {
    setExpandedDays(prev => ({
      ...prev,
      [dayIndex]: !prev[dayIndex]
    }));
  };

  // Generate itinerary based on duration and package data
  const generateItinerary = (duration, packageData) => {
    // Parse duration correctly - extract only the first number (days)
    let days = 1;
    
    if (duration.includes('D')) {
      // For formats like "1D1N", "2D1N", "3D2N"
      const match = duration.match(/^(\d+)D/);
      days = match ? parseInt(match[1]) : 1;
    } else if (duration.includes('Day')) {
      // For formats like "1 Day", "3 Days", "5 Days"
      const match = duration.match(/^(\d+)\s*Day/);
      days = match ? parseInt(match[1]) : 1;
    } else {
      // Fallback: extract first number
      const match = duration.match(/^(\d+)/);
      days = match ? parseInt(match[1]) : 1;
    }
    
    const nights = Math.max(0, days - 1);
    
    // Base itinerary templates for different destinations
    const itineraryTemplates = {
      'Goa': {
        1: [
          {
            day: 1,
            title: 'Beach Paradise & Sunset',
            activities: [
              { time: '09:00', icon: MapPin, activity: 'Arrival & Check-in', description: 'Arrive at your beachside accommodation' },
              { time: '11:00', icon: Camera, activity: 'Baga Beach', description: 'Relax on golden sands, water sports available' },
              { time: '13:00', icon: Utensils, activity: 'Beachside Lunch', description: 'Fresh seafood at a beach shack' },
              { time: '15:00', icon: Activity, activity: 'Water Sports', description: 'Parasailing, jet skiing, or banana boat rides' },
              { time: '18:00', icon: Camera, activity: 'Anjuna Beach Sunset', description: 'Watch spectacular sunset with flea market' },
              { time: '20:00', icon: Utensils, activity: 'Dinner & Nightlife', description: 'Goan cuisine and beach parties' }
            ]
          }
        ],
        3: [
          {
            day: 1,
            title: 'North Goa Beaches',
            activities: [
              { time: '09:00', icon: MapPin, activity: 'Arrival & Check-in', description: 'Settle into your beach resort' },
              { time: '11:00', icon: Camera, activity: 'Calangute Beach', description: 'Queen of beaches with water sports' },
              { time: '13:00', icon: Utensils, activity: 'Beach Lunch', description: 'Authentic Goan fish curry rice' },
              { time: '15:00', icon: Activity, activity: 'Baga Beach', description: 'Shopping and beach activities' },
              { time: '18:00', icon: Camera, activity: 'Anjuna Sunset', description: 'Sunset point and flea market' },
              { time: '20:00', icon: Utensils, activity: 'Night Market', description: 'Saturday night market (if weekend)' }
            ]
          },
          {
            day: 2,
            title: 'Old Goa Heritage',
            activities: [
              { time: '09:00', icon: MapPin, activity: 'Old Goa Churches', description: 'Basilica of Bom Jesus & Se Cathedral' },
              { time: '11:00', icon: Camera, activity: 'Spice Plantation', description: 'Guided tour with traditional lunch' },
              { time: '14:00', icon: Activity, activity: 'River Cruise', description: 'Mandovi River with cultural show' },
              { time: '17:00', icon: Camera, activity: 'Dona Paula', description: 'Scenic viewpoint and beach' },
              { time: '19:00', icon: Utensils, activity: 'Panjim City', description: 'Explore Latin Quarter and local cuisine' }
            ]
          },
          {
            day: 3,
            title: 'South Goa Serenity',
            activities: [
              { time: '09:00', icon: Camera, activity: 'Colva Beach', description: 'Pristine white sand beach' },
              { time: '11:00', icon: Activity, activity: 'Dolphin Spotting', description: 'Boat trip to see dolphins' },
              { time: '13:00', icon: Utensils, activity: 'Beach Resort Lunch', description: 'Relaxing meal with sea view' },
              { time: '15:00', icon: Camera, activity: 'Cabo de Rama Fort', description: 'Historic fort with panoramic views' },
              { time: '17:00', icon: MapPin, activity: 'Palolem Beach', description: 'Crescent-shaped paradise beach' },
              { time: '19:00', icon: Utensils, activity: 'Farewell Dinner', description: 'Traditional Goan feast' }
            ]
          }
        ]
      },
      'Kerala': {
        1: [
          {
            day: 1,
            title: 'Backwater Bliss',
            activities: [
              { time: '09:00', icon: MapPin, activity: 'Alleppey Arrival', description: 'Check into houseboat' },
              { time: '10:00', icon: Activity, activity: 'Backwater Cruise', description: 'Navigate through serene canals' },
              { time: '12:00', icon: Camera, activity: 'Village Visit', description: 'Experience local life and culture' },
              { time: '13:00', icon: Utensils, activity: 'Traditional Lunch', description: 'Kerala meals on banana leaf' },
              { time: '15:00', icon: Activity, activity: 'Coconut Farm Tour', description: 'Learn about coconut cultivation' },
              { time: '17:00', icon: Camera, activity: 'Sunset Cruise', description: 'Golden hour on backwaters' },
              { time: '19:00', icon: Utensils, activity: 'Seafood Dinner', description: 'Fresh catch with Kerala spices' }
            ]
          }
        ],
        5: [
          {
            day: 1,
            title: 'Munnar Hill Station',
            activities: [
              { time: '09:00', icon: MapPin, activity: 'Kochi to Munnar', description: 'Scenic drive through Western Ghats' },
              { time: '12:00', icon: Camera, activity: 'Tea Plantation Visit', description: 'Learn tea processing at Tata Tea Museum' },
              { time: '14:00', icon: Utensils, activity: 'Hill Station Lunch', description: 'Local cuisine with mountain views' },
              { time: '16:00', icon: Activity, activity: 'Echo Point', description: 'Natural echo phenomenon and lake' },
              { time: '18:00', icon: Camera, activity: 'Sunset at Top Station', description: 'Panoramic valley views' },
              { time: '20:00', icon: Bed, activity: 'Resort Check-in', description: 'Cozy mountain resort' }
            ]
          },
          {
            day: 2,
            title: 'Thekkady Wildlife',
            activities: [
              { time: '08:00', icon: MapPin, activity: 'Travel to Thekkady', description: 'Journey through spice gardens' },
              { time: '10:00', icon: Activity, activity: 'Periyar Wildlife Sanctuary', description: 'Boat safari to spot elephants' },
              { time: '13:00', icon: Utensils, activity: 'Spice Garden Lunch', description: 'Organic meal with fresh spices' },
              { time: '15:00', icon: Camera, activity: 'Spice Plantation Tour', description: 'Cardamom, pepper, and vanilla farms' },
              { time: '17:00', icon: Activity, activity: 'Bamboo Rafting', description: 'Eco-friendly adventure activity' },
              { time: '19:00', icon: Utensils, activity: 'Traditional Dinner', description: 'Kerala sadya with cultural show' }
            ]
          },
          {
            day: 3,
            title: 'Alleppey Backwaters',
            activities: [
              { time: '09:00', icon: MapPin, activity: 'Houseboat Check-in', description: 'Traditional Kerala houseboat' },
              { time: '10:00', icon: Activity, activity: 'Backwater Cruise', description: 'Navigate through Vembanad Lake' },
              { time: '12:00', icon: Camera, activity: 'Village Interactions', description: 'Meet local fishermen and farmers' },
              { time: '13:00', icon: Utensils, activity: 'Onboard Lunch', description: 'Fresh fish curry and rice' },
              { time: '15:00', icon: Activity, activity: 'Canoe Ride', description: 'Explore narrow canals' },
              { time: '17:00', icon: Camera, activity: 'Sunset Photography', description: 'Golden hour on backwaters' },
              { time: '19:00', icon: Bed, activity: 'Overnight on Houseboat', description: 'Sleep under the stars' }
            ]
          },
          {
            day: 4,
            title: 'Kochi Heritage',
            activities: [
              { time: '09:00', icon: MapPin, activity: 'Fort Kochi Exploration', description: 'Colonial architecture and history' },
              { time: '10:00', icon: Camera, activity: 'Chinese Fishing Nets', description: 'Iconic fishing method demonstration' },
              { time: '11:00', icon: Activity, activity: 'Mattancherry Palace', description: 'Dutch Palace with Kerala murals' },
              { time: '13:00', icon: Utensils, activity: 'Jew Town Lunch', description: 'Historic area with antique shops' },
              { time: '15:00', icon: Camera, activity: 'Synagogue Visit', description: 'Paradesi Synagogue tour' },
              { time: '17:00', icon: Activity, activity: 'Kathakali Performance', description: 'Traditional dance drama' },
              { time: '19:00', icon: Utensils, activity: 'Seafood Dinner', description: 'Harbor-side dining experience' }
            ]
          },
          {
            day: 5,
            title: 'Departure & Shopping',
            activities: [
              { time: '09:00', icon: Activity, activity: 'Ayurvedic Spa', description: 'Rejuvenating Kerala massage' },
              { time: '11:00', icon: Camera, activity: 'Lulu Mall', description: 'Shopping for spices and souvenirs' },
              { time: '13:00', icon: Utensils, activity: 'Farewell Lunch', description: 'Traditional Kerala feast' },
              { time: '15:00', icon: MapPin, activity: 'Airport Transfer', description: 'Departure with memories' }
            ]
          }
        ]
      }
    };

    // Get location name from package data
    const location = packageData?.location || 'India';
    const locationKey = Object.keys(itineraryTemplates).find(key => 
      location.toLowerCase().includes(key.toLowerCase())
    );

    // Use template if available, otherwise generate generic itinerary
    if (locationKey && itineraryTemplates[locationKey][days]) {
      return itineraryTemplates[locationKey][days];
    }

    // Generic itinerary generation
    const genericItinerary = [];
    for (let i = 1; i <= days; i++) {
      const activities = [
        { time: '09:00', icon: MapPin, activity: 'Morning Exploration', description: `Discover local attractions in ${location}` },
        { time: '11:00', icon: Camera, activity: 'Sightseeing', description: 'Visit famous landmarks and viewpoints' },
        { time: '13:00', icon: Utensils, activity: 'Local Cuisine', description: 'Taste authentic regional dishes' },
        { time: '15:00', icon: Activity, activity: 'Cultural Experience', description: 'Engage with local culture and traditions' },
        { time: '17:00', icon: Camera, activity: 'Scenic Views', description: 'Capture beautiful landscapes' },
        { time: '19:00', icon: Utensils, activity: 'Evening Dining', description: 'Enjoy dinner at local restaurants' }
      ];

      if (i === 1) {
        activities[0] = { time: '09:00', icon: MapPin, activity: 'Arrival & Check-in', description: 'Arrive and settle into accommodation' };
      }
      if (i === days) {
        activities.push({ time: '15:00', icon: MapPin, activity: 'Departure', description: 'Check-out and departure' });
      }

      genericItinerary.push({
        day: i,
        title: i === 1 ? 'Arrival & First Impressions' : 
               i === days ? 'Final Exploration & Departure' : 
               `Day ${i} Adventures`,
        activities
      });
    }

    return genericItinerary;
  };

  // Parse duration for display
  let days = 1;
  if (duration.includes('D')) {
    const match = duration.match(/^(\d+)D/);
    days = match ? parseInt(match[1]) : 1;
  } else if (duration.includes('Day')) {
    const match = duration.match(/^(\d+)\s*Day/);
    days = match ? parseInt(match[1]) : 1;
  } else {
    const match = duration.match(/^(\d+)/);
    days = match ? parseInt(match[1]) : 1;
  }
  const nights = Math.max(0, days - 1);

  const itinerary = generateItinerary(duration, packageData);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-gray-900">
          {duration} Itinerary
        </h3>
        <div className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
          {days} Day{days > 1 ? 's' : ''} • {nights} Night{nights !== 1 ? 's' : ''}
        </div>
      </div>

      {itinerary.map((day, dayIndex) => (
        <div key={dayIndex} className="border border-gray-200 rounded-lg overflow-hidden">
          <button
            onClick={() => toggleDay(dayIndex)}
            className="w-full px-6 py-4 bg-gradient-to-r from-primary-50 to-primary-100 hover:from-primary-100 hover:to-primary-150 transition-colors duration-200 flex items-center justify-between"
          >
            <div className="flex items-center space-x-4">
              <div className="bg-primary-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold">
                {day.day}
              </div>
              <div className="text-left">
                <h4 className="font-bold text-gray-900">Day {day.day}</h4>
                <p className="text-gray-600">{day.title}</p>
              </div>
            </div>
            {expandedDays[dayIndex] ? (
              <ChevronUp className="h-5 w-5 text-gray-500" />
            ) : (
              <ChevronDown className="h-5 w-5 text-gray-500" />
            )}
          </button>

          {expandedDays[dayIndex] && (
            <div className="px-6 py-4 bg-white">
              <div className="space-y-4">
                {day.activities.map((activity, activityIndex) => (
                  <div key={activityIndex} className="flex items-start space-x-4 p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                    <div className="flex-shrink-0">
                      <div className="bg-primary-100 text-primary-600 rounded-full p-2">
                        <activity.icon className="h-4 w-4" />
                      </div>
                    </div>
                    <div className="flex-grow">
                      <div className="flex items-center space-x-2 mb-1">
                        <Clock className="h-3 w-3 text-gray-400" />
                        <span className="text-sm font-medium text-gray-600">{activity.time}</span>
                      </div>
                      <h5 className="font-semibold text-gray-900 mb-1">{activity.activity}</h5>
                      <p className="text-sm text-gray-600">{activity.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}

      <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <div className="flex items-start space-x-2">
          <Star className="h-5 w-5 text-yellow-600 mt-0.5" />
          <div>
            <h4 className="font-semibold text-yellow-800">Important Notes</h4>
            <ul className="text-sm text-yellow-700 mt-1 space-y-1">
              <li>• Timings are approximate and may vary based on weather and local conditions</li>
              <li>• Some activities may require advance booking or have seasonal availability</li>
              <li>• Meals and accommodation are included as per package details</li>
              <li>• Local guide will be provided for cultural and historical sites</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Itinerary;
