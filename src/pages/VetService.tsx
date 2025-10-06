import React, { useState } from "react";
import { Mail, Phone, Star, ClipboardList, User, Download, FileDown } from "lucide-react";
import PageLayout from "../layout/PageLayout";
import OnboardButton from "../components/OnboardButton";
import FeedbackPopup from "../layout/FeedbackModal";
import vetdoc from "../assets/vetdoc.png";

type VetDoctor = {
  name: string;
  image: string;
  bio: string;
  specializations: string[];
  licenseNo: string;
  rating: number;
  email: string;
  phone: string;
  availability: string;
};

type Consultation = {
  id: number;
  date: string;
  animalId: string;
  issue: string;
  diagnosis: string;
  status: "Open" | "Resolved";
  lastUpdated: string;
};

const vetDoctor: VetDoctor | null = {
  name: "Dr. Fatimah Shade",
  image: vetdoc, 
  bio: "Dr. Fatimah Shade is a highly experienced veterinarian with over 10 years of dedicated service to livestock health in Nigeria.",
  specializations: [
    "Cattle Nutrition",
    "Small Ruminant Surgery",
    "Disease Diagnostics",
  ],
  licenseNo: "VCN/00123",
  rating: 4.8,
  email: "fatimah.shade@vetcare.com",
  phone: "08012345679",
  availability: "Mon-Fri, 8 AM - 5 PM",
};

const consultations: Consultation[] = [
  {
    id: 1,
    date: "Jun. 14, 2025",
    animalId: "ATAF121",
    issue: "Limping, swollen joint",
    diagnosis: "Mastitis",
    status: "Open",
    lastUpdated: "Jun. 14, 2025",
  },
  {
    id: 2,
    date: "Jun. 14, 2025",
    animalId: "ATAF123",
    issue: "Diarrhea, lethargic",
    diagnosis: "Foot rot",
    status: "Resolved",
    lastUpdated: "Jun. 14, 2025",
  },
  {
    id: 3,
    date: "Jun. 14, 2025",
    animalId: "ATAF127",
    issue: "Loss of appetite",
    diagnosis: "Pneumonia",
    status: "Open",
    lastUpdated: "Jun. 14, 2025",
  },
  {
    id: 4,
    date: "Jun. 14, 2025",
    animalId: "ATAF129",
    issue: "High fever, convulsions",
    diagnosis: "Bovine viral",
    status: "Resolved",
    lastUpdated: "Jun. 14, 2025",
  },
];

