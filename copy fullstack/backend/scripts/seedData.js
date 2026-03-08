const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Package = require('../models/Package');

// Load environment variables
dotenv.config();

const samplePackages = [
  {
    name: "Ooty Hill Station Getaway",
    description: "Experience the Queen of Hill Stations with its beautiful tea gardens, pleasant weather, and scenic landscapes. Perfect for families and couples seeking a peaceful retreat.",
    durationOptions: ["1D1N", "2D1N", "3D2N"],
    baseCost: 3500,
    location: "Ooty, Tamil Nadu",
    travelPlan: "Day 1: Arrival, Botanical Gardens, Ooty Lake. Day 2: Doddabetta Peak, Tea Factory visit. Day 3: Rose Garden, departure.",
    vehicles: ["Car", "Van", "Bus"],
    stayDetails: "3-star hotels with mountain views, complimentary breakfast included.",
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4",
    coordinates: {
      latitude: 11.4064,
      longitude: 76.6932
    },
    attractions: [
      {
        name: "Botanical Gardens",
        description: "Beautiful botanical gardens with exotic plants and flowers",
        type: "Park",
        lat: 11.4100,
        lng: 76.7010
      },
      {
        name: "Doddabetta Peak",
        description: "Highest peak in the Nilgiri Mountains with panoramic views",
        type: "Viewpoint",
        lat: 11.4010,
        lng: 76.7350
      },
      {
        name: "Ooty Lake",
        description: "Artificial lake perfect for boating and scenic walks",
        type: "Other",
        lat: 11.4115,
        lng: 76.6945
      },
      {
        name: "Rose Garden",
        description: "Garden with various species of roses and other flowers",
        type: "Park",
        lat: 11.4075,
        lng: 76.6935
      }
    ],
    exclusions: ["Lunch & Dinner", "Personal Expenses", "Entry Fees"],
    durationCosts: {
      "1D1N": 0,
      "2D1N": 1500,
      "3D2N": 3000
    },
    pickupDropExtra: 800,
    pickupPoints: [
      { name: "Coimbatore Railway Station", extraCost: 0 },
      { name: "Coimbatore Airport", extraCost: 200 },
      { name: "Salem", extraCost: 500 },
      { name: "Erode", extraCost: 300 }
    ],
    dropPoints: [
      { name: "Coimbatore Railway Station", extraCost: 0 },
      { name: "Coimbatore Airport", extraCost: 200 },
      { name: "Salem", extraCost: 500 },
      { name: "Erode", extraCost: 300 }
    ]
  },
  {
    name: "Kodaikanal Princess of Hills",
    description: "Discover the misty mountains and serene lakes of Kodaikanal. Known for its cool climate and beautiful landscapes.",
    durationOptions: ["2D1N", "3D2N", "4D3N"],
    baseCost: 4000,
    location: "Kodaikanal, Tamil Nadu",
    travelPlan: "Day 1: Arrival, Kodai Lake, Bryant Park. Day 2: Coaker's Walk, Pillar Rocks. Day 3: Silver Cascade Falls, departure.",
    vehicles: ["Car", "Van"],
    stayDetails: "Comfortable hotels near the lake, with heater facilities during winter.",
    imageUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa",
    coordinates: {
      latitude: 10.2381,
      longitude: 77.4892
    },
    attractions: [
      {
        name: "Kodai Lake",
        description: "Star-shaped artificial lake in the heart of Kodaikanal",
        type: "Other",
        lat: 10.2385,
        lng: 77.4905
      },
      {
        name: "Coaker's Walk",
        description: "Scenic pedestrian path with breathtaking valley views",
        type: "Viewpoint",
        lat: 10.2350,
        lng: 77.4920
      },
      {
        name: "Bryant Park",
        description: "Well-maintained botanical garden with flowers and plants",
        type: "Park",
        lat: 10.2390,
        lng: 77.4890
      },
      {
        name: "Pillar Rocks",
        description: "Three granite boulders offering spectacular views",
        type: "Viewpoint",
        lat: 10.2250,
        lng: 77.5000
      }
    ],
    exclusions: ["Meals (except breakfast)", "Personal Expenses"],
    durationCosts: {
      "2D1N": 0,
      "3D2N": 2000,
      "4D3N": 4500
    },
    pickupDropExtra: 1000,
    pickupPoints: [
      { name: "Madurai Railway Station", extraCost: 0 },
      { name: "Madurai Airport", extraCost: 150 },
      { name: "Dindigul", extraCost: 200 },
      { name: "Theni", extraCost: 300 }
    ],
    dropPoints: [
      { name: "Madurai Railway Station", extraCost: 0 },
      { name: "Madurai Airport", extraCost: 150 },
      { name: "Dindigul", extraCost: 200 },
      { name: "Theni", extraCost: 300 }
    ]
  },
  {
    name: "Munnar Tea Garden Paradise",
    description: "Explore the lush green tea plantations and spice gardens of Munnar. A perfect destination for nature lovers.",
    durationOptions: ["2D1N", "3D2N", "4D3N"],
    baseCost: 4500,
    location: "Munnar, Kerala",
    travelPlan: "Day 1: Arrival, Tea Museum, Mattupetty Dam. Day 2: Eravikulam National Park, Top Station. Day 3: Spice plantations, departure.",
    vehicles: ["Car", "Van", "Bus"],
    stayDetails: "Resort stays amidst tea gardens with valley views.",
    imageUrl: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944",
    coordinates: {
      latitude: 10.0889,
      longitude: 77.0595
    },
    attractions: [
      {
        name: "Tea Plantations",
        description: "Vast expanses of lush green tea gardens covering the hills",
        type: "Other",
        lat: 10.0900,
        lng: 77.0600
      },
      {
        name: "Eravikulam National Park",
        description: "Home to the endangered Nilgiri Tahr and rare flora",
        type: "Park",
        lat: 10.2000,
        lng: 77.0833
      },
      {
        name: "Mattupetty Dam",
        description: "Concrete gravity dam surrounded by hills and tea plantations",
        type: "Other",
        lat: 10.1167,
        lng: 77.1333
      },
      {
        name: "Top Station",
        description: "Highest point offering panoramic views of Tamil Nadu plains",
        type: "Viewpoint",
        lat: 10.1333,
        lng: 77.2500
      }
    ],
    exclusions: ["Lunch & Dinner", "Entry Fees", "Personal Expenses"],
    durationCosts: {
      "2D1N": 0,
      "3D2N": 2500,
      "4D3N": 5000
    },
    pickupDropExtra: 1200,
    pickupPoints: [
      { name: "Cochin Airport", extraCost: 0 },
      { name: "Ernakulam Railway Station", extraCost: 200 },
      { name: "Aluva", extraCost: 300 },
      { name: "Kothamangalam", extraCost: 500 }
    ],
    dropPoints: [
      { name: "Cochin Airport", extraCost: 0 },
      { name: "Ernakulam Railway Station", extraCost: 200 },
      { name: "Aluva", extraCost: 300 },
      { name: "Kothamangalam", extraCost: 500 }
    ]
  },
  {
    name: "Kochi Backwater & Heritage",
    description: "Experience the cultural richness of Kochi with its historic sites, backwaters, and spice markets.",
    durationOptions: ["1D1N", "2D1N", "3D2N"],
    baseCost: 3000,
    location: "Kochi, Kerala",
    travelPlan: "Day 1: Fort Kochi, Chinese Fishing Nets, Spice Market. Day 2: Backwater cruise, Mattancherry Palace. Day 3: Marine Drive, departure.",
    vehicles: ["Car", "Van", "Bus"],
    stayDetails: "Heritage hotels in Fort Kochi area with traditional Kerala architecture.",
    imageUrl: "https://images.unsplash.com/photo-1578662996442-48f60103fc96",
    coordinates: {
      latitude: 9.9312,
      longitude: 76.2673
    },
    attractions: [
      {
        name: "Chinese Fishing Nets",
        description: "Iconic cantilevered fishing nets introduced by Chinese traders",
        type: "Other",
        lat: 9.9650,
        lng: 76.2430
      },
      {
        name: "Mattancherry Palace",
        description: "Dutch palace showcasing Kerala murals and architecture",
        type: "Museum",
        lat: 9.9580,
        lng: 76.2590
      },
      {
        name: "Fort Kochi Beach",
        description: "Historic beach area with colonial buildings and art cafes",
        type: "Beach",
        lat: 9.9650,
        lng: 76.2430
      },
      {
        name: "Marine Drive",
        description: "Scenic promenade along the backwaters with modern skyline",
        type: "Other",
        lat: 9.9820,
        lng: 76.2770
      }
    ],
    exclusions: ["Meals (except breakfast)", "Shopping", "Personal Expenses"],
    durationCosts: {
      "1D1N": 0,
      "2D1N": 1200,
      "3D2N": 2800
    },
    pickupDropExtra: 600,
    pickupPoints: [
      { name: "Cochin Airport", extraCost: 0 },
      { name: "Ernakulam Railway Station", extraCost: 100 },
      { name: "Aluva", extraCost: 150 },
      { name: "Fort Kochi", extraCost: 50 }
    ],
    dropPoints: [
      { name: "Cochin Airport", extraCost: 0 },
      { name: "Ernakulam Railway Station", extraCost: 100 },
      { name: "Aluva", extraCost: 150 },
      { name: "Fort Kochi", extraCost: 50 }
    ]
  },
  {
    name: "Pondicherry French Colony Experience",
    description: "Immerse yourself in the French colonial charm of Pondicherry with its beautiful beaches and spiritual atmosphere.",
    durationOptions: ["1D1N", "2D1N", "3D2N"],
    baseCost: 2800,
    location: "Pondicherry",
    travelPlan: "Day 1: French Quarter, Promenade Beach, Aurobindo Ashram. Day 2: Auroville, Paradise Beach. Day 3: Local markets, departure.",
    vehicles: ["Car", "Van", "Bike"],
    stayDetails: "Boutique hotels in the French Quarter with colonial architecture.",
    imageUrl: "https://images.unsplash.com/photo-1578662996442-48f60103fc96",
    coordinates: {
      latitude: 11.9416,
      longitude: 79.8083
    },
    attractions: [
      {
        name: "French Quarter",
        description: "Historic French colonial area with colorful buildings and cafes",
        type: "Other",
        lat: 11.9320,
        lng: 79.8360
      },
      {
        name: "Promenade Beach",
        description: "Scenic beachfront promenade with statue of Mahatma Gandhi",
        type: "Beach",
        lat: 11.9270,
        lng: 79.8330
      },
      {
        name: "Aurobindo Ashram",
        description: "Spiritual center founded by Sri Aurobindo and The Mother",
        type: "Other",
        lat: 11.9320,
        lng: 79.8360
      },
      {
        name: "Auroville",
        description: "Experimental township dedicated to human unity and sustainable living",
        type: "Other",
        lat: 12.0067,
        lng: 79.8100
      }
    ],
    exclusions: ["Meals (except breakfast)", "Auroville Entry", "Personal Expenses"],
    durationCosts: {
      "1D1N": 0,
      "2D1N": 1000,
      "3D2N": 2200
    },
    pickupDropExtra: 500,
    pickupPoints: [
      { name: "Chennai Airport", extraCost: 0 },
      { name: "Chennai Central Railway Station", extraCost: 100 },
      { name: "Villupuram", extraCost: 200 },
      { name: "Cuddalore", extraCost: 150 }
    ],
    dropPoints: [
      { name: "Chennai Airport", extraCost: 0 },
      { name: "Chennai Central Railway Station", extraCost: 100 },
      { name: "Villupuram", extraCost: 200 },
      { name: "Cuddalore", extraCost: 150 }
    ]
  },
  {
    name: "Mysore Royal Heritage Tour",
    description: "Discover the royal heritage of Mysore with its magnificent palaces, gardens, and traditional markets.",
    durationOptions: ["1D1N", "2D1N", "3D2N"],
    baseCost: 3200,
    location: "Mysore, Karnataka",
    travelPlan: "Day 1: Mysore Palace, Chamundi Hills. Day 2: Brindavan Gardens, Srirangapatna. Day 3: Devaraja Market, departure.",
    vehicles: ["Car", "Van", "Bus"],
    stayDetails: "Heritage hotels near the palace with royal ambiance.",
    imageUrl: "https://images.unsplash.com/photo-1578662996442-48f60103fc96",
    coordinates: {
      latitude: 12.2958,
      longitude: 76.6394
    },
    attractions: [
      {
        name: "Mysore Palace",
        description: "Magnificent palace showcasing Indo-Saracenic architecture",
        type: "Other",
        lat: 12.3051,
        lng: 76.6551
      },
      {
        name: "Chamundi Hills",
        description: "Sacred hill with temple offering panoramic views of Mysore",
        type: "Temple",
        lat: 12.2700,
        lng: 76.6700
      },
      {
        name: "Brindavan Gardens",
        description: "Beautiful terraced gardens with musical fountains",
        type: "Park",
        lat: 12.4210,
        lng: 76.5690
      }
    ],
    exclusions: ["Meals (except breakfast)", "Shopping", "Personal Expenses"],
    durationCosts: {
      "1D1N": 0,
      "2D1N": 1300,
      "3D2N": 2800
    },
    pickupDropExtra: 700,
    pickupPoints: [
      { name: "Bangalore Airport", extraCost: 0 },
      { name: "Bangalore City Railway Station", extraCost: 150 },
      { name: "Mandya", extraCost: 200 },
      { name: "Hassan", extraCost: 300 }
    ],
    dropPoints: [
      { name: "Bangalore Airport", extraCost: 0 },
      { name: "Bangalore City Railway Station", extraCost: 150 },
      { name: "Mandya", extraCost: 200 },
      { name: "Hassan", extraCost: 300 }
    ]
  },
  {
    name: "Goa Beach Paradise",
    description: "Enjoy the sun, sand, and sea of Goa with its beautiful beaches, vibrant nightlife, and Portuguese heritage.",
    durationOptions: ["2D1N", "3D2N", "4D3N", "5D4N"],
    baseCost: 4200,
    location: "Goa",
    travelPlan: "Day 1: Arrival, Calangute Beach, Baga Beach. Day 2: Old Goa churches, Spice plantation. Day 3: Water sports, Anjuna Beach. Day 4: Dudhsagar Falls, departure.",
    vehicles: ["Car", "Van", "Bus", "Bike"],
    stayDetails: "Beach resorts with sea view rooms and swimming pool facilities.",
    imageUrl: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2",
    coordinates: {
      latitude: 15.2993,
      longitude: 74.1240
    },
    attractions: [
      {
        name: "Calangute Beach",
        description: "Largest and most popular beach in North Goa",
        type: "Beach",
        lat: 15.5430,
        lng: 73.7550
      },
      {
        name: "Baga Beach",
        description: "Vibrant beach known for water sports and nightlife",
        type: "Beach",
        lat: 15.5560,
        lng: 73.7510
      },
      {
        name: "Old Goa Churches",
        description: "UNESCO World Heritage Site with historic Portuguese churches",
        type: "Other",
        lat: 15.5030,
        lng: 73.9120
      },
      {
        name: "Anjuna Beach",
        description: "Famous for its Wednesday flea market and beach parties",
        type: "Beach",
        lat: 15.5800,
        lng: 73.7410
      }
    ],
    exclusions: ["Meals (except breakfast)", "Water Sports", "Personal Expenses"],
    durationCosts: {
      "2D1N": 0,
      "3D2N": 2500,
      "4D3N": 5500,
      "5D4N": 8000
    },
    pickupDropExtra: 1500,
    pickupPoints: [
      { name: "Goa Airport (Dabolim)", extraCost: 0 },
      { name: "Madgaon Railway Station", extraCost: 300 },
      { name: "Panaji Bus Stand", extraCost: 200 },
      { name: "Vasco da Gama", extraCost: 150 },
      { name: "Mapusa", extraCost: 400 }
    ],
    dropPoints: [
      { name: "Goa Airport (Dabolim)", extraCost: 0 },
      { name: "Madgaon Railway Station", extraCost: 300 },
      { name: "Panaji Bus Stand", extraCost: 200 },
      { name: "Vasco da Gama", extraCost: 150 },
      { name: "Mapusa", extraCost: 400 }
    ]
  },
  {
    name: "Shimla Queen of Hills",
    description: "Experience the colonial charm of Shimla with its pleasant weather, scenic beauty, and historic architecture.",
    durationOptions: ["2D1N", "3D2N", "4D3N"],
    baseCost: 4800,
    location: "Shimla, Himachal Pradesh",
    travelPlan: "Day 1: Arrival, Mall Road, Ridge. Day 2: Kufri, Jakhoo Temple. Day 3: Chail, Naldehra. Day 4: Departure.",
    vehicles: ["Car", "Van"],
    stayDetails: "Hill station hotels with mountain views and heater facilities.",
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4",
    coordinates: {
      latitude: 31.1048,
      longitude: 77.1734
    },
    attractions: [
      {
        name: "Mall Road",
        description: "Main shopping street with colonial architecture and restaurants",
        type: "Market",
        lat: 31.1048,
        lng: 77.1734
      },
      {
        name: "The Ridge",
        description: "Large open space with scenic views and historic buildings",
        type: "Viewpoint",
        lat: 31.1040,
        lng: 77.1750
      },
      {
        name: "Kufri",
        description: "Hill station known for adventure activities and snow",
        type: "Viewpoint",
        lat: 31.1000,
        lng: 77.2667
      },
      {
        name: "Jakhoo Temple",
        description: "Ancient temple dedicated to Lord Hanuman with panoramic views",
        type: "Temple",
        lat: 31.1060,
        lng: 77.1800
      }
    ],
    exclusions: ["Meals (except breakfast)", "Adventure Activities", "Personal Expenses"],
    durationCosts: {
      "2D1N": 0,
      "3D2N": 2800,
      "4D3N": 6000
    },
    pickupDropExtra: 2000,
    pickupPoints: [
      { name: "Chandigarh Airport", extraCost: 0 },
      { name: "Chandigarh Railway Station", extraCost: 200 },
      { name: "Kalka Railway Station", extraCost: 300 },
      { name: "Ambala", extraCost: 500 }
    ],
    dropPoints: [
      { name: "Chandigarh Airport", extraCost: 0 },
      { name: "Chandigarh Railway Station", extraCost: 200 },
      { name: "Kalka Railway Station", extraCost: 300 },
      { name: "Ambala", extraCost: 500 }
    ]
  },
  {
    name: "Darjeeling Tea Capital Experience",
    description: "Witness the sunrise over Kanchenjunga, explore tea gardens, and enjoy the toy train ride in Darjeeling.",
    durationOptions: ["2D1N", "3D2N", "4D3N"],
    baseCost: 5200,
    location: "Darjeeling, West Bengal",
    travelPlan: "Day 1: Arrival, Tiger Hill sunrise, Batasia Loop. Day 2: Tea gardens, Himalayan Mountaineering Institute. Day 3: Toy train, Peace Pagoda. Day 4: Departure.",
    vehicles: ["Car", "Van"],
    stayDetails: "Mountain hotels with Himalayan views and tea garden proximity.",
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4",
    coordinates: {
      latitude: 27.0410,
      longitude: 88.2663
    },
    attractions: [
      {
        name: "Tiger Hill",
        description: "Famous viewpoint for sunrise over Kanchenjunga mountain range",
        type: "Viewpoint",
        lat: 27.0130,
        lng: 88.2700
      },
      {
        name: "Batasia Loop",
        description: "Spiral railway track with war memorial and garden",
        type: "Other",
        lat: 27.0280,
        lng: 88.2580
      },
      {
        name: "Tea Gardens",
        description: "Vast tea plantations covering the hillsides",
        type: "Other",
        lat: 27.0500,
        lng: 88.2600
      },
      {
        name: "Himalayan Mountaineering Institute",
        description: "Museum showcasing mountaineering history and equipment",
        type: "Museum",
        lat: 27.0480,
        lng: 88.2650
      }
    ],
    exclusions: ["Meals (except breakfast)", "Tiger Hill Jeep", "Personal Expenses"],
    durationCosts: {
      "2D1N": 0,
      "3D2N": 3000,
      "4D3N": 6500
    },
    pickupDropExtra: 2500,
    pickupPoints: [
      { name: "Bagdogra Airport", extraCost: 0 },
      { name: "New Jalpaiguri Railway Station", extraCost: 200 },
      { name: "Siliguri", extraCost: 300 },
      { name: "Kurseong", extraCost: 400 }
    ],
    dropPoints: [
      { name: "Bagdogra Airport", extraCost: 0 },
      { name: "New Jalpaiguri Railway Station", extraCost: 200 },
      { name: "Siliguri", extraCost: 300 },
      { name: "Kurseong", extraCost: 400 }
    ]
  },
  {
    name: "Rishikesh Yoga & Adventure Capital",
    description: "Experience spiritual bliss and adventure sports in Rishikesh, the Yoga Capital of the World.",
    durationOptions: ["2D1N", "3D2N", "4D3N"],
    baseCost: 3800,
    location: "Rishikesh, Uttarakhand",
    travelPlan: "Day 1: Arrival, Laxman Jhula, Triveni Ghat Aarti. Day 2: River rafting, Beatles Ashram. Day 3: Yoga session, Neelkanth Mahadev. Day 4: Departure.",
    vehicles: ["Car", "Van"],
    stayDetails: "Riverside ashrams and hotels with Ganges view and yoga facilities.",
    imageUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa",
    coordinates: {
      latitude: 30.0869,
      longitude: 78.2676
    },
    attractions: [
      {
        name: "Laxman Jhula",
        description: "Iconic suspension bridge over the Ganges River",
        type: "Other",
        lat: 30.1260,
        lng: 78.3310
      },
      {
        name: "Triveni Ghat",
        description: "Sacred bathing ghat where three rivers meet",
        type: "Other",
        lat: 30.1160,
        lng: 78.2990
      },
      {
        name: "Ram Jhula",
        description: "Another famous suspension bridge across the Ganges",
        type: "Other",
        lat: 30.1280,
        lng: 78.3260
      },
      {
        name: "Beatles Ashram",
        description: "Former ashram where The Beatles stayed and meditated",
        type: "Other",
        lat: 30.1200,
        lng: 78.3150
      }
    ],
    exclusions: ["Meals (except breakfast)", "Adventure Sports", "Personal Expenses"],
    durationCosts: {
      "2D1N": 0,
      "3D2N": 2200,
      "4D3N": 4800
    },
    pickupDropExtra: 1800,
    pickupPoints: [
      { name: "Dehradun Airport", extraCost: 0 },
      { name: "Dehradun Railway Station", extraCost: 150 },
      { name: "Haridwar Railway Station", extraCost: 200 },
      { name: "Roorkee", extraCost: 300 }
    ],
    dropPoints: [
      { name: "Dehradun Airport", extraCost: 0 },
      { name: "Dehradun Railway Station", extraCost: 150 },
      { name: "Haridwar Railway Station", extraCost: 200 },
      { name: "Roorkee", extraCost: 300 }
    ]
  },
  {
    name: "Varanasi Spiritual Journey",
    description: "Immerse yourself in the spiritual atmosphere of Varanasi with its ancient ghats, temples, and cultural heritage.",
    durationOptions: ["1D1N", "2D1N", "3D2N"],
    baseCost: 2500,
    location: "Varanasi, Uttar Pradesh",
    travelPlan: "Day 1: Arrival, Dashashwamedh Ghat, Ganga Aarti. Day 2: Sunrise boat ride, Sarnath, Kashi Vishwanath. Day 3: Local markets, departure.",
    vehicles: ["Car", "Van"],
    stayDetails: "Heritage hotels near the ghats with traditional architecture.",
    imageUrl: "https://images.unsplash.com/photo-1578662996442-48f60103fc96",
    coordinates: {
      latitude: 25.3176,
      longitude: 82.9739
    },
    attractions: [
      {
        name: "Dashashwamedh Ghat",
        description: "Main ghat famous for evening Ganga Aarti ceremony",
        type: "Other",
        lat: 25.3070,
        lng: 83.0100
      },
      {
        name: "Kashi Vishwanath Temple",
        description: "One of the most sacred temples dedicated to Lord Shiva",
        type: "Temple",
        lat: 25.3109,
        lng: 83.0107
      },
      {
        name: "Sarnath",
        description: "Buddhist pilgrimage site where Buddha gave his first sermon",
        type: "Other",
        lat: 25.3810,
        lng: 83.0260
      },
      {
        name: "Assi Ghat",
        description: "Southernmost ghat popular for morning yoga and boat rides",
        type: "Other",
        lat: 25.2850,
        lng: 82.9950
      }
    ],
    exclusions: ["Meals (except breakfast)", "Shopping", "Personal Expenses"],
    durationCosts: {
      "1D1N": 0,
      "2D1N": 800,
      "3D2N": 1800
    },
    pickupDropExtra: 400,
    pickupPoints: [
      { name: "Varanasi Airport", extraCost: 0 },
      { name: "Varanasi Junction Railway Station", extraCost: 100 },
      { name: "Mughal Sarai", extraCost: 150 },
      { name: "Allahabad", extraCost: 300 }
    ],
    dropPoints: [
      { name: "Varanasi Airport", extraCost: 0 },
      { name: "Varanasi Junction Railway Station", extraCost: 100 },
      { name: "Mughal Sarai", extraCost: 150 },
      { name: "Allahabad", extraCost: 300 }
    ]
  },
  {
    name: "Hyderabad Nizami Heritage",
    description: "Explore the rich Nizami culture of Hyderabad with its historic monuments, delicious cuisine, and modern attractions.",
    durationOptions: ["1D1N", "2D1N", "3D2N"],
    baseCost: 2800,
    location: "Hyderabad, Telangana",
    travelPlan: "Day 1: Charminar, Laad Bazaar, Mecca Masjid. Day 2: Golconda Fort, Qutb Shahi Tombs. Day 3: Ramoji Film City, departure.",
    vehicles: ["Car", "Van", "Bus"],
    stayDetails: "City hotels with modern amenities and traditional Hyderabadi hospitality.",
    imageUrl: "https://images.unsplash.com/photo-1578662996442-48f60103fc96",
    coordinates: {
      latitude: 17.3850,
      longitude: 78.4867
    },
    attractions: [
      {
        name: "Charminar",
        description: "Iconic monument and mosque in the heart of Hyderabad",
        type: "Other",
        lat: 17.3616,
        lng: 78.4747
      },
      {
        name: "Golconda Fort",
        description: "Medieval fort with impressive architecture and sound & light show",
        type: "Fort",
        lat: 17.3833,
        lng: 78.4011
      },
      {
        name: "Qutb Shahi Tombs",
        description: "Royal tombs of the Qutb Shahi dynasty",
        type: "Other",
        lat: 17.3950,
        lng: 78.3960
      },
      {
        name: "Ramoji Film City",
        description: "World's largest film studio complex",
        type: "Other",
        lat: 17.2560,
        lng: 78.6800
      }
    ],
    exclusions: ["Meals (except breakfast)", "Film City Entry", "Personal Expenses"],
    durationCosts: {
      "1D1N": 0,
      "2D1N": 1000,
      "3D2N": 2400
    },
    pickupDropExtra: 600,
    pickupPoints: [
      { name: "Hyderabad Airport (RGIA)", extraCost: 0 },
      { name: "Secunderabad Railway Station", extraCost: 200 },
      { name: "Hyderabad Deccan Railway Station", extraCost: 150 },
      { name: "Kacheguda Railway Station", extraCost: 100 }
    ],
    dropPoints: [
      { name: "Hyderabad Airport (RGIA)", extraCost: 0 },
      { name: "Secunderabad Railway Station", extraCost: 200 },
      { name: "Hyderabad Deccan Railway Station", extraCost: 150 },
      { name: "Kacheguda Railway Station", extraCost: 100 }
    ]
  },
  {
    name: "Andaman Islands Tropical Paradise",
    description: "Discover the pristine beaches, coral reefs, and marine life of the Andaman Islands. Perfect for beach lovers and adventure enthusiasts.",
    durationOptions: ["3D2N", "4D3N", "5D4N", "6D5N"],
    baseCost: 8500,
    location: "Andaman & Nicobar Islands",
    travelPlan: "Day 1: Arrival Port Blair, Cellular Jail. Day 2: Havelock Island, Radhanagar Beach. Day 3: Scuba diving, Neil Island. Day 4: Ross Island, departure.",
    vehicles: ["Car", "Van"],
    stayDetails: "Beach resorts with sea view rooms and water sports facilities.",
    imageUrl: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2",
    coordinates: {
      latitude: 11.7401,
      longitude: 92.6586
    },
    attractions: [
      {
        name: "Radhanagar Beach",
        description: "Asia's best beach with pristine white sand and turquoise waters",
        type: "Beach",
        lat: 11.9750,
        lng: 93.0000
      },
      {
        name: "Cellular Jail",
        description: "Historic prison used during British colonial rule",
        type: "Museum",
        lat: 11.6720,
        lng: 92.7240
      },
      {
        name: "Ross Island",
        description: "Former British administrative headquarters with colonial ruins",
        type: "Other",
        lat: 11.6760,
        lng: 92.7640
      },
      {
        name: "Havelock Island",
        description: "Main island known for beaches and water activities",
        type: "Beach",
        lat: 12.0000,
        lng: 93.0000
      }
    ],
    exclusions: ["Meals (except breakfast)", "Scuba Diving", "Personal Expenses", "Airfare"],
    durationCosts: {
      "3D2N": 0,
      "4D3N": 4000,
      "5D4N": 8500,
      "6D5N": 12000
    },
    pickupDropExtra: 1000,
    pickupPoints: [
      { name: "Port Blair Airport", extraCost: 0 },
      { name: "Phoenix Bay Jetty", extraCost: 100 },
      { name: "Aberdeen Bazaar", extraCost: 150 },
      { name: "Haddo Wharf", extraCost: 200 }
    ],
    dropPoints: [
      { name: "Port Blair Airport", extraCost: 0 },
      { name: "Phoenix Bay Jetty", extraCost: 100 },
      { name: "Aberdeen Bazaar", extraCost: 150 },
      { name: "Haddo Wharf", extraCost: 200 }
    ],
    exclusions: ["Meals (except breakfast)", "Scuba Diving", "Personal Expenses", "Airfare"],
    durationCosts: {
      "3D2N": 0,
      "4D3N": 4000,
      "5D4N": 8500,
      "6D5N": 12000
    },
    pickupDropExtra: 1000,
    pickupPoints: [
      { name: "Port Blair Airport", extraCost: 0 },
      { name: "Phoenix Bay Jetty", extraCost: 100 },
      { name: "Aberdeen Bazaar", extraCost: 150 },
      { name: "Haddo Wharf", extraCost: 200 }
    ],
    dropPoints: [
      { name: "Port Blair Airport", extraCost: 0 },
      { name: "Phoenix Bay Jetty", extraCost: 100 },
      { name: "Aberdeen Bazaar", extraCost: 150 },
      { name: "Haddo Wharf", extraCost: 200 }
    ]
  },
  {
    name: "Yercaud Hill Station Retreat",
    description: "Discover the serene beauty of Yercaud with its coffee plantations, orange groves, and misty mountains. Perfect for a peaceful hill station getaway.",
    durationOptions: ["2D1N", "3D2N"],
    baseCost: 3800,
    location: "Yercaud, Tamil Nadu",
    coordinates: {
      latitude: 11.7750,
      longitude: 78.2050
    },
    travelPlan: "Day 1: Arrival, Lady's Seat, Pagoda Point. Day 2: Coffee plantations, Silk Farm. Day 3: Emerald Lake, departure.",
    vehicles: ["Car", "Van"],
    stayDetails: "Hill station resorts with valley views and coffee plantation visits.",
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4",
    attractions: [
      {
        name: "Lady's Seat",
        description: "Scenic viewpoint offering panoramic views of the surrounding hills",
        type: "Viewpoint",
        lat: 11.7770,
        lng: 78.2060
      },
      {
        name: "Emerald Lake",
        description: "Artificial lake surrounded by hills and coffee plantations",
        type: "Other",
        lat: 11.7900,
        lng: 78.2150
      },
      {
        name: "Coffee Plantations",
        description: "Vast coffee estates covering the hillside",
        type: "Other",
        lat: 11.7800,
        lng: 78.2100
      },
      {
        name: "Pagoda Point",
        description: "Hilltop viewpoint with temple and panoramic vistas",
        type: "Viewpoint",
        lat: 11.7760,
        lng: 78.2070
      }
    ],
    highlights: ["Lady's Seat", "Emerald Lake", "Coffee Plantations", "Orange Groves"],
    inclusions: ["Accommodation", "Breakfast", "Plantation Tours"],
    exclusions: ["Meals (except breakfast)", "Entry Fees", "Personal Expenses"],
    durationCosts: {
      "2D1N": 0,
      "3D2N": 1800
    },
    pickupDropExtra: 900,
    pickupPoints: [
      { name: "Salem Railway Station", extraCost: 0 },
      { name: "Salem Airport", extraCost: 150 },
      { name: "Dharmapuri", extraCost: 300 },
      { name: "Namakkal", extraCost: 250 }
    ],
    dropPoints: [
      { name: "Salem Railway Station", extraCost: 0 },
      { name: "Salem Airport", extraCost: 150 },
      { name: "Dharmapuri", extraCost: 300 },
      { name: "Namakkal", extraCost: 250 }
    ]
  },
  {
    name: "Coonoor Nilgiri Hills Experience",
    description: "Experience the charm of Coonoor with its tea gardens, colonial bungalows, and toy train ride through the Nilgiri Mountains.",
    durationOptions: ["2D1N", "3D2N"],
    baseCost: 4200,
    location: "Coonoor, Tamil Nadu",
    coordinates: {
      latitude: 11.3530,
      longitude: 76.7940
    },
    travelPlan: "Day 1: Arrival, Sim's Park, Dolphin Nose. Day 2: Tea gardens, Lamb's Rock. Day 3: Toy train ride, departure.",
    vehicles: ["Car", "Van"],
    stayDetails: "Colonial-style hotels with mountain views and tea garden proximity.",
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4",
    attractions: [
      {
        name: "Sim's Park",
        description: "Well-maintained botanical garden with exotic plants",
        type: "Park",
        lat: 11.3530,
        lng: 76.7950
      },
      {
        name: "Dolphin Nose",
        description: "Cliff offering spectacular views of Catherine Falls",
        type: "Viewpoint",
        lat: 11.3600,
        lng: 76.8000
      },
      {
        name: "Tea Gardens",
        description: "Rolling hills covered with tea plantations",
        type: "Other",
        lat: 11.3550,
        lng: 76.7900
      },
      {
        name: "Lamb's Rock",
        description: "Rock formation with panoramic views of Coimbatore plains",
        type: "Viewpoint",
        lat: 11.3580,
        lng: 76.7970
      }
    ],
    highlights: ["Sim's Park", "Dolphin Nose", "Tea Gardens", "Nilgiri Toy Train"],
    inclusions: ["Accommodation", "Breakfast", "Toy Train Ride"],
    exclusions: ["Meals (except breakfast)", "Entry Fees", "Personal Expenses"],
    durationCosts: {
      "2D1N": 0,
      "3D2N": 2200
    },
    pickupDropExtra: 1000,
    pickupPoints: [
      { name: "Coimbatore Railway Station", extraCost: 0 },
      { name: "Coimbatore Airport", extraCost: 200 },
      { name: "Ooty", extraCost: 300 },
      { name: "Mettupalayam", extraCost: 150 }
    ],
    dropPoints: [
      { name: "Coimbatore Railway Station", extraCost: 0 },
      { name: "Coimbatore Airport", extraCost: 200 },
      { name: "Ooty", extraCost: 300 },
      { name: "Mettupalayam", extraCost: 150 }
    ]
  },
  {
    name: "Wayanad Wildlife & Plantation Paradise",
    description: "Explore the wildlife sanctuaries, spice plantations, and waterfalls of Wayanad. A perfect blend of nature and adventure.",
    durationOptions: ["2D1N", "3D2N", "4D3N"],
    baseCost: 4800,
    location: "Wayanad, Kerala",
    coordinates: {
      latitude: 11.7050,
      longitude: 76.0820
    },
    travelPlan: "Day 1: Arrival, Edakkal Caves, Muthanga Wildlife Sanctuary. Day 2: Spice plantations, Banasura Sagar Dam. Day 3: Meenmutty Waterfalls, Chembra Peak. Day 4: Pookode Lake, departure.",
    vehicles: ["Car", "Van", "Bus"],
    stayDetails: "Resorts amidst coffee plantations with wildlife sanctuary views.",
    imageUrl: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944",
    attractions: [
      {
        name: "Edakkal Caves",
        description: "Ancient caves with prehistoric rock engravings",
        type: "Other",
        lat: 11.6250,
        lng: 76.2350
      },
      {
        name: "Muthanga Wildlife Sanctuary",
        description: "Wildlife sanctuary home to elephants, deer, and birds",
        type: "Park",
        lat: 11.6800,
        lng: 76.3000
      },
      {
        name: "Banasura Sagar Dam",
        description: "Largest earth dam in India with scenic surroundings",
        type: "Other",
        lat: 11.6700,
        lng: 75.9500
      },
      {
        name: "Chembra Peak",
        description: "Highest peak in Wayanad offering trekking opportunities",
        type: "Viewpoint",
        lat: 11.5100,
        lng: 76.0900
      }
    ],
    highlights: ["Edakkal Caves", "Muthanga Wildlife Sanctuary", "Spice Plantations", "Chembra Peak"],
    inclusions: ["Accommodation", "Breakfast", "Wildlife Safari", "Plantation Tours"],
    exclusions: ["Meals (except breakfast)", "Adventure Activities", "Personal Expenses"],
    durationCosts: {
      "2D1N": 0,
      "3D2N": 2800,
      "4D3N": 5800
    },
    pickupDropExtra: 1400,
    pickupPoints: [
      { name: "Calicut Airport", extraCost: 0 },
      { name: "Calicut Railway Station", extraCost: 200 },
      { name: "Mysore", extraCost: 500 },
      { name: "Ooty", extraCost: 600 }
    ],
    dropPoints: [
      { name: "Calicut Airport", extraCost: 0 },
      { name: "Calicut Railway Station", extraCost: 200 },
      { name: "Mysore", extraCost: 500 },
      { name: "Ooty", extraCost: 600 }
    ]
  },
  {
    name: "Thekkady Periyar Wildlife Sanctuary",
    description: "Experience wildlife at Periyar Tiger Reserve, spice plantations, and serene hill station atmosphere of Thekkady.",
    durationOptions: ["2D1N", "3D2N"],
    baseCost: 4600,
    location: "Thekkady, Kerala",
    coordinates: {
      latitude: 9.6020,
      longitude: 77.1600
    },
    travelPlan: "Day 1: Arrival, Periyar Lake, Spice plantation walk. Day 2: Wildlife boat safari, Bamboo rafting. Day 3: Elephant ride, departure.",
    vehicles: ["Car", "Van"],
    stayDetails: "Jungle lodges and resorts overlooking Periyar Lake with spice garden views.",
    imageUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa",
    attractions: [
      {
        name: "Periyar Tiger Reserve",
        description: "Protected area for tigers and diverse wildlife",
        type: "Park",
        lat: 9.5500,
        lng: 77.2000
      },
      {
        name: "Periyar Lake",
        description: "Artificial lake formed by Mullaperiyar Dam",
        type: "Other",
        lat: 9.5300,
        lng: 77.1600
      },
      {
        name: "Spice Plantations",
        description: "Plantations growing cardamom, pepper, and other spices",
        type: "Other",
        lat: 9.6000,
        lng: 77.1650
      },
      {
        name: "Kumily",
        description: "Town known for spice trade and proximity to sanctuary",
        type: "Market",
        lat: 9.6100,
        lng: 77.1700
      }
    ],
    highlights: ["Periyar Tiger Reserve", "Spice Plantations", "Wildlife Boat Safari", "Bamboo Rafting"],
    inclusions: ["Accommodation", "Breakfast", "Boat Safari", "Plantation Walk"],
    exclusions: ["Meals (except breakfast)", "Elephant Ride", "Personal Expenses"],
    durationCosts: {
      "2D1N": 0,
      "3D2N": 2600
    },
    pickupDropExtra: 1200,
    pickupPoints: [
      { name: "Cochin Airport", extraCost: 0 },
      { name: "Kottayam Railway Station", extraCost: 200 },
      { name: "Munnar", extraCost: 400 },
      { name: "Kumily", extraCost: 100 }
    ],
    dropPoints: [
      { name: "Cochin Airport", extraCost: 0 },
      { name: "Kottayam Railway Station", extraCost: 200 },
      { name: "Munnar", extraCost: 400 },
      { name: "Kumily", extraCost: 100 }
  },
  {
    name: "Udaipur City of Lakes",
    description: "Experience the romantic charm of Udaipur with its beautiful lakes, palaces, and Rajasthani culture. Known as the Venice of the East.",
    durationOptions: ["2D1N", "3D2N", "4D3N"],
    baseCost: 4500,
    location: "Udaipur, Rajasthan",
    coordinates: {
      latitude: 24.5854,
      longitude: 73.7125
    },
    travelPlan: "Day 1: Arrival, City Palace, Lake Pichola. Day 2: Jag Mandir, Saheliyon Ki Bari. Day 3: Fateh Sagar Lake, departure. Day 4: Optional: Chittorgarh Fort.",
    vehicles: ["Car", "Van"],
    stayDetails: "Lake view hotels and heritage palaces with traditional Rajasthani hospitality.",
    imageUrl: "https://images.unsplash.com/photo-1578662996442-48f60103fc96",
    attractions: [
      {
        name: "City Palace",
        description: "Magnificent palace complex overlooking Lake Pichola",
        type: "Other",
        lat: 24.5760,
        lng: 73.6830
      },
      {
        name: "Lake Pichola",
        description: "Artificial freshwater lake with islands and palaces",
        type: "Other",
        lat: 24.5720,
        lng: 73.6790
      },
      {
        name: "Jag Mandir",
        description: "Beautiful palace on an island in Lake Pichola",
        type: "Other",
        lat: 24.5710,
        lng: 73.6780
      },
      {
        name: "Saheliyon Ki Bari",
        description: "Historic garden built for royal ladies",
        type: "Park",
        lat: 24.5800,
        lng: 73.6900
      }
    ],
    highlights: ["City Palace", "Lake Pichola", "Jag Mandir", "Rajasthani Culture"],
    inclusions: ["Accommodation", "Breakfast", "City Tour", "Boat Ride"],
    exclusions: ["Meals (except breakfast)", "Entry Fees", "Personal Expenses"],
    durationCosts: {
      "2D1N": 0,
      "3D2N": 2500,
      "4D3N": 5200
    },
    pickupDropExtra: 1500,
    pickupPoints: [
      { name: "Udaipur Airport", extraCost: 0 },
      { name: "Udaipur Railway Station", extraCost: 200 },
      { name: "Chittorgarh", extraCost: 600 },
      { name: "Rajsamand", extraCost: 400 }
    ],
    dropPoints: [
      { name: "Udaipur Airport", extraCost: 0 },
      { name: "Udaipur Railway Station", extraCost: 200 },
      { name: "Chittorgarh", extraCost: 600 },
      { name: "Rajsamand", extraCost: 400 }
    ]
  },
  {
    name: "Srinagar Paradise on Earth",
    description: "Discover the breathtaking beauty of Srinagar with its Dal Lake, Mughal gardens, and Kashmiri hospitality.",
    durationOptions: ["2D1N", "3D2N", "4D3N"],
    baseCost: 6200,
    location: "Srinagar, Jammu & Kashmir",
    coordinates: {
      latitude: 34.0837,
      longitude: 74.7973
    },
    travelPlan: "Day 1: Arrival, Dal Lake, Shikara ride. Day 2: Mughal Gardens, Pari Mahal. Day 3: Gulmarg day trip, Shankaracharya Temple. Day 4: Local markets, departure.",
    vehicles: ["Car", "Van"],
    stayDetails: "Houseboats on Dal Lake or luxury hotels with lake views and traditional Kashmiri interiors.",
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4",
    attractions: [
      {
        name: "Dal Lake",
        description: "Famous lake with floating gardens and houseboats",
        type: "Other",
        lat: 34.0850,
        lng: 74.8050
      },
      {
        name: "Shalimar Bagh",
        description: "Mughal garden with terraced lawns and fountains",
        type: "Park",
        lat: 34.1450,
        lng: 74.8700
      },
      {
        name: "Nishat Bagh",
        description: "Terraced Mughal garden overlooking Dal Lake",
        type: "Park",
        lat: 34.1250,
        lng: 74.8850
      },
      {
        name: "Pari Mahal",
        description: "Historic monument with stunning valley views",
        type: "Other",
        lat: 34.0750,
        lng: 74.8150
      }
    ],
    highlights: ["Dal Lake", "Mughal Gardens", "Shikara Rides", "Kashmiri Handicrafts"],
    inclusions: ["Accommodation", "Breakfast", "Shikara Ride", "Garden Visits"],
    exclusions: ["Meals (except breakfast)", "Gondola Ride", "Personal Expenses"],
    durationCosts: {
      "2D1N": 0,
      "3D2N": 3500,
      "4D3N": 7200
    },
    pickupDropExtra: 2200,
    pickupPoints: [
      { name: "Srinagar Airport", extraCost: 0 },
      { name: "Jammu Airport", extraCost: 800 },
      { name: "Jammu Tawi Railway Station", extraCost: 600 },
      { name: "Anantnag", extraCost: 400 }
    ],
    dropPoints: [
      { name: "Srinagar Airport", extraCost: 0 },
      { name: "Jammu Airport", extraCost: 800 },
      { name: "Jammu Tawi Railway Station", extraCost: 600 },
      { name: "Anantnag", extraCost: 400 }
    ]
  },
  {
    name: "Gangtok Himalayan Adventure",
    description: "Explore the capital of Sikkim with its monasteries, viewpoints, and adventure activities in the Eastern Himalayas.",
    durationOptions: ["2D1N", "3D2N", "4D3N"],
    baseCost: 5800,
    location: "Gangtok, Sikkim",
    coordinates: {
      latitude: 27.3389,
      longitude: 88.6065
    },
    travelPlan: "Day 1: Arrival, MG Marg, Enchey Monastery. Day 2: Tsomgo Lake, Baba Mandir. Day 3: Nathula Pass, Hanuman Tok. Day 4: Cable car, departure.",
    vehicles: ["Car", "Van"],
    stayDetails: "Mountain hotels with valley views and modern amenities suitable for cold weather.",
    imageUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa",
    attractions: [
      {
        name: "MG Marg",
        description: "Pedestrian-only street with shops and restaurants",
        type: "Market",
        lat: 27.3310,
        lng: 88.6130
      },
      {
        name: "Tsomgo Lake",
        description: "Glacial lake surrounded by mountains",
        type: "Other",
        lat: 27.3740,
        lng: 88.7650
      },
      {
        name: "Enchey Monastery",
        description: "Buddhist monastery with traditional architecture",
        type: "Other",
        lat: 27.3250,
        lng: 88.6260
      },
      {
        name: "Hanuman Tok",
        description: "Temple with panoramic views of Gangtok",
        type: "Temple",
        lat: 27.3350,
        lng: 88.6080
      }
    ],
    highlights: ["Tsomgo Lake", "Nathula Pass", "Buddhist Monasteries", "Mountain Views"],
    inclusions: ["Accommodation", "Breakfast", "Local Sightseeing", "Permits"],
    exclusions: ["Meals (except breakfast)", "Nathula Pass Entry", "Personal Expenses"],
    durationCosts: {
      "2D1N": 0,
      "3D2N": 3200,
      "4D3N": 6800
    },
    pickupDropExtra: 2800,
    pickupPoints: [
      { name: "Bagdogra Airport", extraCost: 0 },
      { name: "New Jalpaiguri Railway Station", extraCost: 200 },
      { name: "Siliguri", extraCost: 300 },
      { name: "Darjeeling", extraCost: 800 }
    ],
    dropPoints: [
      { name: "Bagdogra Airport", extraCost: 0 },
      { name: "New Jalpaiguri Railway Station", extraCost: 200 },
      { name: "Siliguri", extraCost: 300 },
      { name: "Darjeeling", extraCost: 800 }
    ]
  },
  {
    name: "Hampi Ancient Ruins Explorer",
    description: "Discover the UNESCO World Heritage Site of Hampi with its ancient temples, boulders, and Vijayanagara Empire history.",
    durationOptions: ["1D1N", "2D1N", "3D2N"],
    baseCost: 3200,
    location: "Hampi, Karnataka",
    coordinates: {
      latitude: 15.3350,
      longitude: 76.4600
    },
    travelPlan: "Day 1: Arrival, Virupaksha Temple, Hemakuta Hill. Day 2: Vittala Temple, Stone Chariot, Lotus Mahal. Day 3: Royal Enclosure, departure.",
    vehicles: ["Car", "Van"],
    stayDetails: "Heritage resorts and guesthouses near the ruins with traditional architecture.",
    imageUrl: "https://images.unsplash.com/photo-1578662996442-48f60103fc96",
    attractions: [
      {
        name: "Virupaksha Temple",
        description: "Ancient temple dedicated to Lord Shiva",
        type: "Temple",
        lat: 15.3350,
        lng: 76.4600
      },
      {
        name: "Vittala Temple",
        description: "Famous for its stone chariot and musical pillars",
        type: "Temple",
        lat: 15.3130,
        lng: 76.4760
      },
      {
        name: "Stone Chariot",
        description: "Iconic chariot carved from stone",
        type: "Other",
        lat: 15.3130,
        lng: 76.4760
      },
      {
        name: "Lotus Mahal",
        description: "Elegant palace with lotus-shaped architecture",
        type: "Other",
        lat: 15.3130,
        lng: 76.4720
      }
    ],
    highlights: ["Virupaksha Temple", "Stone Chariot", "Vijayanagara Ruins", "Boulder Landscapes"],
    inclusions: ["Accommodation", "Breakfast", "Guided Tours", "Site Visits"],
    exclusions: ["Meals (except breakfast)", "Camera Fees", "Personal Expenses"],
    durationCosts: {
      "1D1N": 0,
      "2D1N": 1500,
      "3D2N": 3200
    },
    pickupDropExtra: 800,
    pickupPoints: [
      { name: "Hubli Airport", extraCost: 0 },
      { name: "Bellary", extraCost: 200 },
      { name: "Hospet Railway Station", extraCost: 100 },
      { name: "Toranagallu", extraCost: 150 }
    ],
    dropPoints: [
      { name: "Hubli Airport", extraCost: 0 },
      { name: "Bellary", extraCost: 200 },
      { name: "Hospet Railway Station", extraCost: 100 },
      { name: "Toranagallu", extraCost: 150 }
    ]
  },
  {
    name: "Jaisalmer Desert Safari Adventure",
    description: "Experience the golden sands of the Thar Desert with camel safaris, desert camps, and Rajasthani folk culture.",
    durationOptions: ["2D1N", "3D2N", "4D3N"],
    baseCost: 4800,
    location: "Jaisalmer, Rajasthan",
    coordinates: {
      latitude: 26.9157,
      longitude: 70.9083
    },
    travelPlan: "Day 1: Arrival, Jaisalmer Fort, Patwon Ki Haveli. Day 2: Desert safari, camel ride, cultural program. Day 3: Sam Sand Dunes, departure. Day 4: Optional: Longewala border visit.",
    vehicles: ["Car", "Van", "Camel"],
    stayDetails: "Desert camps with traditional tents and Rajasthani hospitality under the stars.",
    imageUrl: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944",
    attractions: [
      {
        name: "Jaisalmer Fort",
        description: "Living fort made of golden sandstone",
        type: "Fort",
        lat: 26.9120,
        lng: 70.9120
      },
      {
        name: "Patwon Ki Haveli",
        description: "Cluster of ornate merchant mansions",
        type: "Other",
        lat: 26.9130,
        lng: 70.9140
      },
      {
        name: "Sam Sand Dunes",
        description: "Vast sand dunes perfect for sunset views",
        type: "Other",
        lat: 26.8370,
        lng: 70.5560
      },
      {
        name: "Gadisar Lake",
        description: "Artificial lake with temples and migratory birds",
        type: "Other",
        lat: 26.9100,
        lng: 70.9200
      }
    ],
    highlights: ["Jaisalmer Fort", "Desert Safari", "Camel Rides", "Rajasthani Folk Music"],
    inclusions: ["Accommodation", "Breakfast", "Camel Safari", "Cultural Program"],
    exclusions: ["Meals (except breakfast)", "Jeep Safari", "Personal Expenses"],
    durationCosts: {
      "2D1N": 0,
      "3D2N": 2800,
      "4D3N": 5800
    },
    pickupDropExtra: 1800,
    pickupPoints: [
      { name: "Jaisalmer Airport", extraCost: 0 },
      { name: "Jaisalmer Railway Station", extraCost: 100 },
      { name: "Jodhpur Airport", extraCost: 600 },
      { name: "Barmer", extraCost: 300 }
    ],
    dropPoints: [
      { name: "Jaisalmer Airport", extraCost: 0 },
      { name: "Jaisalmer Railway Station", extraCost: 100 },
      { name: "Jodhpur Airport", extraCost: 600 },
      { name: "Barmer", extraCost: 300 }
    ]
  },
  {
    name: "Cherrapunji Wettest Place on Earth",
    description: "Visit the wettest place on Earth with its living root bridges, waterfalls, and misty valleys in Meghalaya.",
    durationOptions: ["2D1N", "3D2N", "4D3N"],
    baseCost: 5200,
    location: "Cherrapunji, Meghalaya",
    coordinates: {
      latitude: 25.2780,
      longitude: 91.7320
    },
    travelPlan: "Day 1: Arrival, Nohkalikai Falls, Seven Sisters Falls. Day 2: Living Root Bridges, Mawsmai Cave. Day 3: Mawlynnong village, departure. Day 4: Optional: Dawki River cruise.",
    vehicles: ["Car", "Van"],
    stayDetails: "Eco-resorts and homestays with valley views and traditional Khasi hospitality.",
    imageUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa",
    attractions: [
      {
        name: "Nohkalikai Falls",
        description: "Tallest plunge waterfall in India",
        type: "Other",
        lat: 25.2900,
        lng: 91.6900
      },
      {
        name: "Living Root Bridges",
        description: "Natural bridges made from tree roots by Khasi tribes",
        type: "Other",
        lat: 25.2000,
        lng: 91.7500
      },
      {
        name: "Mawsmai Cave",
        description: "Limestone cave with stalactites and stalagmites",
        type: "Other",
        lat: 25.2800,
        lng: 91.7200
      },
      {
        name: "Mawlynnong Village",
        description: "Cleanest village in Asia with living root bridges",
        type: "Other",
        lat: 25.1900,
        lng: 91.7600
      }
    ],
    highlights: ["Living Root Bridges", "Nohkalikai Falls", "Mawsmai Cave", "Cleanest Village"],
    inclusions: ["Accommodation", "Breakfast", "Local Guides", "Cave Visits"],
    exclusions: ["Meals (except breakfast)", "Adventure Activities", "Personal Expenses"],
    durationCosts: {
      "2D1N": 0,
      "3D2N": 3000,
      "4D3N": 6200
    },
    pickupDropExtra: 2500,
    pickupPoints: [
      { name: "Guwahati Airport", extraCost: 0 },
      { name: "Shillong Airport", extraCost: 400 },
      { name: "Guwahati Railway Station", extraCost: 200 },
      { name: "Shillong", extraCost: 300 }
    ],
    dropPoints: [
      { name: "Guwahati Airport", extraCost: 0 },
      { name: "Shillong Airport", extraCost: 400 },
      { name: "Guwahati Railway Station", extraCost: 200 },
      { name: "Shillong", extraCost: 300 }
    ]
  },
];

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing packages
    await Package.deleteMany({});
    console.log('Cleared existing packages');

    // Insert sample packages
    const insertedPackages = await Package.insertMany(samplePackages);
    console.log(`Inserted ${insertedPackages.length} sample packages`);

    console.log('Database seeding completed successfully!');
    
    // Display inserted packages
    insertedPackages.forEach((pkg, index) => {
      console.log(`${index + 1}. ${pkg.name} - ₹${pkg.baseCost} (${pkg.location})`);
    });

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    // Close connection
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
};

// Export the packages array for use in other scripts
module.exports = { samplePackages };

// Run the seeding function only if this file is executed directly
if (require.main === module) {
  seedDatabase();
}
