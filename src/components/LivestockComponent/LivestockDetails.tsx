import { useState, useEffect } from "react";
import { useParams, useLocation } from "react-router-dom";
import PageLayout from "../../layout/PageLayout";
import cow from '../../assets/justcow.png';
import asanaoutline from '../../assets/basil_asana-outline.png'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import { ChevronRight, UserPlus } from "lucide-react";
import { getRequest } from "../../utils/request";
import SectionLoader from "../../components/SectionLoader";

// Interface based on your API response
interface Livestock {
  id: string;
  tagId: string;
  type: string;
  breed: string;
  birthDate: string;
  healthStatus: string;
  weight: number;
  gender: string;
  livestockSource: string;
  livestockPurpose: string;
  isSick: boolean;
  isTreatment: boolean;
  createdAt: string;
  updatedAt: string;
  addedBy: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    role: string;
  };
  vaccinationRecords: Array<{
    id: string;
    dateofVaccination: string;
    vaccineType: string;
    dosage: number;
    administeredBy: string;
    nextDueDate: string;
  }>;
  treatments: Array<{
    id: string;
    dateOfTreatment: string;
    nextDueDate: string;
    treatmentType: string;
    dosage: number;
  }>;
}

interface LocationState {
  livestockData: Livestock;
}

const weightData = [
  { date: "Jan", weight: 410 },
  { date: "Feb", weight: 420 },
  { date: "Mar", weight: 435 },
  { date: "Apr", weight: 440 },
  { date: "May", weight: 455 },
  { date: "Jun", weight: 450 },
];

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "timeline", label: "Activity timeline" },
  { id: "health", label: "Health history" },
  { id: "weight", label: "Weight history" },
  { id: "breeding", label: "Breeding & offspring" },
  { id: "finance", label: "Financial contribution" },
];

const LivestockDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const [animal, setAnimal] = useState<Livestock | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState("overview");

  // Get data from navigation state
  const locationState = location.state as LocationState;

  // Calculate age from birthDate
  const calculateAge = (birthDate: string): string => {
    const birth = new Date(birthDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - birth.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 30) {
      return `${diffDays} days`;
    } else if (diffDays < 365) {
      const months = Math.floor(diffDays / 30);
      return `${months} month${months > 1 ? 's' : ''}`;
    } else {
      const years = Math.floor(diffDays / 365);
      const remainingMonths = Math.floor((diffDays % 365) / 30);
      return `${years} year${years > 1 ? 's' : ''} ${remainingMonths} month${remainingMonths > 1 ? 's' : ''}`;
    }
  };

  // Format date
  const formatDate = (isoString: string): string => {
    const date = new Date(isoString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Get health status display text
  const getHealthStatusText = (animal: Livestock): string => {
    if (animal.healthStatus === "SICK") {
      return "Sick - Needs attention";
    }
    return "Healthy";
  };

  // Use data from navigation state or fetch if not available
  useEffect(() => {
    if (locationState?.livestockData) {
      // Use data passed from Livestock component
      setAnimal(locationState.livestockData);
    } else if (id) {
      // Fallback: fetch data if not passed via state
      const fetchLivestockDetails = async () => {
        setLoading(true);
        try {
          const response = await getRequest(`/livestock/${id}`);
          if (response.success) {
            setAnimal(response.data);
          }
        } catch (error) {
          console.error("Error fetching livestock details:", error);
        } finally {
          setLoading(false);
        }
      };

      fetchLivestockDetails();
    }
  }, [id, locationState]);

  if (loading) {
    return (
      <PageLayout>
        <div className="p-6">
          <SectionLoader />
        </div>
      </PageLayout>
    );
  }

  if (!animal) {
    return (
      <PageLayout>
        <div className="p-6">
          <h1 className="text-lg font-bold">Animal not found</h1>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="w-full min-h-screen p-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-6 gap-3">
          <div className="space-y-4">
            <h2 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-semibold text-gray-900">
              {animal.tagId} - {animal.type}
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-gray-500">
              Detailed overview of {animal.tagId}’s health, performance, and
              history.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="px-3 sm:px-4 py-2 border rounded-md text-sm">
              Export PDF/CSV
            </button>
            <button className="px-3 sm:px-4 py-2 border rounded-md bg-red-50 text-red-600 text-sm">
              Remove profile
            </button>
          </div>
        </div>

        {/* Layout */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Left profile info */}
          <div className="col-span-1 space-y-4">
            <div className="p-4 border border-[#E6E6E6] rounded-lg bg-white shadow-sm space-y-4 text-sm text-gray-700">
              {[
                { label: "Animal ID", value: animal.tagId },
                { label: "Type", value: animal.type },
                { label: "Breed", value: animal.breed },
                { label: "Sex", value: animal.gender },
                { label: "Age", value: calculateAge(animal.birthDate) },
                { label: "Birth Date", value: formatDate(animal.birthDate) },
                { label: "Source", value: animal.livestockSource },
                { label: "Purpose", value: animal.livestockPurpose },
                { label: "Current Status", value: animal.isSick ? "Sick" : "Healthy" },
                { label: "Added By", value: animal.addedBy.fullName },
                { label: "Role", value: animal.addedBy.role },
                { label: "Date Added", value: formatDate(animal.createdAt) },
                { label: "Last Updated", value: formatDate(animal.updatedAt) },
              ].map((item, i) => (
                <div key={i}>
                  <p className="text-gray-500">{item.label}</p>
                  <p className="font-medium">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right tabs content */}
          <div className="col-span-3">
            {/* Tabs */}
            <div className="overflow-x-auto border-b border-[#E6E6E6] mb-4 content-wrapper">
              <div className="flex space-x-6 min-w-max">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`pb-2 text-sm whitespace-nowrap ${
                      activeTab === tab.id
                        ? "text-green-600 border-b-2 border-green-600 font-medium"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Panels */}
            <div className="space-y-4">
              {/* Overview */}
              {activeTab === "overview" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border border-[#E6E6E6] rounded-lg bg-white shadow-sm">
                    <p className="text-sm text-gray-500">Current weight (kg)</p>
                    <div className="flex items-end gap-2 mt-6">
                      <p className="text-3xl font-bold">{animal.weight}</p>
                      <span className={`px-2 py-0.5 text-xs rounded ${
                        animal.weight < 300 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'
                      }`}>
                        {animal.weight < 300 ? 'Underweight' : 'Normal'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Last recorded: {formatDate(animal.updatedAt)}
                    </p>
                  </div>
                  <div className="p-4 border border-[#E6E6E6] rounded-lg bg-white shadow-sm">
                    <p className="text-sm text-gray-500">Health status</p>
                    <p className={`text-lg font-medium mt-6 ${
                      animal.healthStatus === "SICK" ? "text-red-600" : "text-green-600"
                    }`}>
                      {getHealthStatusText(animal)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {animal.isTreatment 
                        ? `Under treatment - Last treated: ${formatDate(animal.updatedAt)}`
                        : `Last checked: ${formatDate(animal.updatedAt)}`
                      }
                    </p>
                  </div>
                  
                  {/* Upcoming Vaccinations */}
                  {animal.vaccinationRecords.length > 0 && (
                    <div className="border border-[#E6E6E6] rounded-lg bg-white shadow-sm md:col-span-2">
                      <div className="border-b border-[#E6E6E6] p-2">
                        <h3 className="font-medium mb-2">Upcoming Vaccinations</h3>
                      </div>
                      {animal.vaccinationRecords.map((vaccine, index) => (
                        <div key={vaccine.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 gap-4 border-b border-[#E6E6E6] last:border-b-0">
                          <div className="space-y-3">
                            <p className="font-medium">{vaccine.vaccineType}</p>
                            <p className="text-sm text-gray-600">
                              Date due: {formatDate(vaccine.nextDueDate)}
                            </p>
                            <p className="text-sm text-gray-600">
                              Last administered: {formatDate(vaccine.dateofVaccination)} by {vaccine.administeredBy}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Current Treatments */}
                  {animal.treatments.length > 0 && (
                    <div className="border border-[#E6E6E6] rounded-lg bg-white shadow-sm md:col-span-2">
                      <div className="border-b border-[#E6E6E6] p-2">
                        <h3 className="font-medium mb-2">Current Treatments</h3>
                      </div>
                      {animal.treatments.map((treatment, index) => (
                        <div key={treatment.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 gap-4 border-b border-[#E6E6E6] last:border-b-0">
                          <div className="space-y-3">
                            <p className="font-medium">{treatment.treatmentType}</p>
                            <p className="text-sm text-gray-600">
                              Dosage: {treatment.dosage}mg
                            </p>
                            <p className="text-sm text-gray-600">
                              Next due: {formatDate(treatment.nextDueDate)}
                            </p>
                            <p className="text-sm text-gray-600">
                              Started: {formatDate(treatment.dateOfTreatment)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="border border-[#E6E6E6] rounded-lg bg-white shadow-sm md:col-span-2">
                    <div className="border-b border-[#E6E6E6] p-2">
                      <h3 className="font-medium mb-2">Upcoming event</h3>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 gap-4">
                      <div className="space-y-3">
                        <p className="font-medium">FMD Vaccine</p>
                        <p className="text-sm text-gray-600">
                          Date due: Aug 1, 2025
                        </p>
                        <p className="text-sm text-gray-600">
                          Venue: Ogbomosho Dairy Farm
                        </p>
                      </div>
                      <div className="flex items-center gap-3 border-t sm:border-t-0 sm:border-l sm:pl-4 sm:ml-4 pt-4 sm:pt-0">
                        <img
                          src="https://i.pravatar.cc/40"
                          alt="Dr Fatimah"
                          className="w-10 h-10 rounded-full"
                        />
                        <div>
                          <p className="font-medium">Dr. Fatimah</p>
                          <p className="text-xs text-gray-500">
                            Top rated livestock vet doctor
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Quick Access */}
                  <div className="p-4 border border-[#E6E6E6] rounded-lg bg-white shadow-sm md:col-span-2">
                    <h2 className="font-semibold text-gray-800 mb-6">Quick access</h2>
                    <ul className="space-y-3 divide-y divide-[#E6E6E6]">
                      <li className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-[#F1F1F1] rounded-full flex items-center justify-center">
                            <img src={cow} className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-black text-sm">Request New Weight Record</h3>
                          </div>
                        </div>
                        <ChevronRight className="text-gray-400" size={16} />
                      </li>

                      <li className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-[#F1F1F1] rounded-full flex items-center justify-center">
                            <UserPlus className="w-5 h-5 text-black" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-black text-sm">Request Health Check</h3>
                          </div>
                        </div>
                        <ChevronRight className="text-gray-400" size={16} />
                      </li>

                      <li className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-[#F1F1F1] rounded-full flex items-center justify-center">
                            <img src={asanaoutline} className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-black text-sm">Schedule Vaccination</h3>
                          </div>
                        </div>
                        <ChevronRight className="text-gray-400" size={16} />
                      </li>
                    </ul>
                  </div>
                </div>
              )}

               {activeTab === "timeline" && (
                <div className="w-full overflow-x-auto content-wrapper">
                  <table className="min-w-full border border-[#E6E6E6] rounded-lg shadow-sm bg-white">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Activity type
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Description
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      <tr className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                          Jun 14, 2025
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                          Weight recorded
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                          450kg
                        </td>
                      </tr>
                      <tr className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                          Jun 14, 2025
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                          Vaccination
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                          FMD vaccine administered
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {/* Health History */}
              {activeTab === "health" && (
                <div className="w-full overflow-x-auto content-wrapper">
                  <table className="min-w-full border border-[#E6E6E6] rounded-lg shadow-sm bg-white">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Event type
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Description
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Administered by
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Vet notes
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-[#E6E6E6]">
                      {animal.treatments.map((treatment) => (
                        <tr key={treatment.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                            {formatDate(treatment.dateOfTreatment)}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                            Treatment
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                            {treatment.treatmentType} - {treatment.dosage}mg
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                            Veterinarian
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                            Next due: {formatDate(treatment.nextDueDate)}
                          </td>
                        </tr>
                      ))}
                      {animal.vaccinationRecords.map((vaccine) => (
                        <tr key={vaccine.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                            {formatDate(vaccine.dateofVaccination)}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                            Vaccination
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                            {vaccine.vaccineType} - {vaccine.dosage}ml
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                            {vaccine.administeredBy}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                            Next due: {formatDate(vaccine.nextDueDate)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Other tabs remain similar but can be updated to use real data */}
              {/* Weight, Breeding, Finance tabs would need additional API endpoints */}
              
              {/* Weight */}
              {activeTab === "weight" && (
                <div className="space-y-4">
                  <div className="w-full overflow-x-auto content-wrapper">
                    <table className="min-w-full border border-[#E6E6E6] rounded-lg shadow-sm bg-white">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Weight (kg)
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Logged by
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-[#E6E6E6]">
                        <tr className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                            Jun 14, 2025
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                            450
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                            Mary Obinnaya
                          </td>
                        </tr>
                        <tr className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                            May 14, 2025
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                            455
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                            Mary Obinnaya
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Chart */}
                  <div className="p-4 border border-[#E6E6E6] rounded-lg bg-white shadow-sm">
                    <h3 className="font-medium mb-4">Weight trend</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={weightData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="weight"
                          stroke="#16a34a"
                          strokeWidth={2}
                          dot={{ r: 4 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* Breeding */}
              {activeTab === "breeding" && (
                <div className="w-full overflow-x-auto content-wrapper">
                  <table className="min-w-full border border-[#E6E6E6] rounded-lg shadow-sm bg-white">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Breeding date
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Sire ID
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Method
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Pregnancy confirmed
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Expected calving
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actual calving
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Calf ID
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Sex
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Birth weight
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Notes
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-[#E6E6E6]">
                      <tr className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                          Jun 14, 2025
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                          ATAF 123
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                          Natural
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                          Jun 14, 2025
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                          Jun 14, 2025
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                          Jun 14, 2025
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                          N/A
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                          Male
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                          32
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                          No notes
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {/* Finance */}
              {activeTab === "finance" && (
                <div className="w-full overflow-x-auto content-wrapper">
                  <table className="min-w-full border border-[#E6E6E6] rounded-lg shadow-sm bg-white">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Amount (₦)
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Purpose
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Notes
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-[#E6E6E6]">
                      <tr className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                          Jun 14, 2025
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                          ₦5000
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                          Vaccination
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                          FMD vaccine purchase
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default LivestockDetails;


// import { useState } from "react";
// import { useParams } from "react-router-dom";
// import { mockData } from "../../utils/mockData";
// import PageLayout from "../../layout/PageLayout";
// // import badgepic from "../../assets/Badge.png"
// // import cowoutline from '../../assets/cowcross.png';
// import cow from '../../assets/justcow.png';
// // import invoiceoutline from '../assets/invoiceoutline.png'
// import asanaoutline from '../../assets/basil_asana-outline.png'
// import {
//   LineChart,
//   Line,
//   XAxis,
//   YAxis,
//   Tooltip,
//   CartesianGrid,
//   ResponsiveContainer,
// } from "recharts";
// import { ChevronRight, UserPlus } from "lucide-react";

// const weightData = [
//   { date: "Jan", weight: 410 },
//   { date: "Feb", weight: 420 },
//   { date: "Mar", weight: 435 },
//   { date: "Apr", weight: 440 },
//   { date: "May", weight: 455 },
//   { date: "Jun", weight: 450 },
// ];

// const tabs = [
//   { id: "overview", label: "Overview" },
//   { id: "timeline", label: "Activity timeline" },
//   { id: "health", label: "Health history" },
//   { id: "weight", label: "Weight history" },
//   { id: "breeding", label: "Breeding & offspring" },
//   { id: "finance", label: "Financial contribution" },
// ];

// const LivestockDetails: React.FC = () => {
//   const { id } = useParams<{ id: string }>();
//   const animal = mockData.find((item) => item.id === id);

//   const [activeTab, setActiveTab] = useState("overview");

//   if (!animal) {
//     return (
//       <PageLayout>
//         <div className="p-6">
//           <h1 className="text-lg font-bold">Animal not found</h1>
//         </div>
//       </PageLayout>
//     );
//   }

//   return (
//     <PageLayout>
//       <div className="w-full min-h-screen p-6">
//         {/* Header */}
//         <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-6 gap-3">
//           <div className="space-y-4">
//             <h2 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-semibold text-gray-900">
//               {animal.id} - {animal.type}
//             </h2>
//             <p className="text-sm sm:text-base md:text-lg text-gray-500">
//               Detailed overview of {animal.id}’s health, performance, and
//               history.
//             </p>
//           </div>
//           <div className="flex flex-wrap gap-2">
//             <button className="px-3 sm:px-4 py-2 border rounded-md text-sm">
//               Export PDF/CSV
//             </button>
//             <button className="px-3 sm:px-4 py-2 border rounded-md bg-red-50 text-red-600 text-sm">
//               Remove profile
//             </button>
//           </div>
//         </div>

//         {/* Layout */}
//         <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
//           {/* Left profile info */}
//           <div className="col-span-1 space-y-4">
//             <div className="p-4 border border-[#E6E6E6] rounded-lg bg-white shadow-sm space-y-4 text-sm text-gray-700">
//               {[
//                 { label: "Animal ID", value: animal.id },
//                 { label: "Type", value: animal.type },
//                 { label: "Breed", value: "Bunji" },
//                 { label: "Sex", value: "Female" },
//                 { label: "Age", value: "3 years 5 months" },
//                 { label: "Acquisition date", value: "Born on farm - Jan 1, 2022" },
//                 { label: "Current status", value: "Active" },
//                 { label: "Created by", value: "Aisha Bello (You)" },
//                 {
//                   label: "Assigned to",
//                   value: (
//                     <>
//                       Mary Obinnaya{" "}
//                       <span className="text-gray-500 text-xs">
//                         (Field data collector)
//                       </span>
//                     </>
//                   ),
//                 },
//                 { label: "Last updated", value: "Jun 14, 2025" },
//               ].map((item, i) => (
//                 <div key={i}>
//                   <p className="text-gray-500">{item.label}</p>
//                   <p className="font-medium">{item.value}</p>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Right tabs content */}
//           <div className="col-span-3">
//             {/* Tabs */}
//             <div className="overflow-x-auto border-b border-[#E6E6E6] mb-4 content-wrapper">
//               <div className="flex space-x-6 min-w-max">
//                 {tabs.map((tab) => (
//                   <button
//                     key={tab.id}
//                     onClick={() => setActiveTab(tab.id)}
//                     className={`pb-2 text-sm whitespace-nowrap ${
//                       activeTab === tab.id
//                         ? "text-green-600 border-b-2 border-green-600 font-medium"
//                         : "text-gray-500 hover:text-gray-700"
//                     }`}
//                   >
//                     {tab.label}
//                   </button>
//                 ))}
//               </div>
//             </div>

//             {/* Tab Panels */}
//             <div className="space-y-4">
//               {/* Overview */}
//               {activeTab === "overview" && (
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                   <div className="p-4 border border-[#E6E6E6] rounded-lg bg-white shadow-sm">
//                     <p className="text-sm text-gray-500">Current weight (kg)</p>
//                     <div className="flex items-end gap-2 mt-6">
//                       <p className="text-3xl font-bold">450</p>
//                       <span className="px-2 py-0.5 text-xs bg-red-50 text-red-600 rounded">
//                         ↓ 5kg
//                       </span>
//                     </div>
//                     <p className="text-xs text-gray-500 mt-1">
//                       Last recorded: Jun 14, 2025
//                     </p>
//                   </div>
//                   <div className="p-4 border border-[#E6E6E6] rounded-lg bg-white shadow-sm">
//                     <p className="text-sm text-gray-500">Health status</p>
//                     <p className="text-lg font-medium text-red-600 mt-6">
//                       Sick - Diarrhea
//                     </p>
//                     <p className="text-xs text-gray-500">
//                       Reported: Jun 14, 2025 | Last treated: Jun 14, 2025
//                     </p>
//                   </div>
                  // <div className="border border-[#E6E6E6] rounded-lg bg-white shadow-sm md:col-span-2">
                  //   <div className="border-b border-[#E6E6E6] p-2">
                  //     <h3 className="font-medium mb-2">Upcoming event</h3>
                  //   </div>
                  //   <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 gap-4">
                  //     <div className="space-y-3">
                  //       <p className="font-medium">FMD Vaccine</p>
                  //       <p className="text-sm text-gray-600">
                  //         Date due: Aug 1, 2025
                  //       </p>
                  //       <p className="text-sm text-gray-600">
                  //         Venue: Ogbomosho Dairy Farm
                  //       </p>
                  //     </div>
                  //     <div className="flex items-center gap-3 border-t sm:border-t-0 sm:border-l sm:pl-4 sm:ml-4 pt-4 sm:pt-0">
                  //       <img
                  //         src="https://i.pravatar.cc/40"
                  //         alt="Dr Fatimah"
                  //         className="w-10 h-10 rounded-full"
                  //       />
                  //       <div>
                  //         <p className="font-medium">Dr. Fatimah</p>
                  //         <p className="text-xs text-gray-500">
                  //           Top rated livestock vet doctor
                  //         </p>
                  //       </div>
                  //     </div>
                  //   </div>
                  // </div>
//                   {/* <div className="p-4 border border-[#E6E6E6] rounded-lg bg-white shadow-sm md:col-span-2">
//                     <h3 className="font-medium mb-2">Quick access</h3>
//                     <ul className="divide-y divide-[#E6E6E6]">
//                       <li className="py-2 text-sm">Request New Weight Record</li>
//                       <li className="py-2 text-sm">Request Health Check</li>
//                       <li className="py-2 text-sm">Schedule Vaccination</li>
//                     </ul>
//                   </div> */}
//                   <div className="p-4 border border-[#E6E6E6] rounded-lg bg-white shadow-sm md:col-span-2">
//                     <h2 className="font-semibold text-gray-800 mb-6">Quick access</h2>
//                     <ul className="space-y-3 divide-y divide-[#E6E6E6]">
//                       <li className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
//                         <div className="flex items-center gap-4">
//                           {/* Icon in rounded background */}
//                           <div className="w-10 h-10 bg-[#F1F1F1] rounded-full flex items-center justify-center">
//                             <img src={cow} className="w-5 h-5 text-white" />
//                           </div>
//                           {/* Text content */}
//                           <div>
//                             <h3 className="font-semibold text-black text-sm">Request New Weight Record</h3>
//                             {/* <p className="text-gray-500 text-xs mt-1">Manually or scan livestock ID</p> */}
//                           </div>
//                         </div>
//                           <ChevronRight className="text-gray-400" size={16} />
//                       </li>

//                       {/* Item 2 */}
//                       <li className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
//                         <div className="flex items-center gap-4">
//                           {/* Icon in rounded background */}
//                           <div className="w-10 h-10 bg-[#F1F1F1] rounded-full flex items-center justify-center">
//                             <UserPlus className="w-5 h-5 text-black" />
//                           </div>
//                             {/* Text content */}
//                           <div>
//                             <h3 className="font-semibold text-black text-sm">Request Health Check</h3>
//                             {/* <p className="text-gray-500 text-xs mt-1">Farm Keepers/co-workers</p> */}
//                           </div>
//                         </div>
//                           <ChevronRight className="text-gray-400" size={16} />
//                       </li>

//                             {/* Item 3 */}
//                       <li className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
//                         <div className="flex items-center gap-4">
//                           {/* Icon in rounded background */}
//                           <div className="w-10 h-10 bg-[#F1F1F1] rounded-full flex items-center justify-center">
//                             <img src={asanaoutline} className="w-5 h-5 text-white" />
//                           </div>
//                             {/* Text content */}
//                           <div>
//                             <h3 className="font-semibold text-black text-sm">Schedule Vaccination</h3>
//                             {/* <p className="text-gray-500 text-xs mt-1">Rural development insights</p> */}
//                             </div>
//                           </div>
//                           <ChevronRight className="text-gray-400" size={16} />
//                         </li>
//                       </ul>
//                     </div>
//                 </div>
//               )}
//               {/* Timeline */}
              // {activeTab === "timeline" && (
              //   <div className="w-full overflow-x-auto content-wrapper">
              //     <table className="min-w-full border border-[#E6E6E6] rounded-lg shadow-sm bg-white">
              //       <thead className="bg-gray-50">
              //         <tr>
              //           <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              //             Date
              //           </th>
              //           <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              //             Activity type
              //           </th>
              //           <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              //             Description
              //           </th>
              //         </tr>
              //       </thead>
              //       <tbody className="bg-white divide-y divide-gray-200">
              //         <tr className="hover:bg-gray-50 transition-colors">
              //           <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
              //             Jun 14, 2025
              //           </td>
              //           <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
              //             Weight recorded
              //           </td>
              //           <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
              //             450kg
              //           </td>
              //         </tr>
              //         <tr className="hover:bg-gray-50 transition-colors">
              //           <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
              //             Jun 14, 2025
              //           </td>
              //           <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
              //             Vaccination
              //           </td>
              //           <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
              //             FMD vaccine administered
              //           </td>
              //         </tr>
              //       </tbody>
              //     </table>
              //   </div>
              // )}

//               {/* Health */}
//               {activeTab === "health" && (
//                 <div className="w-full overflow-x-auto content-wrapper">
//                   <table className="min-w-full border border-[#E6E6E6] rounded-lg shadow-sm bg-white">
//                     <thead className="bg-gray-50">
//                       <tr>
//                         <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                           Date
//                         </th>
//                         <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                           Event type
//                         </th>
//                         <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                           Description
//                         </th>
//                         <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                           Administered by
//                         </th>
//                         <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                           Vet notes
//                         </th>
//                       </tr>
//                     </thead>
//                     <tbody className="bg-white divide-y divide-[#E6E6E6]">
//                       <tr className="hover:bg-gray-50 transition-colors">
//                         <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                           Jun 14, 2025
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                           Treatment
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                           Antibiotic 500mg
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                           Dr. Fatimah
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                           This will do
//                         </td>
//                       </tr>
//                     </tbody>
//                   </table>
//                 </div>
//               )}

//               {/* Weight */}
//               {activeTab === "weight" && (
//                 <div className="space-y-4">
//                   <div className="w-full overflow-x-auto content-wrapper">
//                     <table className="min-w-full border border-[#E6E6E6] rounded-lg shadow-sm bg-white">
//                       <thead className="bg-gray-50">
//                         <tr>
//                           <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                             Date
//                           </th>
//                           <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                             Weight (kg)
//                           </th>
//                           <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                             Logged by
//                           </th>
//                         </tr>
//                       </thead>
//                       <tbody className="bg-white divide-y divide-[#E6E6E6]">
//                         <tr className="hover:bg-gray-50 transition-colors">
//                           <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                             Jun 14, 2025
//                           </td>
//                           <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                             450
//                           </td>
//                           <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                             Mary Obinnaya
//                           </td>
//                         </tr>
//                         <tr className="hover:bg-gray-50 transition-colors">
//                           <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                             May 14, 2025
//                           </td>
//                           <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                             455
//                           </td>
//                           <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                             Mary Obinnaya
//                           </td>
//                         </tr>
//                       </tbody>
//                     </table>
//                   </div>

//                   {/* Chart */}
//                   <div className="p-4 border border-[#E6E6E6] rounded-lg bg-white shadow-sm">
//                     <h3 className="font-medium mb-4">Weight trend</h3>
//                     <ResponsiveContainer width="100%" height={300}>
//                       <LineChart data={weightData}>
//                         <CartesianGrid strokeDasharray="3 3" />
//                         <XAxis dataKey="date" />
//                         <YAxis />
//                         <Tooltip />
//                         <Line
//                           type="monotone"
//                           dataKey="weight"
//                           stroke="#16a34a"
//                           strokeWidth={2}
//                           dot={{ r: 4 }}
//                         />
//                       </LineChart>
//                     </ResponsiveContainer>
//                   </div>
//                 </div>
//               )}

//               {/* Breeding */}
//               {activeTab === "breeding" && (
//                 <div className="w-full overflow-x-auto content-wrapper">
//                   <table className="min-w-full border border-[#E6E6E6] rounded-lg shadow-sm bg-white">
//                     <thead className="bg-gray-50">
//                       <tr>
//                         <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                           Breeding date
//                         </th>
//                         <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                           Sire ID
//                         </th>
//                         <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                           Method
//                         </th>
//                         <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                           Pregnancy confirmed
//                         </th>
//                         <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                           Expected calving
//                         </th>
//                         <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                           Actual calving
//                         </th>
//                         <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                           Calf ID
//                         </th>
//                         <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                           Sex
//                         </th>
//                         <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                           Birth weight
//                         </th>
//                         <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                           Notes
//                         </th>
//                       </tr>
//                     </thead>
//                     <tbody className="bg-white divide-y divide-[#E6E6E6]">
//                       <tr className="hover:bg-gray-50 transition-colors">
//                         <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                           Jun 14, 2025
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                           ATAF 123
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                           Natural
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                           Jun 14, 2025
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                           Jun 14, 2025
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                           Jun 14, 2025
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                           N/A
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                           Male
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                           32
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                           No notes
//                         </td>
//                       </tr>
//                     </tbody>
//                   </table>
//                 </div>
//               )}

//               {/* Finance */}
//               {activeTab === "finance" && (
//                 <div className="w-full overflow-x-auto content-wrapper">
//                   <table className="min-w-full border border-[#E6E6E6] rounded-lg shadow-sm bg-white">
//                     <thead className="bg-gray-50">
//                       <tr>
//                         <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                           Date
//                         </th>
//                         <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                           Amount (₦)
//                         </th>
//                         <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                           Purpose
//                         </th>
//                         <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                           Notes
//                         </th>
//                       </tr>
//                     </thead>
//                     <tbody className="bg-white divide-y divide-[#E6E6E6]">
//                       <tr className="hover:bg-gray-50 transition-colors">
//                         <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                           Jun 14, 2025
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                           ₦5000
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                           Vaccination
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                           FMD vaccine purchase
//                         </td>
//                       </tr>
//                     </tbody>
//                   </table>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     </PageLayout>
//   );
// };

// export default LivestockDetails;