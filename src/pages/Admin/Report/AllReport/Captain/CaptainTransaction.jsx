import { useEffect, useState, useMemo } from "react";
import { Table, Input, message, Tag, Spin } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { CaptainTransactionService } from "../../../services/captainTransaction";

const CaptainTransaction = () => {
  const [allTransactions, setAllTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchingMore, setFetchingMore] = useState(false);
  const [statusFilter, setStatusFilter] = useState(null);
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [messageApi, contextHolder] = message.useMessage();

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      const collected = [];
      let page = 1;
      const limit = 100;
      let hasMore = true;

      try {
        while (hasMore) {
          setFetchingMore(true);
          const res = await CaptainTransactionService.getAllTransactions({
            page,
            limit,
          });

          const data = res?.data?.data?.data || [];
          const total = res?.data?.data?.total || 0;

          collected.push(...data);

          if (data.length < limit || collected.length >= total) {
            hasMore = false;
          } else {
            page++;
          }
        }

        setAllTransactions(collected);
        messageApi.success(`Loaded ${collected.length} transactions`);
      } catch (err) {
        console.error("Fetch error:", err);
        messageApi.error("Failed to load transactions");
      } finally {
        setLoading(false);
        setFetchingMore(false);
      }
    };

    fetchAll();
  }, []);

  /* --------------------------------------------------------------
     2. SMART OVERALL SEARCH
        • First letter → startsWith (e.g. "n" → nanz, naveen)
        • 2+ letters → includes (e.g. "na" → nanz, naveen, banana)
        • Other fields → includes
     -------------------------------------------------------------- */
  const filteredData = useMemo(() => {
    let result = allTransactions;

    if (search.trim()) {
      const term = search.trim();
      const lowerTerm = term.toLowerCase();
      const isSingleLetter = term.length === 1;

      result = result.filter((t) => {
        const name = (t.captain?.name || "").toLowerCase();
        const phone = (t.captain?.phone || "").toLowerCase();
        const points = String(t.points || "").toLowerCase();
        const amount = String(t.amount || "").toLowerCase();

        // NAME: startsWith for single letter, includes for longer
        const nameMatch = isSingleLetter
          ? name.startsWith(lowerTerm)
          : name.includes(lowerTerm);

        // OTHER FIELDS: always includes
        const otherMatch =
          phone.includes(lowerTerm) ||
          points.includes(lowerTerm) ||
          amount.includes(lowerTerm);

        return nameMatch || otherMatch;
      });
    }

    // STATUS FILTER
    if (statusFilter) {
      result = result.filter((t) => t.status === statusFilter);
    }

    return result;
  }, [allTransactions, search, statusFilter]);

  /* --------------------------------------------------------------
     3. CLIENT-SIDE PAGINATION
     -------------------------------------------------------------- */
  const paginatedData = useMemo(() => {
    const start = (pagination.current - 1) * pagination.pageSize;
    const end = start + pagination.pageSize;
    return filteredData.slice(start, end);
  }, [filteredData, pagination.current, pagination.pageSize]);

  useEffect(() => {
    setPagination((p) => ({
      ...p,
      current: 1,
      total: filteredData.length,
    }));
  }, [filteredData.length]);

  const handleTableChange = (pag, filters) => {
    setStatusFilter(filters.status?.[0] || null);
    setPagination({
      current: pag.current,
      pageSize: pag.pageSize,
      total: filteredData.length,
    });
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPagination((p) => ({ ...p, current: 1 }));
  };

  const columns = [
    {
      title: "S.No",
      key: "sno",
      align: "center",
      width: 70,
      render: (_, __, idx) =>
        (pagination.current - 1) * pagination.pageSize + idx + 1,
    },
    {
      title: "Captain_ID",
      key: "captainId",
      align: "center",
      render: (_, __, idx) =>
        `CAPTAGQQ-${idx + 1 + (pagination.current - 1) * pagination.pageSize}`,
    },
    {
      title: "Captain Name",
      dataIndex: ["captain", "name"],
    },
    { title: "Phone No", dataIndex: ["captain", "phone"] },
    { title: "Points", dataIndex: "points", align: "center" },
    {
      title: "Amount",
      render: (r) => `₹${r.amount ?? 0}`,
      align: "center",
    },
    {
      title: "Status",
      dataIndex: "status",
      align: "center",
      filters: [
        { text: "Not Yet Redeemed", value: "not_yet_redeemed" },
        { text: "Redeemed", value: "redeemed" },
        { text: "Expired", value: "expired" },
      ],
      filteredValue: statusFilter ? [statusFilter] : null,
      render: (status) => {
        const map = {
          not_yet_redeemed: { color: "orange", label: "Not Yet Redeemed" },
          redeemed: { color: "green", label: "Redeemed" },
          expired: { color: "red", label: "Expired" },
        };
        const { color, label } = map[status] || {
          color: "default",
          label: status,
        };
        return <Tag color={color}>{label}</Tag>;
      },
    },
  ];

  /* --------------------------------------------------------------
     6. RENDER
     -------------------------------------------------------------- */
  return (
    <div className="p-2 bg-gray-100 min-h-screen">
      {contextHolder}

      <div className="mb-4">
        <Input
          placeholder="Search by name, phone, points, amount..."
          prefix={<SearchOutlined />}
          value={search}
          onChange={handleSearch}
          allowClear
          disabled={loading}
          style={{ width: 300, borderRadius: 8 }}
        />
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Spin size="large" tip="Loading all transactions..." />
        </div>
      ) : (
        <Table
          columns={columns}
          dataSource={paginatedData}
          rowKey="id"
          loading={fetchingMore}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "30", "50", "100"],
            showTotal: (total, range) =>
              `Showing ${range[0]}–${range[1]} of ${total} (Total: ${allTransactions.length})`,
          }}
          onChange={handleTableChange}
        />
      )}
    </div>
  );
};

export default CaptainTransaction;
