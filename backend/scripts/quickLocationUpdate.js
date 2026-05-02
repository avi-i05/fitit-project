// Quick script to add locations to sellers
// Run this in MongoDB shell or with node

const locations = [
  { coordinates: [77.2090, 28.6139], city: "Delhi" },     // Delhi
  { coordinates: [72.8777, 19.0760], city: "Mumbai" },    // Mumbai  
  { coordinates: [77.5946, 12.9716], city: "Bangalore" }, // Bangalore
  { coordinates: [88.3639, 22.5726], city: "Kolkata" },    // Kolkata
  { coordinates: [80.2707, 13.0827], city: "Chennai" }     // Chennai
];

// MongoDB Query to update sellers
const updateQueries = locations.map((loc, index) => ({
  updateOne: {
    filter: { location: { $exists: false } },
    update: { 
      $set: { 
        location: {
          type: "Point",
          coordinates: loc.coordinates
        }
      }
    },
    upsert: false
  }
}));

// For MongoDB Shell:
// db.sellers.bulkWrite(updateQueries);

// For Node.js with Mongoose:
/*
import { Seller } from '../src/models/seller.model.js';

const updateSellerLocations = async () => {
  const sellers = await Seller.find({ location: { $exists: false } });
  
  for (let i = 0; i < sellers.length; i++) {
    const seller = sellers[i];
    const loc = locations[i % locations.length];
    
    await Seller.findByIdAndUpdate(seller._id, {
      $set: {
        location: {
          type: "Point",
          coordinates: loc.coordinates
        }
      }
    });
    
    console.log(`Updated ${seller.brandName} with location in ${loc.city}`);
  }
};

updateSellerLocations();
*/

console.log('Copy the updateQueries array to MongoDB shell or use the Node.js code above');
console.log('Locations to add:', locations);
