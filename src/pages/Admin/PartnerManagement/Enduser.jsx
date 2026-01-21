
import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  Table,
  Modal,
  Form,
  Input,
  Button,
  message,
  Popconfirm,
  Checkbox,
  Col,
  Dropdown,
  Menu,
  Tag,
  Select,
  Popover,
  DatePicker,
  Spin,
} from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  MoreOutlined,
  UserAddOutlined,
  SearchOutlined,
  UndoOutlined,
  FilterOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import { userService } from "../services/endUserService";
import { partnerServices } from "../services/Usermanagement";
import { useAuth } from "../../../context/authContext";
import { useParams, useNavigate } from "react-router-dom";
import { debounce } from "lodash";

const { Option } = Select;
const { RangePicker } = DatePicker;

// Filters Popover
const FiltersPopover = ({
  onApply,
  onReset,
  partnerType,
  partnerId,
  agentId,
  selectedPartnerType,
  selectedPartnerId,
  selectedAgentId,
  selectedDateRange,
  onPartnerTypeChange,
  onPartnerIdChange,
  onDateRangeChange,
}) => {
  const [filters, setFilters] = useState({
    partnerType: selectedPartnerType,
    partnerId: selectedPartnerId,
    agentId: selectedAgentId,
    dateRange: selectedDateRange,
  });

  const onChange = (field, value) => {
    const newFilters = { ...filters, [field]: value || undefined };
    if (field === "partnerType") {
      newFilters.partnerId = undefined;
      newFilters.agentId = undefined;
      onPartnerTypeChange?.(value);
    } else if (field === "partnerId") {
      newFilters.agentId = undefined;
      onPartnerIdChange?.(value);
    } else if (field === "dateRange") {
      onDateRangeChange?.(value);
    }
    setFilters(newFilters);
    onApply(newFilters);
  };

  const fields = [
    {
      key: "partnerType",
      label: "Partner Type",
      options: partnerType.map((d) => ({ label: d, value: d })),
    },
    {
      key: "partnerId",
      label: "Partner",
      options: Array.isArray(partnerId)
        ? partnerId.map((b) => ({ label: b.name, value: b.id }))
        : [],
    },
    {
      key: "agentId",
      label: "Agent",
      options: Array.isArray(agentId)
        ? agentId.map((d) => ({ label: d.useragent_name, value: d.id }))
        : [],
    },
  ];

  useEffect(() => {
    setFilters({
      partnerType: selectedPartnerType,
      partnerId: selectedPartnerId,
      agentId: selectedAgentId,
      dateRange: selectedDateRange,
    });
  }, [selectedPartnerType, selectedPartnerId, selectedAgentId, selectedDateRange]);

  return (
    <div style={{ padding: 10, width: 240 }}>
      {fields.map(({ key, label, options }) => (
        <div key={key} style={{ marginBottom: 15 }}>
          <div style={{ marginBottom: 6, fontWeight: 600, color: "#555" }}>
            {label}
          </div>
          <Select
            showSearch
            allowClear
            placeholder={`Select ${label.toLowerCase()}`}
            style={{ width: "100%" }}
            value={filters[key]}
            onChange={(val) => onChange(key, val)}
          >
            {options.map((opt) => (
              <Option key={opt.value} value={opt.value}>
                {opt.label}
              </Option>
            ))}
          </Select>
        </div>
      ))}
      <div style={{ marginBottom: 15 }}>
        <div style={{ marginBottom: 6, fontWeight: 600, color: "#555" }}>
          Date Range
        </div>
        <RangePicker
          style={{ width: "100%" }}
          value={filters.dateRange}
          allowEmpty={[true, true]}
          onChange={(val) => onChange("dateRange", val)}
        />
      </div>
      <div style={{ textAlign: "center", marginTop: 10 }}>
        <Button danger size="small" onClick={onReset}>
          Reset
        </Button>
        <Button
          type="primary"
          size="small"
          style={{ marginLeft: 8 }}
          onClick={() => onApply(filters)}
          disabled={!Object.values(filters).some((v) => v !== undefined)}
        >
          Apply
        </Button>
      </div>
    </div>
  );
};

