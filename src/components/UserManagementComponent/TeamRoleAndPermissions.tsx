import React, { useState } from "react";
import { Upload, Eye, EyeOff } from "lucide-react";
import PageLayout from "../../layout/PageLayout";
import OnboardInput from "../OnboardInput";
import OnboardButton from "../OnboardButton";

const ManageFarmTeam = () => {
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: "",
    permissions: [] as string[],
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleCheckbox = (perm: string) => {
    setForm((prev) => {
      const exists = prev.permissions.includes(perm);
      return {
        ...prev,
        permissions: exists
          ? prev.permissions.filter((p) => p !== perm)
          : [...prev.permissions, perm],
      };
    });
  };

  const permissions = [
    "Add/edit/delete livestock",
    "Add/edit livestock",
    "Report sickness",
    "Record weights",
    "Manage inventory",
    "View financial reports",
    "Basic activity logging",
    "Delete records",
  ];

  return (
    <PageLayout>
      <div className="min-h-screen p-6 bg-[#F9FBF7]">
        <div className="shadow-sm p-8">
          {/* Header */}
          <h1 className="text-2xl font-semibold text-[#1A1A1A] mb-1">
            Manage farm team
          </h1>
          <p className="text-sm text-gray-600 mb-6">
            Add a new member to your team
          </p>

          {/* Tabs */}
          <div className="flex mb-8 bg-[#F6F8F4] rounded-lg p-1 w-fit">
            <button
              onClick={() => setStep(1)}
              className={`px-6 py-2 text-sm font-medium rounded-md transition ${
                step === 1
                  ? "bg-[#CADFB9] text-[#1A1A1A]"
                  : "text-gray-600 hover:text-[#1A1A1A]"
              }`}
            >
              Personal Details
            </button>
            <button
              onClick={() => setStep(2)}
              className={`px-6 py-2 text-sm font-medium rounded-md transition ${
                step === 2
                  ? "bg-[#CADFB9] text-[#1A1A1A]"
                  : "text-gray-600 hover:text-[#1A1A1A]"
              }`}
            >
              Role and permissions
            </button>
          </div>

          {/* Step 1 — Personal Details */}
            {step === 1 && (
                <div className="animate-fadeIn bg-white rounded-xl p-6">
                    {/* Profile Photo Section */}
                    <div className="flex flex-col lg:flex-row items-start justify-between gap-8 mb-8">
                    {/* Left - Upload Text */}
                    <div className="flex-1">
                        <h3 className="text-sm font-semibold text-[#1A1A1A] mb-1">
                        Profile photo
                        </h3>
                        <p className="text-xs text-gray-500 mb-4">
                        This image will be displayed on their profile
                        </p>

                        {/* Upload Button */}
                        <button
                        type="button"
                        className="w-52 bg-[#F1F1F1] text-[#1A1A1A] text-sm font-medium py-2 rounded-md border border-gray-200 mb-2"
                        >
                        Click to upload photo
                        </button>

                        <p className="text-xs text-red-500">
                        Supported file: PNG or JPG (max. 5MB)
                        </p>
                    </div>

                    {/* Right - Upload Circle */}
                    <div className="flex-1 flex flex-col items-center justify-center">
                        <div className="w-36 h-36 rounded-full bg-[#F1F1F1] flex flex-col items-center justify-center border border-gray-200">
                        <div className="bg-[#F1F1F1] rounded-full p-3 mb-1">
                            <Upload className="text-gray-400" size={28} />
                        </div>
                        <p className="text-xs text-gray-500">or drag and drop</p>
                        </div>              
                    </div>
                    </div>

                    {/* Divider */}
                    <div className="border-t border-[#F1F1F1] my-8"></div>

                    {/* Personal Information Section */}
                    <div className="flex flex-col lg:flex-row gap-8">
                    {/* Left Info Text */}
                    <div className="flex-1">
                        <h3 className="text-sm font-semibold text-[#1A1A1A] mb-1">
                        Personal information
                        </h3>
                        <p className="text-xs text-gray-500">
                        Update team member’s personal details here.
                        </p>
                    </div>

                    {/* Right Form Fields */}
                    <div className="flex-1 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <OnboardInput
                            label="First name"
                            placeholder="placeholder"
                            name="firstName"
                            value={form.firstName}
                            change={handleChange}
                        />
                        <OnboardInput
                            label="Last name"
                            placeholder="placeholder"
                            name="lastName"
                            value={form.lastName}
                            change={handleChange}
                        />
                        </div>

                        <OnboardInput
                        label="Email address"
                        placeholder="placeholder@email.com"
                        name="email"
                        value={form.email}
                        change={handleChange}
                        />

                        <OnboardInput
                        label="Phone number"
                        placeholder="XXXX XXX XXXX"
                        name="phone"
                        value={form.phone}
                        change={handleChange}
                        />

                        <OnboardInput
                        label="Temporary password"
                        placeholder="********"
                        name="password"
                        type="password"
                        value={form.password}
                        change={handleChange}
                        />

                        <OnboardInput
                        label="Confirm password"
                        placeholder="********"
                        name="confirmPassword"
                        type="password"
                        value={form.confirmPassword}
                        change={handleChange}
                        />

                        <p className="text-xs text-red-500 mt-3">
                        Your team member will receive their login details to their
                        provided phone number or email, along with instructions to
                        download the AgriTech Africa mobile app.
                        </p>

                        <div className="flex justify-end gap-3 mt-8">
                        <OnboardButton
                            text="Cancel"
                            className="bg-white border border-gray-300 text-gray-700"
                        />
                        <OnboardButton
                            text="Next"
                            className="bg-[#CADFB9] hover:bg-[#B4D39A]"
                            click={() => setStep(2)}
                        />
                        </div>
                    </div>
                    </div>
                </div>
            )}


          {/* Step 2 — Role & Permissions */}
          {step === 2 && (
            <div className="flex flex-col lg:flex-row gap-12 animate-fadeIn">
              <div className="flex-1">
                <p className="text-sm font-semibold mb-1">
                  Assign role and access level
                </p>
                <p className="text-xs text-gray-500 mb-6">
                  Define what your team member can see and do within your farm's
                  records.
                </p>
              </div>

              <div className="flex-1">
                <label className="text-sm font-medium text-[#1A1A1A]">
                  Role assignment
                </label>
                <select
                  value={form.role}
                  onChange={(e) =>
                    setForm({ ...form, role: e.target.value })
                  }
                  className="w-full bg-[#F1F1F1] rounded-md p-4 mt-2 mb-4 text-sm outline-none"
                >
                  <option value="">Select role</option>
                  <option value="Manager">Manager</option>
                  <option value="Worker">Worker</option>
                  <option value="Accountant">Accountant</option>
                </select>

                <p className="text-sm font-medium text-[#1A1A1A] mb-3">
                  Grant access
                </p>
                <div className="space-y-3">
                  {permissions.map((perm, idx) => (
                    <label
                      key={idx}
                      className="flex items-center gap-3 text-sm text-[#1A1A1A]"
                    >
                      <input
                        type="checkbox"
                        checked={form.permissions.includes(perm)}
                        onChange={() => handleCheckbox(perm)}
                        className="accent-[#7BAF50]"
                      />
                      {perm}
                    </label>
                  ))}
                </div>

                <div className="flex justify-end gap-3 mt-8">
                  <OnboardButton
                    text="Cancel"
                    className="bg-white border border-gray-300 text-gray-700"
                    click={() => setStep(1)}
                  />
                  <OnboardButton
                    text="Assign Role"
                    className="bg-[#CADFB9] hover:bg-[#B4D39A]"
                    type="submit"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </PageLayout>
  );
};

export default ManageFarmTeam;