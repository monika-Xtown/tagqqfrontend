import {
  Table,
  Button,
  Tag,
  Input,
  Select,
  message,
  Col,
  Dropdown,
  Menu,
  Popconfirm,
  Row,
  Modal,
  Form,
  Input as AntInput,
} from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  MoreOutlined,
  UndoOutlined,
  EyeOutlined,
  PlusOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import { useEffect, useState, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import debounce from "lodash/debounce";
import dayjs from "dayjs";
import { partnerServices } from "../services/Usermanagement";

const { Option } = Select;

const UserTable = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sorter, setSorter] = useState({ orderBy: "createdAt", order: "desc" });
  const [searchText, setSearchText] = useState("");
  const [filterStatus, setFilterStatus] = useState("active");
  const [partnerType, setPartnerType] = useState("all");
  const [messageApi, contextHolder] = message.useMessage();
  const [agentModalOpen, setAgentModalOpen] = useState(false);
  const [selectedAgents, setSelectedAgents] = useState([]);
  const [selectedPartner, setSelectedPartner] = useState("");
  const [agentPage, setAgentPage] = useState(1);
  const [agentPageSize, setAgentPageSize] = useState(5);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [currentPartnerId, setCurrentPartnerId] = useState("");
  const [createForm] = Form.useForm();
  const [isFallbackSearch, setIsFallbackSearch] = useState(false);

  useEffect(() => {
    const fromCard = location.state?.partnerType;
    if (fromCard) {
      setPartnerType(fromCard);
      setCurrentPage(1);
    }
  }, [location.state]);

  const apiType =
    partnerType === "all"
      ? undefined
      : partnerType === "delivery"
        ? "delivery_partner"
        : partnerType;

  // Fetch partners from API
  const fetchPartners = async (params) => {
    try {
      const res = await partnerServices.listPartners(params);
      const block = res.data?.data || {};
      return {
        data: block.data || [],
        meta: block.meta || {},
      };
    } catch (err) {
      throw err;
    }
  };

  // Debounced fetch with smart search logic
  const debouncedFetch = useCallback(
    debounce(async (params) => {
      setLoading(true);
      setIsFallbackSearch(false);

      try {
        const baseParams = {
          search: params.search || "",
          partner_type: apiType,
          page: currentPage,
          limit: pageSize,
          orderBy: sorter.orderBy,
          order: sorter.order,
          is_active: filterStatus,
          isagents: true,
          is_master: true,
        };

        let finalData = [];
        let finalTotal = 0;

        // Fetch data from API
        const { data, meta } = await fetchPartners(baseParams);

        if (params.search) {
          // Step 1: Filter for names starting with search term
          const startsWithMatches = data.filter((item) =>
            item.name?.toLowerCase().startsWith(params.search.toLowerCase())
          );

          if (startsWithMatches.length > 0) {
            // Use "starts with" results
            finalData = startsWithMatches.slice(
              (currentPage - 1) * pageSize,
              currentPage * pageSize
            );
            finalTotal = startsWithMatches.length;
          } else {
            // Step 2: Fallback to "contains"
            setIsFallbackSearch(true);
            const containsMatches = data.filter((item) =>
              item.name?.toLowerCase().includes(params.search.toLowerCase())
            );
            finalData = containsMatches.slice(
              (currentPage - 1) * pageSize,
              currentPage * pageSize
            );
            finalTotal = containsMatches.length;
          }
        } else {
          // No search term → use all data
          finalData = data;
          finalTotal = meta.total || 0;
        }

        // Format data
        const formatted = finalData.map((i) => ({
          key: i.id,
          id: i.id,
          name: i.name,
          email: i.email,
          phone: i.phone,
          address1: i.address1,
          address2: i.address2,
          district: i.district,
          state: i.state,
          country: i.country,
          pincode: i.pincode,
          gst_in: i.gst_in,
          udyog_aadhar: i.udyog_aadhar,
          agents: i.agents || [],
          role:
            i.partner_type === "showroom"
              ? "Company"
              : i.partner_type === "workshop"
                ? "Workshop Partner"
                : i.partner_type === "ambulance"
                  ? "Ambulance Partner"
                  : i.partner_type === "delivery_partner"
                    ? "Delivery Partner"
                    : "Unknown",
          status: i.is_active ? "Active" : "Inactive",
        }));

        setUserData(formatted);
        setTotal(finalTotal);
      } catch (err) {
        messageApi.error(err?.response?.data?.message || "Failed to load data");
        setUserData([]);
        setTotal(0);
      } finally {
        setLoading(false);
      }
    }, 500),
    [apiType, currentPage, pageSize, sorter, filterStatus, messageApi]
  );

  // Trigger fetch on changes
  useEffect(() => {
    debouncedFetch({
      search: searchText.trim(),
    });
  }, [
    searchText,
    partnerType,
    currentPage,
    pageSize,
    sorter,
    filterStatus,
    debouncedFetch,
  ]);

  // Handle PDF download
  const handleDownloadPDF = async () => {
    try {
      const params = {
        export: "pdf",
        search: searchText || "",
        partner_type: apiType,
        is_active: filterStatus,
        isagents: true,
        is_master: true,
      };
      const res = await partnerServices.listPartners(params);
      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `EndUsers_${new Date().toISOString().split("T")[0]}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      messageApi.success("PDF downloaded successfully");
    } catch (err) {
      console.error("PDF download error", err);
      messageApi.error("Failed to download PDF");
    }
  };

  // Table change handler
  const handleTableChange = (pag, _f, sort) => {
    setCurrentPage(pag.current);
    setPageSize(pag.pageSize);
    setSorter(
      sort.order
        ? {
          orderBy: sort.field,
          order: sort.order === "ascend" ? "asc" : "desc",
        }
        : { orderBy: "createdAt", order: "desc" }
    );
  };

  const handleEdit = (r) => navigate(`/user-management/edit/${r.id}`);

  const handleDelete = async (r) => {
    try {
      await partnerServices.deletePartner(r.id);
      messageApi.success("Deleted");
      setCurrentPage(1);
    } catch {
      messageApi.error("Delete failed");
    }
  };

  const handleRestore = async (id) => {
    try {
      await partnerServices.restorePartner(id);
      messageApi.success("Restored");
      setCurrentPage(1);
    } catch {
      messageApi.error("Restore failed");
    }
  };

  const handleViewAgents = (pName, agentsArr) => {
    setSelectedPartner(pName);
    setSelectedAgents(agentsArr);
    setAgentPage(1);
    setAgentModalOpen(true);
  };

  const openCreateUserModal = (partner) => {
    setCurrentPartnerId(partner.id);
    createForm.resetFields();
    setCreateModalOpen(true);
  };

  const handleCreateSubmit = async () => {
    try {
      const values = await createForm.validateFields();
      const payload = { ...values, partner_id: currentPartnerId };
      setCreating(true);
      await partnerServices.createPartnerUser(payload);
      messageApi.success("User created successfully");
      setCreateModalOpen(false);
    } catch (err) {
      if (err.errorFields) return;
      messageApi.error(err?.response?.data?.message || "Failed to create user");
    } finally {
      setCreating(false);
    }
  };

  const columns = [
    {
      title: "S.No",
      key: "idx",
      width: 60,
      render: (_, __, i) => (currentPage - 1) * pageSize + i + 1,
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      sorter: true,
      render: (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : "-"),
    },
    { title: "Email", dataIndex: "email", key: "email" },
    { title: "Phone", dataIndex: "phone", key: "phone" },
 {
  title: "Address",
  key: "address",
  width: 260,
  render: (_, r) =>
    [r.address1, r.address2, r.district, r.state, r.country]
      .filter(Boolean)
      .map(str => str.charAt(0).toUpperCase() + str.slice(1).toLowerCase())
      .join(", "),
}
,
    { title: "Pincode", dataIndex: "pincode", key: "pincode" },
    { title: "GST IN", dataIndex: "gst_in", key: "gst_in" },
    {
      title: "Partner Type",
      dataIndex: "role",
      key: "role",
      render: (r) => {
        const map = {
          Company: "green",
          "Workshop Partner": "blue",
          "Ambulance Partner": "red",
          "Delivery Partner": "orange",
        };
        return <Tag color={map[r]}>{r}</Tag>;
      },
    },
    {
      title: "Add User",
      key: "add_user",
      width: 120,
      render: (_, record) => (
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => openCreateUserModal(record)}
          className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
        >
          Create User
        </Button>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      width: 110,
      render: (_, r) => {
        const menu = (
          <Menu>
            <Menu.Item
              icon={<EyeOutlined />}
              onClick={() => handleViewAgents(r.name, r.agents)}
            >
              View Users
            </Menu.Item>
            <Menu.Item icon={<EditOutlined />} onClick={() => handleEdit(r)}>
              Edit
            </Menu.Item>
            <Menu.Item icon={<DeleteOutlined />}>
              <Popconfirm
                title="You Want Delete This Partner ?"
                onConfirm={() => handleDelete(r)}
                okText="Yes"
                cancelText="No"
              >
                <span className="text-red-500">Delete</span>
              </Popconfirm>
            </Menu.Item>
          </Menu>
        );
        return (
          <Dropdown overlay={menu} trigger={["click"]} placement="bottomRight">
            <Button type="text" icon={<MoreOutlined />} />
          </Dropdown>
        );
      },
    },
  ];

  const agentColumns = [
    {
      title: "S.No",
      key: "idx",
      width: 60,
      render: (_, __, i) => (agentPage - 1) * agentPageSize + i + 1,
    },
    {
      title: "Agent User Name",
      dataIndex: "useragent_name",
      key: "useragent_name",
      render: (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : "-"),
    },
    { title: "Email", dataIndex: "email", key: "email" },
    { title: "Phone", dataIndex: "phone", key: "phone" },
    {
      title: "Created",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (d) => (d ? dayjs(d).format("YYYY-MM-DD") : "-"),
    },
    {
      title: "Active",
      dataIndex: "is_active",
      key: "is_active",
      render: (flag) => (
        <Tag color={flag ? "green" : "red"}>{flag ? "Active" : "Inactive"}</Tag>
      ),
    },
  ];

  return (
    <>
      {contextHolder}

      {/* Create User Modal */}
      <Modal
        open={createModalOpen}
        title="Create User"
        onCancel={() => setCreateModalOpen(false)}
        onOk={handleCreateSubmit}
        confirmLoading={creating}
        okText="Create"
      >
        <Form form={createForm} layout="vertical">
          <Form.Item
            label="User Name"
            name="useragent_name"
            rules={[{ required: true, message: "Please enter user name" }]}
          >
            <AntInput />
          </Form.Item>
          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: "Please enter email" },
              { type: "email", message: "Invalid email" },
            ]}
          >
            <AntInput />
          </Form.Item>
          <Form.Item
            label="Phone"
            name="phone"
            rules={[
              { required: true, message: "Please enter phone" },
              {
                pattern: /^\d{10}$/,
                message: "Enter a valid 10-digit number",
              },
            ]}
          >
            <AntInput />
          </Form.Item>
          <Form.Item label="Role" name="role" initialValue="User">
            <Select>
              <Option value="User">User</Option>
              <Option value="Admin">Admin</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* Agents Modal */}
      <Modal
        open={agentModalOpen}
        title={`Agents for ${selectedPartner}`}
        onCancel={() => setAgentModalOpen(false)}
        footer={null}
        width={900}
      >
        <Table
          rowKey="id"
          columns={agentColumns}
          dataSource={selectedAgents}
          size="small"
          scroll={{ x: "max-content" }}
          pagination={{
            current: agentPage,
            pageSize: agentPageSize,
            total: selectedAgents.length,
            showTotal: (t) => `Total ${t} users`,
            onChange: (p, ps) => {
              setAgentPage(p);
              setAgentPageSize(ps);
            },
            showSizeChanger: false,
          }}
          locale={{ emptyText: "No agents found" }}
        />
      </Modal>

      {/* Main Layout */}
      <div className="flex flex-col min-h-screen p-2 bg-gray-100">
        <Row
          gutter={[16, 16]}
          justify="space-between"
          align="middle"
          className="mb-6 flex-wrap"
        >
          {/* <Col xs={24} sm={24} md={12} lg={8}>
            <div className="flex flex-col gap-2">
              <Input
                prefix={<SearchOutlined />}
                placeholder="Search partners by name..."
                value={searchText}
                onChange={(e) => {
                  setSearchText(e.target.value);
                  setCurrentPage(1);
                }}
                allowClear
                style={{
                  width: "350px",
                  border: "1px solid #e5e7eb",
                  borderRadius: "50px",
                  boxShadow: "0 1px 2px rgba(0,0,0,0.33)",
                }}
              />
              {searchText && (
                <div className="text-xs text-gray-600">
                  {isFallbackSearch
                    ? `No names start with "${searchText}". Showing results containing it.`
                    : `Showing names starting with "${searchText}"`}
                </div>
              )}
            </div>
          </Col> */}
          <Col xs={24} sm={24} md={12} lg={8}>
            <Input
              prefix={<SearchOutlined />}
              placeholder="Search partners by name..."
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                setCurrentPage(1);
              }}
              allowClear
              style={{
                width: "300px",
                border: "1px solid #e5e7eb",
                borderRadius: "10px",
              }}
            />
          </Col>
          <Col xs={24} sm={24} md={12} lg={16}>
            <div className="flex justify-end gap-4 flex-wrap">
              <Button
                icon={<DownloadOutlined />}
                onClick={handleDownloadPDF}
                className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
              >
                Export PDF
              </Button>
              <Select
                value={partnerType}
                onChange={(v) => {
                  setPartnerType(v);
                  setCurrentPage(1);
                }}
                allowClear
                placeholder="Filter by Partner Type"
                style={{ width: 200 }}
              >
                <Option value="all">All</Option>
                <Option value="showroom">Company</Option>
                <Option value="workshop">Workshop Partner</Option>
                <Option value="ambulance">Ambulance Partner</Option>
                <Option value="delivery">Delivery Partner</Option>
              </Select>
            </div>
          </Col>
        </Row>

        {/* Table */}
        {/* <div className="rounded-lg shadow-sm bg-white"> */}
          <Table
            rowKey="id"
            columns={columns}
            dataSource={userData}
            loading={loading}
            pagination={{
              current: currentPage,
              pageSize,
              total,
              showSizeChanger: true,
              // showQuickJumper: true,
              showTotal: (t) => `Total ${t} partners`,
              pageSizeOptions: ["10", "20", "50", "100"],
            }}
            onChange={handleTableChange}
            scroll={{ x: "max-content" }}
            locale={{
              emptyText: searchText
                ? `No partners found for "${searchText}"`
                : "No data available",
            }}
            components={{
              header: {
                cell: (props) => (
                  <th
                    {...props}
                    style={{
                      position: "sticky",
                      top: 0,
                      zIndex: 2,
                      padding: "8px 8px",
                      whiteSpace: "nowrap",
                      background: "#fafafa",
                    }}
                  />
                ),
              },
              body: {
                cell: (props) => (
                  <td
                    {...props}
                    style={{ ...props.style, padding: "8px 12px" }}
                  />
                ),
              },
            }}
          />
        </div>
      {/* </div> */}
    </>
  );
};

export default UserTable;