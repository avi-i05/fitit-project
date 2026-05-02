import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Mail,
  Phone,
  Lock,
  Calendar,
  MapPin,
  Bike,
  Briefcase,
  Camera,
  ChevronRight,
  ChevronLeft,
  Check,
  Loader2,
  AlertCircle,
  Upload,
  X,
  ShieldCheck,
  Hash,
  Home,
  Navigation,
  FileText,
  UserCircle,
  CheckCircle,
} from "lucide-react";
import AuthContext from "../context/Auth/AuthContext";
import usePartnerRegistration from "../hooks/usePartnerRegistration";
import toast from "react-hot-toast";

const GENDER_OPTIONS = [
  { value: "MALE", label: "Male", icon: "♂" },
  { value: "FEMALE", label: "Female", icon: "♀" },
];

const VEHICLE_OPTIONS = [
  { value: "BIKE", label: "Motorcycle", icon: Bike },
  { value: "SCOOTER", label: "Scooter", icon: Navigation },
];

const SERVICE_OPTIONS = [
  { value: "EXPRESS", label: "Express", desc: "Priority delivery within 2 hours" },
  { value: "FEATURED", label: "Featured", desc: "Same-day delivery" },
  { value: "BOTH", label: "Both Services", desc: "Express + Featured deliveries" },
];

const STEP_TITLES = [
  { title: "Personal Info", icon: User },
  { title: "Identity", icon: FileText },
  { title: "Address", icon: Home },
  { title: "Vehicle", icon: Bike },
  { title: "Service", icon: Briefcase },
];

