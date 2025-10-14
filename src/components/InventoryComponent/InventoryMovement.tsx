import React, { useMemo, useState } from "react";
import PageLayout from "../../layout/PageLayout";
import DatePicker from "../DatePicker";
import RadioDropdown from "../RadioDropdown";

// Using interface instead of type
interface Animal {
  id: string;
  name: string;
}

interface InventoryMovementForm {
  recordType: RecordTypeOption | "";
  inventoryCategory: InventoryCategory | "";
  relatedItemId: string;
  relatedAnimalId: string;
  movementType: MovementTypeOption | "";
  quantity: string;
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
const movementTypeOptions: MovementTypeOption[] = [
  "Consumption / Usage",
  "Transfer",
  "Adjustment / Correction",
];

const InventoryMovement: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [form, setForm] = useState<InventoryMovementForm>({
    recordType: "",
    inventoryCategory: "",
    relatedItemId: "",
    relatedAnimalId: "",
    movementType: "",
    quantity: "",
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

  function updateForm<Key extends keyof InventoryMovementForm>(
    key: Key,
    value: InventoryMovementForm[Key]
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
    if (!form.quantity || Number.isNaN(Number(form.quantity)))
      errors.quantity = "Enter a valid quantity";
    if (!form.movementDate) errors.movementDate = "Select a date";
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
        quantity: "",
        movementDate: "",
        notes: "",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <PageLayout>
      <div className="w-full p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[#1D4D4F]">
            Record Inventory Movement
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Log the usage or removal of items from your inventory.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1">
              <h3 className="font-semibold text-[#1D4D4F]">Movement details</h3>
              <p className="text-sm text-gray-500 mt-2">
                Provide the essential details for record
              </p>
            </div>

            {/* ✅ SINGLE COLUMN FORM */}
            <div className="md:col-span-2 space-y-4 w-full max-w-3xl">
              {/* Inventory Category */}
              <div>
                <RadioDropdown<InventoryCategory>
                  label="Inventory item"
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

              {/* Quantity */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Required quantity
                </label>
                <div className="relative mt-2">
                  <input
                    inputMode="decimal"
                    value={form.quantity}
                    onChange={(event) =>
                      updateForm("quantity", event.target.value)
                    }
                    placeholder="Enter quantity amount required"
                    className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none pr-14"
                  />
                  {unitLabel && (
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-gray-600">
                      {unitLabel}
                    </span>
                  )}
                </div>
                {formErrors.quantity && (
                  <div className="text-red-600 text-sm mt-1">{formErrors.quantity}</div>
                )}
              </div>

              {/* Record Type */}
              <div>
                <RadioDropdown<MovementTypeOption>
                  label="Record type"
                  placeholder="Select"
                  options={movementTypeOptions}
                  value={form.movementType}
                  change={(value) => updateForm("movementType", value)}
                  error={formErrors.movementType}
                />
              </div>

              <DatePicker
                label="Date"
                value={selectedDate}
                onChange={(date) => setSelectedDate(date)}
              />

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Purpose of usage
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
                  onClick={() =>
                    setForm({
                      recordType: "",
                      inventoryCategory: "",
                      relatedItemId: "",
                      relatedAnimalId: "",
                      movementType: "",
                      quantity: "",
                      movementDate: "",
                      notes: "",
                    })
                  }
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

export default InventoryMovement;