import React, { useState } from "react";
import PageLayout from "../layout/PageLayout";
import OnboardInput from "../components/OnboardInput";
import { MapPinCheckInside, Upload, CheckCircle2, Calendar, EyeOff } from "lucide-react";
import RadioDropdown from "../components/RadioDropdown";
import goodmark from '../assets/good.png';
import stargood from "../assets/stargood.png";

const livestockType = ["Cow", "Goat", "Sheep", "Pig"] as const;
const specificType = ["Cow", "Goat", "Sheep", "Pig"] as const;
const livestockBreed = ["Cow", "Goat", "Sheep", "Pig"] as const;

const AccountSettings: React.FC = () => {
    const tabs = ["Profile", "Farm settings", "Subscriptions", "Account security", "Data & privacy"];
    const [activeTab, setActiveTab] = useState("Profile");

    const [profileData, setProfileData] = useState({
        firstName: "Aisha",
        lastName: "Bello",
        email: "aisha.bello@example.com",
        phone: "0812 345 6789",
        role: "Farm owner",
    });

    const [farmData, setFarmData] = useState({
        farmName: "Ogbomosho Dairy Farm",
        address: "Plot 15, Kusa Village",
        lga: "Ogbomosho North",
        state: "Oyo State",
        primaryType: "Dairy Farm",
        livestockType: "",
        specificType: "",
        livestockBreed: "",
        weightUnit: "",
        rfid: false,
    });

    const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setProfileData({ ...profileData, [e.target.name]: e.target.value });
    };

    const handleFarmChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFarmData({ ...farmData, [e.target.name]: e.target.value });
    };

    return (
        <PageLayout>
            <div className="p-6 bg-white rounded-lg shadow-sm">
                {/* Header */}
                <h1 className="text-2xl font-semibold mb-6 text-[#000000]">Account Settings</h1>
                <p className="text-sm text-gray-500 -mt-4 mb-6">Manage your account, farm configurations, and preferences.</p>

                {/* Tabs Section */}
                <div className="flex space-x-8 border-b border-[#E6E6E6] mb-6 text-sm">
                    {tabs.map((tab) => (
                        <div
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`pb-2 cursor-pointer transition-all ${activeTab === tab
                                ? "border-b-2 border-[#1D4D4F] text-[#1D4D4F] font-medium"
                                : "text-gray-500 hover:text-[#1D4D4F]"
                                }`}
                        >
                            {tab}
                        </div>
                    ))}
                </div>


                {activeTab === "Profile" && (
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
                                    Change photo
                                </button>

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
                                    Update your personal details here.
                                </p>
                                <button
                                    type="button"
                                    className="w-52 mt-4 text-[#1D4D4F] text-sm font-medium py-2 rounded-md border border-[#1D4D4F] mb-2"
                                >
                                    Save changes
                                </button>

                            </div>

                            {/* Right Form Fields */}
                            <div className="flex-1 space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <OnboardInput
                                        value={profileData.firstName}
                                        change={handleProfileChange}
                                        placeholder="Email address"
                                        name="email"
                                        label="Email address"
                                        readOnly
                                    />
                                    <OnboardInput
                                        value={profileData.lastName}
                                        change={handleProfileChange}
                                        placeholder="Email address"
                                        name="email"
                                        label="Email address"
                                        readOnly
                                    />
                                </div>

                                <OnboardInput
                                    value={profileData.email}
                                    change={handleProfileChange}
                                    placeholder="Email address"
                                    name="email"
                                    label="Email address"
                                    readOnly
                                />

                                <OnboardInput
                                    value={profileData.phone}
                                    change={handleProfileChange}
                                    placeholder="Phone number"
                                    name="phone"
                                    label="Phone number"
                                />

                                <OnboardInput
                                    value={profileData.role}
                                    change={handleProfileChange}
                                    placeholder="Role"
                                    name="role"
                                    label="Role"
                                    readOnly
                                />
                            </div>
                        </div>

                        <div className="border-t border-[#F1F1F1] my-8"></div>

                        <div className="flex flex-col lg:flex-row gap-8">
                            {/* Left Info Text */}
                            <div className="flex-1">
                                <h3 className="text-sm font-semibold text-[#1A1A1A] mb-1">
                                    Notification preferences
                                </h3>
                                <p className="text-xs text-gray-500">
                                    Configure general operational settings for your farm.
                                </p>
                                <button
                                    type="button"
                                    className="w-52 mt-4 text-[#1D4D4F] text-sm font-medium py-2 rounded-md border border-[#1D4D4F] mb-2"
                                >
                                    Save preferences
                                </button>
                            </div>

                            {/* Right Form Fields */}
                            <div className="flex-1 space-y-6">
                                {/* Email Newsletter Row */}
                                <div className="flex items-start gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between mb-1">
                                            <h4 className="text-sm font-medium text-[#1A1A1A]">Email newsletter</h4>
                                            <input
                                                type="checkbox"
                                                className="w-4 h-4 bg-transparent border-gray-300 rounded focus:ring-[#1D4D4F]"
                                            />
                                        </div>
                                        <p className="text-xs text-gray-500">
                                            Email notification for various event types (e.g. Critical Health Alerts, weekly Reports. New Features!)
                                        </p>
                                    </div>
                                </div>

                                {/* In-app Notification Row */}
                                <div className="flex items-start gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between mb-1">
                                            <h4 className="text-sm font-medium text-[#1A1A1A]">In-app notification</h4>
                                            <input
                                                type="checkbox"
                                                className="w-4 h-4 bg-transparent border-gray-300 rounded focus:ring-[#1D4D4F]"
                                            />
                                        </div>
                                        <p className="text-xs text-gray-500">
                                            In-app notification for various event types (e.g. Critical Health Alerts, weekly Reports. New Features!)
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === "Farm settings" && (
                    <div className="animate-fadeIn bg-white rounded-xl p-6">
                        <div className="flex flex-col lg:flex-row gap-8">
                            <div className="flex-1">
                                <h3 className="text-sm font-semibold text-[#1A1A1A] mb-1">
                                    General Farm Profile
                                </h3>
                                <p className="text-xs text-gray-500">
                                    View and update core details about your farm.
                                </p>
                                <button
                                    type="button"
                                    className="w-52 mt-4 text-[#1D4D4F] text-sm font-medium py-2 rounded-md border border-[#1D4D4F] mb-2"
                                >
                                    Save changes
                                </button>
                            </div>

                            <div className="flex-1 space-y-4">
                                <OnboardInput
                                    value={farmData.farmName}
                                    change={handleFarmChange}
                                    placeholder="Farm name"
                                    name="Farm name"
                                    label="Farm name"
                                />
                                <OnboardInput
                                    value={farmData.address}
                                    change={handleFarmChange}
                                    placeholder="farm address"
                                    name="farm address"
                                    label="Farm address"
                                />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <OnboardInput
                                        value={farmData.lga}
                                        change={handleFarmChange}
                                        placeholder="LGA"
                                        name="LGA"
                                        label="LGA"
                                    />
                                    <OnboardInput
                                        value={farmData.state}
                                        change={handleFarmChange}
                                        placeholder="State"
                                        name="State"
                                        label="State"
                                    />
                                    <span className="-mt-6 mb-4"> <MapPinCheckInside className="inline-block mr-1 text-green-500" size={16} /> View map</span>
                                </div>

                                <OnboardInput
                                    value={farmData.primaryType}
                                    change={handleFarmChange}
                                    placeholder="primary farm type"
                                    name="primary farm type"
                                    label="primary farm type"
                                    readOnly
                                />
                            </div>
                        </div>

                        <div className="border-t border-[#F1F1F1] my-8"></div>

                        <div className="flex flex-col lg:flex-row gap-8">
                            <div className="flex-1">
                                <h3 className="text-sm font-semibold text-[#1A1A1A] mb-1">
                                    Livestock type & breed management
                                </h3>
                                <p className="text-xs text-gray-500">
                                    Customize livestock type & breeds reared on your farm
                                </p>
                                <div className="flex flex-col">
                                    <button
                                        type="button"
                                        className="w-52 mt-4 text-[#1D4D4F] text-sm font-medium py-2 rounded-md border border-[#1D4D4F] mb-2"
                                    >
                                        Add livestock types
                                    </button>
                                    <button
                                        type="button"
                                        className="w-52 mt-4 text-white bg-[#1D4D4F] text-sm font-medium py-2 rounded-md border border-[#1D4D4F] mb-2"
                                    >
                                        See All Livestock Types
                                    </button>
                                </div>
                            </div>

                            <div className="flex-1 space-y-4">

                                <RadioDropdown
                                    label="Livestock type"
                                    placeholder=""
                                    options={livestockType}
                                    value={farmData.livestockType}
                                    change={() => handleFarmChange}
                                />
                                <RadioDropdown
                                    label="specific type"
                                    placeholder="specificType"
                                    options={specificType}
                                    value={farmData.specificType}
                                    change={() => handleFarmChange}
                                />
                                <RadioDropdown
                                    label="livestock breed"
                                    placeholder="livestockBreed"
                                    options={livestockBreed}
                                    value={farmData.livestockBreed}
                                    change={() => handleFarmChange}
                                />
                            </div>
                        </div>

                        <div className="border-t border-[#F1F1F1] my-8"></div>

                        <div className="flex flex-col lg:flex-row gap-8">
                            {/* Left Info Text */}
                            <div className="flex-1">
                                <h3 className="text-sm font-semibold text-[#1A1A1A] mb-1">
                                    Operational preferences
                                </h3>
                                <p className="text-xs text-gray-500">
                                    Configure general operational settings for your farm.
                                </p>
                                <button
                                    type="button"
                                    className="w-52 mt-4 text-[#1D4D4F] text-sm font-medium py-2 rounded-md border border-[#1D4D4F] mb-2"
                                >
                                    Save preferences
                                </button>
                            </div>

                            {/* Right Form Fields */}
                            <div className="flex-1 space-y-6">
                                {/* Email Newsletter Row */}
                                <RadioDropdown
                                    label="Default weight unit"
                                    placeholder="-- Select default weight unit --"
                                    options={livestockBreed}
                                    value={farmData.livestockBreed}
                                    change={() => handleFarmChange}
                                />

                                {/* In-app Notification Row */}
                                <div className="flex items-start gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between mb-1">
                                            <h4 className="text-sm font-medium text-[#1A1A1A]">Enable RFID </h4>
                                            <input
                                                type="checkbox"
                                                className="mt-4 w-6 h-6 bg-transparent border-gray-300 rounded focus:ring-[#1D4D4F]"
                                            />
                                        </div>
                                        <p className="text-xs text-gray-500">
                                            Enable RFID scanning features interfaces for the farm keepers
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}


                {activeTab === "Subscriptions" && (
                    <div className="animate-fadeIn p-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
                            {/* Left Column */}
                            <div className="md:col-span-1">
                                <h3 className="text-base font-semibold text-gray-800">Your subscription plan</h3>
                                <p className="text-sm text-gray-500 mt-1">View your current plan and billing details.</p>
                                <a href="#" className="text-sm text-black font-medium text-[#1D4D4F] mt-6 inline-block border-b border-[#1D4D4F]">
                                    Upgrade Subscription plan
                                </a>
                            </div>

                            {/* Right Column */}
                            <div className="md:col-span-2 space-y-8">
                                <div>
                                    <label className="text-sm font-medium text-gray-700">Payment status</label>
                                    <div className="mt-2 flex items-center gap-2 bg-[#E6E6E6] text-black rounded-md px-4 py-4">
                                        {/* <CheckCircle2 size={16} /> */}
                                        <img src={stargood} className="w-5 h-5"/>
                                        <span className="text-sm font-medium">Active</span>
                                    </div>
                                </div>

                                <div className="border-t border-gray-200"></div>

                                <div>
                                    <h4 className="text-base font-semibold text-gray-800">Standard Package:</h4>
                                    <p className="text-sm text-gray-500 mt-1">Comprehensive management tools aiming for improved efficiency and profitability.</p>

                                    <h5 className="mt-6 text-sm font-medium text-gray-700">Everything in Starter plan plus:</h5>
                                    <ul className="mt-4 space-y-3 text-sm text-gray-600">
                                        <li className="flex items-start gap-3">
                                            <img src={goodmark} className="text-[#1D4D4F] w-5 h-5 mt-0.5 flex-shrink-0"/>
                                            <span>Detailed records, growth charts, comprehensive filtering for all animal activities.</span>
                                        </li>
                                        <li className="flex items-start gap-3">
                                            <img src={goodmark} className="text-[#1D4D4F] w-5 h-5 mt-0.5 flex-shrink-0"/>
                                            <span>Up to 3 Farm Keeper accounts for collaborative data entry and team oversight.</span>
                                        </li>
                                        <li className="flex items-start gap-3">
                                            <img src={goodmark} className="text-[#1D4D4F] w-5 h-5 mt-0.5 flex-shrink-0"/>
                                            <span>Vaccination reminders, common sickness trends, and in-depth treatment history.</span>
                                        </li>
                                        <li className="flex items-start gap-3">
                                            <img src={goodmark} className="text-[#1D4D4F] w-5 h-5 mt-0.5 flex-shrink-0"/>
                                            <span>Access a rich library of modern farming techniques, government schemes, and human health tips.</span>
                                        </li>
                                    </ul>
                                </div>

                                <div className="border-t border-gray-200"></div>

                                <div>
                                    <label className="text-sm font-medium text-gray-700">Next billing date</label>
                                    <div className="mt-2 flex items-center gap-3 bg-gray-100 rounded-md px-4 py-3">
                                        <Calendar className="text-gray-500" size={16} />
                                        <span className="text-sm text-gray-700">June 25, 2025</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === "Account security" && (
                    <div className="animate-fadeIn p-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
                            {/* Left Column */}
                            <div className="md:col-span-1">
                                <h3 className="text-base font-semibold text-gray-800">Account security</h3>
                                <p className="text-sm text-gray-500 mt-1">View and update your security details.</p>
                                <a href="#" className="text-sm font-medium text-[#1D4D4F] mt-6 inline-block border-b border-[#1D4D4F]">
                                    Change password
                                </a>
                            </div>

                            {/* Right Column */}
                            <div className="md:col-span-2">
                                <label htmlFor="current-password" className="block text-sm font-medium text-gray-700">Current password</label>
                                <div className="mt-2 relative">
                                    <input
                                        type="password"
                                        id="current-password"
                                        readOnly
                                        value="xxxxxxxxxxxxxx"
                                        className="w-full bg-gray-100 border-gray-300 rounded-md shadow-sm focus:ring-[#1D4D4F] focus:border-[#1D4D4F] sm:text-sm px-4 py-3"
                                    />
                                    <EyeOff className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === "Data & privacy" && (
                    <div className="animate-fadeIn p-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
                            {/* Left Column */}
                            <div className="md:col-span-1 space-y-6">
                                <div>
                                    <h3 className="text-base font-semibold text-gray-800">Data management & security</h3>
                                    <p className="text-sm text-gray-500 mt-1">Understand how your data is handled and manage privacy settings.</p>
                                </div>
                                <div className="flex flex-col items-start space-y-3">
                                    <a href="#" className="text-sm font-medium text-[#1D4D4F] border-b border-[#1D4D4F]">View Terms of Service</a>
                                    <a href="#" className="text-sm font-medium text-[#1D4D4F] border-b border-[#1D4D4F]">View Our Full Privacy Policy</a>
                                </div>
                            </div>

                            {/* Right Column */}
                            <div className="md:col-span-2 space-y-10">
                                <div>
                                    <div className="flex justify-between items-baseline">
                                        <h4 className="text-base font-semibold text-gray-800">Data storage</h4>
                                        <p className="text-xs text-gray-500">Last data backup: June 27, 2025, 10:30AM WAT</p>
                                    </div>
                                    <p className="text-sm text-gray-600 mt-2">
                                        At Agritech Africa, your farm's data is stored securely in industry-leading cloud infrastructure (e.g., AWS, Firebase, Azure - depending on your actual tech stack). This ensures high availability and resilience, meaning your information is accessible whenever you need it, and protected against loss. All data is regularly backed up to prevent any unforeseen disruptions. We maintain comprehensive historical records, allowing you to track your farm's performance and growth over time without limits based on your subscription package.
                                    </p>
                                </div>
                                <div>
                                    <h4 className="text-base font-semibold text-gray-800">Security measures</h4>
                                    <p className="text-sm text-gray-600 mt-2">
                                        AgriTech Africa collects and uses your data primarily to provide and improve our livestock and farm management services to you. We do not sell your personal or farm-specific identifiable data to third parties. Data may be used in an aggregated and anonymized form for analytical purposes (e.g., to generate industry trends or improve features), but this data will never be traceable back to your individual farm or personal identity. We only share data with trusted third-party service providers (e.g., payment processors, cloud hosts) as necessary to deliver our services, and always under strict confidentiality agreements.
                                    </p>
                                </div>
                                <div>
                                    <h4 className="text-base font-semibold text-gray-800">Privacy policy summary</h4>
                                    <p className="text-sm text-gray-600 mt-2">
                                        Agritech Africa collects and uses your data primarily to provide and improve our livestock and farm management services to you. We do not sell your personal or farm-specific identifiable data to third parties. Data may be used in an aggregated and anonymized form for analytical purposes (e.g., to generate industry trends or improve our services), but this is always done in a way that protects your privacy.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </PageLayout>
    );
};

export default AccountSettings;