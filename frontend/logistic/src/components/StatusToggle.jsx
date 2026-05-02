import { useState, useEffect, useContext } from "react";
import { Power, PowerOff, User } from "lucide-react";
import AuthContext from "../context/Auth/AuthContext";
import API from "../services/api";
import toast from "react-hot-toast";

const StatusToggle = () => {
  const { user, updateUser } = useContext(AuthContext);
  const [isUpdating, setIsUpdating] = useState(false);
  const [currentStatus, setCurrentStatus] = useState(user?.availabilityStatus || 'IDLE');

  useEffect(() => {
    setCurrentStatus(user?.availabilityStatus || 'IDLE');
  }, [user]);

  const updateStatus = async (newStatus) => {
    if (isUpdating || newStatus === currentStatus) return;

    setIsUpdating(true);
    try {
      const response = await API.patch('/update-status', {
        availabilityStatus: newStatus
      });

      if (response.data.success) {
        setCurrentStatus(newStatus);
        updateUser(response.data.data);
        toast.success(`Status updated to ${newStatus}`);
      }
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error(error.response?.data?.message || "Failed to update status");
    } finally {
      setIsUpdating(false);
    }
  };

  const isIdle = currentStatus === 'IDLE';
  const isOffline = currentStatus === 'OFFLINE';
  const isDelivering = currentStatus === 'DELIVERING';

  return (
    <div className="flex items-center gap-3 bg-white rounded-2xl p-1 shadow-lg border border-slate-200/60">
      {/* Idle Button */}
      <button
        onClick={() => updateStatus('IDLE')}
        disabled={isDelivering || isUpdating}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-[0.2em] transition-all ${
          isIdle
            ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200'
            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
        } ${isDelivering ? 'opacity-50 cursor-not-allowed' : ''} ${isUpdating ? 'opacity-75' : ''}`}
      >
        <User size={14} />
        IDLE
      </button>

      {/* Offline Button */}
      <button
        onClick={() => updateStatus('OFFLINE')}
        disabled={isDelivering || isUpdating}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-[0.2em] transition-all ${
          isOffline
            ? 'bg-rose-500 text-white shadow-lg shadow-rose-200'
            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
        } ${isDelivering ? 'opacity-50 cursor-not-allowed' : ''} ${isUpdating ? 'opacity-75' : ''}`}
      >
        <PowerOff size={14} />
        OFFLINE
      </button>

      {/* Status Indicator */}
      <div className="flex items-center gap-2 px-3">
        <div className={`w-2 h-2 rounded-full animate-pulse ${
          isIdle ? 'bg-emerald-500' : 
          isOffline ? 'bg-rose-500' : 
          'bg-blue-500'
        }`} />
        <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">
          {currentStatus}
        </span>
      </div>
    </div>
  );
};

export default StatusToggle;
