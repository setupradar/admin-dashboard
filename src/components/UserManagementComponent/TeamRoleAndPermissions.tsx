import React, { useState, useEffect, useRef } from "react";
import { Upload } from "lucide-react";
import PageLayout from "../../layout/PageLayout";
import OnboardInput from "../OnboardInput";
import OnboardButton from "../OnboardButton";
import { postRequest } from "../../utils/request.utils";
import { toast, ToastContainer } from "react-toastify";
import ButtonLoader from "../ButtonLoader";
import useStore from "../../state/store";

const ManageFarmTeam = () => {
  const [step, setStep] = useState(1);
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { user } = useStore();
  const companyId = user?.companyId || "";
  
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: "",
    permissions: [] as string[],
  });

  // Permission definitions
  const permissions = [
    { id: "add_edit_delete_livestock", label: "Add/edit/delete livestock" },
    { id: "add_edit_livestock", label: "Add/edit livestock" },
    { id: "report_sickness", label: "Report sickness" },
    { id: "record_weights", label: "Record weights" },
    { id: "manage_inventory", label: "Manage inventory" },
    { id: "view_financial_reports", label: "View financial reports" },
    { id: "basic_activity_logging", label: "Basic activity logging" },
    { id: "delete_records", label: "Delete records" },
  ];

  // Role permission configurations
  const rolePermissions = {
    FARM_KEEPER: [
      "add_edit_delete_livestock",
      "add_edit_livestock", 
      "report_sickness",
      "record_weights",
      "manage_inventory",
      "view_financial_reports",
      "basic_activity_logging",
      "delete_records"
    ],
    COWORKER: [
      "add_edit_livestock",
      "report_sickness",
      "record_weights",
      "manage_inventory",
      "basic_activity_logging"
    ]
  };

  // Handle role selection change
  useEffect(() => {
    if (form.role) {
      const selectedRole = form.role === "Manager" ? "FARM_KEEPER" : "COWORKER";
      const permissionIds = rolePermissions[selectedRole as keyof typeof rolePermissions];
      
      // Map permission IDs to their labels for display
      const permissionLabels = permissionIds.map(permId => {
        const permission = permissions.find(p => p.id === permId);
        return permission ? permission.label : permId;
      });
      
      setForm(prev => ({
        ...prev,
        permissions: permissionLabels
      }));
    }
  }, [form.role]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    // Clear errors when user starts typing
    if (error) setError("");
  };

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const role = e.target.value;
    setForm({ ...form, role });
  };

  // Convert file to base64 string
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  // Handle file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!validTypes.includes(file.type)) {
      setError("Please upload a PNG or JPG file");
      toast.error("Please upload a PNG or JPG file");
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5MB");
      toast.error("File size must be less than 5MB");
      return;
    }

    setProfilePhoto(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setError("");
  };

  // Trigger file input click
  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  // Handle drag and drop
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      
      if (validTypes.includes(file.type)) {
        if (file.size <= 5 * 1024 * 1024) {
          setProfilePhoto(file);
          const url = URL.createObjectURL(file);
          setPreviewUrl(url);
          setError("");
        } else {
          setError("File size must be less than 5MB");
          toast.error("File size must be less than 5MB");
        }
      } else {
        setError("Please upload a PNG or JPG file");
        toast.error("Please upload a PNG or JPG file");
      }
    }
  };

  // Validate step 1 form
  const validateStep1 = () => {
    if (!form.firstName.trim()) return "First name is required";
    if (!form.lastName.trim()) return "Last name is required";
    if (!form.email.trim()) return "Email is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return "Please enter a valid email";
    if (!form.phone.trim()) return "Phone number is required";
    if (!form.password.trim()) return "Password is required";
    if (form.password.length < 8) return "Password must be at least 8 characters";
    if (form.password !== form.confirmPassword) return "Passwords do not match";
    return "";
  };

  // Handle next button click
  const handleNext = () => {
    const validationError = validateStep1();
    if (validationError) {
      setError(validationError);
      toast.error(validationError);
      return;
    }
    setError("");
    setStep(2);
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!form.role) {
      setError("Please select a role");
      toast.error("Please select a role");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const fullName = `${form.firstName} ${form.lastName}`;
      const roleValue = form.role === "Manager" ? "FARM_KEEPER" : "COWORKER";
      
      const requestBody: any = {
        fullName,
        phone: form.phone,
        email: form.email,
        password: form.password,
        role: roleValue,
        permissions: form.permissions
      };

      // Convert image to base64 if provided
      if (profilePhoto) {
        try {
          const base64Image = await fileToBase64(profilePhoto);
          requestBody.avatar = base64Image;
        } catch (err) {
          console.error("Error converting image to base64:", err);
          toast.error("Failed to process image");
          setLoading(false);
          return;
        }
      }

      // console.log("Sending request with body:", requestBody);
      const response = await postRequest(`auth/register/${companyId}`, requestBody);
      if (response.success) {
        const successMessage = response.message || "Team member added successfully!";
        setSuccess(successMessage);
        toast.success(successMessage);
        // Reset form
        resetForm();
      } else {
        const errorMessage = response.message || "Failed to add team member";
        setError(errorMessage);
        toast.error(errorMessage);
      }
    } catch (err: any) {
      console.error("Registration error:", err);
      const errorMessage = err.message || "An error occurred. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      role: "",
      permissions: [],
    });
    setProfilePhoto(null);
    setPreviewUrl("");
    setStep(1);
  };

  return (
    <PageLayout>
      <ToastContainer />
      <div className="min-h-screen p-6 bg-[#F9FBF7]">
        <div className="shadow-sm p-8">
          {/* Header */}
          <h2 className="text-2xl font-semibold text-[#1A1A1A] mb-1">
            Manage farm team
          </h2>
          <p className="text-sm text-gray-600 mb-6">
            Add a new member to your team
          </p>

          {/* Success Message */}
          {success && (
            <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-md text-sm">
              {success}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md text-sm">
              {error}
            </div>
          )}

          {/* Tabs */}
          <div className="flex mb-8 bg-[#F6F8F4] rounded-lg p-1 w-fit">
            <button
              onClick={() => setStep(1)}
              className={`px-6 py-2 text-sm font-medium rounded-md transition ${
                step === 1
                  ? "bg-[#CADFB9] text-[#1A1A1A]"
                  : "text-gray-600 hover:text-[#1A1A1A]"
              }`}
            >
              Personal Details
            </button>
            <button
              onClick={() => {
                const validationError = validateStep1();
                if (validationError) {
                  setError(validationError);
                  toast.error(validationError);
                } else {
                  setError("");
                  setStep(2);
                }
              }}
              className={`px-6 py-2 text-sm font-medium rounded-md transition ${
                step === 2
                  ? "bg-[#CADFB9] text-[#1A1A1A]"
                  : "text-gray-600 hover:text-[#1A1A1A]"
              }`}
            >
              Role and permissions
            </button>
          </div>

          {/* Step 1 — Personal Details */}
          {step === 1 && (
            <div className="animate-fadeIn bg-white rounded-xl p-6">
              {/* Profile Photo Section */}
              <div className="flex flex-col lg:flex-row items-start justify-between gap-8 mb-8">
                {/* Left - Upload Text */}
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-[#1A1A1A] mb-1">
                    Profile photo
                  </h3>
                  <p className="text-xs text-gray-500 mb-4">
                    This image will be displayed on their profile
                  </p>

                  {/* Hidden file input */}
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept=".jpg,.jpeg,.png"
                    className="hidden"
                  />

                  {/* Upload Button */}
                  <button
                    type="button"
                    onClick={triggerFileInput}
                    className="w-52 bg-[#F1F1F1] text-[#1A1A1A] text-sm font-medium py-2 rounded-md border border-gray-200 mb-2 hover:bg-gray-100 transition-colors"
                  >
                    Click to upload photo
                  </button>

                  <p className="text-xs text-red-500">
                    Supported file: PNG or JPG (max. 5MB)
                  </p>
                </div>

                {/* Right - Upload Circle */}
                <div className="flex-1 flex flex-col items-center justify-center">
                  <div 
                    className={`w-36 h-36 rounded-full flex flex-col items-center justify-center border-2 border-dashed transition-colors ${
                      previewUrl ? 'border-gray-300 bg-white' : 'bg-[#F1F1F1] border-gray-200'
                    }`}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleDrop}
                    onClick={triggerFileInput}
                  >
                    {previewUrl ? (
                      <img
                        src={previewUrl}
                        alt="Profile preview"
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <>
                        <div className="bg-[#F1F1F1] rounded-full p-3 mb-1">
                          <Upload className="text-gray-400" size={28} />
                        </div>
                        <p className="text-xs text-gray-500">or drag and drop</p>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-[#F1F1F1] my-8"></div>

              {/* Personal Information Section */}
              <div className="flex flex-col lg:flex-row gap-8">
                {/* Left Info Text */}
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-[#1A1A1A] mb-1">
                    Personal information
                  </h3>
                  <p className="text-xs text-gray-500">
                    Update team member's personal details here.
                  </p>
                </div>

                {/* Right Form Fields */}
                <div className="flex-1 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <OnboardInput
                      label="First name"
                      placeholder="Enter first name"
                      name="firstName"
                      value={form.firstName}
                      change={handleChange}
                    />
                    <OnboardInput
                      label="Last name"
                      placeholder="Enter last name"
                      name="lastName"
                      value={form.lastName}
                      change={handleChange}
                    />
                  </div>

                  <OnboardInput
                    label="Email address"
                    placeholder="placeholder@email.com"
                    name="email"
                    type="email"
                    value={form.email}
                    change={handleChange}
                  />

                  <OnboardInput
                    label="Phone number"
                    placeholder="08123456789"
                    name="phone"
                    value={form.phone}
                    change={handleChange}
                  />

                  <OnboardInput
                    label="Temporary password"
                    placeholder="********"
                    name="password"
                    type="password"
                    value={form.password}
                    change={handleChange}
                  />

                  <OnboardInput
                    label="Confirm password"
                    placeholder="********"
                    name="confirmPassword"
                    type="password"
                    value={form.confirmPassword}
                    change={handleChange}
                  />

                  <p className="text-xs text-red-500 mt-3">
                    Your team member will receive their login details to their
                    provided phone number or email, along with instructions to
                    download the AgriTech Africa mobile app.
                  </p>

                  <div className="flex justify-end gap-3 mt-8">
                    <OnboardButton
                      text="Cancel"
                      className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                      click={() => {
                        // Clear form and go back
                        resetForm();
                      }}
                    />
                    <OnboardButton
                      text="Next"
                      className="bg-[#CADFB9] hover:bg-[#B4D39A]"
                      click={handleNext}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2 — Role & Permissions */}
          {step === 2 && (
            <div className="flex flex-col lg:flex-row gap-12 animate-fadeIn">
              <div className="flex-1">
                <p className="text-sm font-semibold mb-1">
                  Assign role and access level
                </p>
                <p className="text-xs text-gray-500 mb-6">
                  Define what your team member can see and do within your farm's
                  records.
                </p>
              </div>

              <div className="flex-1">
                <label className="text-sm font-medium text-[#1A1A1A]">
                  Role assignment
                </label>
                <select
                  value={form.role}
                  onChange={handleRoleChange}
                  className="w-full bg-[#F1F1F1] rounded-md p-4 mt-2 mb-4 text-sm outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="">Select role</option>
                  <option value="Manager">Farm Keeper</option>
                  <option value="Worker">Field data collector (co-worker)</option>
                </select>

                <p className="text-sm font-medium text-[#1A1A1A] mb-3">
                  Grant access (Automatically assigned based on role)
                </p>
                <div className="space-y-3 bg-gray-50 p-4 rounded-md">
                  {permissions.map((perm) => (
                    <label
                      key={perm.id}
                      className="flex items-center gap-3 text-sm text-[#1A1A1A]"
                    >
                      <input
                        type="checkbox"
                        checked={form.permissions.includes(perm.label)}
                        disabled={true}
                        readOnly={true}
                        className="accent-[#7BAF50] cursor-not-allowed"
                      />
                      <span className={form.permissions.includes(perm.label) ? "text-green-600 font-medium" : "text-gray-400"}>
                        {perm.label}
                      </span>
                    </label>
                  ))}
                </div>

                {/* Role Description */}
                {form.role && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-md text-sm text-blue-700">
                    <p className="font-medium">
                      {form.role === "Manager" ? "Farm Keeper" : "Co-worker"} permissions:
                    </p>
                    <ul className="mt-1 list-disc pl-4">
                      {form.permissions.map((perm, index) => (
                        <li key={index}>{perm}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex justify-end gap-3 mt-8">
                  <OnboardButton
                    text="Back"
                    className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                    click={() => setStep(1)}
                  />
                  <OnboardButton
                    text={loading ?<ButtonLoader /> : "Assign Role"}
                    className="bg-[#CADFB9] hover:bg-[#B4D39A] disabled:opacity-50 disabled:cursor-not-allowed"
                    click={handleSubmit}
                    // disabled={loading || !form.role}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </PageLayout>
  );
};

export default ManageFarmTeam;









// import React, { useState, useEffect, useRef } from "react";
// import { Upload } from "lucide-react";
// import PageLayout from "../../layout/PageLayout";
// import OnboardInput from "../OnboardInput";
// import OnboardButton from "../OnboardButton";
// import { postRequest } from "../../utils/request";
// import { toast, ToastContainer } from "react-toastify";

// const ManageFarmTeam = () => {
//   const [step, setStep] = useState(1);
//   const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
//   const [previewUrl, setPreviewUrl] = useState<string>("");
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string>("");
//   const [success, setSuccess] = useState<string>("");
//   const fileInputRef = useRef<HTMLInputElement>(null);
  
//   const [form, setForm] = useState({
//     firstName: "",
//     lastName: "",
//     email: "",
//     phone: "",
//     password: "",
//     confirmPassword: "",
//     role: "",
//     permissions: [] as string[],
//   });

//   // Permission definitions
//   const permissions = [
//     { id: "add_edit_delete_livestock", label: "Add/edit/delete livestock" },
//     { id: "add_edit_livestock", label: "Add/edit livestock" },
//     { id: "report_sickness", label: "Report sickness" },
//     { id: "record_weights", label: "Record weights" },
//     { id: "manage_inventory", label: "Manage inventory" },
//     { id: "view_financial_reports", label: "View financial reports" },
//     { id: "basic_activity_logging", label: "Basic activity logging" },
//     { id: "delete_records", label: "Delete records" },
//   ];

//   // Role permission configurations
//   const rolePermissions = {
//     FARM_KEEPER: [
//       "add_edit_delete_livestock",
//       "add_edit_livestock", 
//       "report_sickness",
//       "record_weights",
//       "manage_inventory",
//       "view_financial_reports",
//       "basic_activity_logging",
//       "delete_records"
//     ],
//     COWORKER: [
//       "add_edit_livestock",
//       "report_sickness",
//       "record_weights",
//       "manage_inventory",
//       "basic_activity_logging"
//     ]
//   };

//   // Handle role selection change
//   useEffect(() => {
//     if (form.role) {
//       const selectedRole = form.role === "Manager" ? "FARM_KEEPER" : "COWORKER";
//       const permissionIds = rolePermissions[selectedRole as keyof typeof rolePermissions];
      
//       // Map permission IDs to their labels for display
//       const permissionLabels = permissionIds.map(permId => {
//         const permission = permissions.find(p => p.id === permId);
//         return permission ? permission.label : permId;
//       });
      
//       setForm(prev => ({
//         ...prev,
//         permissions: permissionLabels
//       }));
//     }
//   }, [form.role]);

//   const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const { name, value } = e.target;
//     setForm({ ...form, [name]: value });
//     // Clear errors when user starts typing
//     if (error) setError("");
//   };

//   const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
//     const role = e.target.value;
//     setForm({ ...form, role });
//   };

//   // Handle file upload
//   const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (!file) return;

//     // Validate file type
//     const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
//     if (!validTypes.includes(file.type)) {
//       setError("Please upload a PNG or JPG file");
//       return;
//     }

//     // Validate file size (5MB max)
//     if (file.size > 5 * 1024 * 1024) {
//       setError("File size must be less than 5MB");
//       return;
//     }

//     setProfilePhoto(file);
//     const url = URL.createObjectURL(file);
//     setPreviewUrl(url);
//     setError("");
//   };

//   // Trigger file input click
//   const triggerFileInput = () => {
//     fileInputRef.current?.click();
//   };

//   // Handle drag and drop
//   const handleDrop = (e: React.DragEvent) => {
//     e.preventDefault();
//     e.stopPropagation();
    
//     if (e.dataTransfer.files && e.dataTransfer.files[0]) {
//       const file = e.dataTransfer.files[0];
//       const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      
//       if (validTypes.includes(file.type)) {
//         if (file.size <= 5 * 1024 * 1024) {
//           setProfilePhoto(file);
//           const url = URL.createObjectURL(file);
//           setPreviewUrl(url);
//           setError("");
//         } else {
//           setError("File size must be less than 5MB");
//         }
//       } else {
//         setError("Please upload a PNG or JPG file");
//       }
//     }
//   };

//   // Validate step 1 form
//   const validateStep1 = () => {
//     if (!form.firstName.trim()) return "First name is required";
//     if (!form.lastName.trim()) return "Last name is required";
//     if (!form.email.trim()) return "Email is required";
//     if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return "Please enter a valid email";
//     if (!form.phone.trim()) return "Phone number is required";
//     if (!form.password.trim()) return "Password is required";
//     if (form.password.length < 8) return "Password must be at least 8 characters";
//     if (form.password !== form.confirmPassword) return "Passwords do not match";
//     return "";
//   };

//   // Handle next button click
//   const handleNext = () => {
//     const validationError = validateStep1();
//     if (validationError) {
//       setError(validationError);
//       return;
//     }
//     setError("");
//     setStep(2);
//   };

//   // Handle form submission
//   const handleSubmit = async () => {
//     if (!form.role) {
//       setError("Please select a role");
//       return;
//     }

//     setLoading(true);
//     setError("");
//     setSuccess("");

//     try {
//       // Prepare request body
//       const fullName = `${form.firstName} ${form.lastName}`;
//       const roleValue = form.role === "Manager" ? "FARM_KEEPER" : "COWORKER";
      
//       const requestBody = {
//         fullName,
//         phone: form.phone,
//         email: form.email,
//         password: form.password,
//         role: roleValue,
//         // Include permissions if your API requires them
//         permissions: form.permissions
//       };

//       // If there's a profile photo, you'll need to use FormData
//       if (profilePhoto) {
//         const formData = new FormData();
//         formData.append("fullName", fullName);
//         formData.append("phone", form.phone);
//         formData.append("email", form.email);
//         formData.append("password", form.password);
//         formData.append("role", roleValue);
//         formData.append("avatar", profilePhoto);
        
//         // Append permissions as JSON string
//         formData.append("permissions", JSON.stringify(form.permissions));

//         // Use FormData request here
//         const response = await postRequest('auth/register', formData );
        
//         if (response.success) {
//           setSuccess("Team member added successfully!");
//           toast.success("Team member added successfully!");
//           // Reset form
//           resetForm();
//         } else {
//           setError(response.message || "Failed to add team member");
//           toast.error(response.message || "Failed to add team member");
//         }
//       } else {
//         // Regular JSON request without file
//         const response = await postRequest('auth/register', requestBody);
        
//         if (response.success) {
//           setSuccess("Team member added successfully!");
//           // Reset form
//           resetForm();
//         } else {
//           setError(response.message || "Failed to add team member");
//         }
//       }
//     } catch (err: any) {
//       setError(err.message || "An error occurred. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Reset form after successful submission
//   const resetForm = () => {
//     setForm({
//       firstName: "",
//       lastName: "",
//       email: "",
//       phone: "",
//       password: "",
//       confirmPassword: "",
//       role: "",
//       permissions: [],
//     });
//     setProfilePhoto(null);
//     setPreviewUrl("");
//     setStep(1);
//   };

//   return (
//     <PageLayout>
//       <ToastContainer />
//       <div className="min-h-screen p-6 bg-[#F9FBF7]">
//         <div className="shadow-sm p-8">
//           {/* Header */}
//           <h2 className="text-2xl font-semibold text-[#1A1A1A] mb-1">
//             Manage farm team
//           </h2>
//           <p className="text-sm text-gray-600 mb-6">
//             Add a new member to your team
//           </p>

//           {/* Success Message */}
//           {success && (
//             <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-md text-sm">
//               {success}
//             </div>
//           )}

//           {/* Error Message */}
//           {error && (
//             <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md text-sm">
//               {error}
//             </div>
//           )}

//           {/* Tabs */}
//           <div className="flex mb-8 bg-[#F6F8F4] rounded-lg p-1 w-fit">
//             <button
//               onClick={() => setStep(1)}
//               className={`px-6 py-2 text-sm font-medium rounded-md transition ${
//                 step === 1
//                   ? "bg-[#CADFB9] text-[#1A1A1A]"
//                   : "text-gray-600 hover:text-[#1A1A1A]"
//               }`}
//             >
//               Personal Details
//             </button>
//             <button
//               onClick={() => {
//                 const validationError = validateStep1();
//                 if (validationError) {
//                   setError(validationError);
//                 } else {
//                   setError("");
//                   setStep(2);
//                 }
//               }}
//               className={`px-6 py-2 text-sm font-medium rounded-md transition ${
//                 step === 2
//                   ? "bg-[#CADFB9] text-[#1A1A1A]"
//                   : "text-gray-600 hover:text-[#1A1A1A]"
//               }`}
//             >
//               Role and permissions
//             </button>
//           </div>

//           {/* Step 1 — Personal Details */}
//           {step === 1 && (
//             <div className="animate-fadeIn bg-white rounded-xl p-6">
//               {/* Profile Photo Section */}
//               <div className="flex flex-col lg:flex-row items-start justify-between gap-8 mb-8">
//                 {/* Left - Upload Text */}
//                 <div className="flex-1">
//                   <h3 className="text-sm font-semibold text-[#1A1A1A] mb-1">
//                     Profile photo
//                   </h3>
//                   <p className="text-xs text-gray-500 mb-4">
//                     This image will be displayed on their profile
//                   </p>

//                   {/* Hidden file input */}
//                   <input
//                     type="file"
//                     ref={fileInputRef}
//                     onChange={handleFileUpload}
//                     accept=".jpg,.jpeg,.png"
//                     className="hidden"
//                   />

//                   {/* Upload Button */}
//                   <button
//                     type="button"
//                     onClick={triggerFileInput}
//                     className="w-52 bg-[#F1F1F1] text-[#1A1A1A] text-sm font-medium py-2 rounded-md border border-gray-200 mb-2 hover:bg-gray-100 transition-colors"
//                   >
//                     Click to upload photo
//                   </button>

//                   <p className="text-xs text-red-500">
//                     Supported file: PNG or JPG (max. 5MB)
//                   </p>
//                 </div>

//                 {/* Right - Upload Circle */}
//                 <div className="flex-1 flex flex-col items-center justify-center">
//                   <div 
//                     className={`w-36 h-36 rounded-full flex flex-col items-center justify-center border-2 border-dashed transition-colors ${
//                       previewUrl ? 'border-gray-300 bg-white' : 'bg-[#F1F1F1] border-gray-200'
//                     }`}
//                     onDragOver={(e) => e.preventDefault()}
//                     onDrop={handleDrop}
//                     onClick={triggerFileInput}
//                   >
//                     {previewUrl ? (
//                       <img
//                         src={previewUrl}
//                         alt="Profile preview"
//                         className="w-full h-full rounded-full object-cover"
//                       />
//                     ) : (
//                       <>
//                         <div className="bg-[#F1F1F1] rounded-full p-3 mb-1">
//                           <Upload className="text-gray-400" size={28} />
//                         </div>
//                         <p className="text-xs text-gray-500">or drag and drop</p>
//                       </>
//                     )}
//                   </div>
//                 </div>
//               </div>

//               {/* Divider */}
//               <div className="border-t border-[#F1F1F1] my-8"></div>

//               {/* Personal Information Section */}
//               <div className="flex flex-col lg:flex-row gap-8">
//                 {/* Left Info Text */}
//                 <div className="flex-1">
//                   <h3 className="text-sm font-semibold text-[#1A1A1A] mb-1">
//                     Personal information
//                   </h3>
//                   <p className="text-xs text-gray-500">
//                     Update team member's personal details here.
//                   </p>
//                 </div>

//                 {/* Right Form Fields */}
//                 <div className="flex-1 space-y-4">
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                     <OnboardInput
//                       label="First name"
//                       placeholder="Enter first name"
//                       name="firstName"
//                       value={form.firstName}
//                       change={handleChange}

//                     />
//                     <OnboardInput
//                       label="Last name"
//                       placeholder="Enter last name"
//                       name="lastName"
//                       value={form.lastName}
//                       change={handleChange}

//                     />
//                   </div>

//                   <OnboardInput
//                     label="Email address"
//                     placeholder="placeholder@email.com"
//                     name="email"
//                     type="email"
//                     value={form.email}
//                     change={handleChange}
//                   />

//                   <OnboardInput
//                     label="Phone number"
//                     placeholder="08123456789"
//                     name="phone"
//                     value={form.phone}
//                     change={handleChange}
//                   />

//                   <OnboardInput
//                     label="Temporary password"
//                     placeholder="********"
//                     name="password"
//                     type="password"
//                     value={form.password}
//                     change={handleChange}
//                   />

//                   <OnboardInput
//                     label="Confirm password"
//                     placeholder="********"
//                     name="confirmPassword"
//                     type="password"
//                     value={form.confirmPassword}
//                     change={handleChange}
//                   />

//                   <p className="text-xs text-red-500 mt-3">
//                     Your team member will receive their login details to their
//                     provided phone number or email, along with instructions to
//                     download the AgriTech Africa mobile app.
//                   </p>

//                   <div className="flex justify-end gap-3 mt-8">
//                     <OnboardButton
//                       text="Cancel"
//                       className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
//                     />
//                     <OnboardButton
//                       text="Next"
//                       className="bg-[#CADFB9] hover:bg-[#B4D39A]"
//                       click={handleNext}
//                     />
//                   </div>
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* Step 2 — Role & Permissions */}
//           {step === 2 && (
//             <div className="flex flex-col lg:flex-row gap-12 animate-fadeIn">
//               <div className="flex-1">
//                 <p className="text-sm font-semibold mb-1">
//                   Assign role and access level
//                 </p>
//                 <p className="text-xs text-gray-500 mb-6">
//                   Define what your team member can see and do within your farm's
//                   records.
//                 </p>
//               </div>

//               <div className="flex-1">
//                 <label className="text-sm font-medium text-[#1A1A1A]">
//                   Role assignment
//                 </label>
//                 <select
//                   value={form.role}
//                   onChange={handleRoleChange}
//                   className="w-full bg-[#F1F1F1] rounded-md p-4 mt-2 mb-4 text-sm outline-none focus:ring-2 focus:ring-green-500"
//                 >
//                   <option value="">Select role</option>
//                   <option value="Manager">Farm Keeper</option>
//                   <option value="Worker">Field data collector (co-worker)</option>
//                 </select>

//                 <p className="text-sm font-medium text-[#1A1A1A] mb-3">
//                   Grant access (Automatically assigned based on role)
//                 </p>
//                 <div className="space-y-3 bg-gray-50 p-4 rounded-md">
//                   {permissions.map((perm) => (
//                     <label
//                       key={perm.id}
//                       className="flex items-center gap-3 text-sm text-[#1A1A1A]"
//                     >
//                       <input
//                         type="checkbox"
//                         checked={form.permissions.includes(perm.label)}
//                         disabled={true}
//                         readOnly={true}
//                         className="accent-[#7BAF50] cursor-not-allowed"
//                       />
//                       <span className={form.permissions.includes(perm.label) ? "text-green-600 font-medium" : "text-gray-400"}>
//                         {perm.label}
//                       </span>
//                     </label>
//                   ))}
//                 </div>

//                 {/* Role Description */}
//                 {form.role && (
//                   <div className="mt-4 p-3 bg-blue-50 rounded-md text-sm text-blue-700">
//                     <p className="font-medium">
//                       {form.role === "Manager" ? "Farm Keeper" : "Co-worker"} permissions:
//                     </p>
//                     <ul className="mt-1 list-disc pl-4">
//                       {form.permissions.map((perm, index) => (
//                         <li key={index}>{perm}</li>
//                       ))}
//                     </ul>
//                   </div>
//                 )}

//                 <div className="flex justify-end gap-3 mt-8">
//                   <OnboardButton
//                     text="Back"
//                     className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
//                     click={() => setStep(1)}
//                   />
//                   <OnboardButton
//                     text={loading ? "Assigning..." : "Assign Role"}
//                     className="bg-[#CADFB9] hover:bg-[#B4D39A] disabled:opacity-50 disabled:cursor-not-allowed"
//                     click={handleSubmit}
//                     // disabled={loading || !form.role}
//                   />
//                 </div>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     </PageLayout>
//   );
// };

// export default ManageFarmTeam;





// import React, { useState } from "react";
// import { Upload } from "lucide-react";
// import PageLayout from "../../layout/PageLayout";
// import OnboardInput from "../OnboardInput";
// import OnboardButton from "../OnboardButton";

// const ManageFarmTeam = () => {
//   const [step, setStep] = useState(1);
//   // const [showPassword, setShowPassword] = useState(false);
//   // const [showConfirmPassword, setShowConfirmPassword] = useState(false);
//   const [form, setForm] = useState({
//     firstName: "",
//     lastName: "",
//     email: "",
//     phone: "",
//     password: "",
//     confirmPassword: "",
//     role: "",
//     permissions: [] as string[],
//   });

//   const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const { name, value } = e.target;
//     setForm({ ...form, [name]: value });
//   };

//   const handleCheckbox = (perm: string) => {
//     setForm((prev) => {
//       const exists = prev.permissions.includes(perm);
//       return {
//         ...prev,
//         permissions: exists
//           ? prev.permissions.filter((p) => p !== perm)
//           : [...prev.permissions, perm],
//       };
//     });
//   };

//   const permissions = [
//     "Add/edit/delete livestock",
//     "Add/edit livestock",
//     "Report sickness",
//     "Record weights",
//     "Manage inventory",
//     "View financial reports",
//     "Basic activity logging",
//     "Delete records",
//   ];

//   return (
//     <PageLayout>
//       <div className="min-h-screen p-6 bg-[#F9FBF7]">
//         <div className="shadow-sm p-8">
//           {/* Header */}
//           <h2 className="text-2xl font-semibold text-[#1A1A1A] mb-1">
//             Manage farm team
//           </h2>
//           <p className="text-sm text-gray-600 mb-6">
//             Add a new member to your team
//           </p>

//           {/* Tabs */}
//           <div className="flex mb-8 bg-[#F6F8F4] rounded-lg p-1 w-fit">
//             <button
//               onClick={() => setStep(1)}
//               className={`px-6 py-2 text-sm font-medium rounded-md transition ${
//                 step === 1
//                   ? "bg-[#CADFB9] text-[#1A1A1A]"
//                   : "text-gray-600 hover:text-[#1A1A1A]"
//               }`}
//             >
//               Personal Details
//             </button>
//             <button
//               onClick={() => setStep(2)}
//               className={`px-6 py-2 text-sm font-medium rounded-md transition ${
//                 step === 2
//                   ? "bg-[#CADFB9] text-[#1A1A1A]"
//                   : "text-gray-600 hover:text-[#1A1A1A]"
//               }`}
//             >
//               Role and permissions
//             </button>
//           </div>

//           {/* Step 1 — Personal Details */}
//             {step === 1 && (
//                 <div className="animate-fadeIn bg-white rounded-xl p-6">
//                     {/* Profile Photo Section */}
//                     <div className="flex flex-col lg:flex-row items-start justify-between gap-8 mb-8">
//                     {/* Left - Upload Text */}
//                     <div className="flex-1">
//                         <h3 className="text-sm font-semibold text-[#1A1A1A] mb-1">
//                         Profile photo
//                         </h3>
//                         <p className="text-xs text-gray-500 mb-4">
//                         This image will be displayed on their profile
//                         </p>

//                         {/* Upload Button */}
//                         <button
//                         type="button"
//                         className="w-52 bg-[#F1F1F1] text-[#1A1A1A] text-sm font-medium py-2 rounded-md border border-gray-200 mb-2"
//                         >
//                         Click to upload photo
//                         </button>

//                         <p className="text-xs text-red-500">
//                         Supported file: PNG or JPG (max. 5MB)
//                         </p>
//                     </div>

//                     {/* Right - Upload Circle */}
//                     <div className="flex-1 flex flex-col items-center justify-center">
//                         <div className="w-36 h-36 rounded-full bg-[#F1F1F1] flex flex-col items-center justify-center border border-gray-200">
//                         <div className="bg-[#F1F1F1] rounded-full p-3 mb-1">
//                             <Upload className="text-gray-400" size={28} />
//                         </div>
//                         <p className="text-xs text-gray-500">or drag and drop</p>
//                         </div>              
//                     </div>
//                     </div>

//                     {/* Divider */}
//                     <div className="border-t border-[#F1F1F1] my-8"></div>

//                     {/* Personal Information Section */}
//                     <div className="flex flex-col lg:flex-row gap-8">
//                     {/* Left Info Text */}
//                     <div className="flex-1">
//                         <h3 className="text-sm font-semibold text-[#1A1A1A] mb-1">
//                         Personal information
//                         </h3>
//                         <p className="text-xs text-gray-500">
//                         Update team member’s personal details here.
//                         </p>
//                     </div>

//                     {/* Right Form Fields */}
//                     <div className="flex-1 space-y-4">
//                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                         <OnboardInput
//                             label="First name"
//                             placeholder="placeholder"
//                             name="firstName"
//                             value={form.firstName}
//                             change={handleChange}
//                         />
//                         <OnboardInput
//                             label="Last name"
//                             placeholder="placeholder"
//                             name="lastName"
//                             value={form.lastName}
//                             change={handleChange}
//                         />
//                         </div>

//                         <OnboardInput
//                         label="Email address"
//                         placeholder="placeholder@email.com"
//                         name="email"
//                         value={form.email}
//                         change={handleChange}
//                         />

//                         <OnboardInput
//                         label="Phone number"
//                         placeholder="XXXX XXX XXXX"
//                         name="phone"
//                         value={form.phone}
//                         change={handleChange}
//                         />

//                         <OnboardInput
//                         label="Temporary password"
//                         placeholder="********"
//                         name="password"
//                         type="password"
//                         value={form.password}
//                         change={handleChange}
//                         />

//                         <OnboardInput
//                         label="Confirm password"
//                         placeholder="********"
//                         name="confirmPassword"
//                         type="password"
//                         value={form.confirmPassword}
//                         change={handleChange}
//                         />

//                         <p className="text-xs text-red-500 mt-3">
//                         Your team member will receive their login details to their
//                         provided phone number or email, along with instructions to
//                         download the AgriTech Africa mobile app.
//                         </p>

//                         <div className="flex justify-end gap-3 mt-8">
//                         <OnboardButton
//                             text="Cancel"
//                             className="bg-white border border-gray-300 text-gray-700"
//                         />
//                         <OnboardButton
//                             text="Next"
//                             className="bg-[#CADFB9] hover:bg-[#B4D39A]"
//                             click={() => setStep(2)}
//                         />
//                         </div>
//                     </div>
//                     </div>
//                 </div>
//             )}


//           {/* Step 2 — Role & Permissions */}
//           {step === 2 && (
//             <div className="flex flex-col lg:flex-row gap-12 animate-fadeIn">
//               <div className="flex-1">
//                 <p className="text-sm font-semibold mb-1">
//                   Assign role and access level
//                 </p>
//                 <p className="text-xs text-gray-500 mb-6">
//                   Define what your team member can see and do within your farm's
//                   records.
//                 </p>
//               </div>

//               <div className="flex-1">
//                 <label className="text-sm font-medium text-[#1A1A1A]">
//                   Role assignment
//                 </label>
//                 <select
//                   value={form.role}
//                   onChange={(e) =>
//                     setForm({ ...form, role: e.target.value })
//                   }
//                   className="w-full bg-[#F1F1F1] rounded-md p-4 mt-2 mb-4 text-sm outline-none"
//                 >
//                   <option value="">Select role</option>
//                   <option value="Manager">Farm Keeper</option>
//                   <option value="Worker">Field data collector(co-worker)</option>
//                 </select>

//                 <p className="text-sm font-medium text-[#1A1A1A] mb-3">
//                   Grant access
//                 </p>
//                 <div className="space-y-3">
//                   {permissions.map((perm, idx) => (
//                     <label
//                       key={idx}
//                       className="flex items-center gap-3 text-sm text-[#1A1A1A]"
//                     >
//                       <input
//                         type="checkbox"
//                         checked={form.permissions.includes(perm)}
//                         onChange={() => handleCheckbox(perm)}
//                         className="accent-[#7BAF50]"
//                       />
//                       {perm}
//                     </label>
//                   ))}
//                 </div>

//                 <div className="flex justify-end gap-3 mt-8">
//                   <OnboardButton
//                     text="Cancel"
//                     className="bg-white border border-gray-300 text-gray-700"
//                     click={() => setStep(1)}
//                   />
//                   <OnboardButton
//                     text="Assign Role"
//                     className="bg-[#CADFB9] hover:bg-[#B4D39A]"
//                     type="submit"
//                   />
//                 </div>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     </PageLayout>
//   );
// };

// export default ManageFarmTeam;