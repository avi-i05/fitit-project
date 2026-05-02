import { useContext, useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  User,
  Phone,
  Mail,
  MapPin,
  Bike,
  ShieldCheck,
  ChevronRight,
  Camera,
  Save,
  Lock,
  Edit3,
  X,
  Calendar,
  Hash,
  FileText,
  Home,
  Navigation,
  Upload,
  AlertCircle,
  Loader2,
  CheckCircle,
} from "lucide-react";
import AuthContext from "../context/Auth/AuthContext";
import API from "../services/api";
import toast from "react-hot-toast";

const ProfilePage = () => {
  const { user, updateUser } = useContext(AuthContext);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  
  // Form data state
  const [formData, setFormData] = useState({
    fullName: user?.fullName || "",
    phone: user?.phone || "",
    email: user?.email || "",
    vehicleType: user?.vehicleType || "",
    vehicleNumber: user?.vehicleNumber || "",
    serviceTypes: user?.serviceTypes || [],
    availabilityStatus: user?.availabilityStatus || "",
    address: {
      street: user?.address?.street || "",
      city: user?.address?.city || "",
      state: user?.address?.state || "",
      zipCode: user?.address?.zipCode || "",
      country: user?.address?.country || "India",
    },
    // Additional fields from registration
    gender: user?.gender || "",
    dob: user?.dob ? new Date(user.dob).toISOString().split('T')[0] : "",
    age: user?.age || "",
    govtId: user?.govtId || "",
  });

  // Image states
  const [images, setImages] = useState({
    partnerImage: user?.partnerImage || null,
    govtIdImage: user?.govtIdImage || null,
    vehicleImage: user?.vehicleImage || null,
  });

  const [imageFiles, setImageFiles] = useState({
    partnerImage: null,
    govtIdImage: null,
    vehicleImage: null,
  });

  // Update form data when user context changes (after save)
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        fullName: user.fullName || prev.fullName,
        email: user.email || prev.email,
        phone: user.phone || prev.phone,
        vehicleType: user.vehicleType || prev.vehicleType,
        vehicleNumber: user.vehicleNumber || prev.vehicleNumber,
        serviceTypes: user.serviceTypes || prev.serviceTypes,
        availabilityStatus: user.availabilityStatus || prev.availabilityStatus,
        address: {
          street: user?.address?.street || prev.address.street,
          city: user?.address?.city || prev.address.city,
          state: user?.address?.state || prev.address.state,
          zipCode: user?.address?.zipCode || prev.address.zipCode,
          country: user?.address?.country || prev.address.country,
        },
        gender: user?.gender || prev.gender,
        dob: user?.dob ? new Date(user.dob).toISOString().split('T')[0] : prev.dob,
        age: user?.age || prev.age,
        govtId: user?.govtId || prev.govtId,
      }));

      // Update images as well
      setImages(prev => ({
        ...prev,
        partnerImage: user?.partnerImage || prev.partnerImage,
        govtIdImage: user?.govtIdImage || prev.govtIdImage,
        vehicleImage: user?.vehicleImage || prev.vehicleImage,
      }));
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Handle nested address fields
    if (name.startsWith('address.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        address: {
          ...prev.address,
          [field]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleImageUpload = (field, e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size should be less than 5MB");
        return;
      }
      if (!file.type.startsWith("image/")) {
        toast.error("Please upload an image file");
        return;
      }
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImages(prev => ({ ...prev, [`${field}Preview`]: reader.result }));
      };
      reader.readAsDataURL(file);
      
      setImageFiles(prev => ({ ...prev, [field]: file }));
    }
  };

  const removeImage = (field) => {
    setImages(prev => ({ ...prev, [`${field}Preview`]: null }));
    setImageFiles(prev => ({ ...prev, [field]: null }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.fullName.trim()) newErrors.fullName = "Full name is required";
    if (!formData.phone.trim()) newErrors.phone = "Phone number is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    if (!formData.vehicleType) newErrors.vehicleType = "Vehicle type is required";
    if (!formData.vehicleNumber.trim()) newErrors.vehicleNumber = "Vehicle number is required";
    if (!formData.serviceTypes.length) newErrors.serviceTypes = "Select at least one service type";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsLoading(true);
    try {
      const submitData = new FormData();
      
      // Add text fields
      Object.keys(formData).forEach(key => {
        if (key === 'address') {
          submitData.append('address', JSON.stringify(formData[key]));
        } else if (key === 'serviceTypes') {
          formData[key].forEach(service => {
            submitData.append('serviceTypes', service);
          });
        } else {
          submitData.append(key, formData[key]);
        }
      });

      // Add image files if they exist
      Object.keys(imageFiles).forEach(key => {
        if (imageFiles[key]) {
          submitData.append(key, imageFiles[key]);
        }
      });

      const response = await API.patch(`/logistic-partner/${user._id}`, submitData);
      
      if (response.data.success) {
        updateUser(response.data.data);
        setIsEditing(false);
        toast.success("Profile updated successfully!");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleServiceType = (type) => {
    setFormData(prev => {
      const current = prev.serviceTypes;
      if (current.includes(type)) {
        return { ...prev, serviceTypes: current.filter(t => t !== type) };
      } else {
        return { ...prev, serviceTypes: [...current, type] };
      }
    });
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-8 px-4 relative overflow-hidden font-sans">
      {/* Animated Background Elements */}
      <div className="absolute top-0 -left-20 w-[600px] h-[600px] bg-gradient-to-br from-blue-400/20 to-indigo-600/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-0 -right-20 w-[600px] h-[600px] bg-gradient-to-br from-purple-400/20 to-pink-600/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-gradient-to-br from-amber-400/10 to-orange-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '4s' }} />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/90 backdrop-blur-3xl p-8 rounded-[2rem] shadow-[0_25px_80px_-15px_rgba(0,0,0,0.12)] border border-white/50 mb-8 relative overflow-hidden"
        >
          {/* Header Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-purple-500/5" />
          <div className="flex flex-col md:flex-row items-center gap-8">
            {/* Profile Image */}
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-br from-blue-500 to-purple-600 rounded-[2.5rem] blur opacity-25 group-hover:opacity-40 transition-opacity" />
              {images.partnerImage || images.partnerImagePreview ? (
                <div className="relative">
                  <img
                    src={images.partnerImagePreview || images.partnerImage}
                    alt="Profile"
                    className="relative h-32 w-32 object-cover rounded-[2.5rem] shadow-2xl border-2 border-white/50"
                  />
                  {isEditing && (
                    <>
                      <label className="absolute bottom-0 right-0 p-2 bg-blue-600 text-white rounded-xl shadow-lg cursor-pointer hover:bg-blue-700 transition-all">
                        <Camera size={18} />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageUpload("partnerImage", e)}
                          className="hidden"
                        />
                      </label>
                      {imageFiles.partnerImage && (
                        <button
                          onClick={() => removeImage("partnerImage")}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-rose-500 text-white rounded-full flex items-center justify-center hover:bg-rose-600"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </>
                  )}
                </div>
              ) : (
                <div className="relative">
                  <div className="relative h-32 w-32 bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-600 rounded-[2.5rem] flex items-center justify-center text-white text-4xl font-black shadow-2xl border-2 border-white/50">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-[2.5rem]" />
                    <span className="relative">{user.fullName.charAt(0)}</span>
                  </div>
                  {isEditing && (
                    <label className="absolute bottom-0 right-0 p-2 bg-blue-600 text-white rounded-xl shadow-lg cursor-pointer hover:bg-blue-700 transition-all">
                      <Camera size={18} />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload("partnerImage", e)}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              )}
            </div>

            {/* User Info */}
            <div className="flex-1 text-center md:text-left relative z-10">
              <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase bg-gradient-to-br from-slate-900 to-slate-700 bg-clip-text text-transparent">{user.fullName}</h2>
              <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mt-2 flex items-center justify-center md:justify-start gap-2">
                <ShieldCheck size={14} className="text-blue-500" /> Authorized Fit It Partner
              </p>
              <div className="flex flex-wrap justify-center md:justify-start gap-3 mt-4">
                <span className={`px-3.5 py-1.5 text-[10px] font-black rounded-full border uppercase tracking-widest shadow-sm backdrop-blur-sm ${
                  formData.availabilityStatus === 'AVAILABLE' 
                    ? 'bg-gradient-to-br from-emerald-50 to-emerald-100 text-emerald-700 border-emerald-200'
                    : 'bg-gradient-to-br from-amber-50 to-amber-100 text-amber-700 border-amber-200'
                }`}>
                  {formData.availabilityStatus}
                </span>
                <span className="px-3.5 py-1.5 bg-gradient-to-br from-blue-50 to-blue-100 text-blue-700 text-[10px] font-black rounded-full border border-blue-200 uppercase tracking-widest shadow-sm backdrop-blur-sm">
                  {formData.vehicleType}
                </span>
                {formData.serviceTypes.map(service => (
                  <span key={service} className="px-3.5 py-1.5 bg-gradient-to-br from-purple-50 to-purple-100 text-purple-700 text-[10px] font-black rounded-full border border-purple-200 uppercase tracking-widest shadow-sm backdrop-blur-sm">
                    {service}
                  </span>
                ))}
              </div>
            </div>

            {/* Edit/Save Button */}
            <button
              onClick={() => isEditing ? handleSave() : setIsEditing(true)}
              disabled={isLoading}
              className={`px-8 flex items-center gap-2.5 py-3.5 rounded-2xl font-black uppercase tracking-widest text-xs transition-all active:scale-95 shadow-xl relative overflow-hidden group ${
                isEditing 
                  ? 'bg-gradient-to-br from-emerald-600 to-emerald-700 text-white shadow-emerald-200/50 hover:shadow-emerald-300/50' 
                  : 'bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-slate-200/50 hover:shadow-slate-300/50'
              } disabled:opacity-50`}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white/0 to-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
              {isLoading ? (
                <Loader2 className="animate-spin h-4 w-4 relative z-10" />
              ) : isEditing ? (
                <>
                  <Save size={16} className="relative z-10" />
                  <span className="relative z-10">Save Changes</span>
                </>
              ) : (
                <>
                  <Edit3 size={16} className="relative z-10" />
                  <span className="relative z-10">Edit Profile</span>
                </>
              )}
            </button>
          </div>
        </motion.div>

        {/* Profile Form Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Personal Details */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-2 space-y-8"
          >
            {/* Basic Info */}
            <div className="bg-white/90 backdrop-blur-3xl p-8 rounded-[2rem] shadow-xl border border-white/50 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/3 via-transparent to-purple-500/3" />
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest border-b border-slate-100 pb-4 mb-6 relative z-10">Personal Details</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-700 uppercase tracking-wider">Full Name</label>
                  <input
                    name="fullName"
                    disabled={!isEditing}
                    value={formData.fullName}
                    onChange={handleInputChange}
                    className={`w-full p-2 bg-slate-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all font-semibold text-slate-900 disabled:opacity-70 ${
                      errors.fullName ? "border-rose-300" : "border-slate-200 focus:border-blue-500"
                    }`}
                  />
                  {errors.fullName && <p className="text-rose-500 text-xs font-semibold flex items-center gap-1"><AlertCircle size={14} />{errors.fullName}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-700 uppercase tracking-wider">Email Address</label>
                  <input
                    name="email"
                    type="email"
                    disabled={!isEditing}
                    value={formData.email}
                    onChange={handleInputChange}
                    className={`w-full p-2 bg-slate-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all font-semibold text-slate-900 disabled:opacity-70 ${
                      errors.email ? "border-rose-300" : "border-slate-200 focus:border-blue-500"
                    }`}
                  />
                  {errors.email && <p className="text-rose-500 text-xs font-semibold flex items-center gap-1"><AlertCircle size={14} />{errors.email}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-700 uppercase tracking-wider">Phone Number</label>
                  <input
                    name="phone"
                    disabled={!isEditing}
                    value={formData.phone}
                    onChange={handleInputChange}
                    className={`w-full p-2 bg-slate-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all font-semibold text-slate-900 disabled:opacity-70 ${
                      errors.phone ? "border-rose-300" : "border-slate-200 focus:border-blue-500"
                    }`}
                  />
                  {errors.phone && <p className="text-rose-500 text-xs font-semibold flex items-center gap-1"><AlertCircle size={14} />{errors.phone}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-700 uppercase tracking-wider">Date of Birth</label>
                  <input
                    name="dob"
                    type="date"
                    disabled={!isEditing}
                    value={formData.dob}
                    onChange={handleInputChange}
                    className="w-full p-2 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all font-semibold text-slate-900 disabled:opacity-70"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-700 uppercase tracking-wider">Age</label>
                  <input
                    name="age"
                    type="number"
                    disabled={!isEditing}
                    value={formData.age}
                    onChange={handleInputChange}
                    className="w-full p-2 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all font-semibold text-slate-900 disabled:opacity-70"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-700 uppercase tracking-wider">Gender</label>
                  <select
                    name="gender"
                    disabled={!isEditing}
                    value={formData.gender}
                    onChange={handleInputChange}
                    className="w-full p-2 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all font-semibold text-slate-900 disabled:opacity-70"
                  >
                    <option value="">Select Gender</option>
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Address Details */}
            <div className="bg-white/90 backdrop-blur-3xl p-8 rounded-[2rem] shadow-xl border border-white/50 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/3 via-transparent to-blue-500/3" />
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest border-b border-slate-100 pb-4 mb-6 relative z-10">Address Details</h3>
              
              <div className="space-y-6 relative z-10">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-700 uppercase tracking-wider">Street Address</label>
                  <input
                    name="address.street"
                    disabled={!isEditing}
                    value={formData.address.street}
                    onChange={handleInputChange}
                    className="w-full p-2 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all font-semibold text-slate-900 disabled:opacity-70"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-700 uppercase tracking-wider">City</label>
                    <input
                      name="address.city"
                      disabled={!isEditing}
                      value={formData.address.city}
                      onChange={handleInputChange}
                      className="w-full p-2 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all font-semibold text-slate-900 disabled:opacity-70"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-700 uppercase tracking-wider">State</label>
                    <input
                      name="address.state"
                      disabled={!isEditing}
                      value={formData.address.state}
                      onChange={handleInputChange}
                      className="w-full p-2 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all font-semibold text-slate-900 disabled:opacity-70"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-700 uppercase tracking-wider">ZIP Code</label>
                    <input
                      name="address.zipCode"
                      disabled={!isEditing}
                      value={formData.address.zipCode}
                      onChange={handleInputChange}
                      className="w-full p-2 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all font-semibold text-slate-900 disabled:opacity-70"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-700 uppercase tracking-wider">Country</label>
                    <input
                      name="address.country"
                      disabled={!isEditing}
                      value={formData.address.country}
                      onChange={handleInputChange}
                      className="w-full p-2 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all font-semibold text-slate-900 disabled:opacity-70"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Vehicle Details */}
            <div className="bg-white/90 backdrop-blur-3xl p-8 rounded-[2rem] shadow-xl border border-white/50 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/3 via-transparent to-orange-500/3" />
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest border-b border-slate-100 pb-4 mb-6 relative z-10">Vehicle Details</h3>
              
              <div className="space-y-6 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-700 uppercase tracking-wider">Vehicle Type</label>
                    <select
                      name="vehicleType"
                      disabled={!isEditing}
                      value={formData.vehicleType}
                      onChange={handleInputChange}
                      className={`w-full p-2 bg-slate-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all font-semibold text-slate-900 disabled:opacity-70 ${
                        errors.vehicleType ? "border-rose-300" : "border-slate-200 focus:border-blue-500"
                      }`}
                    >
                      <option value="">Select Vehicle Type</option>
                      <option value="BIKE">Motorcycle</option>
                      <option value="SCOOTER">Scooter</option>
                    </select>
                    {errors.vehicleType && <p className="text-rose-500 text-xs font-semibold flex items-center gap-1"><AlertCircle size={14} />{errors.vehicleType}</p>}
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-700 uppercase tracking-wider">Vehicle Number</label>
                    <input
                      name="vehicleNumber"
                      disabled={!isEditing}
                      value={formData.vehicleNumber}
                      onChange={handleInputChange}
                      className={`w-full p-2 bg-slate-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all font-semibold text-slate-900 disabled:opacity-70 ${
                        errors.vehicleNumber ? "border-rose-300" : "border-slate-200 focus:border-blue-500"
                      }`}
                    />
                    {errors.vehicleNumber && <p className="text-rose-500 text-xs font-semibold flex items-center gap-1"><AlertCircle size={14} />{errors.vehicleNumber}</p>}
                  </div>
                </div>

                {/* Vehicle Image */}
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-700 uppercase tracking-wider">Vehicle Photo</label>
                  <div className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
                    images.vehicleImage || images.vehicleImagePreview ? "border-blue-500 bg-blue-50" : "border-slate-300"
                  }`}>
                    {images.vehicleImage || images.vehicleImagePreview ? (
                      <div className="relative inline-block">
                        <img
                          src={images.vehicleImagePreview || images.vehicleImage}
                          alt="Vehicle"
                          className="w-full max-w-xs h-48 object-cover rounded-2xl shadow-lg"
                        />
                        {isEditing && (
                          <>
                            <label className="absolute bottom-4 right-4 p-2 bg-blue-600 text-white rounded-xl shadow-lg cursor-pointer hover:bg-blue-700 transition-all">
                              <Camera size={16} />
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleImageUpload("vehicleImage", e)}
                                className="hidden"
                              />
                            </label>
                            {imageFiles.vehicleImage && (
                              <button
                                onClick={() => removeImage("vehicleImage")}
                                className="absolute top-2 right-2 w-6 h-6 bg-rose-500 text-white rounded-full flex items-center justify-center hover:bg-rose-600"
                              >
                                <X size={14} />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    ) : (
                      <label className="cursor-pointer block">
                        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Bike size={32} className="text-slate-400" />
                        </div>
                        <p className="text-sm font-semibold text-slate-600">
                          {isEditing ? "Click to upload vehicle photo" : "No vehicle photo uploaded"}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">Clear photo showing vehicle number plate</p>
                        {isEditing && (
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload("vehicleImage", e)}
                            className="hidden"
                          />
                        )}
                      </label>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Sidebar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-8"
          >
            {/* Service Types */}
            <div className="bg-white/90 backdrop-blur-3xl p-8 rounded-[2rem] shadow-xl border border-white/50 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/3 via-transparent to-pink-500/3" />
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest border-b border-slate-100 pb-4 mb-6 relative z-10">Service Types</h3>
              
              <div className="space-y-3 relative z-10">
                {["EXPRESS", "FEATURED", "BOTH"].map((type) => (
                  <button
                    key={type}
                    onClick={() => isEditing && toggleServiceType(type)}
                    disabled={!isEditing}
                    className={`w-full p-4 rounded-2xl border-2 transition-all text-left flex items-center gap-3 ${
                      formData.serviceTypes.includes(type)
                        ? "border-blue-500 bg-blue-50"
                        : "border-slate-200"
                    } ${!isEditing ? "cursor-default" : "hover:border-slate-300"}`}
                  >
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                      formData.serviceTypes.includes(type) ? "bg-blue-500 text-white" : "bg-slate-100 text-slate-400"
                    }`}>
                      {formData.serviceTypes.includes(type) ? <CheckCircle size={16} /> : <ChevronRight size={16} />}
                    </div>
                    <span className={`font-semibold ${
                      formData.serviceTypes.includes(type) ? "text-blue-900" : "text-slate-600"
                    }`}>
                      {type}
                    </span>
                  </button>
                ))}
              </div>
              {errors.serviceTypes && (
                <p className="text-rose-500 text-xs font-semibold flex items-center gap-1 mt-4">
                  <AlertCircle size={14} />
                  {errors.serviceTypes}
                </p>
              )}
            </div>

            {/* Government ID */}
            <div className="bg-white/90 backdrop-blur-3xl p-8 rounded-[2rem] shadow-xl border border-white/50 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-rose-500/3 via-transparent to-red-500/3" />
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest border-b border-slate-100 pb-4 mb-6 relative z-10">Government ID</h3>
              
              <div className="space-y-4 relative z-10">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-700 uppercase tracking-wider">ID Number</label>
                  <input
                    name="govtId"
                    disabled={!isEditing}
                    value={formData.govtId}
                    onChange={handleInputChange}
                    className="w-full p-2 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all font-semibold text-slate-900 disabled:opacity-70"
                  />
                </div>

                {/* Gov ID Image */}
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-700 uppercase tracking-wider">ID Document</label>
                  <div className={`border-2 border-dashed rounded-2xl p-4 text-center transition-all ${
                    images.govtIdImage || images.govtIdImagePreview ? "border-blue-500 bg-blue-50" : "border-slate-300"
                  }`}>
                    {images.govtIdImage || images.govtIdImagePreview ? (
                      <div className="relative inline-block">
                        <img
                          src={images.govtIdImagePreview || images.govtIdImage}
                          alt="Government ID"
                          className="w-full max-w-xs h-40 object-contain rounded-2xl shadow-lg"
                        />
                        {isEditing && (
                          <>
                            <label className="absolute bottom-2 right-2 p-2 bg-blue-600 text-white rounded-xl shadow-lg cursor-pointer hover:bg-blue-700 transition-all">
                              <Camera size={14} />
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleImageUpload("govtIdImage", e)}
                                className="hidden"
                              />
                            </label>
                            {imageFiles.govtIdImage && (
                              <button
                                onClick={() => removeImage("govtIdImage")}
                                className="absolute top-2 right-2 w-6 h-6 bg-rose-500 text-white rounded-full flex items-center justify-center hover:bg-rose-600"
                              >
                                <X size={14} />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    ) : (
                      <label className="cursor-pointer block">
                        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-2">
                          <Upload size={24} className="text-slate-400" />
                        </div>
                        <p className="text-xs font-semibold text-slate-600">
                          {isEditing ? "Upload ID document" : "No ID document uploaded"}
                        </p>
                        {isEditing && (
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload("govtIdImage", e)}
                            className="hidden"
                          />
                        )}
                      </label>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Availability Status */}
            <div className="bg-white/90 backdrop-blur-3xl p-8 rounded-[2rem] shadow-xl border border-white/50 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/3 via-transparent to-teal-500/3" />
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest border-b border-slate-100 pb-4 mb-6 relative z-10">Availability Status</h3>
              
              <div className="relative z-10">
              
              <select
                name="availabilityStatus"
                disabled={!isEditing}
                value={formData.availabilityStatus}
                onChange={handleInputChange}
                className="w-full px-4 py-4 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all font-semibold text-slate-900 disabled:opacity-70"
              >
                <option value="IDLE">Idle</option>
                <option value="DELIVERING">Delivering</option>
                <option value="OFFLINE">Offline</option>
              </select>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
