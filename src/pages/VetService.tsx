import React, { useEffect, useState, useCallback, useRef } from "react";
import PageLayout from "../layout/PageLayout";
import SectionLoader from "../components/SectionLoader";
import OnboardButton from "../components/OnboardButton";
import { Eye, FilePlus, UserX } from "lucide-react";
import { getRequest, postRequest } from "../utils/request.utils";
import { TbUserOff } from "react-icons/tb";
import defaultAvatar from "../assets/profile.png";
import { GiDoctorFace } from "react-icons/gi";
import { Mail, Phone, Star, ClipboardList, FileDown } from "lucide-react";
import FeedbackPopup from "../layout/FeedbackModal";
import useStore from "../state/store";
import { toast } from "react-toastify";

interface VetRequest {
  id: string;
  message: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  createdAt: string;
  vet: {
    id: string;
    fullName: string;
    avatar: string | null;
    location?: string;
    bio?: string | null;
    specializations?: string[];
    totalRatings?: number;
    consultationFee?: number | null;
    activeTasks?: number;
    licenseNo?: string;
    email?: string;
    phone?: string;
    availability?: string;
  };
}

interface Vet {
  id: string;
  fullName: string;
  avatar: string | null;
  location: string;
  bio: string | null;
  specializations: string[];
  totalRatings: number;
  consultationFee: number | null;
  activeTasks: number;
  licenseNo?: string;
  email?: string;
  phone?: string;
  availability?: string;
}

