import React, { useMemo, useState, useEffect } from "react";
import PageLayout from "../../layout/PageLayout";
import DatePicker from "../DatePicker";
import RadioDropdown from "../RadioDropdown";
import useStore from "../../state/store";
import OnboardButton from "../OnboardButton";
import ButtonLoader from "../ButtonLoader";
import { useLocation, useNavigate } from "react-router-dom";
import { postRequest } from "../../utils/request";
import { toast, ToastContainer } from "react-toastify";

// Using interface instead of type
// interface Animal {
//   id: string;
//   name: string;
// }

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

interface RestockInventoryForm {
  recordType: "ITEM";
  itemToRestock: string;
  inventoryCategory: "Medical" | "Feed" | "Equipment" | "";
  relatedItemId: string;
  relatedAnimalId: string;
  movementType: "";
  quantityReceived: string;
  reorderPoint: string;
  purchasePrice: string;
  supplierVendor: string;
  purchaseDate: string;
  expiryDate: string;
  movementDate: string;
  notes: string;
}

// type RecordTypeOption = "Incoming" | "Outgoing" | "Adjustment";
type InventoryCategory = "Medical" | "Feed" | "Equipment";
// type MovementTypeOption =
//   | "Consumption / Usage"
//   | "Transfer"
//   | "Adjustment / Correction";

// const dummyAnimals: Animal[] = [
//   { id: "ATAF-121", name: "Ataf 121" },
//   { id: "ATAF-148", name: "Ataf 148" },
//   { id: "GOT-201", name: "Goat 201" },
//   { id: "SHP-77", name: "Sheep 77" },
// ];

const inventoryCategoryOptions: InventoryCategory[] = ["Medical", "Feed", "Equipment"];

// Map inventory types to categories
const getCategoryFromType = (type: string): "Medical" | "Feed" | "Equipment" => {
  switch (type) {
    case "FEED": return "Feed";
    case "MEDICINE": return "Medical";
    case "EQUIPMENT": return "Equipment";
    default: return "Medical";
  }
};

const RestockInventory: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [purchaseDate, setPurchaseDate] = useState<Date | null>(null);
  const [expiryDate, setExpiryDate] = useState<Date | null>(null);
  const [form, setForm] = useState<RestockInventoryForm>({
    recordType: "ITEM",
    itemToRestock: "",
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
        itemToRestock: inventoryItem.id,
        inventoryCategory: category,
        purchasePrice: inventoryItem.purchasePrice.toString(),
        supplierVendor: inventoryItem.supplier,
        reorderPoint: inventoryItem.reorderPoint.toString(),
        notes: inventoryItem.notes || "",
      }));
      
      // Set current date as default purchase date
      const today = new Date();
      setPurchaseDate(today);
      updateForm("purchaseDate", today.toISOString());
    }
  }, [inventoryItem]);

  const unitLabel = useMemo(() => {
    if (form.inventoryCategory === "Medical") return "mL";
    if (form.inventoryCategory === "Feed") return "kg";
    if (form.inventoryCategory === "Equipment") return "pcs";
    return "";
  }, [form.inventoryCategory]);

  // const animalOptions = useMemo(() => {
  //   return dummyAnimals.map(animal => animal.id);
  // }, []);

  function updateForm<Key extends keyof RestockInventoryForm>(
    key: Key,
    value: RestockInventoryForm[Key]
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
    
    // Only validate fields that are relevant for restocking
    if (!form.inventoryCategory)
      errors.inventoryCategory = "Inventory category is required";
    if (!form.quantityReceived || Number.isNaN(Number(form.quantityReceived)) || Number(form.quantityReceived) <= 0)
      errors.quantityReceived = "Enter a valid quantity received";
    if (!form.purchasePrice || Number.isNaN(Number(form.purchasePrice)) || Number(form.purchasePrice) <= 0)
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
    if (!inventoryItem) {
      alert("No inventory item selected");
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare the request body according to your API requirements
      const requestBody = {
        recordType: "ITEM",
        itemToRestock: form.itemToRestock, // This is the inventory ID
        quantityReceived: Number(form.quantityReceived),
        purchasePricePerUnit: Number(form.purchasePrice),
        supplierName: form.supplierVendor,
        date: form.purchaseDate,
        notes: form.notes || undefined,
        companyId: companyId,
      };

      // Make the API call
      const response = await postRequest(`inventory/records/${companyId}`, requestBody);
      
      if (response.success) {
        toast.success("Inventory restocked successfully!");
        
        // Reset form
        setForm({
          recordType: "ITEM",
          itemToRestock: "",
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
        
        // Navigate back to inventory details page
        // navigate(`/inventory/inventorydetails/${inventoryItem.id}`, {
        //   state: { item: inventoryItem }
        // });
      } else {
         toast.error(response.data?.error || "Failed to restock inventory");
      }
    } catch (error: any) {
      console.error("Error restocking inventory:", error);
      toast.error(error.message || "Failed to restock inventory. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <PageLayout>
      <ToastContainer/>
      <div className="w-full p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-[#1D4D4F]">
            Restock Inventory
          </h2>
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
              {/* Inventory Category - Auto-selected based on passed item type */}
              <div>
                <RadioDropdown<InventoryCategory>
                  label="Item to restock"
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
              {/* <div>
                <RadioDropdown<string>
                  label="Related animals"
                  placeholder="Select active animal IDs"
                  options={animalOptions}
                  value={form.relatedAnimalId}
                  change={(value) => updateForm("relatedAnimalId", value)}
                  error={formErrors.relatedAnimalId}
                />
              </div> */}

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
                {inventoryItem && (
                  <p className="text-xs text-gray-500 mt-1">
                    Previous purchase price: NGN {inventoryItem.purchasePrice}
                  </p>
                )}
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
                {inventoryItem && (
                  <p className="text-xs text-gray-500 mt-1">
                    Previous supplier: {inventoryItem.supplier}
                  </p>
                )}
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
                  value={user?.fullName}
                  disabled
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-100 text-gray-500 cursor-not-allowed"
                />
              </div>
              <div className="flex justify-end gap-4 mt-4">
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
                    text={isSubmitting ? <ButtonLoader /> : "Restock Inventory"}
                    type="submit"
                    click={()=>{}}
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

export default RestockInventory;