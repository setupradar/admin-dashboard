import React, { useMemo, useState } from "react";
import {
  CalendarDays,
  UploadCloud,
} from "lucide-react";
import RadioDropdown from "../RadioDropdown";
import OnboardInput from "../OnboardInput";
import PageLayout from "../../layout/PageLayout";
import useStore from "../../state/store";
import { useNavigate } from "react-router-dom";
import OnboardButton from "../OnboardButton";
import ButtonLoader from "../ButtonLoader";
import { postMultipartRequest } from "../../utils/request.utils";
import { toast, ToastContainer } from "react-toastify";

type Step = 1 | 2 | 3 | 4;

const ACTIVE_BG = "bg-[#1D4D4F] text-white";
const COMPLETED_BG = "bg-[#E5EFDC] text-[#1D4D4F]";
const PENDING_BG = "bg-white border border-gray-200 text-gray-700";

const inventoryTypes = ["Feed", "Medical supply", "Equipment"] as const;
type InventoryType = (typeof inventoryTypes)[number];
const mapInventoryTypeToAPI = (type: InventoryType): "FEED" | "MEDICINE" | "EQUIPMENT" => {
  switch (type) {
    case "Feed": return "FEED";
    case "Medical supply": return "MEDICINE";
    case "Equipment": return "EQUIPMENT";
    default: return "FEED";
  }
};

const equipmentConditions = [
  "Excellent",
  "Good",
  "Fair",
  "Needs repair",
  "Broken",
] as const;

interface InventoryForm {
  inventoryType: InventoryType | "";
  itemName: string;
  supplierName: string;
  quantity: string;
  ppu: string;
  purchaseDate: string;
  expirationDate: string;
  reorderPoint: string;
  condition: string;
  serialNumber: string;
  nextMaintenance: string;
  files: File[];
}

