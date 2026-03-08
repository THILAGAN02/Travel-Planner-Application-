const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Package = require('../models/Package');

// Load environment variables
dotenv.config();

// Map data for existing packages
const packageMapData = {
  'Ooty, Tamil Nadu': {
    coordinates: { latitude: 11.4064, longitude: 76.6932 },
    attractions: [
      { name: 'Botanical Gardens', description: 'Beautiful botanical garden with rare plants', type: 'Park', lat: 11.4064, lng: 76.6932 },
      { name: 'Doddabetta Peak', description: 'Highest peak in Nilgiri Hills', type: 'Viewpoint', lat: 11.3994, lng: 76.7337 },
      { name: 'Ooty Lake', description: 'Artificial lake perfect for boating', type: 'Other', lat: 11.4102, lng: 76.6950 },
      { name: 'Rose Garden', description: 'Beautiful rose garden with thousands of varieties', type: 'Park', lat: 11.4078, lng: 76.6947 },
      { name: 'Tea Factory', description: 'Learn about tea processing', type: 'Museum', lat: 11.4120, lng: 76.6980 }
    ]
  },
  'Kodaikanal, Tamil Nadu': {
    coordinates: { latitude: 10.2381, longitude: 77.4892 },
    attractions: [
      { name: 'Kodai Lake', description: 'Star-shaped artificial lake', type: 'Other', lat: 10.2381, lng: 77.4892 },
      { name: 'Coaker\'s Walk', description: 'Scenic pedestrian path', type: 'Viewpoint', lat: 10.2304, lng: 77.4890 },
      { name: 'Bryant Park', description: 'Botanical garden with colorful flowers', type: 'Park', lat: 10.2370, lng: 77.4885 },
      { name: 'Pillar Rocks', description: 'Three giant rock pillars', type: 'Viewpoint', lat: 10.2180, lng: 77.4600 },
      { name: 'Silver Cascade Falls', description: 'Beautiful waterfall', type: 'Other', lat: 10.2050, lng: 77.4700 }
    ]
  },
  'Munnar, Kerala': {
    coordinates: { latitude: 10.0889, longitude: 77.0595 },
    attractions: [
      { name: 'Tea Plantations', description: 'Vast tea gardens with scenic views', type: 'Other', lat: 10.0889, lng: 77.0595 },
      { name: 'Eravikulam National Park', description: 'Home to endangered Nilgiri Tahr', type: 'Park', lat: 10.0970, lng: 77.0640 },
      { name: 'Mattupetty Dam', description: 'Concrete arch dam with boating', type: 'Other', lat: 10.1200, lng: 77.1100 },
      { name: 'Echo Point', description: 'Natural echo phenomenon', type: 'Viewpoint', lat: 10.1150, lng: 77.1050 },
      { name: 'Top Station', description: 'Highest point with panoramic views', type: 'Viewpoint', lat: 10.1300, lng: 77.1400 }
    ]
  },
  'Goa': {
    coordinates: { latitude: 15.2993, longitude: 74.1240 },
    attractions: [
      { name: 'Baga Beach', description: 'Famous for water sports and nightlife', type: 'Beach', lat: 15.5559, lng: 73.7516 },
      { name: 'Basilica of Bom Jesus', description: 'UNESCO World Heritage Site', type: 'Temple', lat: 15.5007, lng: 73.9115 },
      { name: 'Calangute Beach', description: 'Queen of beaches in Goa', type: 'Beach', lat: 15.5434, lng: 73.7554 },
      { name: 'Fort Aguada', description: 'Historic Portuguese fort', type: 'Fort', lat: 15.4942, lng: 73.7736 },
      { name: 'Anjuna Flea Market', description: 'Famous weekend market', type: 'Market', lat: 15.5739, lng: 73.7399 }
    ]
  },
  'Kerala Backwaters': {
    coordinates: { latitude: 9.4981, longitude: 76.3388 },
    attractions: [
      { name: 'Alleppey Backwaters', description: 'Serene backwater canals', type: 'Other', lat: 9.4981, lng: 76.3388 },
      { name: 'Kumarakom Bird Sanctuary', description: 'Bird watching paradise', type: 'Park', lat: 9.6178, lng: 76.4278 },
      { name: 'Vembanad Lake', description: 'Largest lake in Kerala', type: 'Other', lat: 9.5500, lng: 76.4000 },
      { name: 'Chinese Fishing Nets', description: 'Traditional fishing method', type: 'Other', lat: 9.9647, lng: 76.2429 },
      { name: 'Spice Plantations', description: 'Aromatic spice gardens', type: 'Other', lat: 9.5000, lng: 76.3500 }
    ]
  },
  'Rajasthan Desert': {
    coordinates: { latitude: 27.0238, longitude: 74.2179 },
    attractions: [
      { name: 'Jaisalmer Fort', description: 'Golden fort in the desert', type: 'Fort', lat: 26.9157, lng: 70.9083 },
      { name: 'Sam Sand Dunes', description: 'Desert safari experience', type: 'Other', lat: 26.8967, lng: 70.6431 },
      { name: 'Patwon Ki Haveli', description: 'Ornate merchant mansion', type: 'Museum', lat: 26.9158, lng: 70.9081 },
      { name: 'Gadisar Lake', description: 'Artificial lake with temples', type: 'Other', lat: 26.9065, lng: 70.9115 },
      { name: 'Desert National Park', description: 'Wildlife in the desert', type: 'Park', lat: 26.8000, lng: 70.8000 }
    ]
  },
  'Himachal Pradesh': {
    coordinates: { latitude: 32.2432, longitude: 77.1892 },
    attractions: [
      { name: 'Mall Road Shimla', description: 'Famous shopping street', type: 'Market', lat: 31.1048, lng: 77.1734 },
      { name: 'Rohtang Pass', description: 'High mountain pass with snow', type: 'Viewpoint', lat: 32.3720, lng: 77.2490 },
      { name: 'Solang Valley', description: 'Adventure sports destination', type: 'Other', lat: 32.3199, lng: 77.1560 },
      { name: 'Hadimba Temple', description: 'Ancient wooden temple', type: 'Temple', lat: 32.2396, lng: 77.1887 },
      { name: 'Great Himalayan National Park', description: 'UNESCO World Heritage Site', type: 'Park', lat: 31.7040, lng: 77.5850 }
    ]
  },
  'Kashmir Valley': {
    coordinates: { latitude: 34.0837, longitude: 74.7973 },
    attractions: [
      { name: 'Dal Lake', description: 'Famous lake with houseboats', type: 'Other', lat: 34.1362, lng: 74.8297 },
      { name: 'Gulmarg', description: 'Ski resort and meadow', type: 'Other', lat: 34.0484, lng: 74.3860 },
      { name: 'Pahalgam', description: 'Valley of shepherds', type: 'Other', lat: 34.0173, lng: 75.3312 },
      { name: 'Shalimar Gardens', description: 'Mughal garden', type: 'Park', lat: 34.1400, lng: 74.8700 },
      { name: 'Sonamarg', description: 'Meadow of gold', type: 'Viewpoint', lat: 34.2996, lng: 75.2980 }
    ]
  },
  'Andaman & Nicobar Islands': {
    coordinates: { latitude: 11.7401, longitude: 92.6586 },
    attractions: [
      { name: 'Radhanagar Beach', description: 'Best beach in Asia', type: 'Beach', lat: 12.0000, lng: 92.9500 },
      { name: 'Cellular Jail', description: 'Historic colonial prison', type: 'Museum', lat: 11.6734, lng: 92.7265 },
      { name: 'Ross Island', description: 'Ruins of British settlement', type: 'Other', lat: 11.6760, lng: 92.7300 },
      { name: 'Elephant Beach', description: 'Coral reef and water sports', type: 'Beach', lat: 12.0100, lng: 92.9600 },
      { name: 'Mahatma Gandhi Marine National Park', description: 'Marine biodiversity', type: 'Park', lat: 11.5500, lng: 92.6000 }
    ]
  },
  'Kochi, Kerala': {
    coordinates: { latitude: 9.9312, longitude: 76.2673 },
    attractions: [
      { name: 'Chinese Fishing Nets', description: 'Iconic fishing method', type: 'Other', lat: 9.9647, lng: 76.2429 },
      { name: 'Fort Kochi', description: 'Historic colonial area', type: 'Other', lat: 9.9647, lng: 76.2429 },
      { name: 'Mattancherry Palace', description: 'Dutch Palace with murals', type: 'Museum', lat: 9.9581, lng: 76.2594 },
      { name: 'Paradesi Synagogue', description: 'Historic Jewish synagogue', type: 'Temple', lat: 9.9581, lng: 76.2594 },
      { name: 'Marine Drive', description: 'Scenic waterfront promenade', type: 'Other', lat: 9.9312, lng: 76.2673 }
    ]
  },
  'Pondicherry': {
    coordinates: { latitude: 11.9416, longitude: 79.8083 },
    attractions: [
      { name: 'French Quarter', description: 'Colonial French architecture', type: 'Other', lat: 11.9416, lng: 79.8083 },
      { name: 'Promenade Beach', description: 'Popular beachfront walkway', type: 'Beach', lat: 11.9416, lng: 79.8083 },
      { name: 'Aurobindo Ashram', description: 'Spiritual center', type: 'Temple', lat: 11.9416, lng: 79.8083 },
      { name: 'Auroville', description: 'International township', type: 'Other', lat: 12.0067, lng: 79.8103 },
      { name: 'Paradise Beach', description: 'Pristine beach getaway', type: 'Beach', lat: 11.9200, lng: 79.8400 }
    ]
  },
  'Mysore, Karnataka': {
    coordinates: { latitude: 12.2958, longitude: 76.6394 },
    attractions: [
      { name: 'Mysore Palace', description: 'Magnificent royal palace', type: 'Museum', lat: 12.3052, lng: 76.6552 },
      { name: 'Chamundi Hills', description: 'Sacred hill with temple', type: 'Temple', lat: 12.2724, lng: 76.6730 },
      { name: 'Brindavan Gardens', description: 'Musical fountain gardens', type: 'Park', lat: 12.4244, lng: 76.5693 },
      { name: 'Srirangapatna', description: 'Historic island town', type: 'Other', lat: 12.4183, lng: 76.6947 },
      { name: 'Devaraja Market', description: 'Traditional spice market', type: 'Market', lat: 12.3015, lng: 76.6553 }
    ]
  },
  'Shimla, Himachal Pradesh': {
    coordinates: { latitude: 31.1048, longitude: 77.1734 },
    attractions: [
      { name: 'Mall Road', description: 'Famous shopping street', type: 'Market', lat: 31.1048, lng: 77.1734 },
      { name: 'The Ridge', description: 'Open space with mountain views', type: 'Viewpoint', lat: 31.1048, lng: 77.1734 },
      { name: 'Kufri', description: 'Hill station with adventure sports', type: 'Other', lat: 31.0982, lng: 77.2644 },
      { name: 'Jakhoo Temple', description: 'Hanuman temple on hilltop', type: 'Temple', lat: 31.1059, lng: 77.1822 },
      { name: 'Christ Church', description: 'Historic neo-Gothic church', type: 'Other', lat: 31.1041, lng: 77.1711 }
    ]
  },
  'Darjeeling, West Bengal': {
    coordinates: { latitude: 27.0360, longitude: 88.2627 },
    attractions: [
      { name: 'Tiger Hill', description: 'Sunrise viewpoint over Kanchenjunga', type: 'Viewpoint', lat: 27.0360, lng: 88.2627 },
      { name: 'Batasia Loop', description: 'Spiral railway track', type: 'Other', lat: 27.0360, lng: 88.2627 },
      { name: 'Tea Gardens', description: 'Famous Darjeeling tea estates', type: 'Other', lat: 27.0360, lng: 88.2627 },
      { name: 'Himalayan Mountaineering Institute', description: 'Mountaineering museum and training', type: 'Museum', lat: 27.0360, lng: 88.2627 },
      { name: 'Peace Pagoda', description: 'Japanese Buddhist temple', type: 'Temple', lat: 27.0360, lng: 88.2627 }
    ]
  },
  'Rishikesh, Uttarakhand': {
    coordinates: { latitude: 30.0869, longitude: 78.2676 },
    attractions: [
      { name: 'Laxman Jhula', description: 'Iconic suspension bridge', type: 'Other', lat: 30.1319, lng: 78.3183 },
      { name: 'Triveni Ghat', description: 'Sacred bathing ghat', type: 'Temple', lat: 30.0869, lng: 78.2676 },
      { name: 'Beatles Ashram', description: 'Where Beatles stayed in 1968', type: 'Other', lat: 30.1319, lng: 78.3183 },
      { name: 'Neelkanth Mahadev Temple', description: 'Ancient Shiva temple', type: 'Temple', lat: 30.1319, lng: 78.3183 },
      { name: 'Ganges River', description: 'Sacred river for rafting', type: 'Other', lat: 30.0869, lng: 78.2676 }
    ]
  },
  'Varanasi, Uttar Pradesh': {
    coordinates: { latitude: 25.3176, longitude: 82.9739 },
    attractions: [
      { name: 'Dashashwamedh Ghat', description: 'Main ghat with evening aarti', type: 'Temple', lat: 25.3176, lng: 82.9739 },
      { name: 'Kashi Vishwanath Temple', description: 'Sacred Shiva temple', type: 'Temple', lat: 25.3176, lng: 82.9739 },
      { name: 'Sarnath', description: 'Where Buddha gave first sermon', type: 'Temple', lat: 25.3811, lng: 83.0219 },
      { name: 'Manikarnika Ghat', description: 'Sacred cremation ghat', type: 'Temple', lat: 25.3176, lng: 82.9739 },
      { name: 'Banaras Hindu University', description: 'Prestigious university campus', type: 'Other', lat: 25.2677, lng: 82.9913 }
    ]
  },
  'Hyderabad, Telangana': {
    coordinates: { latitude: 17.3850, longitude: 78.4867 },
    attractions: [
      { name: 'Charminar', description: 'Iconic 16th-century monument', type: 'Other', lat: 17.3616, lng: 78.4747 },
      { name: 'Golconda Fort', description: 'Medieval fort complex', type: 'Fort', lat: 17.3833, lng: 78.4011 },
      { name: 'Laad Bazaar', description: 'Traditional market for bangles', type: 'Market', lat: 17.3616, lng: 78.4747 },
      { name: 'Qutb Shahi Tombs', description: 'Royal tombs complex', type: 'Other', lat: 17.3850, lng: 78.4867 },
      { name: 'Ramoji Film City', description: 'World\'s largest film studio', type: 'Other', lat: 17.2544, lng: 78.6808 }
    ]
  }
};

async function updatePackagesWithMapData() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Get all packages
    const packages = await Package.find({});
    console.log(`Found ${packages.length} packages to update`);

    let updatedCount = 0;

    for (const pkg of packages) {
      const mapData = packageMapData[pkg.location];
      
      if (mapData) {
        await Package.findByIdAndUpdate(pkg._id, {
          coordinates: mapData.coordinates,
          attractions: mapData.attractions
        });
        console.log(`✅ Updated ${pkg.name} with map data`);
        updatedCount++;
      } else {
        console.log(`⚠️  No map data found for ${pkg.location}`);
      }
    }

    console.log(`\n🎉 Successfully updated ${updatedCount} packages with map data!`);
    
  } catch (error) {
    console.error('Error updating packages:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
}

// Run the update
updatePackagesWithMapData();
