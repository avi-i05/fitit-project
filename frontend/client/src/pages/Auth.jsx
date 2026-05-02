import React, { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const Auth = () => {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loginMethod, setLoginMethod] = useState("phone"); // "phone" or "email"

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phoneNumber: ""
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (isLogin) {
        // Handle two login methods
        if (loginMethod === "phone") {
          // Phone number and password login
          await login({
            phoneNumber: formData.phoneNumber,
            password: formData.password
          });
        } else if (loginMethod === "email") {
          // Email and password login
          await login({
            email: formData.email,
            password: formData.password
          });
        }
      } else {
        // Registration
        if (formData.password !== formData.confirmPassword) {
          alert("Passwords do not match");
          return;
        }

        await register({
          displayName: formData.fullName,
          email: formData.email,
          password: formData.password,
          phoneNumber: formData.phoneNumber,
          gender: formData.gender
        });
      }

      navigate("/"); // redirect after success
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    }
  };

  return (
    <section className="min-h-screen flex items-center justify-center bg-linear-to-br from-gray-100 to-gray-200 px-6">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl">

        <h2 className="text-3xl font-bold text-center mb-2">
          {isLogin ? "Login To Fit.It" : "Create Your Account"}
        </h2>

        <p className="text-center text-gray-500 mb-6 text-sm">
          {isLogin
            ? "Login to continue shopping on FIT.IT"
            : "Join FIT.IT and explore trendy fashion"}
        </p>

        {/* Login Method Selector */}
        {isLogin && (
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Choose Login Method
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setLoginMethod("phone")}
                className={`px-3 py-2 text-sm rounded-lg border transition-colors ${
                  loginMethod === "phone"
                    ? "bg-black text-white border-black"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                }`}
              >
                Phone
              </button>
              <button
                type="button"
                onClick={() => setLoginMethod("email")}
                className={`px-3 py-2 text-sm rounded-lg border transition-colors ${
                  loginMethod === "email"
                    ? "bg-black text-white border-black"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                }`}
              >
                Email
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          {!isLogin && (
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Full Name"
              required
              className="w-full border px-4 py-3 rounded-lg"
            />
          )}

          {/* Phone Number - Show for phone login and registration */}
          {(!isLogin || loginMethod === "phone") && (
            <input
              type="text"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              placeholder="Phone Number"
              required={loginMethod === "phone" || !isLogin}
              className="w-full border px-4 py-3 rounded-lg"
            />
          )}

          {/* Email - Show for email login and registration */}
          {(!isLogin || loginMethod === "email") && (
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Email Address"
              required={loginMethod === "email" || !isLogin}
              className="w-full border px-4 py-3 rounded-lg"
            />
          )}

          {/* Password - Always show for login and registration */}
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Password"
              required
              className="w-full border px-4 py-3 rounded-lg pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-3 text-gray-500"
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>

          {!isLogin && (
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm Password"
                required
                className="w-full border px-4 py-3 rounded-lg pr-10"
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                className="absolute right-3 top-3 text-gray-500"
              >
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-black text-white py-3 rounded-lg font-semibold hover:bg-gray-800"
          >
            {isLogin ? "Login" : "Sign Up"}
          </button>
        </form>

        <p className="text-center text-sm mt-6">
          {isLogin
            ? "Don't have an account?"
            : "Already have an account?"}

          <button
            type="button"
            onClick={() => setIsLogin(!isLogin)}
            className="ml-2 font-semibold underline"
          >
            {isLogin ? "Sign Up" : "Login"}
          </button>
        </p>
      </div>
    </section>
  );
};

export default Auth;