// ==================== STEP 1: PERSONAL INFO ====================
const StepPersonalInfo = ({ formData, updateField, errors }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Personal Details</h3>
        <p className="text-slate-500 text-sm mt-1">Tell us about yourself</p>
      </div>

      {/* Full Name */}
      <div className="group relative">
        <label className="text-xs font-black text-slate-700 uppercase tracking-wider mb-2 block">Full Name</label>
        <div className="relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><User size={20} strokeWidth={2} /></div>
          <input
            type="text"
            value={formData.fullName}
            onChange={(e) => updateField("fullName", e.target.value)}
            className={`w-full pl-12 pr-4 py-4 bg-slate-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all font-semibold text-slate-900 placeholder:text-slate-400 ${
              errors.fullName ? "border-rose-300 focus:border-rose-500" : "border-slate-200 focus:border-blue-500"
            }`}
            placeholder="Enter your full name"
          />
        </div>
        {errors.fullName && <p className="text-rose-500 text-xs font-semibold mt-2 flex items-center gap-1"><AlertCircle size={14} />{errors.fullName}</p>}
      </div>

      {/* Gender */}
      <div>
        <label className="text-xs font-black text-slate-700 uppercase tracking-wider mb-3 block">Gender</label>
        <div className="grid grid-cols-2 gap-4">
          {GENDER_OPTIONS.map((option) => (
            <button
              key={option.value}
              onClick={() => updateField("gender", option.value)}
              className={`p-4 rounded-2xl border-2 transition-all flex items-center justify-center gap-3 ${
                formData.gender === option.value ? "border-blue-500 bg-blue-50 text-blue-700" : "border-slate-200 hover:border-slate-300 text-slate-600"
              }`}
            >
              <span className="text-2xl">{option.icon}</span>
              <span className="font-bold">{option.label}</span>
            </button>
          ))}
        </div>
        {errors.gender && <p className="text-rose-500 text-xs font-semibold mt-2 flex items-center gap-1"><AlertCircle size={14} />{errors.gender}</p>}
      </div>

      {/* Email & Phone */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="group relative">
          <label className="text-xs font-black text-slate-700 uppercase tracking-wider mb-2 block">Email Address</label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><Mail size={20} strokeWidth={2} /></div>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => updateField("email", e.target.value)}
              className={`w-full pl-12 pr-4 py-4 bg-slate-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all font-semibold text-slate-900 placeholder:text-slate-400 ${
                errors.email ? "border-rose-300 focus:border-rose-500" : "border-slate-200 focus:border-blue-500"
              }`}
              placeholder="your@email.com"
            />
          </div>
          {errors.email && <p className="text-rose-500 text-xs font-semibold mt-2 flex items-center gap-1"><AlertCircle size={14} />{errors.email}</p>}
        </div>

        <div className="group relative">
          <label className="text-xs font-black text-slate-700 uppercase tracking-wider mb-2 block">Phone Number</label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><Phone size={20} strokeWidth={2} /></div>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => updateField("phone", e.target.value.replace(/\D/g, ""))}
              maxLength={10}
              className={`w-full pl-12 pr-4 py-4 bg-slate-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all font-semibold text-slate-900 placeholder:text-slate-400 ${
                errors.phone ? "border-rose-300 focus:border-rose-500" : "border-slate-200 focus:border-blue-500"
              }`}
              placeholder="10-digit number"
            />
          </div>
          {errors.phone && <p className="text-rose-500 text-xs font-semibold mt-2 flex items-center gap-1"><AlertCircle size={14} />{errors.phone}</p>}
        </div>
      </div>

      {/* Password Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="group relative">
          <label className="text-xs font-black text-slate-700 uppercase tracking-wider mb-2 block">Password</label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><Lock size={20} strokeWidth={2} /></div>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => updateField("password", e.target.value)}
              className={`w-full pl-12 pr-4 py-4 bg-slate-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all font-semibold text-slate-900 placeholder:text-slate-400 ${
                errors.password ? "border-rose-300 focus:border-rose-500" : "border-slate-200 focus:border-blue-500"
              }`}
              placeholder="Min 6 characters"
            />
          </div>
          {errors.password && <p className="text-rose-500 text-xs font-semibold mt-2 flex items-center gap-1"><AlertCircle size={14} />{errors.password}</p>}
        </div>

        <div className="group relative">
          <label className="text-xs font-black text-slate-700 uppercase tracking-wider mb-2 block">Confirm Password</label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><ShieldCheck size={20} strokeWidth={2} /></div>
            <input
              type="password"
              value={formData.confirmPassword}
              onChange={(e) => updateField("confirmPassword", e.target.value)}
              className={`w-full pl-12 pr-4 py-4 bg-slate-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all font-semibold text-slate-900 placeholder:text-slate-400 ${
                errors.confirmPassword ? "border-rose-300 focus:border-rose-500" : "border-slate-200 focus:border-blue-500"
              }`}
              placeholder="Confirm password"
            />
          </div>
          {errors.confirmPassword && <p className="text-rose-500 text-xs font-semibold mt-2 flex items-center gap-1"><AlertCircle size={14} />{errors.confirmPassword}</p>}
        </div>
      </div>

      {/* DOB & Age */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="group relative">
          <label className="text-xs font-black text-slate-700 uppercase tracking-wider mb-2 block">Date of Birth</label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><Calendar size={20} strokeWidth={2} /></div>
            <input
              type="date"
              value={formData.dob}
              onChange={(e) => {
                updateField("dob", e.target.value);
                if (e.target.value) {
                  const birth = new Date(e.target.value);
                  const today = new Date();
                  const age = today.getFullYear() - birth.getFullYear();
                  updateField("age", age > 0 ? age : "");
                }
              }}
              max={new Date(new Date().setFullYear(new Date().getFullYear() - 18)).toISOString().split("T")[0]}
              className={`w-full pl-12 pr-4 py-4 bg-slate-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all font-semibold text-slate-900 placeholder:text-slate-400 ${
                errors.dob ? "border-rose-300 focus:border-rose-500" : "border-slate-200 focus:border-blue-500"
              }`}
            />
          </div>
          {errors.dob && <p className="text-rose-500 text-xs font-semibold mt-2 flex items-center gap-1"><AlertCircle size={14} />{errors.dob}</p>}
        </div>

        <div className="group relative">
          <label className="text-xs font-black text-slate-700 uppercase tracking-wider mb-2 block">Age</label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><Hash size={20} strokeWidth={2} /></div>
            <input
              type="number"
              value={formData.age}
              onChange={(e) => updateField("age", e.target.value)}
              min={18}
              max={70}
              className={`w-full pl-12 pr-4 py-4 bg-slate-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all font-semibold text-slate-900 placeholder:text-slate-400 ${
                errors.age ? "border-rose-300 focus:border-rose-500" : "border-slate-200 focus:border-blue-500"
              }`}
              placeholder="Your age"
            />
          </div>
          {errors.age && <p className="text-rose-500 text-xs font-semibold mt-2 flex items-center gap-1"><AlertCircle size={14} />{errors.age}</p>}
        </div>
      </div>
    </motion.div>
  );
};

