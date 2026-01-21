import api from "../../../services/api";

export const bloodService = {
  getAllblooddonor: async (params = {}) => {
    try {
      const { data } = await api.get("/blooddonor", { params });
      console.log("Get all blood donors response:", data); // Debug
      return data;
    } catch (error) {
      console.error(
        "Error fetching blood donors:",
        error.response?.data || error
      );
      throw error;
    }
  },

  getByIdblooddonor: async (id) => {
    try {
      const { data } = await api.get(`/blooddonor/${id}`);
      console.log(`Get blood donor ${id} response:`, data);
      return data;
    } catch (error) {
      console.error(
        `Error fetching blood donor ${id}:`,
        error.response?.data || error
      );
      throw error;
    }
  },

  createblooddonor: async (payload) => {
    try {
      const { data } = await api.post("/blooddonor", payload);
      console.log("Create blood donor response:", data); // Debug
      return data;
    } catch (error) {
      console.error(
        "Error creating blood donor:",
        error.response?.data || error
      );
      throw error;
    }
  },

  updateblooddonor: async (id, payload) => {
    try {
      const { data } = await api.put(`/blooddonor/${id}`, payload);
      console.log(`Update blood donor ${id} response:`, data); // Debug
      return data;
    } catch (error) {
      console.error(
        `Error updating blood donor ${id}:`,
        error.response?.data || error
      );
      throw error;
    }
  },

  deleteblooddonor: async (id) => {
    try {
      const { data } = await api.delete(`/blooddonor/${id}`);
      console.log(`Delete blood donor ${id} response:`, data);
      return data;
    } catch (error) {
      console.error(
        `Error deleting blood donor ${id}:`,
        error.response?.data || error
      );
      throw error;
    }
  },

  getAllCountries: async (params = {}) => {
    try {
      const { data } = await api.get("/address/country/", { params });
      console.log("Get all countries response:", data); 
      return data;
    } catch (error) {
      console.error("Error fetching countries:", error.response?.data || error);
      throw error;
    }
  },

  getAllStates: async (params = {}) => {
    try {
      const { data } = await api.get("/address/state/", { params });
      console.log("Get all states response:", data); 
      return data;
    } catch (error) {
      console.error("Error fetching states:", error.response?.data || error);
      throw error;
    }
  },

  getdistrict: async (params = {}) => {
    try {
      const { data } = await api.get("/address/district/", { params });
      console.log("Get districts response:", data);
      return data;
    } catch (error) {
      console.error("Error fetching districts:", error.response?.data || error);
      throw error;
    }
  },

  restoreBloodDonor: async (id) => {
    try {
      const { data } = await api.patch(`/blooddonor/restore/${id}`);
      console.log(`Restore blood donor ${id} response:`, data);
      return data;
    } catch (error) {
      console.error(
        `Error restoring blood donor ${id}:`,
        error.response?.data || error
      );
      throw error;
    }
  },

  bulkUploadBloodDonor: async (formData) => {
    try {
      const { data } = await api.post(
        "/blooddonor/bulk-upload-excel",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      console.log("Bulk upload blood donor response:", data); 
      return data;
    } catch (error) {
      console.error(
        "Error bulk upload blood donor:",
        error.response?.data || error
      );
      throw error;
    }
  },
};

export const bloodGroupService = {
  getAllBloodGroups: async (params = {}) => {
    try {
      const { data } = await api.get("/bloodgroup/blood-groups", { params });
      console.log("Get all blood groups response:", data);
      return data;
    } catch (error) {
      console.error(
        "Error fetching blood groups:",
        error.response?.data || error
      );
      throw error;
    }
  },

  createBloodGroup: async (payload) => {
    try {
      const { data } = await api.post("/bloodgroup/blood-groups", payload);
      console.log("Create blood group response:", data); 
      return data;
    } catch (error) {
      console.error(
        "Error creating blood group:",
        error.response?.data || error
      );
      throw error;
    }
  },

  updateBloodGroup: async (id, payload) => {
    try {
      const { data } = await api.put(`/bloodgroup/blood-groups/${id}`, payload);
      console.log(`Update blood group ${id} response:`, data);
      return data;
    } catch (error) {
      console.error(
        `Error updating blood group ${id}:`,
        error.response?.data || error
      );
      throw error;
    }
  },

  deleteBloodGroup: async (id) => {
    try {
      const { data } = await api.delete(`/bloodgroup/blood-groups/${id}`);
      console.log(`Delete blood group ${id} response:`, data); 
      return data;
    } catch (error) {
      console.error(
        `Error deleting blood group ${id}:`,
        error.response?.data || error
      );
      throw error;
    }
  },
  restoreBloodGroup: async (id) => {
    try {
      const { data } = await api.patch(
        `/bloodgroup/blood-groups/restore/${id}`
      );
      console.log(`Restore blood group ${id} response:`, data);
      return data;
    } catch (error) {
      console.error(
        `Error restoring blood group ${id}:`,
        error.response?.data || error
      );
      throw error;
    }
  },
};
