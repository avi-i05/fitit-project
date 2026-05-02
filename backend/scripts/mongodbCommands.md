# MongoDB Commands to Add Seller Locations

## Option 1: MongoDB Shell Commands

Connect to your MongoDB and run:

```javascript
// Connect to your database first
use your_database_name;

// Update first 5 sellers with different city locations
db.sellers.updateMany(
  { location: { $exists: false } },
  [
    { $set: {
      location: {
        type: "Point",
        coordinates: {
          $let: {
            vars: {
              locations: [
                [77.2090, 28.6139], // Delhi [lng, lat]
                [72.8777, 19.0760], // Mumbai [lng, lat]
                [77.5946, 12.9716], // Bangalore [lng, lat]
                [88.3639, 22.5726], // Kolkata [lng, lat]
                [80.2707, 13.0827]  // Chennai [lng, lat]
              ]
            },
            in: {
              $arrayElemAt: [
                "$$locations",
                { $mod: [{ $indexOfArray: ["$$locations", "$_id"] }, 5] }
              ]
            }
          }
        }
      }
    }}
  ]
);
```

## Option 2: Update Specific Sellers

```javascript
// Update specific sellers by ID (replace with actual seller IDs)
db.sellers.updateMany(
  { _id: { $in: [ObjectId("seller_id_1"), ObjectId("seller_id_2")] } },
  { 
    $set: { 
      location: { 
        type: "Point", 
        coordinates: [77.2090, 28.6139] // Delhi coordinates
      } 
    } 
  }
);
```

## Option 3: Add Location to One Seller

```javascript
// Add location to a single seller
db.sellers.updateOne(
  { brandName: "Your Seller Brand Name" },
  { 
    $set: { 
      location: { 
        type: "Point", 
        coordinates: [77.2090, 28.6139] // Delhi [longitude, latitude]
      } 
    } 
  }
);
```

## Option 4: Bulk Update with Random Locations

```javascript
// Get sellers without locations and update them
var sellers = db.sellers.find({ location: { $exists: false } }).toArray();
var locations = [
  [77.2090, 28.6139], // Delhi
  [72.8777, 19.0760], // Mumbai
  [77.5946, 12.9716], // Bangalore
  [88.3639, 22.5726], // Kolkata
  [80.2707, 13.0827]  // Chennai
];

sellers.forEach(function(seller, index) {
  var loc = locations[index % locations.length];
  db.sellers.updateOne(
    { _id: seller._id },
    { 
      $set: { 
        location: { 
          type: "Point", 
          coordinates: loc 
        } 
      } 
    }
  );
  print("Updated " + seller.brandName + " with location");
});
```

## Verify Locations Added

```javascript
// Check which sellers have locations now
db.sellers.find({ location: { $exists: true } }).count();

// View sellers with locations
db.sellers.find({ location: { $exists: true } }, { brandName: 1, location: 1 });
```

## Important Notes

1. **Coordinates Format**: `[longitude, latitude]` (not lat, lng)
2. **Index Required**: Make sure you have the 2dsphere index:
   ```javascript
   db.sellers.createIndex({ location: "2dsphere" });
   ```
3. **Test After Update**: Run the nearby products API again to verify it works

## Quick Test

After running the location updates, test your API:

```bash
curl "http://localhost:3000/api/v1/products/nearby?latitude=28.6139&longitude=77.2090"
```

You should now see products instead of an empty array!
