import api from "../../../services/api";

export const dashboardService = {
  getDashboardData: async () => {
    try {
      const response = await api.get("/admin/dashboard");
      return response.data;
    } catch (error) {
      console.error("Error in dashboardService:", error.message);
      return {
        success: false,
        totalUsers: 0,
        totalPartner: 0,
        totalPublicurl: 0,
        enduserofPartner: 0,
        enduserwithoutPartner: 0,
        qrcreateNotuse: 0,
        qractiveusers: 0,
        weeklyEndUsers: 0,
        monthlyEndUsers: 0,
      };
    }
  },
  getPartnerCount: async (params) => {
    try {
      const response = await api.get("/useragent/partner/types", params);
      return response.data;
    } catch (error) {
      console.error("Error in getPartnerCount:", error.message);
      throw error;
    }
  },

  getPayementCount: async () => {
    try {
      const response = await api.get("/admin/summary");
      return response;
    } catch (error) {
      console.error("Error of an Getting Count", error);
      throw error;
    }
  },


  searchDashboard: async (query) => {
    try {
      const response = await api.get("/admin/dashboard/search", {
        params: { query },
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }, // example
      });
      return response.data;
    } catch (error) {
      console.error("Error in searchDashboard:", error);
      return { data: [] }; // always return array-like structure
    }
  },


  // ────── CREATE AMBULANCE ──────
  createAmbulance: async (payload) => {
    try {
      const response = await api.post("/ambulances", payload, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      return response.data;
    } catch (error) {
      console.error("Error in createAmbulance:", error);
      throw error;
    }
  },

  // ────── QR: Partner Types ──────
  getPartnerTypes: async () => {
    try {
      const response = await api.get("/partners/types", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      return response.data;
    } catch (error) {
      console.error("Error in getPartnerTypes:", error);
      return [];
    }
  },

  // ────── QR: Partners by Type ──────
  getPartnersByType: async (type) => {
    try {
      const response = await api.get(`/partners?type=${type}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      return response.data;
    } catch (error) {
      console.error("Error in getPartnersByType:", error);
      return [];
    }
  },

  // ────── QR: Agents by Partner ──────
  getAgentsByPartner: async (partnerId) => {
    try {
      const response = await api.get(`/agents?partnerId=${partnerId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      return response.data;
    } catch (error) {
      console.error("Error in getAgentsByPartner:", error);
      return [];
    }
  },

  // ────── QR: Generate Batch ──────
  generateQRBatch: async (payload) => {
    try {
      const response = await api.post("/qr/batch", payload, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      return response.data;
    } catch (error) {
      console.error("Error in generateQRBatch:", error);
      throw error;
    }
  },
};




