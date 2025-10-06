import React, { useMemo, useState } from "react";
import {
  CalendarDays,
  UploadCloud,
} from "lucide-react";
import RadioDropdown from "../RadioDropdown";
import OnboardInput from "../OnboardInput";
import PageLayout from "../../layout/PageLayout";

type Step = 1 | 2 | 3 | 4;

const ACTIVE_BG = "bg-[#1D4D4F] text-white";
const COMPLETED_BG = "bg-[#E5EFDC] text-[#1D4D4F]";
const PENDING_BG = "bg-white border border-gray-200 text-gray-700";

const inventoryTypes = ["Feed", "Medical supply", "Equipment", "Others"] as const;
type InventoryType = (typeof inventoryTypes)[number];

const equipmentConditions = [
  "Excellent",
  "Good",
  "Fair",
  "Needs repair",
  "Broken",
] as const;

interface InventoryForm {
  // Step 1
  inventoryType: InventoryType | "";
  itemName: string;
  supplierName: string;
  
  // Step 2
  quantity: string;
  ppu: string;
  purchaseDate: string;
  expirationDate: string;
  reorderPoint: string;
  
  // Step 3
  condition: string;
  serialNumber: string;
  nextMaintenance: string;
  
  // Step 4
  files: File[];
}

const AddNewInventoryItem: React.FC = () => {
  const [step, setStep] = useState<Step>(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState<InventoryForm>({
    // Step 1
    inventoryType: "",
    itemName: "",
    supplierName: "",

    // Step 2
    quantity: "",
    ppu: "",
    purchaseDate: "",
    expirationDate: "",
    reorderPoint: "",

    // Step 3
    condition: "",
    serialNumber: "",
    nextMaintenance: "",

    // Step 4
    files: [],
  });

  const update = <K extends keyof InventoryForm>(
    key: K,
    val: InventoryForm[K]
  ) => setForm((prev) => ({ ...prev, [key]: val }));

  // Calculate total cost
  const totalCost = useMemo(() => {
    const q = parseFloat(form.quantity || "0");
    const p = parseFloat(form.ppu || "0");
    if (Number.isNaN(q) || Number.isNaN(p)) return "";
    const v = (q * p).toFixed(2);
    return v === "0.00" ? "" : v;
  }, [form.quantity, form.ppu]);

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
      // expirationDate and reorderPoint are optional
    }
    
    // if (s === 3) {
    //   // All fields in step 3 are optional
    // }
    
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
    
    setSubmitting(true);
    try {
      // Simulate request
      await new Promise((r) => setTimeout(r, 800));
      
      // Submit payload
      const payload = {
        inventoryType: form.inventoryType,
        itemName: form.itemName,
        supplierName: form.supplierName,
        quantity: form.quantity,
        pricePerUnit: form.ppu,
        totalPurchaseCost: totalCost,
        purchaseDate: form.purchaseDate,
        expirationDate: form.expirationDate,
        reorderPoint: form.reorderPoint,
        condition: form.condition,
        serialNumber: form.serialNumber,
        nextMaintenance: form.nextMaintenance,
        attachments: form.files.map((f) => f.name),
      };
      
      console.log("Inventory Item Created:", payload);
      alert("Inventory item created successfully!");
      handleCancel();
    } catch (e) {
      console.error(e);
      alert("Failed to create item.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    // Reset form to initial state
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

  // Basic progressive validation for "Next" enabling (optional - you can remove this if using validateStep)
  const stepValid = useMemo(() => {
    if (step === 1) return !!form.inventoryType && !!form.itemName && !!form.supplierName;
    if (step === 2) return !!form.quantity && !!form.ppu && !!form.purchaseDate;
    if (step === 3) return true;
    return true;
  }, [step, form.inventoryType, form.itemName, form.supplierName, form.quantity, form.ppu, form.purchaseDate]);

  const tabClasses = (tab: Step) => {
    const isActive = step === tab;
    const isCompleted = step > tab;
    return `px-4 py-2 rounded-md text-sm cursor-pointer select-none ${
      isActive ? ACTIVE_BG : isCompleted ? COMPLETED_BG : PENDING_BG
    }`;
  };

  return (
    <PageLayout>
      <div className="min-h-screen bg-[#F6FBF5] px-6 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[#111827]">Add New Inventory Item</h1>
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

        {/* Card */}
        <div className="rounded-lg border border-gray-100 bg-white p-6">
          <div className="grid gap-8 md:grid-cols-3">
            {/* Left column: title/desc per step */}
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
                  />

                  <OnboardInput
                    label="Item name"
                    name="itemName"
                    placeholder="placeholder"
                    value={form.itemName}
                    change={(e) => update('itemName', e.target.value)}
                    error={errors.itemName}
                  />

                  <OnboardInput
                    label="Supplier name"
                    name="supplierName"
                    placeholder="placeholder"
                    value={form.supplierName}
                    change={(e) => update('supplierName', e.target.value)}
                    error={errors.supplierName}
                  />

                  <div className="mt-2 flex justify-between gap-4">
                    <button
                      onClick={handleCancel}
                      className="w-40 rounded-md border border-[#1D4D4F] px-6 py-2 text-sm text-[#1D4D4F]"
                    >
                      Cancel
                    </button>
                    <button
                      disabled={!stepValid}
                      onClick={goNext}
                      className={`w-40 rounded-md px-8 py-2 text-sm font-medium ${
                        stepValid
                          ? "bg-[#CFE3BE] text-[#1D4D4F]"
                          : "bg-gray-200 text-gray-400 cursor-not-allowed"
                      }`}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2 */}
              {step === 2 && (
                <div className="grid gap-6">
                  <OnboardInput
                    label="Quantity"
                    name="quantity"
                    placeholder="How much item are you adding?"
                    value={form.quantity}
                    change={(e) => update('quantity', e.target.value)}
                    error={errors.quantity}
                  />

                  <OnboardInput
                    label="Purchase price per unit"
                    name="ppu"
                    placeholder="0.00"
                    value={form.ppu}
                    change={(e) => update('ppu', e.target.value)}
                    error={errors.ppu}
                  />

                  <OnboardInput
                    label="Total purchase cost"
                    placeholder="0.00"
                    value={totalCost}
                    name="totalCost"
                    change={() => {}}
                    readOnly
                  />

                  <div>
                    <label className="text-sm font-medium text-gray-700">Purchase date</label>
                    <div className="relative mt-2">
                      <input
                        type="date"
                        value={form.purchaseDate}
                        onChange={(e) => update('purchaseDate', e.target.value)}
                        className="w-full rounded-md border border-gray-200 bg-gray-100 px-4 py-2 pr-10 text-sm outline-none"
                      />
                      <CalendarDays className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                    </div>
                    {errors.purchaseDate && (
                      <p className="mt-1 text-xs text-red-500">{errors.purchaseDate}</p>
                    )}
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">Expiration date</label>
                    <div className="relative mt-2">
                      <input
                        type="date"
                        value={form.expirationDate}
                        onChange={(e) => update('expirationDate', e.target.value)}
                        className="w-full rounded-md border border-gray-200 bg-gray-100 px-4 py-2 pr-10 text-sm outline-none"
                      />
                      <CalendarDays className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                    </div>
                  </div>

                  <OnboardInput
                    label="Re-order point"
                    name="reorderPoint"
                    placeholder="placeholder"
                    value={form.reorderPoint}
                    change={(e) => update('reorderPoint', e.target.value)}
                  />
                  <p className="text-xs text-red-500">
                    Triggers low stock alerts when current quantity falls below this number
                  </p>

                  <div className="mt-2 flex justify-between gap-4">
                    <button
                      onClick={goBack}
                      className="w-40 rounded-md border border-[#1D4D4F] px-6 py-2 text-sm text-[#1D4D4F]"
                    >
                      Back
                    </button>
                    <button
                      disabled={!stepValid}
                      onClick={goNext}
                      className={`w-40 rounded-md px-8 py-2 text-sm font-medium ${
                        stepValid
                          ? "bg-[#CFE3BE] text-[#1D4D4F]"
                          : "bg-gray-200 text-gray-400 cursor-not-allowed"
                      }`}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3 */}
              {step === 3 && (
                <div className="grid gap-6">
                  <RadioDropdown
                    label="Condition"
                    placeholder="Select equipment condition"
                    options={equipmentConditions}
                    value={form.condition}
                    change={(v) => update('condition', v)}
                  />

                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Serial Number <span className="text-gray-400">(optional)</span>
                    </label>
                    <input
                      value={form.serialNumber}
                      onChange={(e) => update('serialNumber', e.target.value)}
                      placeholder="placeholder"
                      className="mt-2 w-full rounded-md border border-gray-200 bg-gray-100 px-4 py-2 text-sm outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">Next maintenance date</label>
                    <div className="relative mt-2">
                      <input
                        type="date"
                        value={form.nextMaintenance}
                        onChange={(e) => update('nextMaintenance', e.target.value)}
                        className="w-full rounded-md border border-gray-200 bg-gray-100 px-4 py-2 pr-10 text-sm outline-none"
                      />
                      <CalendarDays className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                    </div>
                  </div>

                  <div className="mt-2 flex justify-between gap-4">
                    <button
                      onClick={goBack}
                      className="w-40 rounded-md border border-[#1D4D4F] px-6 py-2 text-sm text-[#1D4D4F]"
                    >
                      Back
                    </button>
                    <button
                      onClick={goNext}
                      className="w-40 rounded-md bg-[#CFE3BE] px-8 py-2 text-sm font-medium text-[#1D4D4F]"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 4 */}
              {step === 4 && (
                <div className="grid gap-6">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Upload files</label>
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
                            >
                              remove
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="mt-2 flex justify-between gap-4">
                    <button
                      onClick={goBack}
                      className="w-40 rounded-md border border-[#1D4D4F] px-6 py-2 text-sm text-[#1D4D4F]"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleSubmit}
                      disabled={submitting}
                      className={`w-40 rounded-md px-8 py-2 text-sm font-medium ${
                        submitting 
                          ? "bg-gray-300 text-gray-500 cursor-not-allowed" 
                          : "bg-[#CFE3BE] text-[#1D4D4F]"
                      }`}
                    >
                      {submitting ? "Creating..." : "Create"}
                    </button>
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