import React, { useState, useEffect } from "react";
import {
  ChevronDown,
  ChevronUp,
  CalendarDays,
  CheckCircle2,
  Circle,
} from "lucide-react";
import PageLayout from "../../layout/PageLayout";
import OnboardButton from "../OnboardButton";
import SuccessModal from "../../layout/SuccessModal";
import { getRequest, postRequest } from "../../utils/request";
import { toast, ToastContainer } from "react-toastify";
import ButtonLoader from "../ButtonLoader";

// Interface for user from API
interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  companyName: string;
  role: string;
  isVerified: boolean;
  avatar: string | null;
  location: string;
  createdAt: string;
  updatedAt: string;
  lastLogin: string;
  companyId: string;
}

interface UsersResponse {
  success: boolean;
  message: string;
  data: {
    users: User[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

type Step = 1 | 2;

const priorityOptions = ["HIGH", "MEDIUM", "LOW"] as const;

// Form data interface
interface FormData {
  name: string;
  description: string;
  priority: string;
  dueDate: string;
  assignedToId: string;
}

const AddTask: React.FC = () => {
  const [step, setStep] = useState<Step>(1);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [openModal, setOpenModal] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState<FormData>({
    name: "",
    description: "",
    priority: "",
    dueDate: "",
    assignedToId: "",
  });

  // Step 2 fields
  const [showRecurrenceList, setShowRecurrenceList] = useState(true);
  const [recurrence, setRecurrence] = useState<
    "Never" | "Daily" | "Weekly" | "Monthly" | "Annually" | "Custom" | ""
  >("");

  // Fetch users on component mount
  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const response = await getRequest("/users") as UsersResponse;
        if (response.success) {
          setUsers(response.data.users);
        }
      } catch (error) {
        console.error("Error fetching users:", error);
        toast.error("Failed to load users. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const updateFormData = <Key extends keyof FormData>(field: Key, value: FormData[Key]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field if it exists
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  // Validation function
  const validateStep1 = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Task name is required";
    }
    if (!formData.description.trim()) {
      newErrors.description = "Task description is required";
    }
    if (!formData.assignedToId) {
      newErrors.assignedToId = "Please assign this task to someone";
    }
    if (!formData.dueDate) {
      newErrors.dueDate = "Due date is required";
    }
    if (!formData.priority) {
      newErrors.priority = "Please select a priority level";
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
    setFormData({
      name: "",
      description: "",
      priority: "",
      dueDate: "",
      assignedToId: "",
    });
    setRecurrence("");
    setStep(1);
    setErrors({});
    setOpenModal(false);
  };

  const formatDateForAPI = (dateString: string): string => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
  };

  const onSubmit = async () => {
    // Validate step 1 again
    if (!validateStep1()) {
      setStep(1);
      return;
    }

    setSubmitting(true);

    const taskData = {
      name: formData.name,
      description: formData.description,
      priority: formData.priority,
      dueDate: formatDateForAPI(formData.dueDate),
      assignedToId: formData.assignedToId,
    };

    try {
      const response = await postRequest("/tasks", taskData);
      
      if (response.success) {
        toast.success("Task created successfully!");
        setOpenModal(true);
      } else {
        toast.error(response.data?.error || "Failed to create task");
      }
    } catch (error: any) {
      console.error("Error creating task:", error);
      
      if (error.response && error.response.data) {
        toast.error(error.response.data.error || "Failed to create task");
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
          <h1 className="text-2xl font-semibold text-[#111827]">Add new farm task</h1>
          <p className="text-gray-600">Define a new activity for your farm team.</p>
        </div>

        <div className="flex gap-2 mb-6">
          {[
            "Core details",
            "Rescheduling & recurrence",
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
                  <h3 className="font-semibold text-[#1D4D4F]">Task information</h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Provide the essential details for this task.
                  </p>
                </>
              ) : (
                <>
                  <h3 className="font-semibold text-[#1D4D4F]">Schedule & recurrence</h3>
                  <p className="mt-2 text-sm text-gray-500">Set up recurring tasks</p>
                </>
              )}
            </div>

            {/* Right column form */}
            <div className="md:col-span-2">
              {step === 1 ? (
                <div className="grid gap-5">
                  {/* Task name */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Task name *
                    </label>
                    <input
                      value={formData.name}
                      onChange={(e) => updateFormData("name", e.target.value)}
                      placeholder="Enter task name"
                      className={`mt-2 w-full rounded-md border px-4 py-2 text-sm outline-none ${
                        errors.name ? "border-red-500 bg-red-50" : "border-gray-200 bg-gray-100"
                      }`}
                    />
                    {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
                  </div>

                  {/* Task description */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Task description *
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => updateFormData("description", e.target.value)}
                      placeholder="Describe the task details"
                      rows={4}
                      className={`mt-2 w-full rounded-md border px-4 py-2 text-sm outline-none ${
                        errors.description ? "border-red-500 bg-red-50" : "border-gray-200 bg-gray-100"
                      }`}
                    />
                    {errors.description && <p className="mt-1 text-xs text-red-500">{errors.description}</p>}
                  </div>

                  {/* Assigned to */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Assigned to *
                    </label>
                    <div className="relative mt-2">
                      {loading ? (
                        <div className="w-full rounded-md border border-gray-200 bg-gray-100 px-4 py-2 text-sm">
                          <div className="flex items-center justify-center">
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-green-600"></div>
                            <span className="ml-2 text-gray-500">Loading users...</span>
                          </div>
                        </div>
                      ) : (
                        <>
                          <select
                            value={formData.assignedToId}
                            onChange={(e) => updateFormData("assignedToId", e.target.value)}
                            className={`w-full appearance-none rounded-md border px-4 py-2 pr-10 text-sm outline-none ${
                              errors.assignedToId ? "border-red-500 bg-red-50" : "border-gray-200 bg-gray-100"
                            }`}
                          >
                            <option value="">Select a team member</option>
                            {users.map((user) => (
                              <option key={user.id} value={user.id}>
                                {user.fullName} ({user.role})
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        </>
                      )}
                    </div>
                    {errors.assignedToId && <p className="mt-1 text-xs text-red-500">{errors.assignedToId}</p>}
                  </div>

                  {/* Due date */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Due date *
                    </label>
                    <div className="relative mt-2">
                      <input
                        type="date"
                        value={formData.dueDate}
                        onChange={(e) => updateFormData("dueDate", e.target.value)}
                        min={new Date().toISOString().split('T')[0]} // Prevent past dates
                        className={`w-full rounded-md border px-4 py-2 pr-10 text-sm outline-none ${
                          errors.dueDate ? "border-red-500 bg-red-50" : "border-gray-200 bg-gray-100"
                        }`}
                      />
                      <CalendarDays className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                    </div>
                    {errors.dueDate && <p className="mt-1 text-xs text-red-500">{errors.dueDate}</p>}
                  </div>

                  {/* Priority level */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Priority level *
                    </label>
                    <div className="relative mt-2">
                      <select
                        value={formData.priority}
                        onChange={(e) => updateFormData("priority", e.target.value)}
                        className={`w-full appearance-none rounded-md border px-4 py-2 pr-10 text-sm outline-none ${
                          errors.priority ? "border-red-500 bg-red-50" : "border-gray-200 bg-gray-100"
                        }`}
                      >
                        <option value="">How critical is this task?</option>
                        {priorityOptions.map((priority) => (
                          <option key={priority} value={priority}>
                            {priority}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                    </div>
                    {errors.priority && <p className="mt-1 text-xs text-red-500">{errors.priority}</p>}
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
                  {/* Recurrence dropdown / list */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Recurrence (Optional)
                    </label>

                    {/* Collapsed/expanded header */}
                    <button
                      type="button"
                      onClick={() => setShowRecurrenceList((s) => !s)}
                      className="mt-2 flex w-full items-center justify-between rounded-md border border-gray-200 bg-gray-100 px-4 py-2 text-left text-sm"
                    >
                      <span className="truncate">
                        {recurrence || "Select recurrence pattern"}
                      </span>
                      {showRecurrenceList ? (
                        <ChevronUp className="h-4 w-4 text-gray-600" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-gray-600" />
                      )}
                    </button>

                    {/* List */}
                    {showRecurrenceList && (
                      <div className="mt-3 rounded-lg border border-gray-200">
                        {(
                          ["Never", "Daily", "Weekly", "Monthly", "Annually",] as const
                        ).map((opt, i, arr) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setRecurrence(opt)}
                            className={`flex w-full items-center justify-between px-4 py-3 text-left text-sm ${
                              i < arr.length - 1 ? "border-b border-gray-200" : ""
                            } hover:bg-gray-50`}
                          >
                            <span>{opt}</span>
                            {recurrence === opt ? (
                              <CheckCircle2 className="h-4 w-4 text-[#6FB24C]" />
                            ) : (
                              <Circle className="h-4 w-4 text-gray-400" />
                            )}
                          </button>
                        ))}
                      </div>
                    )}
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
                      text={submitting ? <ButtonLoader /> : "Create task"}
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
      
      <SuccessModal
        open={openModal}
        title="Great Job!"
        onClose={() => setOpenModal(false)}
        onViewList={() => console.log("View task list")}
        onAddAnother={resetForm}
        onSkip={() => console.log("Skip to dashboard")}
      />
    </PageLayout>
  );
};

export default AddTask;








// // AddTask.tsx
// import React, { useState } from "react";
// import {
//   ChevronDown,
//   ChevronUp,
//   CalendarDays,
//   CheckCircle2,
//   Circle,
// } from "lucide-react";
// import PageLayout from "../../layout/PageLayout";
// import OnboardButton from "../OnboardButton";
// import SuccessModal from "../../layout/SuccessModal";

// type Step = 1 | 2;

// const assignees = ["placeholder", "Aisha Bello", "John Chukwuma", "Mary Obinnaya"];
// const priorityOptions = ["High", "Low", "Critical"] as const;

// const AddTask: React.FC = () => {
//   const [step, setStep] = useState<Step>(1);

//   // Step 1 fields
//   const [taskName, setTaskName] = useState("");
//   const [errors, setErrors] = useState<Record<string, string>>({});
//   const [taskDescription, setTaskDescription] = useState("");
//   const [assignedTo, setAssignedTo] = useState(assignees[0]);
//   const [dueDate, setDueDate] = useState("");
//   const [priority, setPriority] = useState<string>("");
//   const [openModal, setOpenModal] = useState(false);
//   const [formData, setFormData] = useState<FormData>({
//       name: "",
//       description: "",
//       priority: "",
//       duedate: "",
//       assignetToId: "",
//     });

//   // Step 2 fields
//   const [showRecurrenceList, setShowRecurrenceList] = useState(true);
//   const [recurrence, setRecurrence] = useState<
//     "Never" | "Daily" | "Weekly" | "Monthly" | "Annually" | "Custom" | ""
//   >("");

//   const goNext = () => setStep(2);
//   const goBack = () => setStep(1);

//     const ACTIVE_BG = "bg-[#E5EFDC] text-[#1d4d4f]";
//     const COMPLETED_BG = "bg-[#1d4d4f] text-white";
//     const PENDING_BG = "bg-white border border-gray-200 text-gray-700";

//         const resetForm = () => {
//         setFormData({
//           name: "",
//           description: "",
//           priority: "",
//           duedate: "",
//           assignetToId: "",
//         });
//         setStep(1);
//         setErrors({});
//         setOpenModal(false);
//       };
//     const onSubmit = () => {
//         setOpenModal(true);
//     };

//   return (
//     <PageLayout>
//       <div className="w-full px-6 py-6">
//         {/* Header */}
//         <div className="mb-6">
//           <h1 className="text-2xl font-semibold text-[#111827]">Add new farm task</h1>
//           <p className="text-gray-600">Define a new activity for your farm team.</p>
//         </div>

//         <div className="flex gap-2 mb-6">
//             {[
//                 "Core details",
//                 " Rescheduling & recurrence",
//                 ].map((label, idx) => {
//                 const tabIndex = idx + 1;
//                 const isActive = step === tabIndex;
//                 const isCompleted = step > tabIndex;
//                 return (
//                     <div
//                     key={label}
//                     onClick={() => {
//                         if (isCompleted || isActive) setStep(tabIndex as Step);
//                     }}
//                     className={`px-4 py-2 rounded-md text-sm cursor-pointer select-none ${
//                         isActive ? ACTIVE_BG : isCompleted ? COMPLETED_BG : PENDING_BG
//                     }`}
//                     >
//                     {label}
//                     </div>
//                 );
//             })}
//         </div>

//         {/* Card */}
//         <div className="rounded-lg border border-gray-200 bg-white p-6">
//           <div className="grid gap-8 md:grid-cols-3">
//             {/* Left column title/desc */}
//             <div>
//               {step === 1 ? (
//                 <>
//                   <h3 className="font-semibold text-[#1D4D4F]">Task information</h3>
//                   <p className="mt-2 text-sm text-gray-500">
//                     Provide the essential details for this task.
//                   </p>
//                 </>
//               ) : (
//                 <>
//                   <h3 className="font-semibold text-[#1D4D4F]">Schedule & recurrence</h3>
//                   <p className="mt-2 text-sm text-gray-500">Set up recurring tasks</p>
//                 </>
//               )}
//             </div>

//             {/* Right column form */}
//             <div className="md:col-span-2">
//               {step === 1 ? (
//                 <div className="grid gap-5">
//                   {/* Task name */}
//                   <div>
//                     <label className="text-sm font-medium text-gray-700">
//                       Task name
//                     </label>
//                     <input
//                       value={taskName}
//                       onChange={(e) => setTaskName(e.target.value)}
//                       placeholder="placeholder"
//                       className="mt-2 w-full rounded-md border border-gray-200 bg-gray-100 px-4 py-2 text-sm outline-none"
//                     />
//                   </div>

//                   {/* Task description */}
//                   <div>
//                     <label className="text-sm font-medium text-gray-700">
//                       Task description
//                     </label>
//                     <textarea
//                       value={taskDescription}
//                       onChange={(e) => setTaskDescription(e.target.value)}
//                       placeholder="placeholder"
//                       rows={4}
//                       className="mt-2 w-full rounded-md border border-gray-200 bg-gray-100 px-4 py-2 text-sm outline-none"
//                     />
//                   </div>

//                   {/* Assigned to */}
//                   <div>
//                     <label className="text-sm font-medium text-gray-700">
//                       Assigned to
//                     </label>
//                     <div className="relative mt-2">
//                       <select
//                         value={assignedTo}
//                         onChange={(e) => setAssignedTo(e.target.value)}
//                         className="w-full appearance-none rounded-md border border-gray-200 bg-gray-100 px-4 py-2 pr-10 text-sm outline-none"
//                       >
//                         {assignees.map((a) => (
//                           <option key={a} value={a}>
//                             {a}
//                           </option>
//                         ))}
//                       </select>
//                       <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
//                     </div>
//                   </div>

//                   {/* Due date */}
//                   <div>
//                     <label className="text-sm font-medium text-gray-700">
//                       Due date
//                     </label>
//                     <div className="relative mt-2">
//                       <input
//                         type="date"
//                         value={dueDate}
//                         onChange={(e) => setDueDate(e.target.value)}
//                         placeholder="When should this task be completed?"
//                         className="w-full rounded-md border border-gray-200 bg-gray-100 px-4 py-2 pr-10 text-sm outline-none"
//                       />
//                       <CalendarDays className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
//                     </div>
//                   </div>

//                   {/* Priority level (High, Low, Critical) */}
//                   <div>
//                     <label className="text-sm font-medium text-gray-700">
//                       Priority level
//                     </label>
//                     <div className="relative mt-2">
//                       <select
//                         value={priority}
//                         onChange={(e) => setPriority(e.target.value)}
//                         className="w-full appearance-none rounded-md border border-gray-200 bg-gray-100 px-4 py-2 pr-10 text-sm outline-none"
//                       >
//                         <option value="" disabled>
//                           How critical is this task?
//                         </option>
//                         {priorityOptions.map((priority) => (
//                           <option key={priority} value={priority}>
//                             {priority}
//                           </option>
//                         ))}
//                       </select>
//                       <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
//                     </div>
//                   </div>
//                   <div className="flex justify-end gap-4 mt-4">
//                     <OnboardButton
//                       text="Cancel"
//                       click={resetForm}
//                       className="flex-1 border border-[#1D4D4F] bg-transparent text-[#000]"
//                     />
                                              
//                     <OnboardButton
//                       text="Next"
//                       click={goNext}
//                       className="flex-1 text-white bg-[#1D4D4F]"
//                     />
//                   </div>
//                 </div>
//               ) : (
//                 /* STEP 2 */
//                 <div className="grid gap-5">
//                   {/* Recurrence dropdown / list */}
//                   <div>
//                     <label className="text-sm font-medium text-gray-700">
//                       Recurrence
//                     </label>

//                     {/* Collapsed/expanded header */}
//                     <button
//                       type="button"
//                       onClick={() => setShowRecurrenceList((s) => !s)}
//                       className="mt-2 flex w-full items-center justify-between rounded-md border border-gray-200 bg-gray-100 px-4 py-2 text-left text-sm"
//                     >
//                       <span className="truncate">
//                         {recurrence || ""}
//                         {!recurrence && ""}
//                       </span>
//                       {showRecurrenceList ? (
//                         <ChevronUp className="h-4 w-4 text-gray-600" />
//                       ) : (
//                         <ChevronDown className="h-4 w-4 text-gray-600" />
//                       )}
//                     </button>

//                     {/* List */}
//                     {showRecurrenceList && (
//                       <div className="mt-3 rounded-lg border border-gray-200">
//                         {(
//                           ["Never", "Daily", "Weekly", "Monthly", "Annually",] as const
//                         ).map((opt, i, arr) => (
//                           <button
//                             key={opt}
//                             type="button"
//                             onClick={() => setRecurrence(opt)}
//                             className={`flex w-full items-center justify-between px-4 py-3 text-left text-sm ${
//                               i < arr.length - 1 ? "border-b border-gray-200" : ""
//                             } hover:bg-gray-50`}
//                           >
//                             <span>{opt}</span>
//                             {recurrence === opt ? (
//                               <CheckCircle2 className="h-4 w-4 text-[#6FB24C]" />
//                             ) : (
//                               <Circle className="h-4 w-4 text-gray-400" />
//                             )}
//                           </button>
//                         ))}
//                       </div>
//                     )}
//                   </div>

//                   {/* Step 2 actions */}
//                   <div  className="flex justify-end gap-4 mt-4">
//                     <OnboardButton
//                       click={goBack}
//                       className="flex-1 border border-[#1D4D4F] bg-transparent text-[#000]"
//                       type="button"
//                       text="Cancel"
//                     />
//                     <OnboardButton
//                       text="Create task"
//                       type="button"
//                       click={onSubmit} 
//                       className="flex-1 text-white bg-[#1D4D4F]"
//                     />
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//         <SuccessModal
//             open={openModal}
//             title="Great Job, Aisha!"
//             // farmTag={}
//             onClose={() => setOpenModal(false)}
//             onViewList={() => console.log("View livestock list")}
//             onAddAnother={() => console.log("Reset form to add another")}
//             onSkip={() => console.log("Skip to dashboard")}
//         />
//     </PageLayout>
//   );
// };

// export default AddTask;