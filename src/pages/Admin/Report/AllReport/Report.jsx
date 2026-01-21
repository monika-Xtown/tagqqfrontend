import { useState, useEffect, useCallback } from "react";
import {
  Card,
  Select,
  Table,
  Spin,
  Button,
  Input,
  Popover,
  message,
  Grid,
  DatePicker,
  Tag,
  Modal,
  Form,
} from "antd";
import { FilterOutlined, SearchOutlined } from "@ant-design/icons";
import { DownloadOutlined } from "@ant-design/icons";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { QRCode } from "antd";
import dayjs from "dayjs";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { userService } from "../../../../services/EndUserService";
import { partnerServices } from "../../services/Usermanagement";
import { publicUrlService } from "../../services/qrservice";
import { useNavigate } from "react-router-dom";
import { dashboardService } from "../../services/dashboard";

const { Option } = Select;
const { useBreakpoint } = Grid;
const { RangePicker } = DatePicker;
const COLOR_PALETTE = ["#5a43d6", "#1890ff", "#52c41a", "#fa8c16"];
const PAID_COLORS = ["#22c55e", "#ef4444"];

function ChartCard({ title, height = 260, children }) {
  return (
    <Card
      title={
        <span className="text-lg font-semibold text-gray-800">{title}</span>
      }
      className="rounded-xl shadow-md border border-gray-200 bg-white"
      styles={{ body: { height, padding: "1rem" } }}
    >
      {children}
    </Card>
  );
}

