import React, { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  CalendarDays,
  CheckCircle2,
  Circle,
  UploadCloud,
} from "lucide-react";
import PageLayout from "../../layout/PageLayout";
import OnboardButton from "../OnboardButton";
// import SuccessModal from "../../layout/SuccessModal";
import { postMultipartRequest } from "../../utils/request";
import { toast, ToastContainer } from "react-toastify";
import ButtonLoader from "../ButtonLoader";
import useStore from "../../state/store";

type Step = 1 | 2;

interface FormData {
  type: "INCOME" | "EXPENSE" | "";
  title: string;
  amount: string;
  paymentMethod: string;
  date: string;
  description: string;
  partyName: string;
  referenceNumber: string;
  files: File[];
}

const LogTransaction: React.FC = () => {
  const [step, setStep] = useState<Step>(1);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  // const [openModal, setOpenModal] = useState(false);
  const [showTransactionTypeList, setShowTransactionTypeList] = useState(false);
  
  const { user } = useStore();
  const companyId = user?.companyId;
  
  // Form state
  const [form, setForm] = useState<FormData>({
    type: "",
    title: "",
    amount: "",
    paymentMethod: "",
    date: "",
    description: "",
    partyName: "",
    referenceNumber: "",
    files: [],
  });

  const updateForm = <Key extends keyof FormData>(field: Key, value: FormData[Key]) => {
    setForm(prev => ({ ...prev, [field]: value }));
    // Clear error for this field if it exists
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  // Validation function for Step 1
  const validateStep1 = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!form.type) {
      newErrors.type = "Transaction type is required";
    }
    if (!form.title.trim()) {
      newErrors.title = "Transaction title is required";
    }
    if (!form.amount.trim() || isNaN(Number(form.amount)) || Number(form.amount) <= 0) {
      newErrors.amount = "Please enter a valid amount";
    }
    if (!form.date) {
      newErrors.date = "Date is required";
    }
    if (!form.partyName.trim()) {
      newErrors.partyName = "Buyer/Source is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Validation function for Step 2
  const validateStep2 = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!form.paymentMethod.trim()) {
      newErrors.paymentMethod = "Payment method is required";
    }
    if (!form.referenceNumber.trim()) {
      newErrors.referenceNumber = "Reference/Invoice number is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const goNext = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const goBack = () => setStep(1);

  const ACTIVE_BG = "bg-[#E5EFDC] text-[#1d4d4f]";
  const COMPLETED_BG = "bg-[#1d4d4f] text-white";
  const PENDING_BG = "bg-white border border-gray-200 text-gray-700";

  const resetForm = () => {
    setForm({
      type: "",
      title: "",
      amount: "",
      paymentMethod: "",
      date: "",
      description: "",
      partyName: "",
      referenceNumber: "",
      files: [],
    });
    setStep(1);
    setErrors({});
    // setOpenModal(false);
    setShowTransactionTypeList(false);
  };

  const handleFileUpload = (newFiles: File[]) => {
    updateForm('files', [...form.files, ...newFiles]);
  };

  const removeFile = (fileName: string) => {
    updateForm('files', form.files.filter((f) => f.name !== fileName));
  };

  const onSubmit = async () => {
    // Validate both steps
    if (!validateStep1() || !validateStep2()) {
      setStep(1);
      return;
    }

    if (!companyId) {
      toast.error("Company ID not found. Please login again.");
      return;
    }

    setSubmitting(true);

    try {
      // Create FormData for multipart/form-data request
      const formData = new FormData();
      
      // Add text fields according to API specification
      formData.append("type", form.type);
      formData.append("referenceNumber", form.referenceNumber);
      formData.append("title", form.title);
      formData.append("amount", form.amount);
      formData.append("paymentMethod", form.paymentMethod);
      formData.append("date", form.date);
      if (form.description) formData.append("description", form.description);
      formData.append("partyName", form.partyName);
      
      // Add media files
      form.files.forEach((file, _index) => {
        formData.append(`media`, file);
      });

      // Debug: Log FormData entries
    console.log("FormData entries:");
    for (let [key, value] of formData.entries()) {
      if (value instanceof File) {
        console.log(`${key}: File - ${value.name} (${value.type})`);
      } else {
        console.log(`${key}: ${value}`);
      }
    }
      // Make the API call
      const response = await postMultipartRequest(`/finance/transactions/${companyId}`, formData);
      
      if (response.success) {
        toast.success("Transaction recorded successfully!");
        // setOpenModal(true);
      } else {
        toast.error(response.message || "Failed to record transaction");
      }
    } catch (error: any) {
      console.error("Error recording transaction:", error);
      
      if (error.response && error.response.data) {
        toast.error(error.response.data.error || "Failed to record transaction");
      } else if (error.request) {
        toast.error("Network error. Please check your connection.");
      } else {
        toast.error("An unexpected error occurred.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageLayout>
      <ToastContainer />
      <div className="w-full px-6 py-6">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-[#111827]">Add new transaction</h2>
          <p className="text-gray-600">Log revenue or expenses from your farm's operations.</p>
        </div>

        <div className="flex gap-2 mb-6">
          {[
            "Basic transaction details",
            "Additional transaction details"
          ].map((label, idx) => {
            const tabIndex = idx + 1;
            const isActive = step === tabIndex;
            const isCompleted = step > tabIndex;
            return (
              <div
                key={label}
                onClick={() => {
                  if (isCompleted || isActive) setStep(tabIndex as Step);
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

        {/* Card */}
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <div className="grid gap-8 md:grid-cols-3">
            {/* Left column title/desc */}
            <div>
              {step === 1 ? (
                <>
                  <h3 className="font-semibold text-[#1D4D4F]">Basic transaction details</h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Provide essential details for this transaction.
                  </p>
                </>
              ) : (
                <>
                  <h3 className="font-semibold text-[#1D4D4F]">Additional transaction details</h3>
                  <p className="mt-2 text-sm text-gray-500">Provide additional details for this transaction.</p>
                </>
              )}
            </div>

            {/* Right column form */}
            <div className="md:col-span-2">
              {step === 1 ? (
                <div className="grid gap-5">
                  {/* Transaction type */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Transaction type *
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowTransactionTypeList(!showTransactionTypeList)}
                      className={`mt-2 flex w-full items-center justify-between rounded-md border px-4 py-2 text-left text-sm ${
                        errors.type ? "border-red-500 bg-red-50" : "border-gray-200 bg-gray-100"
                      }`}
                    >
                      <span className="truncate">
                        {form.type === "INCOME" ? "Income" : 
                         form.type === "EXPENSE" ? "Expense" : 
                         "Select transaction type"}
                      </span>
                      {showTransactionTypeList ? (
                        <ChevronUp className="h-4 w-4 text-gray-600" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-gray-600" />
                      )}
                    </button>
                    {showTransactionTypeList && (
                      <div className="mt-2 rounded-lg border border-gray-200">
                        {(["INCOME", "EXPENSE"] as const).map((opt, i, arr) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              updateForm("type", opt);
                              setShowTransactionTypeList(false);
                            }}
                            className={`flex w-full items-center justify-between px-4 py-3 text-left text-sm ${
                              i < arr.length - 1 ? "border-b border-gray-200" : ""
                            } hover:bg-gray-50`}
                          >
                            <span>{opt === "INCOME" ? "Income" : "Expense"}</span>
                            {form.type === opt ? (
                              <CheckCircle2 className="h-4 w-4 text-[#6FB24C]" />
                            ) : (
                              <Circle className="h-4 w-4 text-gray-400" />
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                    {errors.type && <p className="mt-1 text-xs text-red-500">{errors.type}</p>}
                  </div>

                  {/* Transaction title */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Transaction title *
                    </label>
                    <input
                      value={form.title}
                      onChange={(e) => updateForm("title", e.target.value)}
                      placeholder="Enter transaction title"
                      className={`mt-2 w-full rounded-md border px-4 py-2 text-sm outline-none ${
                        errors.title ? "border-red-500 bg-red-50" : "border-gray-200 bg-gray-100"
                      }`}
                    />
                    {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title}</p>}
                  </div>

                  {/* Transaction description */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Transaction description
                    </label>
                    <textarea
                      value={form.description}
                      onChange={(e) => updateForm("description", e.target.value)}
                      placeholder="Describe the transaction details"
                      rows={4}
                      className={`mt-2 w-full rounded-md border px-4 py-2 text-sm outline-none ${
                        errors.description ? "border-red-500 bg-red-50" : "border-gray-200 bg-gray-100"
                      }`}
                    />
                    {errors.description && <p className="mt-1 text-xs text-red-500">{errors.description}</p>}
                  </div>

                  {/* Amount */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Amount *
                    </label>
                    <div className="relative mt-2">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600">NGN</span>
                      <input
                        value={form.amount}
                        onChange={(e) => updateForm("amount", e.target.value)}
                        placeholder="0.00"
                        inputMode="decimal"
                        className={`w-full rounded-md border px-4 py-2 pl-12 text-sm outline-none ${
                          errors.amount ? "border-red-500 bg-red-50" : "border-gray-200 bg-gray-100"
                        }`}
                      />
                    </div>
                    {errors.amount && <p className="mt-1 text-xs text-red-500">{errors.amount}</p>}
                  </div>

                  {/* Date */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Date *
                    </label>
                    <div className="relative mt-2">
                      <input
                        type="date"
                        value={form.date}
                        onChange={(e) => updateForm("date", e.target.value)}
                        className={`w-full rounded-md border px-4 py-2 pr-10 text-sm outline-none ${
                          errors.date ? "border-red-500 bg-red-50" : "border-gray-200 bg-gray-100"
                        }`}
                      />
                      <CalendarDays className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                    </div>
                    {errors.date && <p className="mt-1 text-xs text-red-500">{errors.date}</p>}
                  </div>

                  {/* Buyer/Source */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      {form.type === "INCOME" ? "Buyer/Source *" : "Vendor/Source *"}
                    </label>
                    <input
                      value={form.partyName}
                      onChange={(e) => updateForm("partyName", e.target.value)}
                      placeholder={form.type === "INCOME" ? "Enter buyer name" : "Enter vendor name"}
                      className={`mt-2 w-full rounded-md border px-4 py-2 text-sm outline-none ${
                        errors.partyName ? "border-red-500 bg-red-50" : "border-gray-200 bg-gray-100"
                      }`}
                    />
                    {errors.partyName && <p className="mt-1 text-xs text-red-500">{errors.partyName}</p>}
                  </div>

                  <div className="flex justify-end gap-4 mt-4">
                    <OnboardButton
                      text="Cancel"
                      click={resetForm}
                      className="flex-1 border border-[#1D4D4F] bg-transparent text-[#000]"
                    />
                    <OnboardButton
                      text="Next"
                      click={goNext}
                      className="flex-1 text-white bg-[#1D4D4F]"
                    />
                  </div>
                </div>
              ) : (
                /* STEP 2 */
                <div className="grid gap-5">
                  {/* Reference/Invoice number */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Reference/Invoice number *
                    </label>
                    <input
                      value={form.referenceNumber}
                      onChange={(e) => updateForm("referenceNumber", e.target.value)}
                      placeholder="Enter reference/invoice number"
                      className={`mt-2 w-full rounded-md border px-4 py-2 text-sm outline-none ${
                        errors.referenceNumber ? "border-red-500 bg-red-50" : "border-gray-200 bg-gray-100"
                      }`}
                    />
                    {errors.referenceNumber && <p className="mt-1 text-xs text-red-500">{errors.referenceNumber}</p>}
                  </div>

                  {/* Payment method */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Payment method *
                    </label>
                    <input
                      value={form.paymentMethod}
                      onChange={(e) => updateForm("paymentMethod", e.target.value)}
                      placeholder="e.g., Cash, Bank Transfer, POS, etc."
                      className={`mt-2 w-full rounded-md border px-4 py-2 text-sm outline-none ${
                        errors.paymentMethod ? "border-red-500 bg-red-50" : "border-gray-200 bg-gray-100"
                      }`}
                    />
                    {errors.paymentMethod && <p className="mt-1 text-xs text-red-500">{errors.paymentMethod}</p>}
                  </div>

                  {/* File upload */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Upload supporting documents (optional)
                    </label>
                    <label className="mt-2 flex w-full cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center">
                      <UploadCloud className="mb-2 h-6 w-6 text-gray-500" />
                      <span className="text-sm text-gray-600">
                        Drag & drop files here or <span className="font-medium underline">browse</span>
                      </span>
                      <span className="mt-1 text-xs text-gray-500">Max file size: 10MB</span>
                      <input
                        type="file"
                        multiple
                        className="hidden"
                        onChange={(e) => {
                          const newFiles = e.target.files ? Array.from(e.target.files) : [];
                          handleFileUpload(newFiles);
                        }}
                        accept="image/*,.pdf,.doc,.docx"
                      />
                    </label>

                    {form.files.length > 0 && (
                      <ul className="mt-3 text-sm text-gray-700 space-y-2">
                        {form.files.map((f) => (
                          <li key={f.name} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded">
                            <div className="flex items-center gap-2">
                              <span className="truncate max-w-[200px]">{f.name}</span>
                              <span className="text-xs text-gray-500">
                                ({(f.size / 1024).toFixed(1)} KB)
                              </span>
                            </div>
                            <button
                              className="text-xs text-red-600 hover:text-red-800"
                              onClick={() => removeFile(f.name)}
                              type="button"
                            >
                              Remove
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Logged by (read-only) */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">Logged by</label>
                    <input
                      type="text"
                      value={user?.fullName || "System User"}
                      disabled
                      className="mt-2 w-full rounded-md border border-gray-300 bg-gray-100 px-4 py-2 text-sm text-gray-500 cursor-not-allowed"
                    />
                  </div>

                  {/* Step 2 actions */}
                  <div className="flex justify-end gap-4 mt-4">
                    <OnboardButton
                      click={goBack}
                      className="flex-1 border border-[#1D4D4F] bg-transparent text-[#000]"
                      type="button"
                      text="Back"
                    />
                    <OnboardButton
                      text={submitting ? <ButtonLoader /> : "Record Transaction"}
                      type="button"
                      click={onSubmit}
                      disable={submitting}
                      className="flex-1 text-white bg-[#1D4D4F]"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* <SuccessModal
        open={openModal}
        title="Transaction Recorded!"
        farmTag="Your transaction has been successfully recorded."
        onClose={() => setOpenModal(false)}
        onViewList={() => {
          setOpenModal(false);
          // Navigate to transactions list
          window.location.href = "/finance";
        }}
        onAddAnother={resetForm}
        onSkip={() => {
          setOpenModal(false);
          // Navigate to dashboard
          window.location.href = "/";
        }}
      /> */}
    </PageLayout>
  );
};

export default LogTransaction;