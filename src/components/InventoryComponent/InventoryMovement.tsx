import React, { useMemo, useState, useEffect } from "react";
import PageLayout from "../../layout/PageLayout";
import DatePicker from "../DatePicker";
import RadioDropdown from "../RadioDropdown";
import useStore from "../../state/store";
import { useLocation, useNavigate } from "react-router-dom";
import { postRequest } from "../../utils/request.utils";
import OnboardButton from "../OnboardButton";
import ButtonLoader from "../ButtonLoader";

// Using interface instead of type
interface Animal {
  id: string;
  name: string;
}

interface InventoryItem {
  id: string;
  type: "MEDICINE" | "FEED" | "EQUIPMENT" | "OTHER";
  name: string;
  currentQuantity: number;
  unit: string;
  purchasePrice: number;
  reorderPoint: number;
  supplier: string;
  notes: string;
  mediaUrls: string[];
  createdAt: string;
  updatedAt: string;
  records: any[];
}

interface InventoryMovementForm {
  recordType: "USE";
  itemToUse: string;
  inventoryCategory: "Medical" | "Feed" | "Equipment" | "";
  movementType: MovementTypeOption | "";
  quantityToUse: string;
  relatedAnimals: string;
  date: string;
  notes: string;
}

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

const inventoryCategoryOptions: ["Medical", "Feed", "Equipment"] = ["Medical", "Feed", "Equipment"];
const movementTypeOptions: MovementTypeOption[] = [
  "Consumption / Usage",
  "Transfer",
  "Adjustment / Correction",
];

// Map inventory types to categories
const getCategoryFromType = (type: string): "Medical" | "Feed" | "Equipment" => {
  switch (type) {
    case "FEED": return "Feed";
    case "MEDICINE": return "Medical";
    case "EQUIPMENT": return "Equipment";
    default: return "Medical";
  }
};

// Map UI movement type to API values if needed
const mapMovementType = (movementType: MovementTypeOption): string => {
  switch (movementType) {
    case "Consumption / Usage": return "CONSUMPTION";
    case "Transfer": return "TRANSFER";
    case "Adjustment / Correction": return "ADJUSTMENT";
    default: return "CONSUMPTION";
  }
};