function Report() {
  const screens = useBreakpoint();
  const [messageApi, contextHolder] = message.useMessage();
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const [filters, setFilters] = useState({
    partnerType: undefined,
    partnerId: undefined,
    agentId: undefined,
    dateRange: undefined,
    status: "All",
  });
  const [partnerTypes] = useState([
    "showroom",
    "workshop",
    "ambulance",
    "delivery",
  ]);
  const [partners, setPartners] = useState([]);
  const [agents, setAgents] = useState([]);
  const [selectedFilters, setSelectedFilters] = useState({});
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    company: 0,
    endUsers: 0,
    paid: 0,
    nonPaid: 0,
    registeredToday: 0,
    active: 0,
    inactive: 0,
    activeCount: 0,
    inactiveCount: 0,
  });
  const [monthlyData, setMonthlyData] = useState([]);
  const [userPagination, setUserPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [qrPagination, setQrPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [sorter, setSorter] = useState({ field: "createdAt", order: "desc" });
  const [userSearchText, setUserSearchText] = useState("");
  const [qrSearchText, setQrSearchText] = useState("");
  const [userRows, setUserRows] = useState([]);
  const [qrRows, setQrRows] = useState([]);
  const [allUserRows, setAllUserRows] = useState([]);
  const [allQrRows, setAllQrRows] = useState([]);

  /* --------------------- PDF EXPORT --------------------- */
  const exportTableToPdf = async (type, title) => {
    let data = [];
    let columns = [];

    if (type === "users") {
      columns = ["S.No", "Name", "Email", "Mobile", "Registered On"];

      // Fetch all users without pagination
      try {
        const params = {
          partnerType: filters.partnerType,
          partnerId: filters.partnerId,
          agentId: filters.agentId,
          startDate: filters.dateRange?.[0]?.format("YYYY-MM-DD"),
          endDate: filters.dateRange?.[1]?.format("YYYY-MM-DD"),
          page: 1,
          limit: 100000, // Large limit to fetch all
          orderBy: sorter.field,
          order:
            sorter.order === "ascend"
              ? "asc"
              : sorter.order === "descend"
              ? "desc"
              : undefined,
        };
        const res = await userService.getUsers(params);
        const { users = [] } = res.data.data;
        data = users.map((u, i) => [
          i + 1,
          u.username || "-",
          u.email || "-",
          u.phone || "-",
          new Date(u.createdAt).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
        ]);
      } catch (err) {
        console.error(err);
        messageApi.error("Failed to fetch full users for PDF");
        return;
      }
    } else if (type === "qrs") {
      columns = ["S.No", "Username", "Email", "Created At"];

      try {
        const params = {
          status: filters.status === "All" ? undefined : filters.status,
          startDate: filters.dateRange?.[0]?.format("YYYY-MM-DD"),
          endDate: filters.dateRange?.[1]?.format("YYYY-MM-DD"),
          page: 1,
          limit: 100000,
          orderBy: sorter.field,
          order:
            sorter.order === "ascend"
              ? "asc"
              : sorter.order === "descend"
              ? "desc"
              : undefined,
        };
        const resp = await publicUrlService.listPublicUrls(params);
        const { data: qrList } = resp.data; // ✅ renamed
        const validQrs = qrList.filter((qr) => qr.user_id && qr.user);
        data = validQrs.map((qr, i) => [
          i + 1,
          qr.user?.username || "-",
          qr.user?.email || "-",
          dayjs(qr.createdAt).format("YYYY-MM-DD"),
        ]);
      } catch (err) {
        console.error(err);
        messageApi.error("Failed to fetch full QR codes for PDF");
        return;
      }
    }

    const doc = new jsPDF();

    // Title
    doc.setFontSize(16);
    doc.text(title, 14, 20);

    autoTable(doc, {
      head: [columns],
      body: data,
      startY: 30,
      styles: { fontSize: 10 },
      headStyles: { fillColor: [41, 128, 185] },
    });

    doc.save(`${title.replace(/\s+/g, "_")}.pdf`);
  };

  /* --------------------- FILTER HANDLERS --------------------- */
  const handlePartnerTypeChange = async (type) => {
    try {
      const resp = await partnerServices.listPartners();
      const partnersList = resp.data?.data?.data || []; // safely handle nesting
      const filtered = partnersList.filter((p) => p.partner_type === type);
      setPartners(filtered);
    } catch (error) {
      console.error("Error filtering partners:", error);
      message.error("Failed to load partners");
    }
  };

  const handlePartnerChange = async (partnerId) => {
    setFilters((f) => ({ ...f, partnerId, agentId: undefined }));

    if (!partnerId) {
      setAgents([]);
      return;
    }

    try {
      setLoading(true);

      // Assuming you already have all partners in `partners` state
      const selectedPartner = partners.find((p) => p.id === partnerId);

      // Extract agents from that partner
      const agentsList = selectedPartner?.agents || [];

      const normalizedAgents = agentsList.map((a) => ({
        id: a.id || a._id || a.agent_id,
        name: a.useragent_name || a.name || a.full_name || "Unnamed Agent",
      }));

      setAgents(normalizedAgents);
    } catch (err) {
      console.error(err);
      messageApi.error("Failed to fetch agents");
    } finally {
      setLoading(false);
    }
  };

  /* --------------------- FETCH USERS --------------------- */
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        partnerType: filters.partnerType,
        partnerId: filters.partnerId,
        agentId: filters.agentId,
        startDate: filters.dateRange?.[0]?.format("YYYY-MM-DD"),
        endDate: filters.dateRange?.[1]?.format("YYYY-MM-DD"),
        page: userPagination.current,
        limit: userPagination.pageSize,
        orderBy: sorter.field,
        order:
          sorter.order === "ascend"
            ? "asc"
            : sorter.order === "descend"
            ? "desc"
            : undefined,
      };
      const res = await userService.getUsers(params);
      const { users = [], total, currentPage } = res.data.data;
      setUserRows(users);
      setAllUserRows(users);
      setUserPagination({
        current: currentPage || 1,
        pageSize: params.limit,
        total: total || 0,
      });
    } catch (err) {
      console.error(err);
      messageApi.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  }, [
    filters,
    userPagination.current,
    userPagination.pageSize,
    sorter,
    messageApi,
  ]);

  const fetchMonthlyData = useCallback(async () => {
    try {
      const params = {
        partnerType: filters.partnerType,
        partnerId: filters.partnerId,
        agentId: filters.agentId,
        startDate: filters.dateRange?.[0]?.format("YYYY-MM-DD"),
        endDate: filters.dateRange?.[1]?.format("YYYY-MM-DD"),
      };

      // Assuming you have an API endpoint for monthly data
      // If not, you'll need to process the users data
      const res = await userService.getUsers({
        ...params,
        page: 1,
        limit: 100000,
      });
      const { users = [] } = res.data.data;

      // Group users by month
      const monthCounts = {};
      users.forEach((user) => {
        const date = new Date(user.createdAt);
        const monthYear = date.toLocaleDateString("en-US", {
          month: "short",
          year: "numeric",
        });
        monthCounts[monthYear] = (monthCounts[monthYear] || 0) + 1;
      });

      // Convert to array and sort by date
      const monthlyArray = Object.entries(monthCounts)
        .map(([month, count]) => ({ month, count }))
        .slice(-12); // Last 12 months

      setMonthlyData(monthlyArray);
    } catch (err) {
      console.error(err);
      messageApi.error("Failed to fetch monthly data");
    }
  }, [filters, messageApi]);
  const fetchQrs = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        status: filters.status === "All" ? undefined : filters.status,
        startDate: filters.dateRange?.[0]?.format("YYYY-MM-DD"),
        endDate: filters.dateRange?.[1]?.format("YYYY-MM-DD"),
        page: qrPagination.current,
        limit: qrPagination.pageSize,
        orderBy: sorter.field,
        order:
          sorter.order === "ascend"
            ? "asc"
            : sorter.order === "descend"
            ? "desc"
            : undefined,
      };

      const resp = await publicUrlService.listPublicUrls(params);
      const { data, meta } = resp.data; // Assuming API returns paginated data
      const validQrs = data.filter((qr) => qr.user_id && qr.user);
      setQrRows(validQrs);
      setQrPagination({
        current: meta.currentPage || qrPagination.current,
        pageSize: meta.pageSize || qrPagination.pageSize,
        total: meta.totalCount || validQrs.length,
      });

      // Update stats if needed
      const total = meta.totalCount || validQrs.length;
      const paid = validQrs.filter((qr) => qr.status === "Paid").length;
      const nonPaid = validQrs.filter((qr) => qr.status === "Not Paid").length;
      const active = validQrs.filter((qr) => qr.user.is_active).length;
      const company = validQrs.filter(
        (qr) => qr.partnerType === "showroom" || qr.partnerType === "workshop"
      ).length;
      const endUsers = total - company;
      setStats((prev) => ({
        ...prev,
        total,
        company,
        endUsers,
        paid,
        nonPaid,
        active,
        inactive: total - active,
      }));
    } catch (err) {
      console.error(err);
      messageApi.error("Failed to load QR codes");
      setQrRows([]);
      setQrPagination((prev) => ({ ...prev, total: 0, current: 1 }));
    } finally {
      setLoading(false);
    }
  }, [
    filters,
    qrPagination.current,
    qrPagination.pageSize,
    sorter,
    messageApi,
  ]);

  const fetchCount = useCallback(async () => {
    setLoading(true);
    try {
      const response = await dashboardService.getPayementCount();
      const { activeCount, inactiveCount } = response.data.data;
      setStats((prev) => ({
        ...prev,
        activeCount: activeCount || 0,
        inactiveCount: inactiveCount || 0,
      }));
    } catch (err) {
      console.error(err);
      messageApi.error("Failed to fetch payment count");
    } finally {
      setLoading(false);
    }
  }, [messageApi]);

  useEffect(() => {
    fetchUsers();
    fetchQrs();
    fetchCount();
  }, [filters]);
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    fetchQrs();
  }, [fetchQrs]);
  const userColumns = [
    {
      title: "S.No",
      dataIndex: "index",
      key: "index",
      render: (_, __, index) =>
        (userPagination.current - 1) * userPagination.pageSize + index + 1,
    },
    {
      title: "Name",
      dataIndex: "username",
      key: "username",
      render: (text, record) => {
        const formattedText = text
          ? text.charAt(0).toUpperCase() + text.slice(1).toLowerCase()
          : "—";
        return (
          <span
            onClick={() => navigate("/usertab", { state: { activeTab: "3" } })}
            style={{ cursor: "pointer" }}
          >
            {formattedText}
          </span>
        );
      },
    },
    { title: "Email", dataIndex: "email", key: "email" },
    { title: "Mobile", dataIndex: "phone", key: "phone" },
    {
      title: "Registered On",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (val) =>
        new Date(val).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
    },
  ];

  const qrCols = [
    {
      title: "S.No",
      width: 70,
      render: (_, __, idx) =>
        (qrPagination.current - 1) * qrPagination.pageSize + idx + 1,
    },
    {
      title: "Username",
      dataIndex: ["user", "username"],
      key: "username",
      render: (text, record) => {
        const formattedText = text
          ? text.charAt(0).toUpperCase() + text.slice(1).toLowerCase()
          : "—";
        return (
          <span
            onClick={() => navigate("/qrcodetab", { state: { activeTab: "" } })}
            style={{ cursor: "pointer" }}
          >
            {formattedText}
          </span>
        );
      },
    },
    { title: "Email", dataIndex: ["user", "email"], key: "email" },
    {
      title: "Created At",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (d) => dayjs(d).format("YYYY-MM-DD"),
      sorter: true,
    },
  ];

  /* --------------------- RENDER --------------------- */
  return (
    <>
      {contextHolder}
      <div className="min-h-screen bg-gray-100 p-4 sm:p-6 md:p-1">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row justify-end items-start sm:items-center mb-2">
          <div className="flex space-x-2 gap-3 items-end">
            <RangePicker
              className="ml-2"
              value={filters.dateRange}
              onChange={(r) => setFilters((f) => ({ ...f, dateRange: r }))}
            />
            <Popover
              placement="bottomRight"
              trigger="click"
              content={
                <FiltersPopover
                  partnerTypes={partnerTypes}
                  partners={partners}
                  agents={agents}
                  selected={filters}
                  onPartnerTypeChange={handlePartnerTypeChange}
                  onPartnerChange={handlePartnerChange}
                  onAgentChange={(aid) =>
                    setFilters((f) => ({ ...f, agentId: aid }))
                  }
                  onStatusChange={(s) =>
                    setFilters((f) => ({ ...f, status: s }))
                  }
                  onApply={() => {
                    setUserPagination((p) => ({ ...p, current: 1 }));
                    setQrPagination((p) => ({ ...p, current: 1 }));
                    fetchUsers();
                    fetchQrs();
                  }}
                  onReset={() => {
                    setFilters({
                      partnerType: undefined,
                      partnerId: undefined,
                      agentId: undefined,
                      dateRange: undefined,
                      status: "All",
                    });
                    setPartners([]);
                    setAgents([]);
                    setUserPagination({ current: 1, pageSize: 10, total: 0 });
                    setQrPagination({ current: 1, pageSize: 10, total: 0 });
                    fetchUsers();
                    fetchQrs();
                  }}
                />
              }
            >
              <Button
                type="primary"
                icon={<FilterOutlined className="text-lg" />}
                className="bg-blue-600 hover:bg-blue-700 text-white rounded-md px-4 py-2"
              />
            </Popover>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <Spin size="large" />
          </div>
        ) : (
          <>
            {/* Stats cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <Card className="rounded-xl shadow-md border border-gray-200 bg-white hover:shadow-lg transition-all duration-300">
                <h3 className="text-lg font-semibold text-gray-800">
                  Overall Users
                </h3>
                <p className="text-3xl font-bold text-blue-600">
                  {stats.total}
                </p>
              </Card>
              <Card className="rounded-xl shadow-md border border-gray-200 bg-white hover:shadow-lg transition-all duration-300">
                <h3 className="text-lg font-semibold text-gray-800">
                  Users Registered Today
                </h3>
                <p className="text-3xl font-bold text-teal-600">
                  {stats.registeredToday}
                </p>
              </Card>
              <Card className="rounded-xl shadow-md border border-gray-200 bg-white hover:shadow-lg transition-all duration-300">
                <h3 className="text-lg font-semibold text-gray-800">
                  Company Users
                </h3>
                <p className="text-3xl font-bold text-green-600">
                  {stats.company}
                </p>
              </Card>
              <Card className="rounded-xl shadow-md border border-gray-200 bg-white hover:shadow-lg transition-all duration-300">
                <h3 className="text-lg font-semibold text-gray-800">
                  End Users
                </h3>
                <p className="text-3xl font-bold text-purple-600">
                  {stats.endUsers}
                </p>
              </Card>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <ChartCard title="Paid vs Non-Paid QR Codes" height={300}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: "Paid", value: stats.activeCount },
                        { name: "Not Paid", value: stats.inactiveCount },
                      ]}
                      dataKey="value"
                      outerRadius="70%"
                      label
                    >
                      {PAID_COLORS.map((color, i) => (
                        <Cell key={i} fill={color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Registrations by Month" height={300}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="month"
                      angle={-25}
                      textAnchor="end"
                      interval={0}
                      height={80}
                    />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Bar
                      dataKey="count"
                      name="Users"
                      barSize={15}
                      radius={[4, 4, 0, 0]}
                    >
                      {monthlyData.map((_, i) => (
                        <Cell
                          key={i}
                          fill={COLOR_PALETTE[i % COLOR_PALETTE.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>
            </div>

            {/* Users Table */}
            <div className="mb-6 bg-white p-4 rounded-xl shadow-md border border-gray-200">
              <div className="flex justify-between items-center mb-2">
                <h2 className="text-xl font-semibold">Users Table</h2>
                {/* <Button
                  type="primary"
                  onClick={() => exportTableToPdf("users", "Users Table")}
                  className="!bg-[#5a43d6] !text-white border hover:!bg-white hover:!text-[#5a43d6] hover:!border-[#5a43d6]"
                >
                  Export PDF
                </Button> */}
                <Button
                  type="primary"
                  onClick={() => exportTableToPdf("users", "Users Table")}
                  className="!bg-[#5a43d6] !text-white border hover:!bg-white hover:!text-[#5a43d6] hover:!border-[#5a43d6]"
                >
                  <DownloadOutlined className="ml-1" /> Export PDF
                </Button>
              </div>
              <Table
                columns={userColumns}
                dataSource={userRows}
                loading={loading}
                pagination={{
                  current: userPagination.current,
                  pageSize: userPagination.pageSize,
                  total: userPagination.total,
                }}
                onChange={(pagination) => {
                  setUserPagination({
                    ...userPagination,
                    current: pagination.current,
                    pageSize: pagination.pageSize,
                  });
                }}
                rowKey="id"
              />
            </div>

            {/* QR Codes Table */}
            <div className="mb-6 bg-white p-4 rounded-xl shadow-md border border-gray-200">
              <div className="flex justify-between items-center mb-2">
                <h2 className="text-xl font-semibold">QR Codes Table</h2>
                <Button
                  type="primary"
                  onClick={() => exportTableToPdf("qrs", "QR Codes Table")}
                  className="!bg-[#5a43d6] !text-white border hover:!bg-white hover:!text-[#5a43d6] hover:!border-[#5a43d6]"
                >
                  <DownloadOutlined className="ml-1" /> Export PDF
                </Button>
              </div>
              <Table
                columns={qrCols}
                dataSource={qrRows}
                rowKey="id"
                loading={loading}
                pagination={{
                  current: qrPagination.current,
                  pageSize: qrPagination.pageSize,
                  total: qrPagination.total,
                  showSizeChanger: true,
                  pageSizeOptions: ["10", "20", "50", "100"],
                  showTotal: (total, range) =>
                    `${range[0]}-${range[1]} of ${total} items`,
                }}
                onChange={(pagination, _filters, sorterObj) => {
                  const newCurrent = pagination.current ?? 1;
                  const newPageSize =
                    pagination.pageSize ?? qrPagination.pageSize;

                  // Update pagination state
                  setQrPagination((prev) => ({
                    ...prev,
                    current: newCurrent,
                    pageSize: newPageSize,
                  }));

                  // Update sorter if changed
                  if (sorterObj && sorterObj.field) {
                    setSorter({
                      field: sorterObj.field,
                      order:
                        sorterObj.order === "ascend"
                          ? "asc"
                          : sorterObj.order === "descend"
                          ? "desc"
                          : "desc",
                    });
                  }
                }}
              />
            </div>
          </>
        )}
      </div>
    </>
  );
}

