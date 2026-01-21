import api from "../../../services/api";

export const EndUserReorder = {
  getAllReorders: async (page = 1, limit = 10) => {
    try {
      const res = await api.get(`/enduser/public-url/reorder`, {
        params: { page, limit },
      });

      const items = res.data?.data?.data || [];
      const meta = res.data?.data?.meta || {};
      const total = meta.total ?? 0;

      return { data: items, total };
    } catch (error) {
      console.error(error);
      throw error;
    }
  },

  getReorderById: async (id) => {
    try {
      const res = await api.get(`/enduser/public-url/reorder/${id}`);
      return res.data;
    } catch (error) {
      console.error(`Error fetching reorder ${id}:`, error);
      throw error;
    }
  },
  deleteReorder: async (id) => {
    console.log("🟣 API deleteReorder called with id:", id);
    const res = await api.delete(`/enduser/public-url/reorder/${id}`);
    return res.data;
  },
};
