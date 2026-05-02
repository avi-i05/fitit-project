import React, { useState, useEffect } from 'react';
import { FaClock, FaTruck, FaMapMarkerAlt } from 'react-icons/fa';

const DeliverySelector = ({ onDeliveryChange, userLocation = null, className = "" }) => {
  const [selectedDelivery, setSelectedDelivery] = useState('standard');
  const [availableOptions, setAvailableOptions] = useState({
    express: true,
    featured: true,
    standard: true
  });
  const [userAddress, setUserAddress] = useState(userLocation);

  // Check location eligibility for express delivery
  useEffect(() => {
    if (userAddress) {
      checkDeliveryEligibility(userAddress);
    }
  }, [userAddress]);

  const checkDeliveryEligibility = (location) => {
    // All delivery options are now available for consumers to choose
    setAvailableOptions({
      express: true,
      featured: true,
      standard: true
    });
  };

  const handleDeliveryChange = (type) => {
    if (availableOptions[type]) {
      setSelectedDelivery(type);
      onDeliveryChange?.(type);
    }
  };

  const deliveryOptions = [
    {
      id: 'express',
      name: '60 Minute Delivery',
      description: 'Get your order within 60 minutes',
      icon: FaClock,
      badge: 'FAST',
      badgeColor: 'bg-green-500',
      estimatedTime: '60 mins',
      price: 0,
      available: availableOptions.express
    },
    {
      id: 'featured',
      name: 'Featured Express Delivery',
      description: 'Try at home for 10 minutes before confirming your order',
      icon: FaTruck,
      badge: 'TRY AT HOME',
      badgeColor: 'bg-purple-500',
      estimatedTime: '10-30 mins',
      price: 0,
      available: availableOptions.featured
    },
    {
      id: 'standard',
      name: 'Standard Delivery',
      description: 'Regular delivery within 3-5 business days',
      icon: FaTruck,
      badge: 'STANDARD',
      badgeColor: 'bg-blue-500',
      estimatedTime: '3-5 days',
      price: 0,
      available: availableOptions.standard
    }
  ];

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Location Display */}
      <div className="flex items-center gap-2 text-sm text-gray-600 p-3 bg-gray-50 rounded-lg">
        <FaMapMarkerAlt className="text-gray-400" />
        <span>
          {userAddress || 'Location not set'}
          {!userAddress && (
            <button className="ml-2 text-blue-600 hover:underline">
              Set Location
            </button>
          )}
        </span>
      </div>

      {/* Delivery Options */}
      <div className="space-y-3">
        <h3 className="font-semibold text-gray-900">Choose Delivery Type</h3>
        
        {deliveryOptions.map((option) => {
          const Icon = option.icon;
          const isSelected = selectedDelivery === option.id;
          const isDisabled = !option.available;

          return (
            <div
              key={option.id}
              onClick={() => !isDisabled && handleDeliveryChange(option.id)}
              className={`
                relative border rounded-xl p-4 cursor-pointer transition-all duration-200
                ${isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}
                ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-md'}
              `}
            >
              {/* Badge */}
              <div className="absolute top-3 right-3">
                <span className={`${option.badgeColor} text-white text-xs px-2 py-1 rounded-full`}>
                  {option.badge}
                </span>
              </div>

              <div className="flex items-start gap-4">
                {/* Icon */}
                <div className={`
                  p-3 rounded-lg
                  ${isSelected ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}
                `}>
                  <Icon className="text-xl" />
                </div>

                {/* Content */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className={`font-semibold ${isSelected ? 'text-blue-900' : 'text-gray-900'}`}>
                      {option.name}
                    </h4>
                    {!isDisabled && isSelected && (
                      <span className="text-xs bg-blue-500 text-white px-2 py-1 rounded">
                        Selected
                      </span>
                    )}
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-2">
                    {option.description}
                  </p>
                  
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-gray-500">
                      <strong>Est. time:</strong> {option.estimatedTime}
                    </span>
                    {option.price === 0 ? (
                      <span className="text-green-600 font-medium">FREE</span>
                    ) : (
                      <span className="text-gray-900 font-medium">₹{option.price}</span>
                    )}
                  </div>

                  {isDisabled && option.id === 'express' && (
                    <p className="text-xs text-orange-600 mt-2">
                      Not available in your area. Standard delivery only.
                    </p>
                  )}
                </div>

                {/* Radio Button */}
                <div className="flex items-center">
                  <div className={`
                    w-5 h-5 rounded-full border-2 flex items-center justify-center
                    ${isSelected ? 'border-blue-500' : 'border-gray-300'}
                    ${isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'}
                  `}>
                    {isSelected && (
                      <div className="w-2.5 h-2.5 rounded-full bg-blue-500"></div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Info Message */}
      {availableOptions.express && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
          <p className="text-sm text-green-800">
            <strong>60 Minute Delivery</strong> is available in your area! Order now for fastest delivery.
          </p>
        </div>
      )}

      {!availableOptions.express && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
          <p className="text-sm text-orange-800">
            <strong>60 Minute Delivery</strong> is not available in your area. Standard delivery will be used.
          </p>
        </div>
      )}
    </div>
  );
};

export default DeliverySelector;
