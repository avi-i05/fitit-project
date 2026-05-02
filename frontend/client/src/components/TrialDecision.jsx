import { useState } from 'react';
import { FaCheck, FaTimes, FaClock } from 'react-icons/fa';
import api from '../utils/api';

const TrialDecision = ({ orderId, onDecisionMade }) => {
  const [loading, setLoading] = useState(false);

  const handleDecision = async (decision) => {
    setLoading(true);
    try {
      const response = await api.patch(`/orders/trial-decision/${orderId}`, {
        decision
      });
      
      if (response.data) {
        onDecisionMade?.(decision);
      }
    } catch (error) {
      console.error('Trial decision failed:', error);
      alert('Failed to process decision. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-purple-50 border border-purple-200 rounded-xl p-6">
      <div className="text-center">
        <FaClock className="text-4xl text-purple-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Trial Period Active</h3>
        <p className="text-gray-600 mb-6">
          You have 10 minutes to try your items. Please make your decision:
        </p>
        
        <div className="flex gap-4 justify-center">
          <button
            onClick={() => handleDecision('accepted')}
            disabled={loading}
            className="flex items-center gap-2 bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 disabled:opacity-50"
          >
            <FaCheck />
            Accept Order
          </button>
          
          <button
            onClick={() => handleDecision('rejected')}
            disabled={loading}
            className="flex items-center gap-2 bg-red-500 text-white px-6 py-3 rounded-lg hover:bg-red-600 disabled:opacity-50"
          >
            <FaTimes />
            Return Items
          </button>
        </div>
      </div>
    </div>
  );
};

export default TrialDecision;
