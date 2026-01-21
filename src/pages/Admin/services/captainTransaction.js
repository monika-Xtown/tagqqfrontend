import api from "../../../services/api";

export const CaptainTransactionService = {
  // Get all transactions with optional filters
  getAllTransactions: async ({ page = 1, limit = 10, exportType , is_master = false} = {}) => {
    try {
      const isPDF = exportType === "pdf";

      const response = await api.get("/captain/captaintransaction", {
        params: {
          page,
          limit,
          export: isPDF ? "pdf" : undefined, 
          is_master,
        },
        responseType: isPDF ? "blob" : "json", 
      });

      return response;
    } catch (error) {
      console.error("Error fetching all transactions:", error);
      throw error;
    }
  },

  // Get transaction by ID
  getTransactionById: async (id) => {
    try {
      const response = await api.get(`/captain/captaintransaction/${id}`);
      return response;
    } catch (error) {
      console.error("Error fetching transaction by ID:", error);
      throw error;
    }
  },

  // Create a new transaction
  createTransactions: async (payload) => {
    try {
      const response = await api.post("/captain/captaintransaction", payload);
      return response;
    } catch (error) {
      console.error("Error creating transaction:", error);
      throw error;
    }
  },

  // Update a transaction by ID
  updateTransactions: async (id, payload) => {
    try {
      const response = await api.put(
        `/captain/captaintransaction/${id}`,
        payload
      );
      return response;
    } catch (error) {
      console.error("Error updating transaction:", error);
      throw error;
    }
  },

  // Delete a transaction by ID
  deleteTransactions: async (id) => {
    try {
      const response = await api.delete(`/captain/captaintransaction/${id}`);
      return response;
    } catch (error) {
      console.error("Error deleting transaction:", error);
      throw error;
    }
  },

  // Restore all deleted transactions
  restoreTransactions: async () => {
    try {
      const response = await api.put("/captain/captaintransaction/restore");
      return response;
    } catch (error) {
      console.error("Error restoring transactions:", error);
      throw error;
    }
  },

  // Restore a transaction by ID
  restoreTransactionById: async (id) => {
    try {
      const response = await api.put(
        `/captain/captaintransaction/restore/${id}`
      );
      return response;
    } catch (error) {
      console.error("Error restoring transaction by ID:", error);
      throw error;
    }
  },

  bulkTransaction: async () => {
    try {
      const response = await api.post("/captain/captaintransaction");
      return response;
    } catch (error) {
      console.error("Error of an Bulk upload", error);
      throw error;
    }
  },
};
