import api from "../../../services/api";

export const OrderService = {
  getOrderData: async ({ status, page = 1, limit = 10 } = {}) => {
    try {
      const query = new URLSearchParams();
      if (status) query.append("status", status);
      query.append("page", page);
      query.append("limit", limit);

      const response = await api.get(
        `enduser/order_tracking/?${query.toString()}`
      );
      return response;
    } catch (error) {
      console.error(
        "Error in getOrderData:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  getOrderById: async (id) => {
    try {
      const response = await api.get(`enduser/order_tracking/${id}`);
      return response;
    } catch (error) {
      console.error(
        "Error in getOrderById:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  createOrderTracking: async (payload) => {
    try {
      const response = await api.post("enduser/order_tracking", payload);
      return response;
    } catch (error) {
      console.error(
        "Error in createOrderTracking:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  updateOrderTracking: async (id, payload) => {
    try {
      const response = await api.put(`enduser/order_tracking/${id}`, payload);
      return response;
    } catch (error) {
      console.error(
        "Error in updateOrderTracking:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  deleteOrderTracking: async (id) => {
    try {
      const response = await api.delete(`enduser/order_tracking/${id}`);
      return response;
    } catch (error) {
      console.error(
        "Error in deleteOrderTracking:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  bulkDeleteOrderTracking: async (ids) => {
    try {
      const response = await api.delete("enduser/order_tracking", {
        data: { ids },
      });
      return response;
    } catch (error) {
      console.error(
        "Error in bulkDeleteOrderTracking:",
        error.response?.data || error.message
      );
      throw error;
    }
  },
};