const VetService: React.FC = () => {
    const [showPopup, setShowPopup] = useState(false);
  return (
    <PageLayout>
        <div className="p-6 min-h-screen">
        {!vetDoctor ? (
            // Screen 1: No Vet Assigned
            <div className="rounded-xl border bg-white p-12 flex flex-col items-center justify-center text-center">
            <ClipboardList className="w-10 h-10 text-gray-400 mb-4" />
            <h3 className="font-medium text-gray-800">
                No Vet Doctor currently assigned to your farm.
            </h3>
            <p className="text-sm text-gray-500 max-w-md mt-2">
                To ensure your animals receive timely and expert care, AgriTech
                Africa will assign a qualified Veterinary Doctor to your farm based
                on your location and farm type.
            </p>
            <button className="mt-4 rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800">
                Request a Vet Doctor
            </button>
            </div>
        ) : (
            // Screen 2: Vet Assigned
            <div className="rounded-xl p-6 space-y-6">
            {/* Doctor Header */}
            <div className="flex items-start justify-between">
                <div className="flex gap-4">
                <img
                    src={vetDoctor.image}
                    alt={vetDoctor.name}
                    className="w-16 h-16 rounded-full border bg-[#1D4D4F]"
                />
                <div>
                    <h3 className="text-lg font-semibold text-gray-800">
                    {vetDoctor.name}
                    </h3>
                    <p className="text-sm text-gray-500">Your assigned Vet. Doctor</p>
                </div>
                </div>
                <div className="flex gap-2">
                    <OnboardButton
                        text="Give Feedback"
                        click={() => setShowPopup(true)}
                        icon={<FileDown  className="w-5 h-5 text-black" />}
                        className="rounded-md bg-transparent border px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    />
                    <OnboardButton 
                        text="Contact Vet"
                        click={() =>{}}
                        className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
                    />
                </div>
            </div>

            {/* Doctor Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="border border-[#E6E6E6] rounded-lg p-4">
                    <h4 className="text-sm font-medium text-gray-700">Bio</h4>
                    <p className="text-sm text-gray-600 mt-1">{vetDoctor.bio}</p>
                </div>
                <div className="border border-[#E6E6E6] rounded-lg p-4">
                    <h4 className="text-sm font-medium text-gray-700">Specializations</h4>
                    <ul className="list-disc list-inside text-sm text-gray-600 mt-1">
                        {vetDoctor.specializations.map((spec, i) => (
                        <li key={i}>{spec}</li>
                        ))}
                    </ul>
                </div>
                <div className="grid grid-cols-1 gap-2">
                <div className="border border-[#E6E6E6] rounded-lg p-4">
                    <h4 className="text-sm font-medium text-gray-700">License No.</h4>
                    <p className="text-sm text-gray-600">{vetDoctor.licenseNo}</p>
                </div>
                <div className="border border-[#E6E6E6] rounded-lg p-4">
                    <h4 className="text-sm font-medium text-gray-700">Average rating</h4>
                    <p className="flex items-center gap-1 text-sm text-gray-600">
                    {[...Array(5)].map((_, i) => (
                        <Star
                        key={i}
                        className={`w-4 h-4 ${
                            i < Math.round(vetDoctor.rating)
                            ? "text-yellow-500 fill-yellow-500"
                            : "text-gray-300"
                        }`}
                        />
                    ))}
                    {vetDoctor.rating}/5
                    </p>
                </div>
                </div>
                <div className="border border-[#E6E6E6] rounded-lg p-4 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600">{vetDoctor.email}</span>
                </div>
                <div className="border border-[#E6E6E6] rounded-lg p-4 flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600">{vetDoctor.phone}</span>
                </div>
                <div className="border border-[#E6E6E6] rounded-lg p-4">
                    <h4 className="text-sm font-medium text-gray-700">Availability</h4>
                    <p className="text-sm text-gray-600">{vetDoctor.availability}</p>
                </div>
            </div>

            {/* Consultations Table */}
            <div className="border border-[#E6E6E6] rounded-lg mt-6">
                <div className="p-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">
                    Recent health consultations with {vetDoctor.name.split(" ")[1]}
                </h4>
                <p className="text-gray-700 mb-2 text-sm">Track ongoing and resolved health issues managed with your Vet Doctor.</p>
                </div>
                <table className="w-full text-sm border-collapse">
                <thead>
                    <tr className="bg-[#F1F1F1] text-left text-gray-600">
                    <th className="p-3 font-medium">Reported date</th>
                    <th className="p-3 font-medium">Animal ID</th>
                    <th className="p-3 font-medium">Issue reported</th>
                    <th className="p-3 font-medium">Vet diagnosis</th>
                    <th className="p-3 font-medium">Status</th>
                    <th className="p-3 font-medium">Last updated</th>
                    </tr>
                </thead>
                <tbody>
                    {consultations.map((c) => (
                    <tr key={c.id} className="border-t border-[#E6E6E6]">
                        <td className="p-3">{c.date}</td>
                        <td className="p-3">{c.animalId}</td>
                        <td className="p-3">{c.issue}</td>
                        <td className="p-3">{c.diagnosis}</td>
                        <td className="p-3">
                        <span
                            className={`${
                            c.status === "Resolved"
                                ? "text-green-600"
                                : "text-orange-600"
                            }`}
                        >
                            {c.status}
                        </span>
                        </td>
                        <td className="p-3">{c.lastUpdated}</td>
                    </tr>
                    ))}
                </tbody>
                </table>
            </div>
            </div>
        )}
        </div>
        {showPopup && (
            <FeedbackPopup
                name={vetDoctor?.name || "the Vet Doctor"}
                show={showPopup}
                onClose={() => setShowPopup(false)}
            />
        )}
    </PageLayout>
  );
};

export default VetService;