const AddNewInventoryItem: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useStore();
  const companyId = user?.companyId;

  const [step, setStep] = useState<Step>(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState<InventoryForm>({
    inventoryType: "",
    itemName: "",
    supplierName: "",
    quantity: "",
    ppu: "",
    purchaseDate: "",
    expirationDate: "",
    reorderPoint: "",
    condition: "",
    serialNumber: "",
    nextMaintenance: "",
    files: [],
  });

  const update = <K extends keyof InventoryForm>(
    key: K,
    val: InventoryForm[K]
  ) => setForm((prev) => ({ ...prev, [key]: val }));

  const validateStep = (s: Step) => {
    const e: Record<string, string> = {};

    if (s === 1) {
      if (!form.inventoryType) e.inventoryType = "Inventory type is required";
      if (!form.itemName.trim()) e.itemName = "Item name is required";
      if (!form.supplierName.trim()) e.supplierName = "Supplier name is required";
    }

    if (s === 2) {
      if (!form.quantity || Number(form.quantity) <= 0)
        e.quantity = "Enter a valid quantity";
      if (!form.ppu || Number(form.ppu) <= 0)
        e.ppu = "Enter a valid price per unit";
      if (!form.purchaseDate) e.purchaseDate = "Purchase date is required";

    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const goNext = () => {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(4, s + 1) as Step);
  };

  const goBack = () => setStep((s) => Math.max(1, s - 1) as Step);

  const handleSubmit = async () => {
    if (!validateStep(3)) {
      setStep(3);
      return;
    }

    if (!companyId) {
      toast.error("Company ID not found. Please login again.");
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("recordType", "NEW");
      formData.append("type", mapInventoryTypeToAPI(form.inventoryType as InventoryType));
      formData.append("name", form.itemName);
      formData.append("quantity", form.quantity);
      formData.append("purchasePricePerUnit", form.ppu);
      formData.append("supplierName", form.supplierName);

      if (form.reorderPoint) formData.append("reorderPoint", form.reorderPoint);
      formData.append("date", form.purchaseDate);
      if (form.expirationDate) formData.append("expirationDate", form.expirationDate);
      // if (form.notes) formData.append("notes", form.notes);
      if (form.serialNumber) formData.append("serialNumber", form.serialNumber);
      if (form.condition) formData.append("condition", form.condition);
      if (form.nextMaintenance) formData.append("nextMaintenance", form.nextMaintenance);
      form.files.forEach((file, _index) => {
        formData.append(`media`, file);
      });
      const response = await postMultipartRequest(`inventory/records/${companyId}`, formData);
      if (response.success) {
        toast.success("Inventory item created successfully!");
        handleCancel();
        navigate("/inventory");
      } else {
        throw new Error(response.message || "Failed to create inventory item");
      }
    } catch (error: any) {
      console.error("Error creating inventory item:", error);
      toast.error(error.message || "Failed to create inventory item. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    setForm({
      inventoryType: "",
      itemName: "",
      supplierName: "",
      quantity: "",
      ppu: "",
      purchaseDate: "",
      expirationDate: "",
      reorderPoint: "",
      condition: "",
      serialNumber: "",
      nextMaintenance: "",
      files: [],
    });
    setStep(1);
    setErrors({});
  };

  const handleFileUpload = (newFiles: File[]) => {
    update('files', [...form.files, ...newFiles]);
  };

  const removeFile = (fileName: string) => {
    update('files', form.files.filter((f) => f.name !== fileName));
  };

  const stepValid = useMemo(() => {
    if (step === 1) return !!form.inventoryType && !!form.itemName && !!form.supplierName;
    if (step === 2) return !!form.quantity && !!form.ppu && !!form.purchaseDate;
    if (step === 3) return true;
    return true;
  }, [step, form.inventoryType, form.itemName, form.supplierName, form.quantity, form.ppu, form.purchaseDate]);

  const tabClasses = (tab: Step) => {
    const isActive = step === tab;
    const isCompleted = step > tab;
    return `px-4 py-2 rounded-md text-sm cursor-pointer select-none ${isActive ? ACTIVE_BG : isCompleted ? COMPLETED_BG : PENDING_BG
      }`;
  };

  const unitLabel = useMemo(() => {
    if (form.inventoryType === "Feed") return "kg";
    if (form.inventoryType === "Medical supply") return "mL";
    if (form.inventoryType === "Equipment") return "pcs";
    return "";
  }, [form.inventoryType]);

  return (
    <PageLayout>
      <ToastContainer />
      <div className="min-h-screen bg-[#F6FBF5] px-6 py-6">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-[#111827]">Add New Inventory Item</h2>
          <p className="text-gray-600">
            Enter details for a new item to be tracked in your farm&apos;s inventory.
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-6 flex gap-2">
          <button className={tabClasses(1)} onClick={() => setStep(1)}>
            Item Identification
          </button>
          <button className={tabClasses(2)} onClick={() => step > 1 && setStep(2)}>
            Quantity &amp; cost
          </button>
          <button className={tabClasses(3)} onClick={() => step > 2 && setStep(3)}>
            Equipment specifics
          </button>
          <button className={tabClasses(4)} onClick={() => step > 3 && setStep(4)}>
            Attachments
          </button>
        </div>

        <div className="rounded-lg border border-gray-100 bg-white p-6">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              {step === 1 && (
                <>
                  <h3 className="font-semibold text-[#1D4D4F]">Item Identification</h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Provide the essential details for a new item
                  </p>
                </>
              )}
              {step === 2 && (
                <>
                  <h3 className="font-semibold text-[#1D4D4F]">Quantity &amp; cost</h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Provide the essential details for a new item
                  </p>
                </>
              )}
              {step === 3 && (
                <>
                  <h3 className="font-semibold text-[#1D4D4F]">Equipment Specific Details</h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Provide the essential details for a new item
                  </p>
                </>
              )}
              {step === 4 && (
                <>
                  <h3 className="font-semibold text-[#1D4D4F]">Attachments</h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Add any supportive files or documents
                  </p>
                </>
              )}
            </div>

            {/* Right column: form */}
            <div className="md:col-span-2">
              {/* STEP 1 */}
              {step === 1 && (
                <div className="grid gap-6">
                  <RadioDropdown
                    label="Inventory type"
                    placeholder=""
                    options={inventoryTypes}
                    value={form.inventoryType}
                    change={(v) => update('inventoryType', v)}
                    error={errors.inventoryType}
                  />

                  <OnboardInput
                    label="Item name"
                    name="itemName"
                    placeholder="Enter item name"
                    value={form.itemName}
                    change={(e) => update('itemName', e.target.value)}
                    error={errors.itemName}
                  />

                  <OnboardInput
                    label="Supplier name"
                    name="supplierName"
                    placeholder="Enter supplier name"
                    value={form.supplierName}
                    change={(e) => update('supplierName', e.target.value)}
                    error={errors.supplierName}
                  />

                  <div className="mt-2 flex justify-between gap-4">
                    <OnboardButton
                      click={handleCancel}
                      className="flex-1 border border-[#1D4D4F] bg-transparent text-[#000]"
                      type="button"
                      text="Cancel"
                    />
                    <OnboardButton
                      click={goNext}
                      disable={!stepValid}
                      className="flex-1 text-[#1D4D4F] bg-[#CFE3BE]"
                      type="button"
                      text="Next"
                    />
                  </div>
                </div>
              )}
              
              {step === 2 && (
                <div className="grid gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Quantity
                    </label>
                    <div className="relative mt-2">
                      <input
                        inputMode="decimal"
                        name="quantity"
                        placeholder="How much item are you adding?"
                        value={form.quantity}
                        onChange={(e) => update('quantity', e.target.value)}
                        className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none pr-14"
                      />
                      {unitLabel && (
                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-gray-600">
                          {unitLabel}
                        </span>
                      )}
                    </div>
                    {errors.quantity && (
                      <p className="mt-1 text-xs text-red-500">{errors.quantity}</p>
                    )}
                  </div>

                  <OnboardInput
                    label="Purchase price per unit"
                    name="ppu"
                    placeholder="0.00"
                    value={form.ppu}
                    change={(e) => update('ppu', e.target.value)}
                    error={errors.ppu}
                  // prefix="NGN"
                  />

                  <div>
                    <label className="text-sm font-medium text-gray-700">Purchase date</label>
                    <div className="relative mt-2">
                      <input
                        type="date"
                        value={form.purchaseDate}
                        onChange={(e) => update("purchaseDate", e.target.value)}
                        onFocus={(e) => {
                          const input = e.target as HTMLInputElement;
                          input.showPicker?.();
                        }}
                        onClick={(e) => {
                          const input = e.target as HTMLInputElement;
                          input.showPicker?.();
                        }}
                        className="w-full rounded-md border border-gray-200 bg-gray-100 px-4 py-2 pr-10 text-sm outline-none"
                      />
                      <CalendarDays className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                    </div>
                    {errors.purchaseDate && (
                      <p className="mt-1 text-xs text-red-500">{errors.purchaseDate}</p>
                    )}
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">Expiration date (optional)</label>
                    <div className="relative mt-2">
                      <input
                        type="date"
                        value={form.expirationDate}
                        onChange={(e) => update("expirationDate", e.target.value)}
                        onFocus={(e) => {
                          const input = e.target as HTMLInputElement;
                          input.showPicker?.();
                        }}
                        onClick={(e) => {
                          const input = e.target as HTMLInputElement;
                          input.showPicker?.();
                        }}
                        className="w-full rounded-md border border-gray-200 bg-gray-100 px-4 py-2 pr-10 text-sm outline-none"
                      />
                      <CalendarDays className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">Re-order point (optional)</label>
                    <div className="relative mt-2">
                      <input
                        inputMode="decimal"
                        name="reorderPoint"
                        placeholder="Enter re-order point"
                        value={form.reorderPoint}
                        onChange={(e) => update('reorderPoint', e.target.value)}
                        className="w-full rounded-md border border-gray-200 bg-gray-100 px-4 py-2 text-sm outline-none"
                      />
                    </div>
                    <p className="mt-1 text-xs text-gray-500">
                      Triggers low stock alerts when current quantity falls below this number
                    </p>
                  </div>

                  <div className="mt-2 flex justify-between gap-4">
                    <OnboardButton
                      click={goBack}
                      className="flex-1 border border-[#1D4D4F] bg-transparent text-[#000]"
                      type="button"
                      text="Back"
                    />
                    <OnboardButton
                      click={goNext}
                      disable={!stepValid}
                      className="flex-1 text-[#1D4D4F] bg-[#CFE3BE]"
                      type="button"
                      text="Next"
                    />
                  </div>
                </div>
              )}

              {/* STEP 3 */}
              {step === 3 && (
                <div className="grid gap-6">
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Condition (optional)
                    </label>
                    <RadioDropdown
                      label=""
                      placeholder="Select equipment condition"
                      options={equipmentConditions}
                      value={form.condition}
                      change={(v) => update('condition', v)}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Serial Number (optional)
                    </label>
                    <input
                      value={form.serialNumber}
                      onChange={(e) => update('serialNumber', e.target.value)}
                      placeholder="Enter serial number"
                      className="mt-2 w-full rounded-md border border-gray-200 bg-gray-100 px-4 py-2 text-sm outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">Next maintenance date (optional)</label>
                    <div className="relative mt-2">
                      <input
                        type="date"
                        value={form.nextMaintenance}
                        onChange={(e) => update("nextMaintenance", e.target.value)}
                        onFocus={(e) => {
                          const input = e.target as HTMLInputElement;
                          input.showPicker?.();
                        }}
                        onClick={(e) => {
                          const input = e.target as HTMLInputElement;
                          input.showPicker?.();
                        }}
                        className="w-full rounded-md border border-gray-200 bg-gray-100 px-4 py-2 pr-10 text-sm outline-none"
                      />
                      <CalendarDays className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">Notes (optional)</label>
                    <textarea
                      placeholder="Enter any additional notes"
                      className="mt-2 w-full rounded-md border border-gray-200 bg-gray-100 px-4 py-2 text-sm outline-none"
                      rows={3}
                    />
                  </div>

                  <div className="mt-2 flex justify-between gap-4">
                    <OnboardButton
                      click={goBack}
                      className="flex-1 border border-[#1D4D4F] bg-transparent text-[#000]"
                      type="button"
                      text="Back"
                    />
                    <OnboardButton
                      click={goNext}
                      className="flex-1 text-[#1D4D4F] bg-[#CFE3BE]"
                      type="button"
                      text="Next"
                    />
                  </div>
                </div>
              )}

              {/* STEP 4 */}
              {step === 4 && (
                <div className="grid gap-6">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Upload files (optional)</label>
                    <label className="mt-2 flex w-full cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center">
                      <UploadCloud className="mb-2 h-6 w-6 text-gray-500" />
                      <span className="text-sm text-gray-600">
                        Drag & drop files here or <span className="font-medium underline">browse</span>
                      </span>
                      <input
                        type="file"
                        multiple
                        className="hidden"
                        onChange={(e) => {
                          const newFiles = e.target.files ? Array.from(e.target.files) : [];
                          handleFileUpload(newFiles);
                        }}
                      />
                    </label>

                    {form.files.length > 0 && (
                      <ul className="mt-3 text-sm text-gray-700">
                        {form.files.map((f) => (
                          <li key={f.name} className="flex items-center justify-between py-1">
                            <span className="truncate">{f.name}</span>
                            <button
                              className="text-xs text-red-600"
                              onClick={() => removeFile(f.name)}
                              type="button"
                            >
                              remove
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">Logged by</label>
                    <input
                      type="text"
                      value={user?.fullName || "System User"}
                      disabled
                      className="mt-2 w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-500 cursor-not-allowed"
                    />
                  </div>

                  <div className="mt-2 flex justify-between gap-4">
                    <OnboardButton
                      click={goBack}
                      className="flex-1 border border-[#1D4D4F] bg-transparent text-[#000]"
                      type="button"
                      text="Back"
                    />
                    <OnboardButton
                      click={handleSubmit}
                      disable={submitting}
                      className="flex-1 text-[#1D4D4F] bg-[#CFE3BE]"
                      type="button"
                      text={submitting ? <ButtonLoader /> : "Create"}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default AddNewInventoryItem;