const InventoryMovement: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [form, setForm] = useState<InventoryMovementForm>({
    recordType: "USE",
    itemToUse: "",
    inventoryCategory: "",
    movementType: "",
    quantityToUse: "",
    relatedAnimals: "",
    date: "",
    notes: "",
  });

  const { user } = useStore();
  const companyId = user?.companyId;

  // Get inventory item from location state
  const inventoryItem = location.state?.item as InventoryItem | undefined;

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize form with inventory item data when component loads
  useEffect(() => {
    if (inventoryItem) {
      // Pre-fill the form with inventory item data
      const category = getCategoryFromType(inventoryItem.type);
      
      setForm(prev => ({
        ...prev,
        itemToUse: inventoryItem.id,
        inventoryCategory: category,
        notes: inventoryItem.notes || "",
      }));
      
      // Set current date as default
      const today = new Date();
      setSelectedDate(today);
      updateForm("date", today.toISOString());
    }
  }, [inventoryItem]);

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
    // Prevent changing inventoryCategory if it was set from inventory item
    if (key === "inventoryCategory" && inventoryItem) {
      return;
    }
    
    setForm((previousForm) => ({ ...previousForm, [key]: value }));
    setFormErrors((previousErrors) => {
      const copy = { ...previousErrors };
      delete copy[key as string];
      return copy;
    });
  }

  function validateForm() {
    const errors: Record<string, string> = {};
    
    if (!form.inventoryCategory)
      errors.inventoryCategory = "Inventory category is required";
    if (!form.movementType) 
      errors.movementType = "Select a movement type";
    if (!form.quantityToUse || Number.isNaN(Number(form.quantityToUse)) || Number(form.quantityToUse) <= 0)
      errors.quantityToUse = "Enter a valid quantity";
    if (!form.date) 
      errors.date = "Select a date";
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event?: React.FormEvent) {
    if (event) event.preventDefault();
    if (!validateForm()) return;
    if (!inventoryItem) {
      alert("No inventory item selected");
      return;
    }
    if (!companyId) {
      alert("Company ID not found. Please login again.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare the request body according to your API requirements
      const requestBody = {
        recordType: "USE",
        itemToUse: form.itemToUse, // This is the inventory ID
        quantityToUse: Number(form.quantityToUse),
        movementType: mapMovementType(form.movementType as MovementTypeOption),
        relatedAnimals: form.relatedAnimals || undefined, // Optional
        date: form.date,
        notes: form.notes || undefined,
      };

      // Make the API call
      const response = await postRequest(`inventory/records/${companyId}`, requestBody);
      
      if (response.success) {
        alert("Inventory movement recorded successfully!");
        
        // Reset form
        setForm({
          recordType: "USE",
          itemToUse: "",
          inventoryCategory: "",
          movementType: "",
          quantityToUse: "",
          relatedAnimals: "",
          date: "",
          notes: "",
        });
        setSelectedDate(null);
        
        // Navigate back to inventory details page
        navigate(`/inventory/inventorydetails/${inventoryItem.id}`, {
          state: { item: inventoryItem }
        });
      } else {
        throw new Error(response.message || "Failed to record inventory movement");
      }
    } catch (error: any) {
      console.error("Error recording inventory movement:", error);
      alert(error.message || "Failed to record inventory movement. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <PageLayout>
      <div className="w-full p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-[#1D4D4F]">
            Record Inventory Movement
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Log the usage or removal of items from your inventory.
          </p>
          
          {/* Show selected item info */}
          {inventoryItem && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
              <p className="text-sm font-medium text-blue-800">
                Recording movement for: <span className="font-semibold">{inventoryItem.name}</span>
              </p>
              <p className="text-xs text-blue-600 mt-1">
                Current stock: {inventoryItem.currentQuantity} {inventoryItem.unit} | 
                Category: {getCategoryFromType(inventoryItem.type)} | 
                Available for use: {inventoryItem.currentQuantity} {inventoryItem.unit}
              </p>
            </div>
          )}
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

            <div className="md:col-span-2 space-y-4 w-full max-w-3xl">
              {/* Inventory Category - Auto-selected based on passed item type */}
              <div>
                <RadioDropdown<"Medical" | "Feed" | "Equipment">
                  label="Inventory item"
                  placeholder="Either Feed/Medical supplies items entered"
                  options={inventoryCategoryOptions}
                  value={form.inventoryCategory}
                  change={(value) => updateForm("inventoryCategory", value)}
                  error={formErrors.inventoryCategory}
                  // disabled={!!inventoryItem} 
                />
                {inventoryItem && (
                  <p className="text-xs text-gray-500 mt-1">
                    Auto-selected from inventory item: <span className="font-medium">{inventoryItem.name}</span>
                  </p>
                )}
              </div>

              {/* Related Animal */}
              <div>
                <RadioDropdown<string>
                  label="Related animals"
                  placeholder="Select active animal IDs"
                  options={animalOptions}
                  value={form.relatedAnimals}
                  change={(value) => updateForm("relatedAnimals", value)}
                />
                <p className="text-xs text-gray-500 mt-1">Optional - select if this movement is related to specific animals</p>
              </div>

              {/* Quantity */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Required quantity
                </label>
                <div className="relative mt-2">
                  <input
                    inputMode="decimal"
                    value={form.quantityToUse}
                    onChange={(event) =>
                      updateForm("quantityToUse", event.target.value)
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
                {inventoryItem && (
                  <p className="text-xs text-gray-500 mt-1">
                    Current available: {inventoryItem.currentQuantity} {inventoryItem.unit}
                  </p>
                )}
                {formErrors.quantityToUse && (
                  <div className="text-red-600 text-sm mt-1">{formErrors.quantityToUse}</div>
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
                onChange={(date) => {
                  setSelectedDate(date);
                  updateForm("date", date ? date.toISOString() : "");
                }}
              />
              {formErrors.date && (
                <div className="text-red-600 text-sm mt-1 -mt-3">{formErrors.date}</div>
              )}

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Purpose of usage
                </label>
                <textarea
                  value={form.notes}
                  onChange={(event) => updateForm("notes", event.target.value)}
                  rows={4}
                  placeholder="Enter purpose or reason for this movement"
                  className="mt-2 w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Logged by</label>
                <input
                  type="text"
                  value={user?.fullName || "System User"}
                  disabled
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-100 text-gray-500 cursor-not-allowed"
                />
              </div>

              {/* Buttons */}
              <div className="w-full flex justify-end gap-4 pt-4">
                <OnboardButton
                  click={() => {
                    // Go back to inventory details if item exists, otherwise to inventory list
                    if (inventoryItem) {
                      navigate(`/inventory/inventorydetails/${inventoryItem.id}`, {
                        state: { item: inventoryItem }
                      });
                    } else {
                      navigate("/inventory");
                    }
                  }}
                  className="flex-1 border border-[#1D4D4F] bg-transparent text-[#000]"
                  type="button"
                  text="Back"
                />
                <OnboardButton
                  text={isSubmitting ? <ButtonLoader /> : "Record Movement"}
                  type="submit"
                  disable={isSubmitting || !inventoryItem}
                  className="flex-1 text-white bg-[#1D4D4F]"
                />
              </div>
            </div>
          </div>
        </form>
      </div>
    </PageLayout>
  );
};

export default InventoryMovement;