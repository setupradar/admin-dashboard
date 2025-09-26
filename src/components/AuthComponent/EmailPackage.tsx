import { useState, useEffect } from "react";
import OnboardInput from "../OnboardInput";
import OnboardButton from "../OnboardButton";
import logo from "../../assets/logo.png";
import { Link } from "react-router-dom";
import { FaCheck, FaTimes } from "react-icons/fa"; 
import AccountSuccessModal from "../../layout/ModalLayout";

const EmailComponent = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    agree: false,
  });

  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false); 
  const [verificationCode, setVerificationCode] = useState(["", "", "", "", "", ""]);
  const [countdown, setCountdown] = useState(60); 
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleNext = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setShowModal(true);
      startCountdown();
    }, 1000);
  };

  const startCountdown = () => {
    setCountdown(60);
  };

  useEffect(() => {
    if (countdown > 0 && showModal) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown, showModal]);

  const handleCodeChange = (index: number, value: string) => {
    if (/^\d*$/.test(value) && value.length <= 1) {
      const newCode = [...verificationCode];
      newCode[index] = value;
      setVerificationCode(newCode);
      
      // Auto-focus to next input
      if (value && index < 5) {
        const nextInput = document.getElementById(`code-${index + 1}`);
        if (nextInput) nextInput.focus();
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !verificationCode[index] && index > 0) {
      const prevInput = document.getElementById(`code-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const isVerifyButtonActive = verificationCode.every(digit => digit !== "");

  const handleResendCode = () => {
    if (countdown === 0) {
      startCountdown();
      // Add your resend code logic here
    }
  };

  const handleVerify = () => {
    if (isVerifyButtonActive) {
      // Add your verification logic here
      console.log("Verification code:", verificationCode.join(''));
      setShowModal(false);
      setShowSuccessModal(true);
    } 
  };

  return (
    <div className="w-screen min-h-screen bg-white flex flex-col">
      {/* Logo + Divider */}
      <div className="w-full">
        <div className="mt-4 flex mb-4 justify-center md:justify-start md:ml-16 lg:ml-24 xl:ml-32 px-4">
          <img src={logo} alt="AgriTech Logo" className="h-10 md:h-12 w-auto" />
        </div>
        <div className="w-full h-[1px] bg-[#6f6f6f]"></div>
      </div>

      {/* Grid layout for form + package */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-4 sm:p-6 md:p-8 lg:p-12 xl:p-16 flex-grow">
        {/* Left: Form - Added left margin for larger screens */}
        <div className="flex flex-col max-w-lg w-full mx-auto lg:mx-0 lg:ml-8 xl:ml-16 2xl:ml-24 lg:pt-0 pt-4">
          <h2 className="text-3xl font-semibold mb-12 text-black text-center lg:text-left">
            Secure Your AgriTech Africa Subscription
          </h2>
          
          <OnboardInput
            value={formData.fullName}
            placeholder="Enter your full name"
            name="fullName"
            change={handleChange}
            label="Full Name"
          />

          <OnboardInput
            value={formData.email}
            placeholder="Enter your email for payment confirmation"
            name="email"
            type="email"
            change={handleChange}
            label="Email Address"
          />

          <OnboardInput
            value={formData.phone}
            placeholder="XXXX XXX XXXX"
            name="phone"
            type="tel"
            change={handleChange}
            label="Phone Number"
          />

          {/* Terms */}
          <div className="flex items-start gap-2 mt-3 text-sm text-black">
            <input
              type="checkbox"
              name="agree"
              checked={formData.agree}
              onChange={handleChange}
              className="mt-1 flex-shrink-0 custom-checkbox"
            />
            <p className="text-xs sm:text-sm font-Montserrat ">
              By proceeding, I agree to the{" "}
              <Link to="#" className="font-bold underlinetext-black no-underline hover:underline">
                Terms of Use
              </Link>{" "}
              and acknowledge the{" "}
              <Link to="#" className="font-semibold underline text-black">
                Privacy Notice
              </Link>
              .
            </p>
          </div>

          <OnboardButton
            text="Proceed to Payment"
            click={handleNext}
            disable={!formData.agree}
            loading={loading}
          />
        </div>

        {/* Right: Package Info - Added right margin for larger screens */}
        <div className="flex justify-center lg:justify-start">
          <div className="bg-green-50 rounded-lg p-4 sm:p-6 text-sm leading-relaxed text-black max-w-md w-full lg:max-w-full lg:mr-8 xl:mr-16 2xl:mr-24">
            <h3 className="font-Montserrat text-3xl font-semibold mb-2 text-[#000000] lg:text-left">Standard Package:</h3>
            <p className="mb-4 font-Montserrat text-[20px] text-[#000000]">
              Comprehensive management tools aiming for improved efficiency and
              profitability.
            </p>

            <p className="font-semibold mb-3 text-lg font-Montserrat">Everything in Starter plan plus:</p>
            <ul className="space-y-2 sm:space-y-3">
              <li className="flex items-start">
                <FaCheck className="mr-2 text-[#7BAF50] mt-2 flex-shrink-0" />
                <span className="text-[18px]" >Detailed records, growth charts, comprehensive filtering for all animal activities.</span>
              </li>
              <li className="flex items-start">
                <FaCheck className="mr-2 text-[#7BAF50] mt-2 flex-shrink-0" />
                <span className="text-[18px]">Up to 3 Farm Keeper accounts for collaborative data entry and team oversight.</span>
              </li>
              <li className="flex items-start">
                <FaCheck className="mr-2 text-[#7BAF50] mt-2 flex-shrink-0" />
                <span className="text-[18px]">Vaccination reminders, common sickness trends, and in-depth treatment history.</span>
              </li>
              <li className="flex items-start">
                <FaCheck className="mr-2 text-[#7BAF50] mt-2 flex-shrink-0" />
                <span className="text-[18px]">Access a rich library of modern farming techniques, government schemes, and human health tips.</span>
              </li>
            </ul>

            <Link
              to="#"
              className="text-accent left-1 font-medium mt-4 sm:mt-6 inline-block underline text-right w-full"
            >
              Compare other packages →
            </Link>
          </div>
        </div>
      </div>

      {/* Email Verification Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg w-full max-w-md overflow-hidden">
            {/* Header with Email Verification and Close button */}
            <div className="bg-[#f1f1f1] p-4 flex justify-between items-center">
              <h3 className="font-semibold text-lg text-[#1d4d4f]">Email Verification</h3>
              <button 
                onClick={() => setShowModal(false)}
                className="text-black"
                style={{ 
                  background: "#f1f1f1",
                  border: "none",
                }}
              >
                <FaTimes className="text-xl" />
              </button>
            </div>
            
            {/* Content */}
            <div className="p-6">
              <p className="text-gray-600 mb-2">Enter the 6 digit code sent to your email</p>
              <p className="font-medium mb-6 text-black">{formData.email}</p>
              
              {/* Verification code inputs */}
              <div className="flex justify-between mb-8">
                {verificationCode.map((digit, index) => (
                  <input
                    key={index}
                    id={`code-${index}`}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleCodeChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    className="w-12 h-12 text-black bg-[#f1f1f1] rounded text-center text-lg font-semibold focus:outline-none focus:ring-1 focus:ring-[#7BAF50]"
                  />
                ))}
              </div>
              
              {/* Buttons */}
              <div className="flex gap-4">
                <button
                  onClick={handleResendCode}
                  disabled={countdown > 0}
                  className={`flex-1 py-3 rounded border ${
                    countdown > 0 
                      ? "border-gray-300 text-gray-400 bg-white" 
                      : "border-accent text-black bg-white"
                  }`}
                   style={{
                    backgroundColor: "#ffffff",
                    borderColor: "#1D4D4F",
                    cursor: countdown > 0 ? "not-allowed" : "pointer",
                    
                  }}
                >
                  {countdown > 0 ? `00:${countdown.toString().padStart(2, '0')}` : "Resend Code"}
                </button>
                
                <button
                  onClick={handleVerify}
                  disabled={!isVerifyButtonActive}
                  className={`flex-1 py-3 rounded text-black focus:outline-none focus:ring-1 focus:ring-[#7BAF50] ${
                    isVerifyButtonActive ? "hover:bg-green-600" : "cursor-not-allowed"
                  }`}
                  style={{
                    backgroundColor: isVerifyButtonActive ? "#7BAF50" : "#CADFB9",
                    borderColor: isVerifyButtonActive ? "#7BAF50" : "#CADFB9",
                    cursor: isVerifyButtonActive ? "pointer" : "not-allowed",
                  }}
                >
                  Verify
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Success Modal */}
      {showSuccessModal && (
        <AccountSuccessModal
          title="Your email address has been verified successfully."
          open={showSuccessModal}
        />
      )}
    </div>
  );
};

export default EmailComponent;