/* --------------------------------------------------------------
   FILTERS POPOVER
   -------------------------------------------------------------- */
function FiltersPopover({
  partnerTypes,
  partners,
  agents,
  selected,
  onPartnerTypeChange,
  onPartnerChange,
  onAgentChange,
  onStatusChange,
  onApply,
  onReset,
}) {
  const [loc, setLoc] = useState(selected);
  useEffect(() => {
    setLoc(selected);
  }, [selected]);

  const change = (field, val) => {
    const next = { ...loc, [field]: val };
    if (field === "partnerType") {
      next.partnerId = undefined;
      next.agentId = undefined;
      onPartnerTypeChange(val);
    }
    if (field === "partnerId") {
      next.agentId = undefined;
      onPartnerChange(val);
    }
    if (field === "agentId") onAgentChange(val);
    if (field === "status") onStatusChange(val);
    setLoc(next);
  };

  return (
    <div className="w-80 p-4 bg-white rounded-lg">
      <label className="block font-medium text-gray-700 mb-1">
        Partner Type
      </label>
      <Select
        allowClear
        showSearch
        value={loc.partnerType}
        onChange={(v) => change("partnerType", v)}
        className="w-full mb-3"
        placeholder="Select Partner Type"
      >
        {partnerTypes.map((t) => (
          <Option key={t} value={t}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </Option>
        ))}
      </Select>

      <label className="block font-medium text-gray-700 mb-1">Partner</label>
      <Select
        allowClear
        showSearch
        disabled={!loc.partnerType}
        value={loc.partnerId}
        onChange={(v) => change("partnerId", v)}
        className="w-full mb-3"
        placeholder="Select Partner"
      >
        {partners.map((p) => (
          <Option key={p.id} value={p.id}>
            {p.name}
          </Option>
        ))}
      </Select>

      <label className="block font-medium text-gray-700 mb-1">Agent</label>
      <Select
        allowClear
        showSearch
        disabled={!loc.partnerId}
        value={loc.agentId}
        onChange={(v) => change("agentId", v)}
        className="w-full mb-3"
        placeholder="Select Agent"
      >
        {agents.map((a) => (
          <Option key={a.id} value={a.id}>
            {a.name}
          </Option>
        ))}
      </Select>

      <label className="block font-medium text-gray-700 mb-1">QR Status</label>
      <Select
        allowClear
        value={loc.status}
        onChange={(v) => change("status", v)}
        className="w-full mb-4"
        placeholder="Select Status"
      >
        <Option value="All">All</Option>
        <Option value="Paid">Paid</Option>
        <Option value="Not Paid">Not Paid</Option>
      </Select>

      <div className="flex justify-between mt-4">
        <Button onClick={onReset} className="border-gray-300">
          Reset
        </Button>
        <Button
          type="primary"
          onClick={onApply}
          className="bg-blue-600 text-white"
        >
          Apply
        </Button>
      </div>
    </div>
  );
}

export default Report;
