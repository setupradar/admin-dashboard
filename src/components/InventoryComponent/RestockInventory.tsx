import React, { useMemo, useState } from "react";
import PageLayout from "../../layout/PageLayout";
import DatePicker from "../DatePicker";
import RadioDropdown from "../RadioDropdown";

// Using interface instead of type
interface Animal {
  id: string;
  name: string;
}

interface RestockInventoryForm {
  recordType: RecordTypeOption | "";
  inventoryCategory: InventoryCategory | "";
  relatedItemId: string;
  relatedAnimalId: string;
  movementType: MovementTypeOption | "";
  quantityReceived: string;
  reorderPoint: string;
  purchasePrice: string;
  supplierVendor: string;
  purchaseDate: string;
  expiryDate: string;
  movementDate: string;
  notes: string;
}

type RecordTypeOption = "Incoming" | "Outgoing" | "Adjustment";
type InventoryCategory = "Medical" | "Feed" | "Equipment";
type MovementTypeOption =
  | "Consumption / Usage"
  | "Transfer"
  | "Adjustment / Correction";

const dummyAnimals: Animal[] = [
  { id: "ATAF-121", name: "Ataf 121" },
  { id: "ATAF-148", name: "Ataf 148" },
  { id: "GOT-201", name: "Goat 201" },
  { id: "SHP-77", name: "Sheep 77" },
];

// const inventoryItemsByCategory: Record<
//   InventoryCategory,
//   { id: string; label: string }[]
// > = {
//   Medical: [
//     { id: "MED-001", label: "FMD Vaccine" },
//     { id: "MED-002", label: "Antibiotic 500mg" },
//     { id: "MED-003", label: "Dewormer Syrup" },
//   ],
//   Feed: [
//     { id: "FD-001", label: "Maize Meal 50kg" },
//     { id: "FD-002", label: "Protein Mix 25kg" },
//     { id: "FD-003", label: "Silage 500kg" },
//   ],
//   Equipment: [
//     { id: "EQ-001", label: "Hand Sprayer" },
//     { id: "EQ-002", label: "Water Bucket" },
//     { id: "EQ-003", label: "Feeding Trough" },
//   ],
// };

// const recordTypeOptions: RecordTypeOption[] = ["Incoming", "Outgoing", "Adjustment"];
const inventoryCategoryOptions: InventoryCategory[] = ["Medical", "Feed", "Equipment"];
// const movementTypeOptions: MovementTypeOption[] = [
//   "Consumption / Usage",
//   "Transfer",
//   "Adjustment / Correction",
// ];

