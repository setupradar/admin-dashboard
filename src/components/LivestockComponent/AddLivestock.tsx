import React, { useRef, useState } from "react";
import OnboardButton from "../../components/OnboardButton";
import PageLayout from "../../layout/PageLayout";
import SuccessModal from "../../layout/SuccessModal";
import { FilePlus } from "lucide-react";
import { postRequest } from "../../utils/request.utils";
import { toast, ToastContainer } from "react-toastify";
import ButtonLoader from "../../components/ButtonLoader";
import useStore from "../../state/store";

type FormData = {
  farmTag: string;
  livestockType: string; 
  specificType: string;
  breed: string;
  gender: "Male" | "Female" | "";
  genderStage: "Open" | "Exposed" | "Pregnant" | "";
  birthDate: string;
  acquisitionDate: string;
  livestockSource: "Born on farm" | "Purchased";
  sellerName: string;
  amount: string;
  initialWeight: string;
  initialHealth: string;
  assignedTo: string;
  photo: File | null;
  notes: string;
};

const TYPE_OPTIONS = ["Cattle", "Goat", "Sheep", "Pig", "Poultry", "Rabbit",];

// const SPECIFIC_BY_TYPE: Record<string, string[]> = {
//   Cattle: ["Cow", "Bull", "Calf", "Heifer", "Steer"],
//   Goat: ["Doe", "Buck", "Kid"],
//   Sheep: ["Ewe", "Ram", "Lamb"],
//   Pig: ["Sow", "Boar", "Piglet"],
//   Poultry: ["Hen", "Rooster", "Chick"],
//   Rabbit: ["Doe", "Buck", "Kit"],
// };

const BREEDS_BY_TYPE: Record<string, string[]> = {
  Cattle: ["Bunaji (White fulani)", "Friesian", "Hereford", "Boran"],
  Goat: ["Red Sokoto", "West African Dwarf"],
  Sheep: ["Dorset", "Suffolk"],
  Pig: ["Large White", "Duroc"],
  Poultry: ["Local", "Layers", "Broilers"],
  Rabbit: ["New Zealand", "Local"],
};

const ASSIGNEES = ["Aisha", "John", "Farm Team Member 3"];

