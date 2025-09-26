import React, { useState } from "react";
import logo from "../../assets/logo.png";
import OnboardInput from "../../components/OnboardInput";
import OnboardButton from "../../components/OnboardButton";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import OnboardSignin from "../../layout/OnboardSignin";

const SignIn = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"email" | "phone">("email");

  // Email form state
  const [emailForm, setEmailForm] = useState({
    email: "",
    password: "",
  });

  // Phone form state
  const [phoneForm, setPhoneForm] = useState({
    phone: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);

  return (
    <OnboardSignin>
      <div className='w-full max-w-lg  bg-white rounded-lg'>
        {/* Logo and Title */}
        <div className="text-start mb-6">
          <img src={logo} alt="Agritech logo" className="w-12 h-12 mb-4" />
          <h3 className="text-2xl font-bold mb-2 font-Montserrat text-black">
            Login to Your Farm Dashboard
          </h3>
          <p className="text-black text-sm">Welcome Back to Agritech Africa</p>
        </div>

        {/* Tabs */}
        <div className="flex justify-between mb-6">
          <div
            onClick={() => setActiveTab("email")}
            className="flex-1 text-center cursor-pointer"
          >
            <p
              className={`font-semibold ${
                activeTab === "email" ? "text-[#7BAF50]" : "text-gray-600"
              }`}
            >
              Email Address
            </p>
            <div
              className={`h-1 mt-1 ${
                activeTab === "email" ? "bg-[#7BAF50]" : "bg-[#EDEDED]"
              }`}
            />
          </div>

          <div
            onClick={() => setActiveTab("phone")}
            className="flex-1 text-center cursor-pointer"
          >
            <p
              className={`font-semibold ${
                activeTab === "phone" ? "text-[#7BAF50]" : "text-gray-600"
              }`}
            >
              Phone Number
            </p>
            <div
              className={`h-1 mt-1 ${
                activeTab === "phone" ? "bg-[#7BAF50]" : "bg-[#EDEDED]"
              }`}
            />
          </div>
        </div>

        {/* Email Login Form */}
        {activeTab === "email" && (
          <div className="space-y-6">
            <OnboardInput
              label="Email Address"
              name="email"
              type="email"
              placeholder="Enter your email"
              value={emailForm.email}
              change={(e) =>
                setEmailForm({ ...emailForm, email: e.target.value })
              }
            />

            <div className="relative">
              <OnboardInput
                label="Password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={emailForm.password}
                change={(e) =>
                  setEmailForm({ ...emailForm, password: e.target.value })
                }
              />
              <div
                className="absolute right-3 top-9 cursor-pointer text-black"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </div>
            </div>

            <div className="flex justify-end">
              <p className="text-sm text-black font-semibold">
                Forgot Password?
              </p>
            </div>

            <OnboardButton
              text="Login"
              type="button"
              click={() => {
                navigate("/dashboard");
                // handle email login
                console.log(emailForm);
              }}
            />

            <p className="text-sm text-center text-black">
              Don’t have an account?{" "}
              <span
                onClick={() => navigate("/Signup")}
                className="text-[#7BAF50] font-semibold cursor-pointer"
              >
                Register your farm
              </span>
            </p>
          </div>
        )}

        {/* Phone Login Form */}
        {activeTab === "phone" && (
          <div className="space-y-6">
            <OnboardInput
              label="Phone Number"
              name="phone"
              type="tel"
              placeholder="Enter your phone number"
              value={phoneForm.phone}
              change={(e) =>
                setPhoneForm({ ...phoneForm, phone: e.target.value })
              }
            />

            <div className="relative">
              <OnboardInput
                label="Password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={phoneForm.password}
                change={(e) =>
                  setPhoneForm({ ...phoneForm, password: e.target.value })
                }
              />
              <div
                className="absolute right-3 top-9 cursor-pointer text-black"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </div>
            </div>

            <div className="flex justify-end">
              <p className="text-sm text-black font-semibold">
                Forgot Password?
              </p>
            </div>

            <OnboardButton
              text="Login"
              type="button"
              click={() => {
                navigate("/dashboard");
                // handle phone login
                console.log(phoneForm);
              }}
            />

            <p className="text-sm text-center">
              Don’t have an account?{" "}
              <span
                onClick={() => navigate("/Signup")}
                className="text-[#7BAF50] font-semibold cursor-pointer"
              >
                Register your farm
              </span>
            </p>
          </div>
        )}
      </div>
    </OnboardSignin>
  );
};

export default SignIn;