// Main component
const VetService = ({ onSelectVet }: { onSelectVet: () => void }) => {
  const [requests, setRequests] = useState<VetRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showVets, setShowVets] = useState(false);

  useEffect(() => {
    fetchVetRequests();
  }, []);

  const fetchVetRequests = async () => {
    setLoading(true);
    try {
      const res = await getRequest("chat/vet-requests");
      if (res.success) {
        setRequests(res.data.requests || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Check if we should show the AcceptedVetService component
  const hasAcceptedRequest = requests.some(req => req.status === "ACCEPTED");
  const hasRejectedRequest = requests.some(req => req.status === "REJECTED");
  const latestRequest = requests.length > 0 ? requests[0] : null;

  // If there's an accepted request, show the AcceptedVetService component
  if (hasAcceptedRequest && latestRequest) {
    return <AcceptedVetService vet={latestRequest.vet} />;
  }

  return (
    <PageLayout>
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h2 className="text-3xl font-semibold text-[#111827]">Overall farm health</h2>
          <p className="text-sm text-gray-600 mt-1">
            Monitor the well-being of your herd, track disease trends, and manage health interventions.
          </p>
        </div>
        {(hasRejectedRequest || requests.length === 0) && (
          <div>
            <button 
              onClick={() => setShowVets(true)}
              className='rounded-md border border-[#1D4D4F] bg-white px-4 py-2 text-sm flex items-center gap-2'
            >
              <GiDoctorFace className="w-4 h-4" />
              Select a Vet Doctor
            </button>
          </div>
        )}
      </div>
      <div className="w-full min-h-screen">
        {loading && (
          <div className="w-full absolute inset-0 z-10 flex items-center justify-center">
            <SectionLoader />
          </div>
        )}

        {!loading && requests.length === 0 && !showVets && (
          <EmptyState onSelectVet={() => setShowVets(true)} />
        )}

        {!loading && requests.length > 0 && !showVets && (
          <VetRequestsList 
            requests={requests} 
            onSelectDifferentVet={() => setShowVets(true)}
          />
        )}

        {showVets && (
          <VetList 
            onBack={() => setShowVets(false)}
            onVetSelected={() => {
              setShowVets(false);
              fetchVetRequests(); // Refresh requests after selecting a vet
            }}
          />
        )}
      </div>
    </PageLayout>
  );
};

export default VetService;

const EmptyState = ({ onSelectVet }: { onSelectVet: () => void }) => (
  <div className="h-[70vh] flex flex-col items-center justify-center text-center">
    <TbUserOff size={20} className="text-gray-500" />
    <h4 className="text-black mb-4 text-bold">
      No Vet Doctor currently assigned to your farm.
    </h4>
    <p className="text-gray-600 w-120 text-sm">To ensure your animals receive timely and expert care, Agritech AAfrica has provided a list of qualified veterinary doctors for you based on your location and farm type.</p>
    <div>  
      <OnboardButton
        click={onSelectVet}
        text="Select a Vet Doctor"
        className="bg-[#1D4D4F] text-white rounded-lg"
      />
    </div>
  </div>
);

const VetRequestsList = ({ 
  requests, 
  onSelectDifferentVet 
}: { 
  requests: VetRequest[]; 
  onSelectDifferentVet: () => void;
}) => {
  const handleSendRequest = async (vetId: string) => {
    try {
      const res = await postRequest("chat/vet-request", { vetId });
      if (res.success) {
        alert("Request sent successfully!");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-4">
      {requests.map(req => (
        <div
          key={req.id}
          className="flex items-center justify-between p-4 border rounded-lg bg-white"
        >
          <div className="flex items-center gap-3">
            <img
              src={req.vet.avatar || defaultAvatar}
              className="w-12 h-12 rounded-full object-cover"
              alt={req.vet.fullName}
            />
            <div>
              <p className="font-medium">{req.vet.fullName}</p>
              <p className="text-sm text-gray-500">{req.message}</p>
              <span className={`text-xs px-2 py-1 rounded-full ${
                req.status === "ACCEPTED" ? "bg-green-100 text-green-800" :
                req.status === "REJECTED" ? "bg-red-100 text-red-800" :
                "bg-yellow-100 text-yellow-800"
              }`}>
                {req.status}
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            {req.status === "REJECTED" && (
              <OnboardButton
                click={onSelectDifferentVet}
                text="Select Different Vet"
                className="border border-[#1D4D4F] text-white"
              />
            )}
            {req.status === "PENDING" && (
              <>
                <OnboardButton
                  click={() => handleSendRequest(req.vet.id)}
                  text="Send Request"
                  className="bg-[#1D4D4F] text-white"
                />
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

const VetList: React.FC<{ onBack: () => void; onVetSelected: () => void }> = ({ 
  onBack, 
  onVetSelected 
}) => {
  const [vets, setVets] = useState<Vet[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selectedVet, setSelectedVet] = useState<Vet | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [isRequesting, setIsRequesting] = useState<string | null>(null);
  const {user} = useStore();


  const companyId = user?.companyId || "";

  // console.log("Company ID:", companyId);

  const fetchVets = useCallback(async (pageNum: number, append = false) => {
    if (pageNum === 1) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const res = await getRequest(
        `users/vets/profile?page=${pageNum}&limit=10`
      );
      if (res.success && res.data?.vets) {
        if (append) {
          const existingIds = new Set(vets.map(v => v.id));
          const newVets = res.data.vets.filter((vet: Vet) => !existingIds.has(vet.id));
          setVets(prev => [...prev, ...newVets]);
        } else {
          setVets(res.data.vets);
        }
        
        if (res.data.pagination) {
          setHasMore(pageNum < res.data.pagination.pages);
        } else {
          setHasMore(res.data.vets.length === 10); 
        }
      }
    } catch (err) {
      console.error("Error fetching vets:", err);
    } finally {
      if (pageNum === 1) {
        setLoading(false);
      } else {
        setLoadingMore(false);
      }
    }
  }, [vets]);

  useEffect(() => {
    fetchVets(1);
  }, []);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (
      hasMore &&
      !loadingMore &&
      el.scrollTop + el.clientHeight >= el.scrollHeight - 100
    ) {
      const next = page + 1;
      setPage(next);
      fetchVets(next, true);
    }
  };

  const handleSendRequest = async (vetId: string) => {
    setIsRequesting(vetId);
    try {
      const res = await postRequest(`chat/vet-requests/${vetId}/${companyId}`, { 
        message: "Requesting veterinary services for my farm."
       });
      if (res.success) {
        toast.success("Request sent successfully!");
        onVetSelected(); 
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to send request");
    } finally {
      setIsRequesting(null);
    }
  };

  const resolveAvatar = (avatar: string | null) => {
    if (!avatar || avatar === "null") return defaultAvatar;
    return avatar;
  };

  return (
    <>
      {/* <button
        onClick={onBack}
        className="mb-4 text-sm text-[#1D4D4F] hover:underline flex items-center gap-2"
      >
        ← Back
      </button> */}

      {loading && vets.length === 0 ? (
        <div className="flex justify-center items-center h-40">
          <SectionLoader />
        </div>
      ) : (
        <>
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="h-[70vh] overflow-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6"
          >
            {vets.map(vet => (
              <div key={vet.id} className="h-70 border rounded-xl p-4 bg-white">
                <img
                  src={resolveAvatar(vet.avatar)}
                  alt={vet.fullName}
                  className="w-16 h-16 rounded-full mx-auto"
                />

                <p className="text-center font-medium mt-2">
                  {vet.fullName}
                </p>
                <p className="text-center text-sm text-gray-500">
                  {vet.location}
                </p>

                <div className="flex gap-2 ">
                  <button
                    onClick={() => setSelectedVet(vet)}
                    className=" -py-8 border rounded-lg hover:bg-gray-50"
                  >
                    <Eye size={18} />
                  </button>

                  {/* <OnboardButton
                    text=''
                    icon= {EyeIcon()}
                    click={() => setSelectedVet(vet)}
                    className=" text-black flex-1 px-5 py-3 bg-transparent"
                    disable={isRequesting === vet.id}
                  /> */}
                  <OnboardButton
                    text={isRequesting === vet.id ? "Sending..." : "Send Request"}
                    click={() => handleSendRequest(vet.id)}
                    className="bg-[#1D4D4F] text-white flex-1"
                    disable={isRequesting === vet.id}
                  />
                </div>
              </div>
            ))}

            {loadingMore && (
              <div className="col-span-full flex justify-center py-4">
                <SectionLoader />
              </div>
            )}
          </div>

          {selectedVet && (
            <VetProfileModal
              vet={selectedVet}
              onClose={() => setSelectedVet(null)}
              onSendRequest={() => {
                handleSendRequest(selectedVet.id);
                setSelectedVet(null);
              }}
              isRequesting={isRequesting === selectedVet.id}
            />
          )}
        </>
      )}
    </>
  );
};

const VetProfileModal = ({
  vet,
  onClose,
  onSendRequest,
  isRequesting,
}: {
  vet: Vet;
  onClose: () => void;
  onSendRequest: () => void;
  isRequesting: boolean;
}) => (
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
    <div className="bg-white rounded-xl w-[480px] p-6 relative">
      <button
        onClick={onClose}
        className="absolute right-4 top-4 text-gray-500 hover:text-gray-700"
      >
        ✕
      </button>

      <img
        src={vet.avatar || defaultAvatar}
        alt={vet.fullName}
        className="w-20 h-20 rounded-full mx-auto"
      />

      <h3 className="text-center font-semibold mt-3">
        {vet.fullName}
      </h3>

      <p className="text-center text-sm text-gray-500">
        {vet.location}
      </p>

      <p className="mt-4 text-sm text-gray-600">
        {vet.bio || "No bio available"}
      </p>

      {vet.specializations && vet.specializations.length > 0 && (
        <div className="mt-4">
          <p className="font-medium text-sm">Specializations:</p>
          <div className="flex flex-wrap gap-2 mt-1">
            {vet.specializations.map((spec, i) => (
              <span key={i} className="text-xs bg-gray-100 px-2 py-1 rounded">
                {spec}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 text-sm space-y-2">
        {vet.totalRatings !== undefined && (
          <p><strong>Rating:</strong> {vet.totalRatings || "N/A"}</p>
        )}
        {vet.consultationFee !== undefined && (
          <p><strong>Consultation Fee:</strong> {vet.consultationFee ? `₦${vet.consultationFee}` : "N/A"}</p>
        )}
        {vet.activeTasks !== undefined && (
          <p><strong>Active Tasks:</strong> {vet.activeTasks}</p>
        )}
      </div>

      <div className="mt-6 flex gap-2">
        <button
          onClick={onClose}
          className="flex-1 border rounded-lg py-2 text-sm hover:bg-gray-50"
        >
          Cancel
        </button>
        <OnboardButton
          text={isRequesting ? "Sending Request..." : "Send Request"}
          click={onSendRequest}
          className="flex-1 bg-[#1D4D4F] text-white"
          disable={isRequesting}
        />
      </div>
    </div>
  </div>
);

// Updated AcceptedVetService to use dynamic vet data
const AcceptedVetService: React.FC<{ vet: any }> = ({ vet }) => {
  const [showPopup, setShowPopup] = useState(false);
  
  // If no vet data, show empty state
  if (!vet) {
    return (
      <PageLayout>
        <div className="p-6 min-h-screen">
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
          </div>
        </div>
      </PageLayout>
    );
  }

  // Use dynamic vet data
  const vetDoctor = {
    name: vet.fullName || "Vet Doctor",
    image: vet.avatar || defaultAvatar,
    bio: vet.bio || "No bio available",
    specializations: vet.specializations || ["General Veterinary Care"],
    licenseNo: vet.licenseNo || "Not specified",
    rating: vet.totalRatings || 0,
    email: vet.email || "Not specified",
    phone: vet.phone || "Not specified",
    availability: vet.availability || "Mon-Fri, 8 AM - 5 PM",
  };

  const consultations = [
    {
      id: 1,
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      animalId: "ATAF121",
      issue: "Limping, swollen joint",
      diagnosis: "Pending diagnosis",
      status: "Open",
      lastUpdated: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    },
  ];

  return (
    <PageLayout>
      <div className="p-6 min-h-screen">
        <div className="rounded-xl p-6 space-y-6">
          {/* Doctor Header */}
          <div className="flex items-start justify-between">
            <div className="flex gap-4">
              <img
                src={vetDoctor.image}
                alt={vetDoctor.name}
                className="w-16 h-16 rounded-full border"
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
                icon={<FileDown className="w-5 h-5 text-black" />}
                className="rounded-md bg-transparent border px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              />
              <OnboardButton 
                text="Contact Vet"
                click={() => {
                  if (vetDoctor.phone && vetDoctor.phone !== "Not specified") {
                    window.location.href = `tel:${vetDoctor.phone}`;
                  }
                }}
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
                {vetDoctor.specializations.map((spec:any, index:any) => (
                  <li key={index}>{spec}</li>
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
                        i < Math.floor(vetDoctor.rating)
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
              <div>
                <p className="text-[#6f6f6f] -mb-2">Email</p>
              <span className="text-sm text-gray-600">{vetDoctor.email}</span>
              </div>
              
            </div>
            <div className="border border-[#E6E6E6] rounded-lg p-4 flex items-center gap-2">
              <Phone className="w-4 h-4 text-gray-500" />
              <div>
                <p className="text-[#6f6f6f] -mb-2">Phone</p>
                <span className="text-sm text-gray-600">{vetDoctor.phone}</span>
              </div>
            </div>
            <div className="border border-[#E6E6E6] rounded-lg p-4">
              <h4 className="text-sm font-medium text-gray-700">Availability</h4>
              <p className="text-sm text-gray-600">{vetDoctor.availability || "mon - fri 8am - 10pm"}</p>
            </div>
          </div>

          {/* Consultations Table */}
          <div className="border border-[#E6E6E6] rounded-lg mt-6">
            <div className="p-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">
                Recent health consultations with {vetDoctor.name.split(" ")[1] || vetDoctor.name}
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
                      <span className={`${
                        c.status === "Resolved"
                          ? "text-green-600"
                          : "text-orange-600"
                      }`}>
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
      </div>
      
      {showPopup && (
        <FeedbackPopup
          name={vetDoctor.name}
          show={showPopup}
          onClose={() => setShowPopup(false)}
        />
      )}
    </PageLayout>
  );
};

export { AcceptedVetService };