// ==================== STEP 2: IDENTITY ====================
const StepIdentity = ({ formData, images, updateField, updateImage, removeImage, errors }) => {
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
      updateImage(field, file);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Identity Verification</h3>
        <p className="text-slate-500 text-sm mt-1">Upload your documents and photo</p>
      </div>

      {/* Gov ID Number */}
      <div className="group relative">
        <label className="text-xs font-black text-slate-700 uppercase tracking-wider mb-2 block">Government ID Number</label>
        <div className="relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><FileText size={20} strokeWidth={2} /></div>
          <input
            type="text"
            value={formData.govtId}
            onChange={(e) => updateField("govtId", e.target.value)}
            className={`w-full pl-12 pr-4 py-4 bg-slate-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all font-semibold text-slate-900 placeholder:text-slate-400 ${
              errors.govtId ? "border-rose-300 focus:border-rose-500" : "border-slate-200 focus:border-blue-500"
            }`}
            placeholder="Enter your Aadhar/PAN/ID number"
          />
        </div>
        {errors.govtId && <p className="text-rose-500 text-xs font-semibold mt-2 flex items-center gap-1"><AlertCircle size={14} />{errors.govtId}</p>}
      </div>

      {/* Profile Photo Upload */}
      <div>
        <label className="text-xs font-black text-slate-700 uppercase tracking-wider mb-3 block">Profile Photo</label>
        <div className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
          errors.partnerImage ? "border-rose-300 bg-rose-50" : images.partnerImagePreview ? "border-blue-500 bg-blue-50" : "border-slate-300 hover:border-blue-400"
        }`}>
          {images.partnerImagePreview ? (
            <div className="relative inline-block">
              <img src={images.partnerImagePreview} alt="Profile" className="w-32 h-32 object-cover rounded-2xl shadow-lg" />
              <button onClick={() => removeImage("partnerImage")} className="absolute -top-2 -right-2 w-8 h-8 bg-rose-500 text-white rounded-full flex items-center justify-center hover:bg-rose-600 transition-all">
                <X size={16} />
              </button>
            </div>
          ) : (
            <label className="cursor-pointer block">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Camera size={32} className="text-slate-400" />
              </div>
              <p className="text-sm font-semibold text-slate-600">Click to upload photo</p>
              <p className="text-xs text-slate-400 mt-1">JPG, PNG up to 5MB</p>
              <input type="file" accept="image/*" onChange={(e) => handleImageUpload("partnerImage", e)} className="hidden" />
            </label>
          )}
        </div>
        {errors.partnerImage && <p className="text-rose-500 text-xs font-semibold mt-2 flex items-center gap-1"><AlertCircle size={14} />{errors.partnerImage}</p>}
      </div>

      {/* Gov ID Image Upload */}
      <div>
        <label className="text-xs font-black text-slate-700 uppercase tracking-wider mb-3 block">Government ID Image</label>
        <div className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
          errors.govtIdImage ? "border-rose-300 bg-rose-50" : images.govtIdImagePreview ? "border-blue-500 bg-blue-50" : "border-slate-300 hover:border-blue-400"
        }`}>
          {images.govtIdImagePreview ? (
            <div className="relative inline-block">
              <img src={images.govtIdImagePreview} alt="Gov ID" className="w-full max-w-xs h-40 object-contain rounded-2xl shadow-lg" />
              <button onClick={() => removeImage("govtIdImage")} className="absolute -top-2 -right-2 w-8 h-8 bg-rose-500 text-white rounded-full flex items-center justify-center hover:bg-rose-600 transition-all">
                <X size={16} />
              </button>
              <p className="text-xs text-slate-500 mt-2 font-medium">Government ID</p>
            </div>
          ) : (
            <label className="cursor-pointer block">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Upload size={32} className="text-slate-400" />
              </div>
              <p className="text-sm font-semibold text-slate-600">Upload ID document</p>
              <p className="text-xs text-slate-400 mt-1">Clear photo of Aadhar/PAN/Voter ID</p>
              <input type="file" accept="image/*" onChange={(e) => handleImageUpload("govtIdImage", e)} className="hidden" />
            </label>
          )}
        </div>
        {errors.govtIdImage && <p className="text-rose-500 text-xs font-semibold mt-2 flex items-center gap-1"><AlertCircle size={14} />{errors.govtIdImage}</p>}
      </div>
    </motion.div>
  );
};