const RestockInventory: React.FC = () => {
  const [purchaseDate, setPurchaseDate] = useState<Date | null>(null);
  const [expiryDate, setExpiryDate] = useState<Date | null>(null);
  const [form, setForm] = useState<RestockInventoryForm>({
    recordType: "",
    inventoryCategory: "",
    relatedItemId: "",
    relatedAnimalId: "",
    movementType: "",
    quantityReceived: "",
    reorderPoint: "",
    purchasePrice: "",
    supplierVendor: "",
    purchaseDate: "",
    expiryDate: "",
    movementDate: "",
    notes: "",
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // const availableItems = useMemo(() => {
  //   if (!form.inventoryCategory) return [];
  //   return inventoryItemsByCategory[form.inventoryCategory];
  // }, [form.inventoryCategory]);

  const animalOptions = useMemo(() => {
    return dummyAnimals.map(animal => animal.id);
  }, []);

  const unitLabel = useMemo(() => {
    if (form.inventoryCategory === "Medical") return "mL";
    if (form.inventoryCategory === "Feed") return "kg";
    if (form.inventoryCategory === "Equipment") return "pcs";
    return "";
  }, [form.inventoryCategory]);

  function updateForm<Key extends keyof RestockInventoryForm>(
    key: Key,
    value: RestockInventoryForm[Key]
  ) {
    setForm((previousForm) => ({ ...previousForm, [key]: value }));
    setFormErrors((previousErrors) => {
      const copy = { ...previousErrors };
      delete copy[key as string];
      return copy;
    });
  }

  function validateForm() {
    const errors: Record<string, string> = {};
    if (!form.recordType) errors.recordType = "Record type is required";
    if (!form.inventoryCategory)
      errors.inventoryCategory = "Inventory category is required";
    if (!form.relatedItemId) errors.relatedItemId = "Select an item";
    if (!form.movementType) errors.movementType = "Select a movement type";
    if (!form.quantityReceived || Number.isNaN(Number(form.quantityReceived)))
      errors.quantityReceived = "Enter a valid quantity received";
    if (!form.reorderPoint || Number.isNaN(Number(form.reorderPoint)))
      errors.reorderPoint = "Enter a valid re-order point";
    if (!form.purchasePrice || Number.isNaN(Number(form.purchasePrice)))
      errors.purchasePrice = "Enter a valid purchase price";
    if (!form.supplierVendor) errors.supplierVendor = "Supplier/Vendor is required";
    if (!form.purchaseDate) errors.purchaseDate = "Purchase date is required";
    if (!form.expiryDate) errors.expiryDate = "Expiry date is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event?: React.FormEvent) {
    if (event) event.preventDefault();
    if (!validateForm()) return;
    setIsSubmitting(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 700));

      alert("Inventory movement recorded");
      setForm({
        recordType: "",
        inventoryCategory: "",
        relatedItemId: "",
        relatedAnimalId: "",
        movementType: "",
        quantityReceived: "",
        reorderPoint: "",
        purchasePrice: "",
        supplierVendor: "",
        purchaseDate: "",
        expiryDate: "",
        movementDate: "",
        notes: "",
      });
      setPurchaseDate(null);
      setExpiryDate(null);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <PageLayout>
      <div className="w-full p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[#1D4D4F]">
            Restock Inventory
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Add new quantities of feed or medical supplies to your current stock.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1">
              <h3 className="font-semibold text-[#1D4D4F]">Restock details</h3>
              <p className="text-sm text-gray-500 mt-2">
                Provide the essential details for record
              </p>
            </div>

            {/* ✅ SINGLE COLUMN FORM */}
            <div className="md:col-span-2 space-y-4 w-full max-w-3xl">
              {/* Inventory Category */}
              <div>
                <RadioDropdown<InventoryCategory>
                  label="Item to restock"
                  placeholder="Either Feed/Medical supplies items entered"
                  options={inventoryCategoryOptions}
                  value={form.inventoryCategory}
                  change={(value) => updateForm("inventoryCategory", value)}
                  error={formErrors.inventoryCategory}
                />
              </div>

              {/* Related Animal */}
              <div>
                <RadioDropdown<string>
                  label="Related animals"
                  placeholder="Select active animal IDs"
                  options={animalOptions}
                  value={form.relatedAnimalId}
                  change={(value) => updateForm("relatedAnimalId", value)}
                  error={formErrors.relatedAnimalId}
                />
              </div>

              {/* Quantity Received */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Quantity received
                </label>
                <div className="relative mt-2">
                  <input
                    inputMode="decimal"
                    value={form.quantityReceived}
                    onChange={(event) =>
                      updateForm("quantityReceived", event.target.value)
                    }
                    placeholder="Enter quantity amount received"
                    className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none pr-14"
                  />
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-gray-600">
                    {unitLabel}
                  </span>
                </div>
                {formErrors.quantityReceived && (
                  <div className="text-red-600 text-sm mt-1">{formErrors.quantityReceived}</div>
                )}
              </div>

              {/* Re-order Point */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Re-order point 
                </label>
                <div className="relative mt-2">
                  <input
                    inputMode="decimal"
                    value={form.reorderPoint}
                    onChange={(event) =>
                      updateForm("reorderPoint", event.target.value)
                    }
                    placeholder="Enter Re-order point required"
                    className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none pr-14"
                  />
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-gray-600">
                    {unitLabel}
                  </span>
                </div>
                <p className="text-red-800 italic text-sm mt-1">Trigger low stock alerts when current quantity falls below this number</p>
                {formErrors.reorderPoint && (
                  <div className="text-red-600 text-sm mt-1">{formErrors.reorderPoint}</div>
                )}
              </div>

              {/* Purchase Price */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Purchase Price 
                </label>
                <div className="relative mt-2">
                  <input
                    inputMode="decimal"
                    value={form.purchasePrice}
                    onChange={(event) =>
                      updateForm("purchasePrice", event.target.value)
                    }
                    placeholder="0.00"
                    className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none pr-14"
                  />
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-gray-600">
                    NGN
                  </span>
                </div>
                {formErrors.purchasePrice && (
                  <div className="text-red-600 text-sm mt-1">{formErrors.purchasePrice}</div>
                )}
              </div>

              {/* Supplier/Vendor */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Supplier/Vendor
                </label>
                <div className="mt-2">
                  <input
                    type="text"
                    value={form.supplierVendor}
                    onChange={(event) =>
                      updateForm("supplierVendor", event.target.value)
                    }
                    placeholder="Enter supplier/vendor name"
                    className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none"
                  />
                </div>
                {formErrors.supplierVendor && (
                  <div className="text-red-600 text-sm mt-1">{formErrors.supplierVendor}</div>
                )}
              </div>

              {/* Purchase Date */}
              <DatePicker
                label="Purchase date"
                value={purchaseDate}
                onChange={(date) => {
                  setPurchaseDate(date);
                  updateForm("purchaseDate", date ? date.toISOString() : "");
                }}
              />
              {formErrors.purchaseDate && (
                <div className="text-red-600 text-sm mt-1 -mt-3">{formErrors.purchaseDate}</div>
              )}

              {/* Expiry Date */}
              <DatePicker
                label="Expiry Date"
                value={expiryDate}
                onChange={(date) => {
                  setExpiryDate(date);
                  updateForm("expiryDate", date ? date.toISOString() : "");
                }}
              />
              {formErrors.expiryDate && (
                <div className="text-red-600 text-sm mt-1 -mt-3">{formErrors.expiryDate}</div>
              )}

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Additional Note
                </label>
                <textarea
                  value={form.notes}
                  onChange={(event) => updateForm("notes", event.target.value)}
                  rows={4}
                  placeholder="Placeholder"
                  className="mt-2 w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Logged by</label>
                <input
                  type="text"
                  value="System User"
                  disabled
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-100 text-gray-500 cursor-not-allowed"
                />
              </div>

              {/* Buttons */}
              <div className="w-full flex justify-center gap-4 pt-4">
                <button
                  type="button"
                  className="w-1/2 px-6 py-2 border rounded-md text-gray-700"
                  onClick={() => {
                    setForm({
                      recordType: "",
                      inventoryCategory: "",
                      relatedItemId: "",
                      relatedAnimalId: "",
                      movementType: "",
                      quantityReceived: "",
                      reorderPoint: "",
                      purchasePrice: "",
                      supplierVendor: "",
                      purchaseDate: "",
                      expiryDate: "",
                      movementDate: "",
                      notes: "",
                    });
                    setPurchaseDate(null);
                    setExpiryDate(null);
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 px-6 py-2 bg-[#1D4D4F] text-white rounded-md"
                >
                  {isSubmitting ? "Recording..." : "Record Movement"}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </PageLayout>
  );
};

export default RestockInventory;