// Main Component
const EndUserManagement = () => {
  const { auth } = useAuth();
  const { id: urlId } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortBy, setSortBy] = useState(undefined);
  const [sortOrder, setSortOrder] = useState("desc");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    partnerType: undefined,
    partnerId: undefined,
    agentId: undefined,
    dateRange: undefined,
    is_active: undefined,
  });

  const [messageApi, contextHolder] = message.useMessage();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUserId, setEditingUserId] = useState(null);
  const [showReferral, setShowReferral] = useState(false);
  const [partnerType] = useState(["showroom", "workshop", "ambulance", "delivery"]);
  const [partner, setPartner] = useState([]);
  const [agent, setAgent] = useState([]);
  const [form] = Form.useForm();

  // Debounced search
  // Debounced search
  const debouncedSearch = useCallback(
    debounce((value) => {
      setPage(1);
      fetchUsers({ page: 1, search: value });
    }, 500),
    [filters, sortBy, sortOrder]
  );

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearch(value);
    debouncedSearch(value);
  };

  // Fetch Users
  // Fetch Users
  const fetchUsers = useCallback(
    async (overrideParams = {}) => {
      setLoading(true);
      try {
        const params = {
          page,
          limit,
          sortBy: sortBy || undefined,
          orderBy: sortOrder,
          agentId: filters.agentId,
          partnerId: filters.partnerId,
          partnerType: filters.partnerType,
          is_active: filters.is_active,
          startDate: filters.dateRange?.[0]?.format("YYYY-MM-DD"),
          endDate: filters.dateRange?.[1]?.format("YYYY-MM-DD"),
          ...overrideParams,
        };
        // ✅ Use search from overrideParams if available
        const activeSearch = overrideParams.search ?? search;
        if (activeSearch && activeSearch.trim()) {
          // Send search term with startsWith flag
          params.search = activeSearch.trim();
          params.searchType = 'startsWith'; // Tell backend to search from start
        }
        const res = await userService.getUsers(params);
        const usersArray = Array.isArray(res.data?.data?.users)
          ? res.data.data.users
          : [];
        setData(usersArray);
        setTotal(res.data?.data?.total ?? usersArray.length);
      } catch (err) {
        console.error("Error fetching users:", err);
        messageApi.error("Failed to fetch users");
      } finally {
        setLoading(false);
      }
    },
    [page, limit, search, sortBy, sortOrder, filters, messageApi]
  );

  // Initial load
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Auto-scroll to user from URL
  useEffect(() => {
    if (!urlId) return;

    const targetId = String(urlId);
    const timer = setTimeout(() => {
      const row = document.querySelector(`[data-row-key="${targetId}"]`);
      if (row) {
        row.scrollIntoView({ behavior: "smooth", block: "center" });
        row.style.backgroundColor = "#d6f5d6";
        row.style.transition = "background-color 1s ease";
        setTimeout(() => {
          row.style.backgroundColor = "";
        }, 2000);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [urlId, data]);

  const fetchPartnersByType = async (type) => {
    try {
      const { data } = await partnerServices.listPartners({
        partner_type: type,
        is_master: true,
      });
      setPartner(data.data.data);
    } catch (err) {
      console.error(err);
      messageApi.error("Failed to fetch partners");
      setPartner([]);
    }
  };

  const fetchAgentByType = async (partnerId) => {
    try {
      const response = await partnerServices.listAgent({
        partner_id: partnerId,
        is_master: true,
      });
      setAgent(response.data.data.data.userAgents || []);
    } catch (err) {
      console.error(err);
      messageApi.error("Failed to fetch agents");
      setAgent([]);
    }
  };

  const handlePartnerTypeChange = (type) => {
    fetchPartnersByType(type);
    setFilters((f) => ({
      ...f,
      partnerType: type,
      partnerId: undefined,
      agentId: undefined,
    }));
  };

  const handlePartnerIdChange = (partnerId) => {
    fetchAgentByType(partnerId);
    setFilters((f) => ({ ...f, partnerId, agentId: undefined }));
  };

  const handleFilterApply = (newFilters) => {
    setFilters((prev) => ({
      ...prev,
      ...newFilters,
      is_active: filters.is_active,
    }));
    setPage(1);
    fetchUsers({ page: 1, ...newFilters });
  };

  const handleFilterReset = () => {
    const resetFilters = {
      partnerType: undefined,
      partnerId: undefined,
      agentId: undefined,
      dateRange: undefined,
      is_active: undefined,
    };
    setFilters(resetFilters);
    setSearch("");
    setPage(1);
    setSortBy(undefined);
    setSortOrder("desc");
    setPartner([]);
    setAgent([]);
    fetchUsers({ page: 1, ...resetFilters });
    navigate("/enduser");
  };

  const handleTableChange = (pagination, tableFilters, sorter) => {
    const newPage = pagination.current;
    const newLimit = pagination.pageSize;
    const newSortBy = sorter.field || undefined;
    const newSortOrder = sorter.order
      ? sorter.order === "ascend"
        ? "asc"
        : "desc"
      : "desc";

    const newFilters = {
      ...filters,
      is_active:
        tableFilters.is_active?.length > 0
          ? tableFilters.is_active[0]
          : undefined,
    };

    setPage(newPage);
    setLimit(newLimit);
    setSortBy(newSortBy);
    setSortOrder(newSortOrder);
    setFilters(newFilters);

    fetchUsers({
      page: newPage,
      limit: newLimit,
      sortBy: newSortBy,
      orderBy: newSortOrder,
      is_active: newFilters.is_active,
    });
  };

  const handleDownloadPDF = async () => {
    try {
      const params = {
        ...filters,
        search: search || undefined,
        sortBy: sortBy || undefined,
        orderBy: sortOrder,
        export: "pdf",
        is_master: true,
        startDate: filters.dateRange?.[0]?.format("YYYY-MM-DD"),
        endDate: filters.dateRange?.[1]?.format("YYYY-MM-DD"),
      };
      const res = await userService.getUsers(params);
      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `EndUsers_${new Date().toISOString().split("T")[0]}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      messageApi.success("PDF downloaded successfully");
    } catch (err) {
      console.error(err);
      messageApi.error("Failed to download PDF");
    }
  };

  const openModal = (record = null) => {
    form.resetFields();
    setShowReferral(false);
    if (record) {
      setIsEditing(true);
      setEditingUserId(record.id);
      form.setFieldsValue({
        username: record.username,
        email: record.email,
        mobile: record.phone,
        referral: record.referral_id,
        is_active: record.is_active,
      });
      setShowReferral(!!record.referral_id);
    } else {
      setIsEditing(false);
      setEditingUserId(null);
    }
    setIsModalVisible(true);
  };

  // const handleOk = async () => {
  //   try {
  //     const vals = await form.validateFields();
  //     const basePayload = {
  //       username: vals.username,
  //       email: vals.email,
  //       phone: vals.mobile,
  //       password: vals.password,
  //       referral_id: auth.profile.id,
  //     };
  //     if (showReferral && vals.referral?.trim()) {
  //       basePayload.referral_id = vals.referral;
  //     }
  //     if (isEditing) {
  //       await userService.updateUser(editingUserId, {
  //         ...basePayload,
  //         is_active: vals.is_active,
  //       });
  //       messageApi.success("User updated successfully");
  //     } else {
  //       await userService.createUser(basePayload);
  //       messageApi.success("User created successfully");
  //     }
  //     setIsModalVisible(false);
  //     fetchUsers();
  //   } catch (err) {
  //     console.error(err);
  //     messageApi.error(err.response?.data?.message || "Submit failed");
  //   }
  // };
  const handleOk = async () => {
    try {
      const vals = await form.validateFields();

      // Helper: validate UUID format
      const isValidUUID = (str) => {
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
        return uuidRegex.test(str);
      };

      let referral_id = auth.profile.id; // Default: current logged-in user as referrer

      // Only override if user manually enters a referral AND it's a valid UUID
      if (showReferral && vals.referral?.trim()) {
        const inputReferral = vals.referral.trim();
        if (isValidUUID(inputReferral)) {
          referral_id = inputReferral;
        } else {
          messageApi.error("Invalid Referral ID: Must be a valid UUID");
          return; // Stop submission
        }
      }

      // For create: always send referral_id (unless intentionally null)
      // For edit: only send if changed or needed
      const payload = {
        username: vals.username.trim(),
        email: vals.email.trim(),
        phone: vals.mobile.trim(),
        ...(isEditing
          ? { is_active: vals.is_active }
          : { password: vals.password }),
        referral_id, // Always send valid UUID or remove if optional
      };

      if (isEditing) {
        await userService.updateUser(editingUserId, payload);
        messageApi.success("User updated successfully");
      } else {
        await userService.createUser(payload);
        messageApi.success("User created successfully");
      }

      setIsModalVisible(false);
      form.resetFields();
      fetchUsers();
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.error?.[0]?.message || "Operation failed";
      messageApi.error(msg);
    }
  };
  const handleDelete = async (id) => {
    try {
      await userService.deleteUser(id);
      messageApi.success("User deleted successfully");
      fetchUsers();
    } catch (err) {
      console.error(err);
      messageApi.error("Delete failed");
    }
  };

  const handleRestore = async (id) => {
    try {
      await userService.restoreUser(id);
      messageApi.success("User restored successfully");
      fetchUsers();
    } catch (err) {
      console.error(err);
      messageApi.error("Restore failed");
    }
  };

  const users = useMemo(
    () =>
      data.map((u) => ({
        ...u,
        id: u.id ?? "—",
        username: u.username ?? "—",
        email: u.email ?? "—",
        phone: u.phone ?? "—",
        referral_id: u.referral_id ?? "—",
      })),
    [data]
  );

  const columns = [
    {
      title: "S.No",
      key: "sno",
      render: (_, __, index) => (page - 1) * limit + index + 1,
    },
    {
      title: "Name",
      dataIndex: "username",
      key: "username",
      sorter: true,
      render: (text) =>
        text && text !== "—"
          ? text.charAt(0).toUpperCase() + text.slice(1)
          : "-",
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      sorter: true,
      render: (text) => text || "-",
    },
    {
      title: "Mobile",
      dataIndex: "phone",
      key: "phone",
      sorter: true,
      render: (text) => text || "-",
    },
    {
      title: "Registration Date",
      dataIndex: "createdAt",
      key: "date",
      render: (text) => text || "-",
    },
    {
      title: "Status",
      dataIndex: "is_active",
      key: "is_active",
      filters: [
        { text: "Active", value: true },
        { text: "Inactive", value: false },
      ],
      filteredValue:
        filters.is_active !== undefined ? [filters.is_active] : null,
      onFilter: (value, record) => record.is_active === value,
      render: (status) => (
        <Tag color={status ? "green" : "red"}>
          {status ? "Active" : "Inactive"}
        </Tag>
      ),
    },
    {
      title: "Created By Role",
      dataIndex: ["referral_info", "role"],
      key: "role",
      render: (text) =>
        text ? text.charAt(0).toUpperCase() + text.slice(1) : "-",
    },
    {
      title: "Created By",
      dataIndex: ["referral_info", "username"],
      key: "createdBy",
      render: (text) =>
        text ? text.charAt(0).toUpperCase() + text.slice(1) : "-",
    },
    {
      title: "Referral",
      dataIndex: "referral_id",
      key: "referral_id",
      render: (text) => text || "—",
      width: 300,
    },
    {
      title: "Actions",
      key: "actions",
      width: 80,
      render: (_, record) => (
        <Dropdown
          overlay={
            <Menu>
              <Menu.Item
                key="edit"
                icon={<EditOutlined />}
                onClick={() => openModal(record)}
              >
                Edit
              </Menu.Item>
              <Menu.Item key="delete" icon={<DeleteOutlined />}>
                <Popconfirm
                  title="Are you sure you want to delete this user?"
                  onConfirm={() => handleDelete(record.id)}
                  okText="Yes"
                  cancelText="No"
                >
                  <span style={{ color: "red", cursor: "pointer" }}>
                    Delete
                  </span>
                </Popconfirm>
              </Menu.Item>
              <Menu.Item key="restore" icon={<UndoOutlined />}>
                <Popconfirm
                  title="Are you sure you want to restore this user?"
                  onConfirm={() => handleRestore(record.id)}
                  okText="Yes"
                  cancelText="No"
                >
                  <span style={{ color: "blue", cursor: "pointer" }}>
                    Restore
                  </span>
                </Popconfirm>
              </Menu.Item>
            </Menu>
          }
          trigger={["click"]}
        >
          <Button type="text" icon={<MoreOutlined />} />
        </Dropdown>
      ),
    },
  ];

  return (
    <>
      {contextHolder}
      <div style={{ padding: 16 }} className="!bg-gray-100">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <Input
              placeholder="Search by name, email, mobile"
              prefix={<SearchOutlined />}
              suffix={loading ? <Spin size="small" /> : null}
              allowClear
              value={search}
              onChange={handleSearchChange}
                  
               style={{
                width: "300px",
                border: "1px solid #e5e7eb",
                borderRadius: "10px",
              }}
            />
          </div>
          <div className="flex gap-3">
            <Col>
              <Popover
                content={
                  <FiltersPopover
                    onApply={handleFilterApply}
                    onReset={handleFilterReset}
                    partnerType={partnerType}
                    partnerId={partner}
                    agentId={agent}
                    selectedPartnerType={filters.partnerType}
                    selectedPartnerId={filters.partnerId}
                    selectedAgentId={filters.agentId}
                    selectedDateRange={filters.dateRange}
                    onPartnerTypeChange={handlePartnerTypeChange}
                    onPartnerIdChange={handlePartnerIdChange}
                    onDateRangeChange={(range) =>
                      setFilters((f) => ({ ...f, dateRange: range }))
                    }
                  />
                }
                trigger="click"
                placement="bottomRight"
              >
                <Button icon={<FilterOutlined />} />
              </Popover>
            </Col>
            <Col>
              <Button
                icon={<DownloadOutlined />}
                onClick={handleDownloadPDF}
                className="w-full sm:w-auto transition-all duration-200 ease-in-out
                 !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6]
                 hover:!border-[#5a43d6] !text-white border"
              >
                Export PDF
              </Button>
            </Col>
            <Col>
              <Button
                type="primary"
                icon={<UserAddOutlined />}
                onClick={() => openModal()}
                className="w-full sm:w-auto transition-all duration-200 ease-in-out
                 !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6]
                 hover:!border-[#5a43d6] !text-white border"
              >
                Add User
              </Button>
            </Col>
          </div>
        </div>

        <Table
          rowKey="id"
          columns={columns}
          dataSource={users}
          loading={loading}
          pagination={{
            current: page,
            pageSize: limit,
            total,
            showSizeChanger: true,
            // showQuickJumper: true,
            showTotal: (t) => `Total ${t} Users`,
          }}
          onChange={handleTableChange}
        />

        <Modal
          title={isEditing ? "Edit End User" : "New End User"}
          open={isModalVisible}
          onOk={handleOk}
          onCancel={() => setIsModalVisible(false)}
        >
          <Form form={form} layout="vertical">
            <Form.Item
              name="username"
              label="Name"
              rules={[{ required: true, message: "Please enter a name" }]}
              normalize={(v) => v?.trim()}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="email"
              label="Email"
              rules={[
                { required: true, type: "email", message: "Valid email required" },
              ]}
              normalize={(v) => v?.trim()}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="mobile"
              label="Mobile"
              rules={[
                { required: true, message: "Enter mobile number" },
                { pattern: /^[0-9]{10}$/, message: "Exactly 10 digits" },
              ]}
              normalize={(v) => v?.trim()}
            >
              <Input
                maxLength={10}
                placeholder="Enter 10-digit number"
                onKeyPress={(e) => {
                  if (!/[0-9]/.test(e.key)) e.preventDefault();
                }}
              />
            </Form.Item>
            {!isEditing && (
              <Form.Item
                name="password"
                label="Password"
                rules={[
                  { required: true, message: "Password required" },
                  { min: 6, message: "Min 6 characters" },
                ]}
                normalize={(v) => v?.trim()}
              >
                <Input.Password placeholder="Enter password" />
              </Form.Item>
            )}
            <Form.Item
              name="referral"
              label="Referral ID (UUID)"
              rules={[
                {
                  validator: (_, value) =>
                    !value || value.trim() === ""
                      ? Promise.resolve()
                      : /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
                        ? Promise.resolve()
                        : Promise.reject(new Error("Must be a valid UUID")),
                },
              ]}
              style={{ display: showReferral ? "block" : "none" }}
            >
              <Input placeholder="e.g. a1b2c3d4-e5f6-7890-g1h2-i3j4k5l6m7n8" />
            </Form.Item>

            {isEditing && (
              <Form.Item name="is_active" valuePropName="checked">
                <Checkbox>Active</Checkbox>
              </Form.Item>
            )}
          </Form>
        </Modal>
      </div>
    </>
  );
};

export default EndUserManagement;


