import { useEffect, useState } from "react";
import {
  Table,
  Input,
  Button,
  Form,
  Modal,
  Select,
  message,
  Dropdown,
  Menu,
  Popconfirm,
  Tag,
} from "antd";
import {
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  UserAddOutlined,
  MoreOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import { userService } from "../services/service";

const { Option } = Select;

const User = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();

  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editUserId, setEditUserId] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [messageApi, contextHolder] = message.useMessage();

  // Pagination and filters
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [orderBy, setOrderBy] = useState("desc");
  const [filterStatus, setFilterStatus] = useState("active");
  const [roleFilter, setRoleFilter] = useState(null);

  // Fetch users
  const fetchUsers = async (page = currentPage, search = searchText) => {
    setLoading(true);
    try {
      const fetchAll = searchText.trim() !== "";
      const res = await userService.getAllUsers({
        filter: filterStatus,
        page: fetchAll ? 1 : page,
        limit: fetchAll ? 100000 : pageSize,
        orderBy,
        role: roleFilter || undefined,
        search: search || undefined,
      });

      const resData = res.data?.data?.data || {};
      const rawList = Array.isArray(resData.admins) ? resData.admins : [];

      const formatted = rawList.map((u) => ({
        id: u.id,
        name: u.admin_username,
        email: u.admin_email,
        phone: u.admin_phone,
        role: u.role,
        status: u.is_active ? "Active" : "Inactive",
      }));

      setUserData(formatted);
      setTotalUsers(resData.total || rawList.length);
      setCurrentPage(resData.currentPage || page);
    } catch (err) {
      console.error("Fetch Error:", err.response?.data || err.message);
      messageApi.error(err.response?.data?.message || "Data Not Found");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [currentPage, pageSize, orderBy, filterStatus, roleFilter, searchText]);

  useEffect(() => {
    fetchUsers();
  }, [currentPage, pageSize, orderBy, filterStatus, roleFilter]);

  const handleTableChange = (pagination, _filters, sorter) => {
    setCurrentPage(pagination.current);
    setPageSize(pagination.pageSize);
    if (sorter.order) {
      setOrderBy(sorter.order === "ascend" ? "asc" : "desc");
    }
  };

  const handleAddUser = () => {
    setIsEditMode(false);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEdit = (record) => {
    setIsEditMode(true);
    setEditUserId(record.id);
    form.setFieldsValue({
      username: record.name,
      email: record.email,
      phone: record.phone,
      password: "",
      role: record.role,
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (record) => {
    setLoading(true);
    try {
      await userService.deleteUser(record.id);
      messageApi.success("Admin deactivated successfully");
      fetchUsers();
    } catch (err) {
      console.error("Delete Error:", err.response?.data || err.message);
      messageApi.error(err.response?.data?.message || "Failed to deactivate");
    } finally {
      setLoading(false);
    }
  };

  const onFinish = async (values) => {
    setLoading(true);
    try {
      if (isEditMode) {
        const payload = {
          admin_username: values.username,
          admin_email: values.email,
          admin_phone: values.phone,
          role: values.role,
          ...(values.password && { password: values.password }),
        };
        await userService.updateUser(editUserId, payload);
        messageApi.success("Admin updated successfully");
      } else {
        const payload = {
          username: values.username,
          email: values.email,
          phone: values.phone,
          role: values.role,
          ...(values.password && { password: values.password }),
        };
        await userService.createUser(payload);
        messageApi.success("Admin registered successfully");
      }

      form.resetFields();
      setIsModalVisible(false);
      fetchUsers();
    } catch (err) {
      console.error("Operation Error:", err.response?.data || err.message);
      messageApi.error(err.response?.data?.message || "Operation failed");
    } finally {
      setLoading(false);
    }
  };

  const handleRoleFilterChange = (value) => {
    setRoleFilter(value);
    setCurrentPage(1);
  };

  // const filteredData = userData.filter((u) => {
  //   const search = searchText.toLowerCase().trim();
  //   const matchesSearch =
  //     u.name.toLowerCase().startsWith(search) ||
  //     u.email.toLowerCase().startsWith(search);
  //   const matchesRole = roleFilter ? u.role === roleFilter : true;
  //   return matchesSearch && matchesRole;
  // });
  const filteredData = userData
    .filter((u) => u.status === "Active") // Only Active
    .filter((u) => {
      const search = searchText.toLowerCase().trim();
      const matchesSearch =
        u.name.toLowerCase().includes(search) || // better: includes, not startsWith
        u.email.toLowerCase().includes(search);
      const matchesRole = roleFilter ? u.role === roleFilter : true;
      return matchesSearch && matchesRole;
    });
  const columns = [
    {
      title: "S.No",
      key: "sno",
      width: 70,
      render: (_, __, i) => (currentPage - 1) * pageSize + i + 1,
      fixed: "left",
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      sorter: true,
      render: (text) =>
        text ? text.charAt(0).toUpperCase() + text.slice(1) : "-",
    },
    { title: "Email", dataIndex: "email", key: "email" },
    { title: "Phone", dataIndex: "phone", key: "phone" },
    { title: "Role", dataIndex: "role", key: "role" },
    // {
    //   title: "Status",
    //   dataIndex: "status",
    //   key: "status",
    //   render: (_, record) => (
    //     <Tag color={record.status === "Active" ? "green" : "red"}>
    //       {record.status}
    //     </Tag>
    //   ),
    // },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 150,
      filters: [
        { text: "Active", value: "Active" },
        { text: "Inactive", value: "Inactive" },
      ],
      onFilter: (value, record) => record.status === value,
      render: (_, record) => (
        <Tag color={record.status === "Active" ? "green" : "red"}>
          {record.status}
        </Tag>
      ),
    },

    {
      title: "Actions",
      key: "actions",
      render: (_, record) => {
        const menu = (
          <Menu>
            <Menu.Item
              key="edit"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            >
              Edit
            </Menu.Item>
            <Menu.Item
              key="delete"
              icon={<DeleteOutlined />}
              disabled={record.status === "Inactive"}
            >
              <Popconfirm
                title="Are you sure you want to delete this admin?"
                onConfirm={() => handleDelete(record)}
                okText="Yes"
                cancelText="No"
                placement="topLeft"
              >
                <span className="!text-red-500">Delete</span>
              </Popconfirm>
            </Menu.Item>
          </Menu>
        );

        return (
          <Dropdown overlay={menu} trigger={["click"]}>
            <Button icon={<MoreOutlined />} type="text" />
          </Dropdown>
        );
      },
    },
  ];

  const handleDownloadPdf = async () => {
    try {
      setLoading(true);
      const res = await userService.getAllUsers({
        export: "pdf",
        // is_master: true,
        filter: filterStatus,
        orderBy,
        role: roleFilter || undefined,
        search: searchText || undefined,
        page: 1,
        limit: 100000,
      });

      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `AdminUsers-${new Date().toISOString().split("T")[0]}.pdf`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      messageApi.success("PDF download started");
    } catch (err) {
      console.error("PDF Download Error:", err.response?.data || err.message);
      messageApi.error("Failed to download PDF");
    } finally {
      setLoading(false);
    }
  };
  // const handleDownloadPdf = async () => {
  //   try {
  //     setLoading(true);
  //     const res = await userService.getAllUsers({
  //       export: "pdf",
  //       is_master: true,
  //       filter: "active", // Only active
  //       orderBy,
  //       role: roleFilter || undefined,
  //       search: searchText || undefined,
  //       page: 1,
  //       limit: 100000,
  //     });

  //     if (!res?.data || res.data.size === 0) {
  //       messageApi.warning("No active users found to download.");
  //       return;
  //     }

  //     const blob = new Blob([res.data], { type: "application/pdf" });
  //     const url = window.URL.createObjectURL(blob);
  //     const link = document.createElement("a");
  //     link.href = url;
  //     link.setAttribute("download", `ActiveAdmins-${new Date().toISOString().split("T")[0]}.pdf`);
  //     document.body.appendChild(link);
  //     link.click();
  //     document.body.removeChild(link);
  //     window.URL.revokeObjectURL(url);

  //     messageApi.success("Active admins PDF downloaded successfully");
  //   } catch (err) {
  //     console.error("PDF Download Error:", err);
  //     messageApi.error(err.response?.data?.message || "Failed to download PDF");
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  return (
    <>
      {contextHolder}
      <div className="p-4 min-h-screen flex flex-col">
        <h1 className="text-3xl font-semibold mb-5">Admins</h1>

        <div className="mb-5 flex flex-wrap gap-3 justify-between items-center">
          <Input
            placeholder="Search admin by name"
            prefix={<SearchOutlined />}
            className="max-w-md w-full"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
            style={{
              width: "300px",
              border: "1px solid #e5e7eb",
              borderRadius: "10px",
            }}
          />

          <div className="flex gap-2">
            <Button
              onClick={handleDownloadPdf}
              loading={loading}
              icon={<DownloadOutlined />}
              className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
            >
              Download PDF
            </Button>

            <Button
              type="primary"
              icon={<UserAddOutlined />}
              onClick={handleAddUser}
              className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
            >
              Add User
            </Button>
          </div>
        </div>

        <Modal
          title={isEditMode ? "Edit Admin" : "Register Admin"}
          open={isModalVisible}
          onCancel={() => setIsModalVisible(false)}
          footer={[
            <Button
              key="cancel"
              onClick={() => setIsModalVisible(false)}
              danger
            >
              Cancel
            </Button>,
            <Button
              key="submit"
              type="primary"
              loading={loading}
              onClick={() => form.submit()}
              className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
            >
              {isEditMode ? "Update User" : "Add User"}
            </Button>,
          ]}
        >
          <Form
            key={isEditMode ? "edit" : "add"}
            form={form}
            layout="vertical"
            onFinish={onFinish}
            initialValues={{ role: "Admin" }}
          >
            <Form.Item
              name="username"
              label="Username"
              rules={[{ required: true, message: "Please enter a username" }]}
            >
              <Input
                placeholder="Username"
                onChange={(e) => {
                  const value = e.target.value;
                  const formatted = value.replace(/\b\w/g, (char) =>
                    char.toUpperCase()
                  );
                  form.setFieldsValue({ username: formatted });
                }}
              />
            </Form.Item>

            <Form.Item
              name="email"
              label="Email"
              rules={[
                { required: true, message: "Please enter an email" },
                { type: "email", message: "Please enter a valid email" },
              ]}
            >
              <Input placeholder="Email" />
            </Form.Item>

            <Form.Item
              name="phone"
              label="Phone"
              rules={[
                { required: true, message: "Please enter a phone number" },
                {
                  pattern: /^[6-9][0-9]{9}$/,
                  message:
                    "Enter a valid 10-digit mobile number starting with 6-9",
                },
              ]}
            >
              <Input
                placeholder="Enter your phone number"
                maxLength={10}
                onKeyPress={(e) => {
                  if (!/[0-9]/.test(e.key)) e.preventDefault();
                }}
              />
            </Form.Item>

            <Form.Item
              name="password"
              label="Password"
              rules={
                !isEditMode
                  ? [
                      { required: true, message: "Please enter a password" },
                      {
                        min: 6,
                        message: "Password must be at least 6 characters long",
                      },
                    ]
                  : []
              }
            >
              <Input.Password
                placeholder={isEditMode ? "(unchanged)" : "Password"}
                disabled={isEditMode}
              />
            </Form.Item>

            <Form.Item
              name="role"
              label="Role"
              rules={[{ required: true, message: "Please select a role" }]}
            >
              <Select>
                <Option value="Admin">Admin</Option>
              </Select>
            </Form.Item>
          </Form>
        </Modal>

        <Table
          columns={columns}
          dataSource={filteredData}
          loading={loading}
          rowKey="id"
          pagination={{
            current: currentPage,
            pageSize,
            total: totalUsers,
            showSizeChanger: true,
            showTotal: (t) => `Total ${t} Users`,
            pageSizeOptions: ["10", "20", "50", "100"],
          }}
          onChange={handleTableChange}
          className="overflow-auto"
        />
      </div>
    </>
  );
};

export default User;