// ==================== STEP 3: ADDRESS ====================
const StepAddress = ({ formData, updateField, errors }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Address Details</h3>
        <p className="text-slate-500 text-sm mt-1">Where do you operate from?</p>
      </div>

      {/* Street */}
      <div className="group relative">
        <label className="text-xs font-black text-slate-700 uppercase tracking-wider mb-2 block">Street Address</label>
        <div className="relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><Home size={20} strokeWidth={2} /></div>
          <input
            type="text"
            value={formData.street}
            onChange={(e) => updateField("street", e.target.value)}
            className={`w-full pl-12 pr-4 py-4 bg-slate-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all font-semibold text-slate-900 placeholder:text-slate-400 ${
              errors.street ? "border-rose-300 focus:border-rose-500" : "border-slate-200 focus:border-blue-500"
            }`}
            placeholder="House number, street name"
          />
        </div>
        {errors.street && <p className="text-rose-500 text-xs font-semibold mt-2 flex items-center gap-1"><AlertCircle size={14} />{errors.street}</p>}
      </div>

      {/* City & State */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="group relative">
          <label className="text-xs font-black text-slate-700 uppercase tracking-wider mb-2 block">City</label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><MapPin size={20} strokeWidth={2} /></div>
            <input
              type="text"
              value={formData.city}
              onChange={(e) => updateField("city", e.target.value)}
              className={`w-full pl-12 pr-4 py-4 bg-slate-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all font-semibold text-slate-900 placeholder:text-slate-400 ${
                errors.city ? "border-rose-300 focus:border-rose-500" : "border-slate-200 focus:border-blue-500"
              }`}
              placeholder="City name"
            />
          </div>
          {errors.city && <p className="text-rose-500 text-xs font-semibold mt-2 flex items-center gap-1"><AlertCircle size={14} />{errors.city}</p>}
        </div>

        <div className="group relative">
          <label className="text-xs font-black text-slate-700 uppercase tracking-wider mb-2 block">State</label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><Navigation size={20} strokeWidth={2} /></div>
            <input
              type="text"
              value={formData.state}
              onChange={(e) => updateField("state", e.target.value)}
              className={`w-full pl-12 pr-4 py-4 bg-slate-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all font-semibold text-slate-900 placeholder:text-slate-400 ${
                errors.state ? "border-rose-300 focus:border-rose-500" : "border-slate-200 focus:border-blue-500"
              }`}
              placeholder="State name"
            />
          </div>
          {errors.state && <p className="text-rose-500 text-xs font-semibold mt-2 flex items-center gap-1"><AlertCircle size={14} />{errors.state}</p>}
        </div>
      </div>

      {/* ZIP & Country */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="group relative">
          <label className="text-xs font-black text-slate-700 uppercase tracking-wider mb-2 block">ZIP Code</label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><Hash size={20} strokeWidth={2} /></div>
            <input
              type="text"
              value={formData.zipCode}
              onChange={(e) => updateField("zipCode", e.target.value)}
              className={`w-full pl-12 pr-4 py-4 bg-slate-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all font-semibold text-slate-900 placeholder:text-slate-400 ${
                errors.zipCode ? "border-rose-300 focus:border-rose-500" : "border-slate-200 focus:border-blue-500"
              }`}
              placeholder="PIN Code"
            />
          </div>
          {errors.zipCode && <p className="text-rose-500 text-xs font-semibold mt-2 flex items-center gap-1"><AlertCircle size={14} />{errors.zipCode}</p>}
        </div>

        <div className="group relative">
          <label className="text-xs font-black text-slate-700 uppercase tracking-wider mb-2 block">Country</label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><MapPin size={20} strokeWidth={2} /></div>
            <input
              type="text"
              value={formData.country}
              onChange={(e) => updateField("country", e.target.value)}
              className={`w-full pl-12 pr-4 py-4 bg-slate-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all font-semibold text-slate-900 placeholder:text-slate-400 ${
                errors.country ? "border-rose-300 focus:border-rose-500" : "border-slate-200 focus:border-blue-500"
              }`}
              placeholder="Country"
              defaultValue="India"
            />
          </div>
          {errors.country && <p className="text-rose-500 text-xs font-semibold mt-2 flex items-center gap-1"><AlertCircle size={14} />{errors.country}</p>}
        </div>
      </div>
    </motion.div>
  );
};

// ==================== STEP 4: VEHICLE ====================
const StepVehicle = ({ formData, images, updateField, updateImage, removeImage, errors }) => {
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
      updateImage(field, file);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Vehicle Information</h3>
        <p className="text-slate-500 text-sm mt-1">Tell us about your delivery vehicle</p>
      </div>

      {/* Vehicle Type */}
      <div>
        <label className="text-xs font-black text-slate-700 uppercase tracking-wider mb-3 block">Vehicle Type</label>
        <div className="grid grid-cols-2 gap-4">
          {VEHICLE_OPTIONS.map((option) => {
            const Icon = option.icon;
            return (
              <button
                key={option.value}
                onClick={() => updateField("vehicleType", option.value)}
                className={`p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 ${
                  formData.vehicleType === option.value ? "border-blue-500 bg-blue-50 text-blue-700" : "border-slate-200 hover:border-slate-300 text-slate-600"
                }`}
              >
                <Icon size={32} />
                <span className="font-bold">{option.label}</span>
              </button>
            );
          })}
        </div>
        {errors.vehicleType && <p className="text-rose-500 text-xs font-semibold mt-2 flex items-center gap-1"><AlertCircle size={14} />{errors.vehicleType}</p>}
      </div>

      {/* Vehicle Number */}
      <div className="group relative">
        <label className="text-xs font-black text-slate-700 uppercase tracking-wider mb-2 block">Vehicle Number Plate</label>
        <div className="relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><Hash size={20} strokeWidth={2} /></div>
          <input
            type="text"
            value={formData.vehicleNumber}
            onChange={(e) => updateField("vehicleNumber", e.target.value.toUpperCase())}
            className={`w-full pl-12 pr-4 py-4 bg-slate-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all font-semibold text-slate-900 placeholder:text-slate-400 ${
              errors.vehicleNumber ? "border-rose-300 focus:border-rose-500" : "border-slate-200 focus:border-blue-500"
            }`}
            placeholder="MH-01-AB-1234"
          />
        </div>
        {errors.vehicleNumber && <p className="text-rose-500 text-xs font-semibold mt-2 flex items-center gap-1"><AlertCircle size={14} />{errors.vehicleNumber}</p>}
      </div>

      {/* Vehicle Image */}
      <div>
        <label className="text-xs font-black text-slate-700 uppercase tracking-wider mb-3 block">Vehicle Photo</label>
        <div className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
          errors.vehicleImage ? "border-rose-300 bg-rose-50" : images.vehicleImagePreview ? "border-blue-500 bg-blue-50" : "border-slate-300 hover:border-blue-400"
        }`}>
          {images.vehicleImagePreview ? (
            <div className="relative inline-block">
              <img src={images.vehicleImagePreview} alt="Vehicle" className="w-full max-w-xs h-48 object-cover rounded-2xl shadow-lg" />
              <button onClick={() => removeImage("vehicleImage")} className="absolute -top-2 -right-2 w-8 h-8 bg-rose-500 text-white rounded-full flex items-center justify-center hover:bg-rose-600 transition-all">
                <X size={16} />
              </button>
              <p className="text-xs text-slate-500 mt-2 font-medium">Vehicle Photo</p>
            </div>
          ) : (
            <label className="cursor-pointer block">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Bike size={32} className="text-slate-400" />
              </div>
              <p className="text-sm font-semibold text-slate-600">Upload vehicle photo</p>
              <p className="text-xs text-slate-400 mt-1">Clear photo showing vehicle number plate</p>
              <input type="file" accept="image/*" onChange={(e) => handleImageUpload("vehicleImage", e)} className="hidden" />
            </label>
          )}
        </div>
        {errors.vehicleImage && <p className="text-rose-500 text-xs font-semibold mt-2 flex items-center gap-1"><AlertCircle size={14} />{errors.vehicleImage}</p>}
      </div>
    </motion.div>
  );
};

// ==================== STEP 5: SERVICE ====================
const StepService = ({ formData, updateField, errors }) => {
  const toggleService = (value) => {
    const current = formData.serviceTypes;
    if (current.includes(value)) {
      updateField("serviceTypes", current.filter((t) => t !== value));
    } else {
      // If selecting BOTH, only keep BOTH
      if (value === "BOTH") {
        updateField("serviceTypes", ["BOTH"]);
      } else {
        // If selecting individual, remove BOTH if present
        const withoutBoth = current.filter((t) => t !== "BOTH");
        updateField("serviceTypes", [...withoutBoth, value]);
      }
    }
  };

  const isSelected = (value) => formData.serviceTypes.includes(value);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Service Selection</h3>
        <p className="text-slate-500 text-sm mt-1">Choose the delivery services you want to provide</p>
      </div>

      <div className="space-y-4">
        {SERVICE_OPTIONS.map((option) => (
          <button
            key={option.value}
            onClick={() => toggleService(option.value)}
            className={`w-full p-6 rounded-2xl border-2 transition-all text-left flex items-center gap-4 ${
              isSelected(option.value)
                ? "border-blue-500 bg-blue-50"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isSelected(option.value) ? "bg-blue-500 text-white" : "bg-slate-100 text-slate-400"}`}>
              {isSelected(option.value) ? <Check size={24} /> : <Briefcase size={24} />}
            </div>
            <div className="flex-1">
              <h4 className={`font-bold text-lg ${isSelected(option.value) ? "text-blue-900" : "text-slate-700"}`}>{option.label}</h4>
              <p className={`text-sm ${isSelected(option.value) ? "text-blue-600" : "text-slate-500"}`}>{option.desc}</p>
            </div>
          </button>
        ))}
      </div>

      {errors.serviceTypes && (
        <p className="text-rose-500 text-xs font-semibold flex items-center gap-1 justify-center">
          <AlertCircle size={14} />
          {errors.serviceTypes}
        </p>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mt-6">
        <p className="text-sm text-blue-800 font-medium text-center">
          <CheckCircle size={16} className="inline mr-2" />
          You are almost done! Click "Complete Registration" to submit your application.
        </p>
      </div>
    </motion.div>
  );
};


const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useContext(AuthContext);

  const {
    step,
    totalSteps,
    formData,
    images,
    errors,
    isSubmitting,
    setIsSubmitting,
    updateField,
    updateImage,
    removeImage,
    nextStep,
    prevStep,
    getSubmitData,
  } = usePartnerRegistration();

  const handleRegister = async () => {
    setIsSubmitting(true);
    try {
      const submitData = getSubmitData();
      const result = await register(submitData);
      
      if (result.success) {
        toast.success("Registration successful! Welcome to Fit.It!");
        navigate("/login");
      } else {
        toast.error(result.message || "Registration failed. Please try again.");
      }
    } catch (error) {
      toast.error("Something went wrong. Please try again.");
      console.error("Registration error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNext = () => {
    if (step === totalSteps) {
      handleRegister();
    } else {
      nextStep();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 relative overflow-hidden font-sans">
      {/* Decorative Background */}
      <div className="absolute top-0 -left-20 w-[500px] h-[500px] bg-blue-100/40 rounded-full blur-3xl opacity-50" />
      <div className="absolute bottom-0 -right-20 w-[500px] h-[500px] bg-indigo-100/40 rounded-full blur-3xl opacity-50" />

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="mx-auto h-16 w-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mb-4 shadow-xl shadow-blue-200">
            <User className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">
            Join Fit It
          </h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">
            Complete your partner registration
          </p>
        </motion.div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {STEP_TITLES.map((stepInfo, index) => {
              const Icon = stepInfo.icon;
              const isActive = step === index + 1;
              const isCompleted = step > index + 1;
              return (
                <div key={index} className="flex flex-col items-center">
                  <motion.div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-2 transition-all ${
                      isActive
                        ? "bg-blue-600 text-white shadow-xl shadow-blue-200"
                        : isCompleted
                        ? "bg-emerald-500 text-white"
                        : "bg-slate-200 text-slate-400"
                    }`}
                    animate={isActive ? { scale: 1.05 } : { scale: 1 }}
                  >
                    {isCompleted ? <Check size={20} /> : <Icon size={20} />}
                  </motion.div>
                  <span
                    className={`text-xs font-bold uppercase tracking-wider ${
                      isActive ? "text-blue-600" : isCompleted ? "text-emerald-500" : "text-slate-400"
                    }`}
                  >
                    {stepInfo.title}
                  </span>
                </div>
              );
            })}
          </div>
          {/* Progress Bar */}
          <div className="mt-4 h-2 bg-slate-200 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-blue-600"
              initial={{ width: 0 }}
              animate={{ width: `${(step / totalSteps) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Main Form Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/80 backdrop-blur-2xl rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-white p-8 md:p-10"
        >
          <AnimatePresence mode="wait">
            {step === 1 && (
              <StepPersonalInfo
                key="step1"
                formData={formData}
                updateField={updateField}
                errors={errors}
              />
            )}
            {step === 2 && (
              <StepIdentity
                key="step2"
                formData={formData}
                images={images}
                updateField={updateField}
                updateImage={updateImage}
                removeImage={removeImage}
                errors={errors}
              />
            )}
            {step === 3 && (
              <StepAddress
                key="step3"
                formData={formData}
                updateField={updateField}
                errors={errors}
              />
            )}
            {step === 4 && (
              <StepVehicle
                key="step4"
                formData={formData}
                images={images}
                updateField={updateField}
                updateImage={updateImage}
                removeImage={removeImage}
                errors={errors}
              />
            )}
            {step === 5 && (
              <StepService
                key="step5"
                formData={formData}
                updateField={updateField}
                errors={errors}
              />
            )}
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="mt-10 flex items-center justify-between">
            <button
              onClick={prevStep}
              disabled={step === 1 || isSubmitting}
              className={`flex items-center gap-2 px-6 py-4 rounded-2xl font-bold uppercase tracking-wider text-sm transition-all ${
                step === 1
                  ? "opacity-0 cursor-default"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <ChevronLeft size={18} />
              Back
            </button>

            <button
              onClick={handleNext}
              disabled={isSubmitting}
              className="flex items-center gap-3 px-8 py-4 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-wider text-sm hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 active:scale-[0.98] disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="animate-spin h-5 w-5" />
              ) : step === totalSteps ? (
                <>
                  Complete Registration
                  <Check size={18} />
                </>
              ) : (
                <>
                  Continue
                  <ChevronRight size={18} />
                </>
              )}
            </button>
          </div>
        </motion.div>

        {/* Footer */}
        <p className="text-center mt-8 text-sm font-medium text-slate-400">
          Already a partner?{" "}
          <Link to="/login" className="text-blue-600 hover:text-blue-700 underline underline-offset-4">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;