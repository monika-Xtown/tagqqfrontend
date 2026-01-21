import api from "../../../services/api";

export const partnerServices = {
  createPartner: async (payload) => {
    try {
      const response = await api.post("/useragent/partner", payload);
      return response;
    } catch (error) {
      console.error(
        " Error in createPartner:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  listPartners: async (params = {}, config = {}) => {
    try {
      const isPDF = params?.export === "pdf";
      const response = await api.get("/useragent/partner", {
        params,
        responseType: isPDF ? "blob" : "json",
        ...config,
      });

      // ✅ Log full response to console
      console.log("API Response:", response);
      console.log("Response data:", response.data);

      return response;
    } catch (error) {
      console.error(
        "Error in listPartners:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  createPartnerUser: async (payload) => {
    try {
      const response = await api.post("/useragent/useragent/register", payload);
      return response;
    } catch (error) {
      console.error(
        " Error in createPartner:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  listAgent: async (params = {}) => {
    try {
      const response = await api.get("/useragent/useragent", { params });
      return response;
    } catch (error) {
      console.error(
        " Error in listPartners:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  getPartnerById: async (id, options = {}) => {
    try {
      const response = await api.get(`/useragent/partner/${id}`, {
        params: options,
      });
      return response;
    } catch (error) {
      console.error(
        " Error in getPartnerById:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  updatePartner: async (id, payload) => {
    try {
      const response = await api.put(`/useragent/partner/${id}`, payload);
      return response;
    } catch (error) {
      console.error(
        " Error in updatePartner:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  deletePartner: async (id, options = {}) => {
    try {
      const response = await api.delete(`/useragent/partner/${id}`, {
        params: options,
      });
      return response;
    } catch (error) {
      console.error(
        " Error in deletePartner:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  restorePartnerById: async (id) => {
    try {
      const response = await api.patch(`/user-agent/partner/${id}/restore`);
      return response;
    } catch (error) {
      console.error(
        " Error in restorePartnerById:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  bulkRestorePartners: async () => {
    try {
      const response = await api.patch("/useragent/partner/restore");
      return response;
    } catch (error) {
      console.error(
        " Error in bulkRestorePartners:",
        error.response?.data || error.message
      );
      throw error;
    }
  },
};

export default partnerServices;
