import api from "./api";

export const orderTrackingService = {
  createOrderTracking: async (payload) => {
    try {
      const response = await api.post("/enduser/order_tracking", payload);
      return response;
    } catch (error) {
      console.error(
        "❌ Error in createOrderTracking:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  getOrderTrackings: async (params = {}) => {
    try {
      const response = await api.get("/enduser/order_tracking", { params });
      return response;
    } catch (error) {
      console.error(
        "❌ Error in getOrderTrackings:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  getOrderTrackingById: async (id) => {
    try {
      const response = await api.get(`/enduser/order_tracking/${id}`);
      return response;
    } catch (error) {
      console.error(
        "❌ Error in getOrderTrackingById:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  updateOrderTracking: async (id, payload) => {
    try {
      const response = await api.put(`/enduser/order_tracking/${id}`, payload);
      return response;
    } catch (error) {
      console.error(
        "❌ Error in updateOrderTracking:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  deleteOrderTracking: async (id) => {
    try {
      const response = await api.delete(`/enduser/order_tracking/${id}`);
      return response;
    } catch (error) {
      console.error(
        "❌ Error in deleteOrderTracking:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  deleteOrderTrackingsBulk: async (ids) => {
    try {
      const response = await api.delete("/enduser/order_tracking", {
        data: { ids },
      });
      return response;
    } catch (error) {
      console.error(
        "❌ Error in deleteOrderTrackingsBulk:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  restoreOrderTracking: async (id) => {
    try {
      const response = await api.patch(`/enduser/order_tracking/${id}/restore`);
      return response;
    } catch (error) {
      console.error(
        "❌ Error in restoreOrderTracking:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  restoreOrderTrackingsBulk: async (ids) => {
    try {
      const response = await api.patch("/enduser/order_tracking/restore", {
        ids,
      });
      return response;
    } catch (error) {
      console.error(
        "❌ Error in restoreOrderTrackingsBulk:",
        error.response?.data || error.message
      );
      throw error;
    }
  },
};

