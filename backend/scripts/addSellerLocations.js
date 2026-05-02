import mongoose from 'mongoose';
import { Seller } from '../src/models/seller.model.js';
import { SAMPLE_LOCATIONS } from '../frontend/client/src/utils/geolocation.js';

// Sample seller locations in major Indian cities
const sellerUpdates = [
  {
    sellerId: null, // Will be filled with actual seller IDs
    location: {
      type: "Point",
      coordinates: [77.2090, 28.6139] // Delhi [longitude, latitude]
    },
    city: "Delhi"
  },
  {
    sellerId: null,
    location: {
      type: "Point", 
      coordinates: [72.8777, 19.0760] // Mumbai [longitude, latitude]
    },
    city: "Mumbai"
  },
  {
    sellerId: null,
    location: {
      type: "Point",
      coordinates: [77.5946, 12.9716] // Bangalore [longitude, latitude]
    },
    city: "Bangalore"
  },
  {
    sellerId: null,
    location: {
      type: "Point",
      coordinates: [88.3639, 22.5726] // Kolkata [longitude, latitude]
    },
    city: "Kolkata"
  },
  {
    sellerId: null,
    location: {
      type: "Point",
      coordinates: [80.2707, 13.0827] // Chennai [longitude, latitude]
    },
    city: "Chennai"
  }
];

const addLocationsToSellers = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Get all sellers without location
    const sellers = await Seller.find({ 
      location: { $exists: false } 
    });

    console.log(`Found ${sellers.length} sellers without location`);

    if (sellers.length === 0) {
      console.log('All sellers already have locations. Exiting...');
      process.exit(0);
    }

    // Update sellers with random locations
    for (let i = 0; i < Math.min(sellers.length, sellerUpdates.length); i++) {
      const seller = sellers[i];
      const locationData = sellerUpdates[i % sellerUpdates.length];
      
      await Seller.findByIdAndUpdate(seller._id, {
        $set: {
          location: locationData.location
        }
      });
      
      console.log(`Updated seller ${seller.brandName} with location in ${locationData.city}`);
    }

    console.log('Successfully added locations to sellers');
    process.exit(0);
  } catch (error) {
    console.error('Error adding seller locations:', error);
    process.exit(1);
  }
};

addLocationsToSellers();
