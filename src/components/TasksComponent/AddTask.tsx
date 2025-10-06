// AddTask.tsx
import React, { useState } from "react";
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

type Step = 1 | 2;

const assignees = ["placeholder", "Aisha Bello", "John Chukwuma", "Mary Obinnaya"];
const priorityOptions = ["High", "Low", "Critical"] as const;

const AddTask: React.FC = () => {
  const [step, setStep] = useState<Step>(1);

  // Step 1 fields
  const [taskName, setTaskName] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [assignedTo, setAssignedTo] = useState(assignees[0]);
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<string>("");
  const [openModal, setOpenModal] = useState(false);

  // Step 2 fields
  const [showRecurrenceList, setShowRecurrenceList] = useState(true);
  const [recurrence, setRecurrence] = useState<
    "Never" | "Daily" | "Weekly" | "Monthly" | "Annually" | "Custom" | ""
  >("");

  const goNext = () => setStep(2);
  const goBack = () => setStep(1);

    const ACTIVE_BG = "bg-[#E5EFDC] text-[#1d4d4f]";
    const COMPLETED_BG = "bg-[#1d4d4f] text-white";
    const PENDING_BG = "bg-white border border-gray-200 text-gray-700";

    const onSubmit = () => {
        setOpenModal(true);
    };

  return (
    <PageLayout>
      <div className="w-full px-6 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[#111827]">Add new farm task</h1>
          <p className="text-gray-600">Define a new activity for your farm team.</p>
        </div>

        <div className="flex gap-2 mb-6">
            {[
                "Core details",
                " Rescheduling & recurrence",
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
                      Task name
                    </label>
                    <input
                      value={taskName}
                      onChange={(e) => setTaskName(e.target.value)}
                      placeholder="placeholder"
                      className="mt-2 w-full rounded-md border border-gray-200 bg-gray-100 px-4 py-2 text-sm outline-none"
                    />
                  </div>

                  {/* Task description */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Task description
                    </label>
                    <textarea
                      value={taskDescription}
                      onChange={(e) => setTaskDescription(e.target.value)}
                      placeholder="placeholder"
                      rows={4}
                      className="mt-2 w-full rounded-md border border-gray-200 bg-gray-100 px-4 py-2 text-sm outline-none"
                    />
                  </div>

                  {/* Assigned to */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Assigned to
                    </label>
                    <div className="relative mt-2">
                      <select
                        value={assignedTo}
                        onChange={(e) => setAssignedTo(e.target.value)}
                        className="w-full appearance-none rounded-md border border-gray-200 bg-gray-100 px-4 py-2 pr-10 text-sm outline-none"
                      >
                        {assignees.map((a) => (
                          <option key={a} value={a}>
                            {a}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                    </div>
                  </div>

                  {/* Due date */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Due date
                    </label>
                    <div className="relative mt-2">
                      <input
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        placeholder="When should this task be completed?"
                        className="w-full rounded-md border border-gray-200 bg-gray-100 px-4 py-2 pr-10 text-sm outline-none"
                      />
                      <CalendarDays className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                    </div>
                  </div>

                  {/* Priority level (High, Low, Critical) */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Priority level
                    </label>
                    <div className="relative mt-2">
                      <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                        className="w-full appearance-none rounded-md border border-gray-200 bg-gray-100 px-4 py-2 pr-10 text-sm outline-none"
                      >
                        <option value="" disabled>
                          How critical is this task?
                        </option>
                        {priorityOptions.map((priority) => (
                          <option key={priority} value={priority}>
                            {priority}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                    </div>
                  </div>

                  {/* Step 1 actions */}
                  <div className="mt-2 flex justify-end gap-4">
                    <button className="rounded-md border border-[#1D4D4F] px-6 py-2 text-sm text-[#1D4D4F]">
                      Cancel
                    </button>
                    <button
                      onClick={goNext}
                      className="rounded-md bg-[#CFE3BE] px-8 py-2 text-sm font-medium text-[#1D4D4F]"
                    >
                      Next
                    </button>
                  </div>
                </div>
              ) : (
                /* STEP 2 */
                <div className="grid gap-5">
                  {/* Recurrence dropdown / list */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Recurrence
                    </label>

                    {/* Collapsed/expanded header */}
                    <button
                      type="button"
                      onClick={() => setShowRecurrenceList((s) => !s)}
                      className="mt-2 flex w-full items-center justify-between rounded-md border border-gray-200 bg-gray-100 px-4 py-2 text-left text-sm"
                    >
                      <span className="truncate">
                        {recurrence || ""}
                        {!recurrence && ""}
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
                          ["Never", "Daily", "Weekly", "Monthly", "Annually", "Custom"] as const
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
                  <div className="mt-2 flex items-center justify-between">
                    <OnboardButton
                      click={goBack}
                      className="rounded-md border border-[#1D4D4F] px-6 py-2 text-sm text-[#1D4D4F]"
                      type="button"
                      text="Cancel"
                    />
                    <OnboardButton
                        text="Create task"
                        type="button"
                        click={onSubmit} 
                        className="rounded-md bg-[#CFE3BE] px-8 py-2 text-sm font-medium text-[#1D4D4F]"
                     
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
            title="Great Job, Aisha!"
            // farmTag={}
            onClose={() => setOpenModal(false)}
            onViewList={() => console.log("View livestock list")}
            onAddAnother={() => console.log("Reset form to add another")}
            onSkip={() => console.log("Skip to dashboard")}
        />
    </PageLayout>
  );
};

export default AddTask;