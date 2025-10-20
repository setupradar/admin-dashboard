import axios from "axios";


export const BASE_URL = import.meta.env.VITE_BASE_URL;

const axiosInstance = axios.create({
  // timeout: 10000,
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("v112d")}`,
  },
});

export const getRequest = async (
  url: string,
  params = {},
  setTime?: (e: boolean) => void
) => {
  try {
    const response = await axiosInstance.get(url, { params });
    return response.data;
  } catch (error: any) {
    if (error.response.data.error === "Unauthorized") {
      window.location.replace("/SignIn");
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
    const response = await axiosInstance.delete(url, { params });
    return response.data;
  } catch (error: any) {
    if (error.response.data.error === "Unauthorized") {
      window.location.replace("/auth/login");
    }
    throw error;
  }
};

export const postRequest = async (url: string, data: any) => {
  try {
    const response = await axiosInstance.post(url, data);
    return response.data;
  } catch (error: any) {
    if (error.response.data.error === "Unauthorized") {
      window.location.replace("/auth/login");
    }
    throw error;
  }
};

export const putRequest = async (url: string, data: any) => {
  try {
    const response = await axiosInstance.put(url, data);
    return response.data;
  } catch (error: any) {
    if (error.response.data.error === "Unauthorized") {
      window.location.replace("/auth/login");
    }
    throw error;
  }
};

export const patchRequest = async (url: string, data: any) => {
  try {
    const response = await axiosInstance.patch(url, data);
    return response.data;
  } catch (error: any) {
    if (error.response.data.error === "Unauthorized") {
      window.location.replace("/auth/login");
    }
    throw error;
  }
};