const AddLivestock: React.FC = () => {
  const [step, setStep] = useState<number>(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [openModal, setOpenModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const {user} = useStore();

  const companyId = user?.companyId;


  const [formData, setFormData] = useState<FormData>({
    farmTag: "",
    livestockType: "",
    specificType: "",
    breed: "",
    gender: "",
    genderStage: "",
    birthDate: "",
    acquisitionDate: "",
    livestockSource: "Born on farm",
    sellerName: "",
    amount: "",
    initialWeight: "",
    initialHealth: "",
    assignedTo: "",
    photo: null,
    notes: "",
  });

  const update = <Key extends keyof FormData>(field: Key, value: FormData[Key]) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

  // Helper function to format date for API (MM/DD/YYYY)
  const formatDateForAPI = (dateString: string): string => {
    if (!dateString) return "";
    
    const date = new Date(dateString);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const year = date.getFullYear();
    
    return `${month}/${day}/${year}`;
  };

  // Basic per-step validation
  const validateStep = (steps: number) => {
    const newErrors: Record<string, string> = {};
    
    if (steps === 1) {
      if (!formData.farmTag.trim()) newErrors.farmTag = "Farm tag required";
      if (!formData.livestockType) newErrors.livestockType = "Select a type";
      if (!formData.breed) newErrors.breed = "Select a breed";
      if (!formData.gender) newErrors.gender = "Select a gender";
    }
    
    if (steps === 2) {
      if (formData.livestockSource === "Purchased") {
        if (!formData.sellerName) newErrors.sellerName = "Seller name required";
        if (!formData.amount) newErrors.amount = "Amount required";
      }
      if (!formData.initialWeight) newErrors.initialWeight = "Initial weight required";
      if (!formData.initialHealth) newErrors.initialHealth = "Initial health required";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onNext = () => {
    if (!validateStep(step)) return;
    setStep((steps) => Math.min(3, steps + 1));
  };
  
  const onBack = () => setStep((steps) => Math.max(1, steps - 1));

  const onSubmit = async () => {
    // Final validation
    if (!validateStep(2)) {
      setStep(2);
      return;
    }

    setIsLoading(true);

    // Format the data to match API requirements
    const livestockData = {
      tagId: formData.farmTag,
      type: formData.livestockType,
      breed: formData.breed,
      healthStatus: formData.initialHealth.toUpperCase(),
      birthDate: formatDateForAPI(formData.birthDate),
      weight: parseFloat(formData.initialWeight) || 0,
      gender: formData.gender,
      livestockSource: formData.livestockSource,
      livestockPurpose: formData.notes,
      // Include additional fields if your API accepts them
      acquisitionDate: formData.acquisitionDate ? formatDateForAPI(formData.acquisitionDate) : "",
      sellerName: formData.sellerName,
      purchaseAmount: formData.amount,
      genderStage: formData.genderStage,
      assignedTo: formData.assignedTo,
    };

    try {
      const response = await postRequest(`/livestock/${companyId}`, livestockData);
      
      if (response.success) {
        console.log("Livestock added successfully:", response);
        toast.success("Livestock added successfully!");
        setOpenModal(true);
      } else {
        toast.error(response.data?.error || "Failed to add livestock");
      }
    } catch (error: any) {
      console.error("Error adding livestock:", error);
      
      if (error.response && error.response.data) {
        toast.error(error.response.data.error || "Failed to add livestock");
      } else if (error.request) {
        toast.error("Network error. Please check your connection.");
      } else {
        toast.error("An unexpected error occurred.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // File handling for the upload area
  const onFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    update("photo", files[0]);
  };

  const resetForm = () => {
    setFormData({
      farmTag: "",
      livestockType: "",
      specificType: "",
      breed: "",
      gender: "",
      genderStage: "",
      birthDate: "",
      acquisitionDate: "",
      livestockSource: "Born on farm",
      sellerName: "",
      amount: "",
      initialWeight: "",
      initialHealth: "",
      assignedTo: "",
      photo: null,
      notes: "",
    });
    setStep(1);
    setErrors({});
    setOpenModal(false);
  };

  // Helper classes for progress tabs
  const ACTIVE_BG = "bg-[#E5EFDC] text-[#1d4d4f]";
  const COMPLETED_BG = "bg-[#1d4d4f] text-white";
  const PENDING_BG = "bg-white border border-gray-200 text-gray-700";

  return (
    <PageLayout>
      <ToastContainer />
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-2xl font-semibold">Add new livestock to your farm</h2>
            <p className="text-gray-600 mt-1">
              Enter detailed information for each new animal joining your herd.
            </p>
          </div>
        </div>

        {/* Progress Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            "Animal identification",
            "Animal status",
            "Additional information & media",
          ].map((label, idx) => {
            const tabIndex = idx + 1;
            const isActive = step === tabIndex;
            const isCompleted = step > tabIndex;
            return (
              <div
                key={label}
                onClick={() => {
                  if (isCompleted || isActive) setStep(tabIndex);
                }}
                className={`px-4 py-2 rounded-md text-sm cursor-pointer select-none ${
                  isActive ? ACTIVE_BG : isCompleted ? COMPLETED_BG : PENDING_BG
                }`}
              >
                {label}
              </div>
            );
          })}
        </div>

        {/* Main card */}
        <div className="bg-white border border-gray-100 rounded-lg p-6">
          <div className="md:flex md:gap-6">
            {/* Left side (header + p) */}
            <div className="md:w-1/3 mb-6 md:mb-0">
              {step === 1 && (
                <>
                  <h3 className="font-semibold text-[#1d4d4f]">Essential Identification Details</h3>
                  <p className="text-sm text-gray-500 mt-2">
                    Provide the primary identifiers for this animal.
                  </p>
                </>
              )}
              {step === 2 && (
                <>
                  <h3 className="font-semibold text-[#1d4d4f]">Acquisition & initial status</h3>
                  <p className="text-sm text-gray-500 mt-2">
                    Details on how the animal joined your farm and its initial condition.
                  </p>
                </>
              )}
              {step === 3 && (
                <>
                  <h3 className="font-semibold text-[#1d4d4f]">Supplementary details</h3>
                  <p className="text-sm text-gray-500 mt-2">
                    Add any other relevant information and media for this animal.
                  </p>
                </>
              )}
            </div>

            {/* Right side - the form for each step */}
            <div className="md:w-2/3">
              {/* STEP 1 */}
              {step === 1 && (
                <div className="space-y-4">
                  {/* Farm tag */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">Farm tag number</label>
                    <input
                      value={formData.farmTag}
                      onChange={(e) => update("farmTag", e.target.value)}
                      placeholder="Enter farm tag number"
                      className={`mt-2 w-full rounded-md px-4 py-2 text-sm border ${
                        errors.farmTag ? "border-red-500" : "border-gray-200"
                      } bg-gray-50`}
                    />
                    {errors.farmTag && <p className="text-xs text-red-500 mt-1">{errors.farmTag}</p>}
                  </div>

                  {/* Livestock type pills with horizontal scroll */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">Livestock type *</label>
                    <div className="mt-2">
                      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hidden">
                        {TYPE_OPTIONS.map((t) => {
                          const active = formData.livestockType === t;
                          return (
                            <button
                              key={t}
                              type="button"
                              onClick={() => {
                                update("livestockType", t);
                                update("specificType", "");
                                update("breed", "");
                              }}
                              className={`px-2 py-1 rounded-full border text-sm whitespace-nowrap flex-shrink-0 ${
                                active ? "bg-[#7BAF50] text-white border-[#7BAF50]" : "bg-white text-gray-700 border-gray-300"
                              }`}
                            >
                              {t}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    {errors.livestockType && <p className="text-xs text-red-500 mt-1">{errors.livestockType}</p>}
                  </div>

                  {/* Breed select */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">Livestock breed *</label>
                    <select
                      value={formData.breed}
                      onChange={(e) => update("breed", e.target.value)}
                      className={`mt-2 w-full rounded-md px-4 py-2 text-sm border  ${
                        errors.breed ? "border-red-500" : "border-gray-200"
                      } bg-gray-50`}
                    >
                      <option value="">Select breed type</option>
                      {(BREEDS_BY_TYPE[formData.livestockType] || []).map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                    {errors.breed && <p className="text-xs text-red-500 mt-1">{errors.breed}</p>}
                  </div>

                  {/* Gender */}
                  <div className="flex gap-4 flex-wrap">
                    <div className="flex-1 min-w-[160px]">
                      <label className="text-sm font-medium text-gray-700">Gender</label>
                      <div className="mt-2 flex gap-2">
                        {["Male", "Female"].map((g) => (
                          <button
                            key={g}
                            onClick={() => update("gender", g as FormData["gender"])}
                            className={`px-3 py-1 rounded-full border text-sm ${
                              formData.gender === g ? "bg-[#7BAF50] text-white border-[#7BAF50]" : "bg-white text-gray-700 border-gray-300"
                            }`}
                          >
                            {g}
                          </button>
                        ))}
                      </div>
                      {errors.gender && <p className="text-xs text-red-500 mt-1">{errors.gender}</p>}
                    </div>
                  </div>

                  {/* Birth date */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">Birth date</label>
                      <input
                          type="date"
                          value={formData.birthDate}
                           onChange={(e) => update("birthDate", e.target.value)}
                          onFocus={(e) => {
                            const input = e.target as HTMLInputElement;
                            input.showPicker?.();
                          }}
                          onClick={(e) => {
                            const input = e.target as HTMLInputElement;
                            input.showPicker?.();
                          }}
                         className="mt-2 w-full rounded-md px-4 py-2 text-sm border border-gray-200 bg-gray-50"
                      />
                  </div>

                  {/* Actions */}
                 
                    <div className="flex justify-end gap-4 mt-4">
                        <OnboardButton
                            text="Cancel"
                            click={resetForm}
                            className="flex-1 border border-[#1D4D4F] bg-transparent text-[#000]"
                        />
                            
                        <OnboardButton
                            text="Next"
                            click={onNext}
                            className="flex-1 text-white bg-[#1D4D4F]"
                        />
                    </div>
                </div>
              )}

              {/* STEP 2 */}
              {step === 2 && (
                <div className="space-y-4">
                  {/* Acquisition Date */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">Date of acquisition</label>
                    <input
                          type="date"
                          value={formData.acquisitionDate}
                           onChange={(e) => update("acquisitionDate", e.target.value)}
                          onFocus={(e) => {
                            const input = e.target as HTMLInputElement;
                            input.showPicker?.();
                          }}
                          onClick={(e) => {
                            const input = e.target as HTMLInputElement;
                            input.showPicker?.();
                          }}
                        className="mt-2 w-full rounded-md px-4 py-2 text-sm border border-gray-200 bg-gray-50"
                    />
                  </div>

                  {/* Livestock source */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">Livestock source</label>
                    <div className="mt-2 flex gap-2">
                      {["Born on farm", "Purchased"].map((s) => (
                        <button
                          key={s}
                          onClick={() => update("livestockSource", s as FormData["livestockSource"])}
                          className={`px-3 py-1 rounded-full border text-sm ${
                            formData.livestockSource === s ? "bg-[#1D4D4F] text-white border-[#1D4D4F]" : "bg-white text-gray-700 border-gray-300"
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Purchased-dependent fields */}
                  {formData.livestockSource === "Purchased" && (
                    <>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Name of Source / Seller</label>
                        <input
                          value={formData.sellerName}
                          onChange={(e) => update("sellerName", e.target.value)}
                          placeholder="Seller name"
                          className={`mt-2 w-full rounded-md px-4 py-2 text-sm border ${
                            errors.sellerName ? "border-red-500" : "border-gray-200"
                          } bg-gray-50`}
                        />
                        {errors.sellerName && <p className="text-xs text-red-500 mt-1">{errors.sellerName}</p>}
                      </div>

                      <div>
                        <label className="text-sm font-medium text-gray-700">Amount</label>
                        <input
                          value={formData.amount}
                          onChange={(e) => update("amount", e.target.value)}
                          placeholder="Amount"
                          className={`mt-2 w-full rounded-md px-4 py-2 text-sm border ${
                            errors.amount ? "border-red-500" : "border-gray-200"
                          } bg-gray-50`}
                        />
                        {errors.amount && <p className="text-xs text-red-500 mt-1">{errors.amount}</p>}
                      </div>
                    </>
                  )}

                  {/* Initial health and weight */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">Initial health status</label>
                    <input
                      value={formData.initialHealth}
                      onChange={(e) => update("initialHealth", e.target.value)}
                      placeholder="e.g., HEALTHY, SICK, UNDER OBSERVATION"
                      className={`mt-2 w-full rounded-md px-4 py-2 text-sm border ${
                        errors.initialHealth ? "border-red-500" : "border-gray-200"
                      } bg-gray-50`}
                    />
                    {errors.initialHealth && <p className="text-xs text-red-500 mt-1">{errors.initialHealth}</p>}
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">Initial weight</label>
                    <div className="mt-2 flex items-center">
                      <input
                        value={formData.initialWeight}
                        onChange={(e) => update("initialWeight", e.target.value)}
                        placeholder="Enter weight in kg"
                        className={`w-full rounded-md px-4 py-2 text-sm border ${
                          errors.initialWeight ? "border-red-500" : "border-gray-200"
                        } bg-gray-50`}
                      />
                      <span className="ml-2 text-sm text-gray-600">kg</span>
                    </div>
                    {errors.initialWeight && <p className="text-xs text-red-500 mt-1">{errors.initialWeight}</p>}
                  </div>
                    <div className="flex justify-end gap-4 mt-4">
                        <OnboardButton
                            text="Back"
                            click={onBack}
                            className="flex-1 border border-[#1D4D4F] bg-transparent text-[#000]"
                        />
                            
                        <OnboardButton
                            text="Next"
                            click={onNext}
                            className="flex-1 text-white bg-[#1D4D4F]"
                        />
                    </div>
                </div>
              )}

              {/* STEP 3 */}
              {step === 3 && (
                <div className="space-y-4">
                  {/* Assigned to (optional) */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">Assigned to:</label>
                    <select
                      value={formData.assignedTo}
                      onChange={(e) => update("assignedTo", e.target.value)}
                      className="mt-2 w-full rounded-md px-4 py-2 text-sm border border-gray-200 bg-gray-50"
                    >
                      <option value="">Select farm team member</option>
                      {ASSIGNEES.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Upload */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">Upload animal photo</label>
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-2 rounded-md border border-gray-200 p-6 flex flex-col items-center justify-center cursor-pointer bg-gray-50"
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg"
                        className="hidden"
                        onChange={(e) => onFileSelect(e.target.files)}
                      />
                      <p className="text-sm text-gray-500">Drag and drop image</p>
                      <div className="mt-3">
                        <button className="px-4 py-2 rounded-md text-sm bg-[#1d4d4f] text-white">Click to upload photo</button>
                      </div>
                      <p className="text-xs text-red-400 mt-2">Supported file: PNG or JPG (max. 5MB)</p>

                      {formData.photo && (
                        <p className="text-xs text-gray-600 mt-3">Selected: {formData.photo.name}</p>
                      )}
                    </div>
                  </div>

                  {/* Livestock purpose */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">Livestock purpose</label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => update("notes", e.target.value)}
                      placeholder="Describe the purpose of this livestock (e.g., Breeding, Meat, Milk, etc.)"
                      className="mt-2 w-full rounded-md px-4 py-3 text-sm border border-gray-200 bg-gray-50 min-h-[100px]"
                    />
                  </div>

                  {/* <div className="flex justify-between gap-4 mt-4">
                    <button onClick={onBack} className="px-6 py-2 rounded-md border border-[#1D4D4F] text-[#1D4D4F] text-sm">
                      Back
                    </button>

                    <OnboardButton
                      text={isLoading ? <ButtonLoader /> : "Add Livestock"}
                      click={onSubmit}
                      disable={isLoading}
                      className="px-6 py-2 rounded-md text-white bg-[#7BAF50]"
                    />
                  </div> */}

                   <div className="flex justify-end gap-4 mt-4">
                        <OnboardButton
                            text="Back"
                            click={onBack}
                            className="flex-1 border border-[#1D4D4F] bg-transparent text-[#000]"
                        />
                            
                        <OnboardButton
                            text={isLoading ? <ButtonLoader /> : "Add Livestock"}
                            click={onSubmit}
                            disable={isLoading}
                            className="flex-1 text-white bg-[#1D4D4F]"
                        />
                    </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Success Modal */}
        <SuccessModal
          open={openModal}
          title="Great Job, Aisha!"
          farmTag={formData.farmTag}
          onClose={() => setOpenModal(false)}
          onViewList={() => console.log("View livestock list")}
          onAddAnother={resetForm}
          onSkip={() => console.log("Skip to dashboard")}
        />
      </div>
    </PageLayout>
  );
};

export default AddLivestock;
