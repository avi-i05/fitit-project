import { useState, useCallback } from "react";

export const usePartnerRegistration = () => {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    // Personal Info
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    gender: "",
    dob: "",
    age: "",

    // Identity
    govtId: "",

    // Address
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",

    // Vehicle
    vehicleType: "",
    vehicleNumber: "",

    // Service
    serviceTypes: [],
  });

  const [images, setImages] = useState({
    partnerImage: null,
    partnerImagePreview: null,
    govtIdImage: null,
    govtIdImagePreview: null,
    vehicleImage: null,
    vehicleImagePreview: null,
  });

  const totalSteps = 5;

  const updateField = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user types
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  }, [errors]);

  const updateImage = useCallback((field, file) => {
    if (file) {
      const previewUrl = URL.createObjectURL(file);
      setImages((prev) => ({
        ...prev,
        [field]: file,
        [`${field}Preview`]: previewUrl,
      }));
      // Clear error
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: null }));
      }
    }
  }, [errors]);

  const removeImage = useCallback((field) => {
    setImages((prev) => {
      // Revoke object URL to prevent memory leaks
      if (prev[`${field}Preview`]) {
        URL.revokeObjectURL(prev[`${field}Preview`]);
      }
      return {
        ...prev,
        [field]: null,
        [`${field}Preview`]: null,
      };
    });
  }, []);

  const validateStep = useCallback((currentStep) => {
    const newErrors = {};

    switch (currentStep) {
      case 1: // Personal Info
        if (!formData.fullName.trim() || formData.fullName.length < 3) {
          newErrors.fullName = "Full name must be at least 3 characters";
        }
        if (!formData.email.trim()) {
          newErrors.email = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
          newErrors.email = "Please enter a valid email address";
        }
        if (!formData.phone.trim()) {
          newErrors.phone = "Phone number is required";
        } else if (!/^[0-9]{10}$/.test(formData.phone.replace(/\D/g, ""))) {
          newErrors.phone = "Please enter a valid 10-digit phone number";
        }
        if (!formData.password) {
          newErrors.password = "Password is required";
        } else if (formData.password.length < 6) {
          newErrors.password = "Password must be at least 6 characters";
        }
        if (formData.password !== formData.confirmPassword) {
          newErrors.confirmPassword = "Passwords do not match";
        }
        if (!formData.gender) {
          newErrors.gender = "Please select your gender";
        }
        if (!formData.dob) {
          newErrors.dob = "Date of birth is required";
        } else {
          const birthDate = new Date(formData.dob);
          const today = new Date();
          const age = today.getFullYear() - birthDate.getFullYear();
          if (age < 18) {
            newErrors.dob = "You must be at least 18 years old";
          }
        }
        if (!formData.age || formData.age < 18) {
          newErrors.age = "Age must be at least 18";
        }
        break;

      case 2: // Identity & Documents
        if (!formData.govtId.trim()) {
          newErrors.govtId = "Government ID is required";
        } else if (formData.govtId.length < 6) {
          newErrors.govtId = "ID number must be at least 6 characters";
        }
        if (!images.partnerImage) {
          newErrors.partnerImage = "Your profile photo is required";
        }
        if (!images.govtIdImage) {
          newErrors.govtIdImage = "Government ID image is required";
        }
        break;

      case 3: // Address
        if (!formData.street.trim()) {
          newErrors.street = "Street address is required";
        }
        if (!formData.city.trim()) {
          newErrors.city = "City is required";
        }
        if (!formData.state.trim()) {
          newErrors.state = "State is required";
        }
        if (!formData.zipCode.trim()) {
          newErrors.zipCode = "ZIP code is required";
        }
        if (!formData.country.trim()) {
          newErrors.country = "Country is required";
        }
        break;

      case 4: // Vehicle
        if (!formData.vehicleType) {
          newErrors.vehicleType = "Please select vehicle type";
        }
        if (!formData.vehicleNumber.trim()) {
          newErrors.vehicleNumber = "Vehicle number is required";
        }
        if (!images.vehicleImage) {
          newErrors.vehicleImage = "Vehicle photo is required";
        }
        break;

      case 5: // Service
        if (formData.serviceTypes.length === 0) {
          newErrors.serviceTypes = "Please select at least one service type";
        }
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, images]);

  const nextStep = useCallback(() => {
    if (validateStep(step)) {
      setStep((prev) => Math.min(prev + 1, totalSteps));
    }
  }, [step, validateStep]);

  const prevStep = useCallback(() => {
    setStep((prev) => Math.max(prev - 1, 1));
    setErrors({});
  }, []);

  const goToStep = useCallback((targetStep) => {
    // Only allow going to completed steps or current step
    if (targetStep <= step || targetStep === step + 1) {
      if (targetStep > step) {
        if (validateStep(step)) {
          setStep(targetStep);
        }
      } else {
        setStep(targetStep);
        setErrors({});
      }
    }
  }, [step, validateStep]);

  const getSubmitData = useCallback(() => {
    const data = new FormData();

    // Append text fields
    data.append("fullName", formData.fullName);
    data.append("email", formData.email);
    data.append("phone", formData.phone);
    data.append("password", formData.password);
    data.append("gender", formData.gender);
    data.append("dob", formData.dob);
    data.append("age", formData.age);
    data.append("govtId", formData.govtId);
    data.append("vehicleType", formData.vehicleType);
    data.append("vehicleNumber", formData.vehicleNumber);

    // Service types as array
    formData.serviceTypes.forEach((type) => {
      data.append("serviceTypes", type);
    });

    // Address as JSON
    const address = {
      street: formData.street,
      city: formData.city,
      state: formData.state,
      zipCode: formData.zipCode,
      country: formData.country,
    };
    data.append("address", JSON.stringify(address));

    // Images
    if (images.partnerImage) {
      data.append("partnerImage", images.partnerImage);
    }
    if (images.govtIdImage) {
      data.append("govtIdImage", images.govtIdImage);
    }
    if (images.vehicleImage) {
      data.append("vehicleImage", images.vehicleImage);
    }

    return data;
  }, [formData, images]);

  return {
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
    goToStep,
    validateStep,
    getSubmitData,
  };
};

export default usePartnerRegistration;
