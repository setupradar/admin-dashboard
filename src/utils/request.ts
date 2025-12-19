import axios from "axios";

export const BASE_URL = import.meta.env.VITE_BASE_URL;

// Create base instance without headers (will be configured dynamically)
const createAxiosInstance = () => {
  const token = localStorage.getItem("v112d");
  
  return axios.create({
    baseURL: BASE_URL,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
  });
};

// Create multipart instance
const createMultipartInstance = () => {
  const token = localStorage.getItem("v112d");
  
  return axios.create({
    baseURL: BASE_URL,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
    },
  });
};


const handleUnauthorized = async (errorMessage = "Session expired") => {
  // console.error("Unauthorized access:", errorMessage);
  await new Promise(resolve => setTimeout(resolve, 3000));
  localStorage.removeItem("v112d");
  window.location.replace("/");
};

export const getRequest = async (
  url: string,
  params = {},
  setTime?: (e: boolean) => void
) => {
  try {
    const instance = createAxiosInstance();
    const response = await instance.get(url, { params });
    return response.data;
  } catch (error: any) {
    // console.error("Get request error:", error);
    if (error.response?.data?.error === "Unauthorized") {
      await handleUnauthorized(error.response.data.message || "Session expired");
    }
  
    if (axios.isCancel(error)) {
      console.log("Canceled due to timeout");
      setTime?.(true);
    }
    throw error;
  }
};

export const delRequest = async (url: string, params = {}) => {
  try {
    const instance = createAxiosInstance();
    const response = await instance.delete(url, { params });
    return response.data;
  } catch (error: any) {
    if (error.response?.data?.error === "Unauthorized") {
      await handleUnauthorized(error.response.data.message || "Session expired");
    }
    throw error;
  }
};

export const postRequest = async (url: string, data: any) => {
  try {
    const instance = createAxiosInstance();
    const response = await instance.post(url, data);
    return response.data;
  } catch (error: any) {
    // console.error("Post request error:", error);
    if (error.response?.data?.error === "Unauthorized") {
      await handleUnauthorized(error.response.data.message || "Session expired");
    }
    throw error;
  }
};

export const putRequest = async (url: string, data: any) => {
  try {
    const instance = createAxiosInstance();
    const response = await instance.put(url, data);
    return response.data;
  } catch (error: any) {
    if (error.response?.data?.error === "Unauthorized") {
      await handleUnauthorized(error.response.data.message || "Session expired");
    }
    throw error;
  }
};

export const patchRequest = async (url: string, data: any) => {
  try {
    const instance = createAxiosInstance();
    const response = await instance.patch(url, data);
    return response.data;
  } catch (error: any) {
    if (error.response?.data?.error === "Unauthorized") {
      await handleUnauthorized(error.response.data.message || "Session expired");
    }
    throw error;
  }
};

export const postMultipartRequest = async (url: string, formData: FormData) => {
  try {
    const instance = createMultipartInstance();
    const response = await instance.post(url, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error: any) {
    if (error.response?.data?.error === "Unauthorized") {
      await handleUnauthorized(error.response.data.message || "Session expired");
    }
    throw error;
  }
};




// import axios from "axios";


// export const BASE_URL = import.meta.env.VITE_BASE_URL;

// const axiosInstance = axios.create({
//   // timeout: 10000,
//   baseURL: BASE_URL,
//   headers: {
//     "Content-Type": "application/json",
//     Authorization: `Bearer ${localStorage.getItem("v112d")}`,
//   },
// });

// const axiosMultipartInstance = axios.create({
//   baseURL: BASE_URL,
//   headers: {
//     Authorization: `Bearer ${localStorage.getItem("v112d")}`,
//   },
// });

// export const getRequest = async (
//   url: string,
//   params = {},
//   setTime?: (e: boolean) => void
// ) => {
//   try {
//     const response = await axiosInstance.get(url, { params });
//     return response.data;
//   } catch (error: any) {
//     if (error.response.data.error === "Unauthorized") {
//       window.location.replace("/");
//     }
//     if (axios.isCancel(error)) {
//       console.log("Canceled due to timeout");
//       setTime?.(true);
//     }
//     throw error;
//   }
// };

// export const delRequest = async (url: string, params = {}) => {
//   try {
//     const response = await axiosInstance.delete(url, { params });
//     return response.data;
//   } catch (error: any) {
//     if (error.response.data.error === "Unauthorized") {
//       window.location.replace("/");
//     }
//     throw error;
//   }
// };

// export const postRequest = async (url: string, data: any) => {
//   try {
//     const response = await axiosInstance.post(url, data);
//     return response.data;
//   } catch (error: any) {
//     if (error.response.data.error === "Unauthorized") {

//       window.location.replace("/");
//     }
//     throw error;
//   }
// };

// export const putRequest = async (url: string, data: any) => {
//   try {
//     const response = await axiosInstance.put(url, data);
//     return response.data;
//   } catch (error: any) {
//     if (error.response.data.error === "Unauthorized") {
//       window.location.replace("/");
//     }
//     throw error;
//   }
// };

// export const patchRequest = async (url: string, data: any) => {
//   try {
//     const response = await axiosInstance.patch(url, data);
//     return response.data;
//   } catch (error: any) {
//     if (error.response.data.error === "Unauthorized") {
//       window.location.replace("/");
//     }
//     throw error;
//   }
// };


// export const postMultipartRequest = async (url: string, formData: FormData) => {
//   try {
//     const response = await axiosMultipartInstance.post(url, formData, {
//       headers: {
//         "Content-Type": "multipart/form-data",
//       },
//     });
//     return response.data;
//   } catch (error: any) {
//     if (error.response?.data?.error === "Unauthorized") {
//       window.location.replace("/");
//     }
//     throw error;
//   }
// };


// export const multipartRequest = async (
//   method: "post" | "put" | "patch",
//   url: string,
//   formData: FormData
// ) => {
//   try {
//     const response = await axiosMultipartInstance({
//       method,
//       url,
//       data: formData,
//       headers: {
//         "Content-Type": "multipart/form-data",
//       },
//     });
//     return response.data;
//   } catch (error: any) {
//     if (error.response?.data?.error === "Unauthorized") {
//       window.location.replace("/");
//     }
//     throw error;
//   }
// };

