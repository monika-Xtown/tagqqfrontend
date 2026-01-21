import { useState, useEffect, useCallback } from "react";
import {
  Table,
  Card,
  Row,
  Col,
  Tag,
  Button,
  Select,
  Input,
  Popover,
  DatePicker,
  Dropdown,
  Popconfirm,
  message,
} from "antd";
import {
  FilterOutlined,
  SearchOutlined,
  MoreOutlined,
  EditOutlined,
  DeleteOutlined,
  UndoOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { userService } from "../../services/endUserService";
import { partnerServices } from "../../services/Usermanagement";
import { dashboardService } from "../../services/dashboard";

const { Option } = Select;
const { RangePicker } = DatePicker;

const FiltersPopover = ({
  onApply,
  onReset,
  partnerType,
  partnerId,
  agentId,
  selectedPartnerType,
  selectedPartnerId,
  selectedAgentId,
  onPartnerTypeChange,
  onPartnerIdChange,
}) => {
  const [local, setLocal] = useState({
    partnerType: selectedPartnerType,
    partnerId: selectedPartnerId,
    agentId: selectedAgentId,
  });

  const change = (field, value) => {
    const next = { ...local, [field]: value || undefined };
    if (field === "partnerType") {
      next.partnerId = undefined;
      next.agentId = undefined;
      onPartnerTypeChange?.(value);
    } else if (field === "partnerId") {
      next.agentId = undefined;
      onPartnerIdChange?.(value);
    }
    setLocal(next);
  };

  const selectBlock = (key, label, options, loading = false) => (
    <div key={key} style={{ marginBottom: 15 }}>
      <div style={{ marginBottom: 6, fontWeight: 600, color: "#555" }}>
        {label}
      </div>
      <Select
        showSearch
        allowClear
        style={{ width: "100%" }}
        placeholder={loading ? "Loading..." : `Select ${label.toLowerCase()}`}
        value={local[key]}
        onChange={(val) => change(key, val)}
        loading={loading}
        notFoundContent={options.length === 0 ? "No options available" : null}
      >
        {options.map((o) => (
          <Option key={o.value} value={o.value}>
            {o.label}
          </Option>
        ))}
      </Select>
    </div>
  );

  return (
    <div style={{ padding: 10, width: 240 }}>
      {selectBlock(
        "partnerType",
        "Partner Type",
        partnerType.map((p) => ({ label: p, value: p }))
      )}
      {selectBlock(
        "partnerId",
        "Partner",
        Array.isArray(partnerId)
          ? partnerId.map((p) => ({ label: p.name, value: p.id }))
          : [],
        !Array.isArray(partnerId)
      )}
      {selectBlock(
        "agentId",
        "Agent",
        Array.isArray(agentId)
          ? agentId.map((a) => ({ label: a.useragent_name, value: a.id }))
          : [],
        !Array.isArray(agentId)
      )}
      <div style={{ textAlign: "center" }}>
        <Button size="small" danger onClick={onReset}>
          Reset
        </Button>
        <Button
          size="small"
          type="primary"
          style={{ marginLeft: 8 }}
          onClick={() => onApply(local)}
          disabled={!Object.values(local).some((v) => v !== undefined)}
        >
          Apply
        </Button>
      </div>
    </div>
  );
};

const UserReport = () => {
  // table state
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [order, setOrder] = useState("desc");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({});
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false); // Loading state for PDF export

  // partner/agent dropdowns
  const [partner, setPartner] = useState([]);
  const [agent, setAgent] = useState([]);

  // dashboard KPI state
  const [dashboard, setDashboard] = useState({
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
  });

  const [messageApi, contextHolder] = message.useMessage();

  // fetch table data
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit,
        search: search || undefined,
        orderBy: order,
        partnerType: filters.partnerType,
        partnerId: filters.partnerId,
        agentId: filters.agentId,
        startDate: filters.dateRange?.[0]?.format("YYYY-MM-DD"),
        endDate: filters.dateRange?.[1]?.format("YYYY-MM-DD"),
      };
      const res = await userService.getUsers(params);
      const list = Array.isArray(res?.data?.data?.users)
        ? res.data.data.users
        : [];
      setUsers(list);
      setTotal(res?.data?.data?.total ?? list.length);
    } catch (err) {
      console.error("User fetch error:", err);
      messageApi.error("Unable to fetch users");
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, order, filters]);

  useEffect(() => {
    (async () => {
      try {
        const data = await dashboardService.getDashboardData();
        setDashboard(data || {});
      } catch (err) {
        console.error("Dashboard fetch error:", err);
        messageApi.error("Unable to fetch dashboard data");
      }
    })();
  }, [messageApi]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // partner
  const handlePartnerTypeChange = async (type) => {
    try {
      const res = await partnerServices.listPartners({
        partner_type: type,
        is_master: true,
      });
      setPartner(res?.data?.data?.data ?? []);
    } catch (err) {
      console.error("Partner fetch error:", err);
      messageApi.error("Unable to fetch partners");
    }
  };

  const handlePartnerIdChange = async (id) => {
    try {
      const res = await partnerServices.listAgent({
        partner_id: id,
        is_master: true,
      });
      setAgent(res?.data?.data?.data?.userAgents ?? []);
    } catch (err) {
      console.error("Agent fetch error:", err);
      messageApi.error("Unable to fetch agents");
    }
  };

  // filters
  const handleFilterApply = (next) => {
    setFilters((prev) => ({ ...prev, ...next }));
    setPage(1);
  };

  const handleFilterReset = () => {
    setFilters({});
    setPartner([]);
    setAgent([]);
    setPage(1);
    setSearch("");
  };

  const handleDateRangeChange = (range) => {
    setFilters((prev) => ({ ...prev, dateRange: range }));
    setPage(1);
  };

  // table sorting/pagination
  const handleTableChange = (pagination, _filters, sorter) => {
    if (pagination.current !== page) setPage(pagination.current);
    if (pagination.pageSize !== limit) setLimit(pagination.pageSize);
    if (sorter.field) setOrder(sorter.order === "ascend" ? "asc" : "desc");
  };

  // PDF export
  const handleExportPDF = async () => {
    if (!users.length) {
      messageApi.warning("No users available to export");
      return;
    }

    setExporting(true);
    try {
      // Optionally fetch all users to include in the PDF
      const params = {
        page: 1,
        limit: 1000, // Adjust based on API limit
        search: search || undefined,
        orderBy: order,
        partnerType: filters.partnerType,
        partnerId: filters.partnerId,
        agentId: filters.agentId,
        startDate: filters.dateRange?.[0]?.format("YYYY-MM-DD"),
        endDate: filters.dateRange?.[1]?.format("YYYY-MM-DD"),
      };
      const res = await userService.getUsers(params);
      const allUsers = Array.isArray(res?.data?.data?.users)
        ? res.data.data.users
        : users;

      const doc = new jsPDF();
      doc.setProperties({
        title: "User Report",
        author: "Your App Name",
        creator: "Your App Name",
      });
      doc.setFontSize(16);
      doc.text("User Report", 14, 20);

      const tableColumns = [
        "S.No",
        "Name",
        "Email",
        "Mobile",
        "Date",
        "Status",
        "Referral",
      ];

      const tableData = allUsers.map((user, index) => [
        index + 1,
        user.username
          ? user.username.charAt(0).toUpperCase() + user.username.slice(1)
          : "—",
        user.email || "—",
        user.phone || "—",
        user.createdAt ? dayjs(user.createdAt).format("DD-MMM-YYYY") : "—",
        user.is_active ? "Active" : "Inactive",
        user.referral_id || "—",
      ]);

      autoTable(doc, {
        head: [tableColumns],
        body: tableData,
        startY: 30,
        styles: { fontSize: 8, cellPadding: 2 },
        headStyles: {
          fillColor: [22, 160, 133],
          textColor: [255, 255, 255],
          fontStyle: "bold",
        },
        alternateRowStyles: { fillColor: [240, 240, 240] },
        margin: { top: 30 },
        theme: "striped",
      });

      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.text(
          `Page ${i} of ${pageCount}`,
          doc.internal.pageSize.width - 20,
          doc.internal.pageSize.height - 10,
          { align: "right" }
        );
      }

      doc.save(`User_Report_${dayjs().format("YYYYMMDD_HHmmss")}.pdf`);
      messageApi.success("PDF exported successfully");
    } catch (err) {
      console.error("PDF export failed:", err);
      messageApi.error("Failed to export PDF");
    } finally {
      setExporting(false);
    }
  };

  const columns = [
    { title: "S.No", render: (_t, _r, i) => (page - 1) * limit + i + 1 },
    {
      title: "Name",
      dataIndex: "username",
      sorter: true,
      render: (v) => (v ? v.charAt(0).toUpperCase() + v.slice(1) : "—"),
    },
    { title: "Email", dataIndex: "email", sorter: true },
    { title: "Mobile", dataIndex: "phone", sorter: true },
    {
      title: " Registration Date",
      dataIndex: "createdAt",
      sorter: true,
      render: (d) => (d ? dayjs(d).format("DD-MMM-YYYY") : "—"),
    },
    {
      title: "Status",
      dataIndex: "is_active",
      render: (s) => (
        <Tag color={s ? "green" : "red"}>{s ? "Active" : "Inactive"}</Tag>
      ),
      filters: [
        { text: "Active", value: true },
        { text: "Inactive", value: false },
      ],
      onFilter: (value, record) => record.is_active === value,
    },
    { title: "Referral", dataIndex: "referral_id", render: (r) => r || "—" },
    // {
    //   title: "Actions",
    //   render: () => (
    //     <Dropdown
    //       menu={{
    //         items: [
    //           { key: "edit", icon: <EditOutlined />, label: "Edit" },
    //           {
    //             key: "delete",
    //             icon: <DeleteOutlined />,
    //             label: (
    //               <Popconfirm title="Delete user?">
    //                 <span style={{ color: "red" }}>Delete</span>
    //               </Popconfirm>
    //             ),
    //           },
    //           {
    //             key: "restore",
    //             icon: <UndoOutlined />,
    //             label: (
    //               <Popconfirm title="Restore user?">
    //                 <span style={{ color: "blue" }}>Restore</span>
    //               </Popconfirm>
    //             ),
    //           },
    //         ],
    //       }}
    //     >
    //       <Button type="text" icon={<MoreOutlined />} />
    //     </Dropdown>
    //   ),
    // },
  ];

  // destructure dashboard KPIs
  const {
    totalUsers,
    totalPartner,
    totalPublicurl,
    enduserofPartner,
    enduserwithoutPartner,
    qrcreateNotuse,
    qractiveusers,
    weeklyEndUsers,
    monthlyEndUsers,
  } = dashboard;

  return (
    <div style={{ padding: 10 }} className="!bg-gray-100">
      {contextHolder}

      {/* Search & Filters */}
      <Row
        gutter={[12, 12]}
        align="middle"
        justify="space-between"
        style={{ marginBottom: 16 }}
      >
        <Col xs={24} sm={12} md={8} lg={6}>
          <Input
            placeholder="Search by username,number,email"
            prefix={<SearchOutlined />}
            allowClear
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            onPressEnter={fetchUsers}
            style={{
              width: "300px",
              border: "1px solid #e5e7eb",
              borderRadius: "10px",
            }}
          />
        </Col>
        <Col xs={24} sm={12} md={16} lg={18}>
          <Row gutter={[8, 8]} justify="end">
            <Col>
              <Popover
                trigger="click"
                content={
                  <FiltersPopover
                    onApply={handleFilterApply}
                    onReset={handleFilterReset}
                    partnerType={[
                      "showroom",
                      "workshop",
                      "ambulance",
                      "delivery",
                    ]}
                    partnerId={partner}
                    agentId={agent}
                    selectedPartnerType={filters.partnerType}
                    selectedPartnerId={filters.partnerId}
                    selectedAgentId={filters.agentId}
                    onPartnerTypeChange={handlePartnerTypeChange}
                    onPartnerIdChange={handlePartnerIdChange}
                  />
                }
              >
                <Button icon={<FilterOutlined />} />
              </Popover>
            </Col>
            <Col>
              <RangePicker
                value={filters.dateRange}
                allowEmpty={[true, true]}
                style={{ width: 240 }}
                onChange={handleDateRangeChange}
              />
            </Col>
            <Col>
              {/* <Button
                type="primary"
                icon={<DownloadOutlined />}
                onClick={handleExportPDF}
                loading={exporting}
                style={{ backgroundColor: "#1890ff", borderColor: "#1890ff" }}
                
              >
                Export PDF
              </Button> */}
              <Button
                type="primary"
                icon={<DownloadOutlined style={{ color: "white" }} />}
                onClick={handleExportPDF}
                loading={exporting}
                className="!bg-[#5a43d6] !border-[#5a43d6] !text-white hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6]"
              >
                Export PDF
              </Button>
            </Col>
          </Row>
        </Col>
      </Row>

      {/* KPI Cards */}
      <Row gutter={[16, 16]} className="mb-4">
        <Col xs={24} sm={12} md={8} lg={4}>
          <Card
            className="rounded-xl shadow-lg border-none bg-white hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 h-full flex flex-col justify-between"
            styles={{ body: { padding: "16px", height: "120px" } }}
          >
            <h3 className="text-base font-semibold text-gray-900 kelvinch-roman mb-2">
              Total Users
            </h3>
            <p className="text-xl font-bold text-blue-600">{totalUsers}</p>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8} lg={4}>
          <Card
            className="rounded-xl shadow-lg border-none bg-white hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 h-full flex flex-col justify-between"
            styles={{ body: { padding: "16px", height: "120px" } }}
          >
            <h3 className="text-base font-semibold text-gray-900 kelvinch-roman mb-2">
              End-users with Partner
            </h3>
            <p className="text-xl font-bold text-orange-600">
              {enduserofPartner}
            </p>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8} lg={4}>
          <Card
            className="rounded-xl shadow-lg border-none bg-white hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 h-full flex flex-col justify-between"
            styles={{ body: { padding: "16px", height: "120px" } }}
          >
            <h3 className="text-base font-semibold text-gray-900 kelvinch-roman mb-2">
              End-users w/o Partner
            </h3>
            <p className="text-xl font-bold text-red-600">
              {enduserwithoutPartner}
            </p>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8} lg={4}>
          <Card
            className="rounded-xl shadow-lg border-none bg-white hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 h-full flex flex-col justify-between"
            styles={{ body: { padding: "16px", height: "120px" } }}
          >
            <h3 className="text-base font-semibold text-gray-900 kelvinch-roman mb-2">
              QR Created Not Used
            </h3>
            <p className="text-xl font-bold text-teal-600">{qrcreateNotuse}</p>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8} lg={4}>
          <Card
            className="rounded-xl shadow-lg border-none bg-white hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 h-full flex flex-col justify-between"
            styles={{ body: { padding: "16px", height: "120px" } }}
          >
            <h3 className="text-base font-semibold text-gray-900 kelvinch-roman mb-2">
              QR Active Users
            </h3>
            <p className="text-xl font-bold text-indigo-600">{qractiveusers}</p>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8} lg={4}>
          <Card
            className="rounded-xl shadow-lg border-none bg-white hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 h-full flex flex-col justify-between"
            styles={{ body: { padding: "16px", height: "120px" } }}
          >
            <h3 className="text-base font-semibold text-gray-900 kelvinch-roman mb-2">
              Weekly End-users
            </h3>
            <p className="text-xl font-bold text-pink-600">{weeklyEndUsers}</p>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8} lg={4}>
          <Card
            className="rounded-xl shadow-lg border-none bg-white hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 h-full flex flex-col justify-between"
            styles={{ body: { padding: "16px", height: "120px" } }}
          >
            <h3 className="text-base font-semibold text-gray-900 kelvinch-roman mb-2">
              Monthly End-users
            </h3>
            <p className="text-xl font-bold text-cyan-600">{monthlyEndUsers}</p>
          </Card>
        </Col>
      </Row>

      {/* Users Table */}
      <Table
        rowKey="id"
        columns={columns}
        dataSource={users}
        loading={loading}
        onChange={handleTableChange}
        scroll={{ x: "max-content" }}
        pagination={{
          current: page,
          pageSize: limit,
          total,
          showSizeChanger: true,
          pageSizeOptions: ["10", "20", "50", "100"],
          showTotal: (t) => `Total ${t} users`,
        }}
      />
    </div>
  );
};

export default UserReport;
