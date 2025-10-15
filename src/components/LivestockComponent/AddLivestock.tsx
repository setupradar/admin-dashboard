import React, { useRef, useState } from "react";
import OnboardButton from "../../components/OnboardButton";
import PageLayout from "../../layout/PageLayout";
import SuccessModal from "../../layout/SuccessModal";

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

const TYPE_OPTIONS = ["Cattle", "Goat", "Sheep", "Pig", "Poultry", "Rabbit"];

const SPECIFIC_BY_TYPE: Record<string, string[]> = {
  Cattle: ["Cow", "Bull", "Calf", "Heifer", "Steer"],
  Goat: ["Doe", "Buck", "Kid"],
  Sheep: ["Ewe", "Ram", "Lamb"],
  Pig: ["Sow", "Boar", "Piglet"],
  Poultry: ["Hen", "Rooster", "Chick"],
  Rabbit: ["Doe", "Buck", "Kit"],
};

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
//   const [showSuccess, setShowSuccess] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [openModal, setOpenModal] = useState(false);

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

  // Basic per-step validation to prevent moving forward with empty required fields
  const validateStep = (steps: number) => {
    const newErrors: Record<string, string> = {};
    if (steps === 1) {
      if (!formData.farmTag.trim()) newErrors.farmTag = "Farm tag required";
      if (!formData.livestockType) newErrors.livestockType = "Select a type";
      if (!formData.breed) newErrors.breed = "Select a breed";
      if (!formData.gender) newErrors.gender = "Select a gender";
      // specificType and genderStage are optional in some cases, but check if type has specifics
      const specifics = SPECIFIC_BY_TYPE[formData.livestockType];
      if (specifics && specifics.length && !formData.specificType) {
        newErrors.specificType = "Select a specific type";
      }
    }
    if (steps === 2) {
      // acquisition date optional, but if Purchased require sellerName and amount
      if (formData.livestockSource === "Purchased") {
        if (!formData.sellerName) newErrors.sellerName = "Seller name required";
        if (!formData.amount) newErrors.amount = "Amount required";
      }
      // initial weight/health required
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

  const onSubmit = () => {
    // final validation
    if (!validateStep(2)) {
      // if step2 fails, go back to step 2 for correction
      setStep(2);
      return;
    }

    console.log("=== All form data ===");
    console.log(formData);
    // setShowSuccess(true);
    setOpenModal(true);
  };

  // file handling for the upload area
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
    // setShowSuccess(false);
  };

  // helper classes
  const ACTIVE_BG = "bg-[#E5EFDC] text-[#1d4d4f]";
  const COMPLETED_BG = "bg-[#1d4d4f] text-white";
  const PENDING_BG = "bg-white border border-gray-200 text-gray-700";

  return (
    <PageLayout>
        <div className="p-6">
            {/* Header */}
            <div className="flex items-start justify-between mb-6">
                <div>
                <h1 className="text-2xl font-semibold">Add new livestock to your farm</h1>
                <p className="text-gray-600 mt-1">
                    Enter detailed information for each new animal joining your herd.
                </p>
                </div>

                <button className="flex items-center gap-2 border px-4 py-2 rounded-md text-sm">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="opacity-80">
                    <path d="M12 3v14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    <path d="M5 10h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    <rect x="3" y="16" width="18" height="5" rx="1" stroke="currentColor" strokeWidth="2" />
                </svg>
                Import CSV file
                </button>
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
                            placeholder="placeholder"
                            className={`mt-2 w-full rounded-md px-4 py-2 text-sm border ${
                            errors.farmTag ? "border-red-500" : "border-gray-200"
                            } bg-gray-50`}
                        />
                        {errors.farmTag && <p className="text-xs text-red-500 mt-1">{errors.farmTag}</p>}
                        </div>

                        {/* Livestock type pills */}
                        <div>
                        <label className="text-sm font-medium text-gray-700">Livestock type *</label>
                        <div className="mt-2 flex gap-2 flex-wrap overflow-x-auto no-scrollbar">
                            {TYPE_OPTIONS.map((t) => {
                            const active = formData.livestockType === t;
                            return (
                                <button
                                key={t}
                                type="button"
                                onClick={() => {
                                    update("livestockType", t);
                                    // reset dependent fields
                                    update("specificType", "");
                                    update("breed", "");
                                }}
                                className={`px-3 py-1 rounded-full border text-sm whitespace-nowrap ${
                                    active ? "bg-[#7BAF50] text-white border-[#7BAF50]" : "bg-white text-gray-700 border-gray-300"
                                }`}
                                >
                                {t}
                                </button>
                            );
                            })}
                        </div>
                        {errors.livestockType && <p className="text-xs text-red-500 mt-1">{errors.livestockType}</p>}
                        </div>

                        {/* Specific type (depends on livestockType) */}
                        {formData.livestockType && (
                        <div>
                            <label className="text-sm font-medium text-gray-700">Specific type *</label>
                            <div className="mt-2 flex gap-2 flex-wrap">
                            {(SPECIFIC_BY_TYPE[formData.livestockType] || []).map((s) => {
                                const active = formData.specificType === s;
                                return (
                                <button
                                    key={s}
                                    onClick={() => update("specificType", s)}
                                    className={`px-3 py-1 rounded-full border text-sm ${
                                    active ? "bg-[#7BAF50] text-white border-[#7BAF50]" : "bg-white text-gray-700 border-gray-300"
                                    }`}
                                >
                                    {s}
                                </button>
                                );
                            })}
                            {/* if type exists but no specifics, we skip */}
                            </div>
                            {errors.specificType && <p className="text-xs text-red-500 mt-1">{errors.specificType}</p>}
                        </div>
                        )}

                        {/* Breed select */}
                        <div>
                        <label className="text-sm font-medium text-gray-700">Livestock breed *</label>
                        <select
                            value={formData.breed}
                            onChange={(e) => update("breed", e.target.value)}
                            className={`mt-2 w-full rounded-md px-4 py-2 text-sm border ${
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

                        {/* Gender & Gender stage */}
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

                        <div className="flex-1 min-w-[160px]">
                            <label className="text-sm font-medium text-gray-700">Gender Stage</label>
                            <div className="mt-2 flex gap-2">
                            {["Open", "Exposed", "Pregnant"].map((g) => (
                                <button
                                key={g}
                                onClick={() => update("genderStage", g as FormData["genderStage"])}
                                className={`px-3 py-1 rounded-full border text-sm ${
                                    formData.genderStage === g ? "bg-[#7BAF50] text-white border-[#7BAF50]" : "bg-white text-gray-700 border-gray-300"
                                }`}
                                >
                                {g}
                                </button>
                            ))}
                            </div>
                        </div>
                        </div>

                        {/* Birth date */}
                        <div>
                        <label className="text-sm font-medium text-gray-700">Birth date</label>
                        <input
                            type="date"
                            value={formData.birthDate}
                            onChange={(e) => update("birthDate", e.target.value)}
                            className="mt-2 w-full rounded-md px-4 py-2 text-sm border border-gray-200 bg-gray-50"
                        />
                        </div>

                        {/* Actions */}
                        <div className="flex justify-end gap-4 mt-4">
                        <button
                            onClick={() => {
                            // cancel resets form
                            resetForm();
                            }}
                            className="px-6 py-2 rounded-md border border-[#1D4D4F] text-[#1D4D4F] text-sm"
                        >
                            Cancel
                        </button>

                        <OnboardButton
                            text="Next"
                            click={onNext}
                            className="px-6 py-2 rounded-md text-white bg-[#7BAF50]"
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
                                formData.livestockSource === s ? "bg-[#7BAF50] text-white border-[#7BAF50]" : "bg-white text-gray-700 border-gray-300"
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

                        {/* Always show initial health and weight */}
                        <div>
                        <label className="text-sm font-medium text-gray-700">Initial health status</label>
                        <input
                            value={formData.initialHealth}
                            onChange={(e) => update("initialHealth", e.target.value)}
                            placeholder="placeholder"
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
                            placeholder="placeholder"
                            className={`w-full rounded-md px-4 py-2 text-sm border ${
                                errors.initialWeight ? "border-red-500" : "border-gray-200"
                            } bg-gray-50`}
                            />
                            <span className="ml-2 text-sm text-gray-600">kg</span>
                        </div>
                        {errors.initialWeight && <p className="text-xs text-red-500 mt-1">{errors.initialWeight}</p>}
                        </div>

                        {/* Actions */}
                        <div className="flex justify-between gap-4 mt-4">
                        <button onClick={onBack} className="px-6 py-2 rounded-md border border-[#1D4D4F] text-[#1D4D4F] text-sm">
                            Back
                        </button>
                        <OnboardButton text="Next" click={onNext} className="px-6 py-2 rounded-md text-white bg-[#7BAF50]" />
                        </div>
                    </div>
                    )}

                    {/* STEP 3 */}
                    {step === 3 && (
                    <div className="space-y-4">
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

                        <div>
                        <label className="text-sm font-medium text-gray-700">Notes</label>
                        <textarea
                            value={formData.notes}
                            onChange={(e) => update("notes", e.target.value)}
                            placeholder="Any specific characteristics, history, or observations"
                            className="mt-2 w-full rounded-md px-4 py-3 text-sm border border-gray-200 bg-gray-50 min-h-[100px]"
                        />
                        </div>

                        <div className="flex justify-between gap-4 mt-4">
                        <button onClick={onBack} className="px-6 py-2 rounded-md border border-[#1D4D4F] text-[#1D4D4F] text-sm">
                            Cancel
                        </button>

                        <OnboardButton
                            text="Add Livestock"
                            click={onSubmit}
                            className="px-6 py-2 rounded-md text-white bg-[#7BAF50]"
                        />
                        </div>
                    </div>
                    )}
                </div>
                </div>
            </div>

            {/* Success Modal (local) */}
           <SuccessModal
            open={openModal}
            title="Great Job, Aisha!"
             farmTag={formData.farmTag}
            onClose={() => setOpenModal(false)}
            onViewList={() => console.log("View livestock list")}
            onAddAnother={() => console.log("Reset form to add another")}
            onSkip={() => console.log("Skip to dashboard")}
         />
        </div>
    </PageLayout>
  );
};

export default AddLivestock;
