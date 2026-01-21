import api from "../../../services/api";

export const PartnerService = {
  showroomDUsersRegister: async (payload) => {
    try {
      const response = await api.post("/useragent/useragent/register", payload);
      return response;
    } catch (error) {
      console.error(
        " Error in Users Register:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  CreateorderQr: async (payload) => {
    try {
      const response = await api.post("/useragent/orders", payload);
      return response;
    } catch (error) {
      console.error(
        "Error in Qr Order:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  getOrderQrnot: async ({
    page = 1,
    pageSize = 10,
    search,
    order = "desc",
    status,
    view = false,
    is_master = false,
    exportType = null,
  } = {}) => {
    try {
      const params = {
        page,
        pageSize,
        search,
        status,
        view,
        is_master,
      };

      if (order) params.order = order;
      if (exportType) params.export = exportType;

      const response = await api.get("/useragent/orders", {
        params,
        responseType: exportType === "pdf" ? "blob" : "json",
      });

      return response;
    } catch (error) {
      console.error(
        "Error in getOrderQr:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  getOrderQr: async (
    page = 1,
    pageSize = 10,
    search = "",
    order = "desc",
    status,
    view,
    is_master = false,
    exportType = null,
    foradmin = false,
    foruseragent = false
  ) => {
    try {
      const response = await api.get("/useragent/orders", {
        params: {
          page,
          pageSize,
          search,
          order,
          status,
          view,
          is_master,
          export: exportType,
          foradmin,
          foruseragent,
        },
        responseType: exportType === "pdf" ? "blob" : "json",
      });
      return response;
    } catch (error) {
      console.error(
        "Error in getOrderQr:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  // AdmingetOrderQr: async (
  //   page = 1,
  //   pageSize = 10,
  //   search,
  //   order = "desc",
  //   status,
  //   view,
  //   is_master = false,
  //   exportType = null,
  //   foradmin = true
  // ) => {
  //   try {
  //     const response = await api.get("/useragent/orders", {
  //       params: {
  //         page,
  //         pageSize,
  //         search,
  //         order,
  //         status,
  //         view,
  //         is_master,
  //         export: exportType,
  //         foradmin,
  //       },
  //       responseType: exportType === "pdf" ? "blob" : "json",
  //     });
  //     return response;
  //   } catch (error) {
  //     console.error(
  //       "Error in getOrderQr:",
  //       error.response?.data || error.message
  //     );
  //     throw error;
  //   }
  // },

  getOrderPurchaseQr: async (params) => {
    try {
      const response = await api.get("/useragent/orders", {
        params,
      });
      return response;
    } catch (error) {
      console.error(
        "Error in getOrderQr:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  getOrderById: async (id) => {
    try {
      const response = await api.get(`/useragent/orders/${id}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching order:", error);
      throw error;
    }
  },

  updateOrder: async (id, payload) => {
    try {
      const response = await api.put(`/useragent/orders/${id}`, payload);
      return response.data;
    } catch (error) {
      console.error("Error updating order:", error);
      throw error;
    }
  },

  deleteOrder: async (id) => {
    try {
      const response = await api.delete(`/useragent/orders/${id}`);
      return response.data;
    } catch (error) {
      console.error("Error deleting order:", error);
      throw error;
    }
  },

  restoreOrder: async (id) => {
    try {
      const response = await api.patch(`/useragent/orders/${id}/restore`);
      return response.data;
    } catch (error) {
      console.error("Error restoring order:", error);
      throw error;
    }
  },

  // endUserRegister: async (payload, id) => {
  //   try {
  //     const response = await api.post(`/emergency/${id}`, payload);
  //     return response.data;
  //   } catch (error) {
  //     console.error("Error in register User:", error);
  //     throw error;
  //   }
  // },

  getPartnerById: async (params) => {
    try {
      const response = await api.get("/useragent/partner", {
        params,
      });
      return response;
    } catch (error) {
      console.error(
        "❌ Error in getPartnerById:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  endUserRegister: async (payload, id) => {
    try {
      const response = await api.post(`/enduser/emergency/${id}`, payload);
      return response.data;
    } catch (error) {
      console.error("Error in register User:", error);
      throw error;
    }
  },
  listPublicUrls: async (params = {}) => {
    try {
      const response = await api.get("/enduser/public-url", { params });
      return response.data;
    } catch (error) {
      console.error("Error listing Public URLs:", error);
      throw error;
    }
  },

  updatePublicUrl: async (id, data) => {
    try {
      const response = await api.put(`/enduser/public-url/${id}`, data);
      return response.data;
    } catch (error) {
      console.error(`Error updating Public URL ${id}:`, error);
      throw error;
    }
  },

  deletePublicUrl: async (id, force = false) => {
    try {
      const response = await api.delete(`/enduser/public-url/${id}`, {
        params: { force },
      });
      return response.data;
    } catch (error) {
      console.error(`Error deleting Public URL ${id}:`, error);
      throw error;
    }
  },

  changePassword: async (payload) => {
    try {
      const response = await api.post(
        "/useragent/useragent/change-password",
        payload
      );
      return response.data;
    } catch (error) {
      console.error("Error deleting Public URL:", error);
      throw error;
    }
  },

  dashboard: async (params) => {
    try {
      const response = await api.get("/useragent/dashboard", { params });
      return response.data;
    } catch (error) {
      console.error("Error deleting Public URL:", error);
      throw error;
    }
  },
};
