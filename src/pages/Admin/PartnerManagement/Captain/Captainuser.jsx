
import { useEffect, useState, useCallback } from "react";
import {
  Table,
  Tag,
  message,
  Avatar,
  Button,
  Modal,
  Form,
  Input,
  Space,
  Popconfirm,
  Dropdown,
  Menu,
  Upload,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  MoreOutlined,
  UploadOutlined,
  SearchOutlined,
  DownloadOutlined,
  DeleteOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import imageCompression from "browser-image-compression";
import { CaptainServices } from "../../services/captainservice";

const compressOptions = { maxSizeMB: 2, maxWidthOrHeight: 1024 };

const CaptainUser = () => {
  const [allUsers, setAllUsers] = useState([]); // Store all users from API
  const [filteredUsers, setFilteredUsers] = useState([]); // Users after client-side filtering
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const [messageApi, contextHolder] = message.useMessage();
  const [statusFilter, setStatusFilter] = useState(null);
  const [modal, setModal] = useState({
    visible: false,
    mode: "create",
    record: null,
  });
  const [fileList, setFileList] = useState({ image: [], selfi_image: [] });
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewImage, setPreviewImage] = useState("");
  const [previewTitle, setPreviewTitle] = useState("");
  const [isEditMode, setIsEditMode] = useState(false);

  const handleFileChange =
    (field) =>
    ({ fileList }) => {
      setFileList((prev) => ({ ...prev, [field]: fileList || [] }));
    };

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  // Client-side filtering function
  const applyFilters = useCallback((users, searchVal, status) => {
    let filtered = [...users];

    // Apply search filter
    if (searchVal && searchVal.trim() !== "") {
      const searchLower = searchVal.toLowerCase().trim();
      filtered = filtered.filter((user) => {
        const name = user.name?.toLowerCase() || "";
        const phone = user.phone?.toLowerCase() || "";
        const email = user.email?.toLowerCase() || "";
        const captainId = user.captain_id?.toLowerCase() || "";

        return (
          name.includes(searchLower) ||
          phone.includes(searchLower) ||
          email.includes(searchLower) ||
          captainId.includes(searchLower)
        );
      });
    }

    // Apply status filter
    if (status !== null && status !== undefined) {
      filtered = filtered.filter((user) => user.is_active === status);
    }

    return filtered;
  }, []);

  const fetchCaptains = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: 1,
        limit: 1000, // Fetch all records for client-side filtering
      };

      console.log("Fetching all captains from API");

      const response = await CaptainServices.getCaptains(params);
      console.log("API Response:", response.data);
      const { users } = response.data.data.data;

      // Add captain_id to all users
      const usersWithCaptainId = users.map((user, index) => ({
        ...user,
        captain_id: `CAPTAGQQ-${index + 1}`,
      }));

      setAllUsers(usersWithCaptainId);
      console.log(`Fetched ${usersWithCaptainId.length} total users from API`);
    } catch (err) {
      console.error("Fetch error:", err);
      messageApi.error("Failed to fetch captains");
      setAllUsers([]);
    } finally {
      setLoading(false);
    }
  }, [messageApi]);

  // Apply filters whenever allUsers, search, or statusFilter changes
  useEffect(() => {
    const filtered = applyFilters(allUsers, debouncedSearch, statusFilter);
    setFilteredUsers(filtered);
    setTotalRecords(filtered.length);
    setCurrentPage(1); // Reset to first page when filters change

    console.log(
      `Applied filters - Total: ${allUsers.length}, Filtered: ${filtered.length}`
    );
    if (statusFilter !== null) {
      console.log(`Status filter: ${statusFilter ? "Active" : "Inactive"}`);
    }
  }, [allUsers, debouncedSearch, statusFilter, applyFilters]);

  // Fetch data on mount
  useEffect(() => {
    fetchCaptains();
  }, [fetchCaptains]);

  // Get paginated data for current page
  const getPaginatedData = () => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredUsers.slice(startIndex, endIndex);
  };

  const openCreateModal = () => {
    setModal({ visible: true, mode: "create", record: null });
    setIsEditMode(false);
    form.resetFields();
    setFileList({ image: [], selfi_image: [] });
  };

  const openEditModal = (record) => {
    setModal({ visible: true, mode: "edit", record });
    setIsEditMode(true);
    form.setFieldsValue({
      name: record.name,
      phone: record.phone,
      email: record.email || "",
      password: record.password || "",
    });
    setFileList({
      image: record.image
        ? [
            {
              uid: "-1",
              name: "image.png",
              status: "done",
              url: `data:image/png;base64,${record.image}`,
            },
          ]
        : [],
      selfi_image: record.selfi_image
        ? [
            {
              uid: "-2",
              name: "selfie.png",
              status: "done",
              url: `data:image/png;base64,${record.selfi_image}`,
            },
          ]
        : [],
    });
  };

  const handleDelete = async (id) => {
    setLoading(true);
    try {
      await CaptainServices.deleteCaptain(id);
      messageApi.success("Captain deleted successfully");
      await fetchCaptains(); // Refresh data
    } catch (err) {
      console.error(err);
      messageApi.error("Failed to delete captain");
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (id) => {
    try {
      const response = await CaptainServices.restoreCaptain(id);
      if (response.status === 200 || response.status === 201) {
        messageApi.success("User restored successfully");
        await fetchCaptains(); // Refresh data
      } else {
        messageApi.error("Error restoring the captain user");
      }
    } catch (err) {
      console.error(err);
      messageApi.error("Restore failed");
    }
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      const formData = new FormData();
      formData.append("name", values.name);
      formData.append("phone", values.phone);
      formData.append("email", values.email || "");
      formData.append("password", values.password || "");

      for (const field of ["image", "selfi_image"]) {
        const fileItem = fileList[field]?.[0];
        if (fileItem?.originFileObj) {
          const compressed = await imageCompression(
            fileItem.originFileObj,
            compressOptions
          );
          formData.append(field, compressed, compressed.name);
        } else if (modal.mode === "edit" && !fileItem?.url) {
          formData.append(field, "");
        }
      }

      let response;
      if (modal.mode === "create") {
        response = await CaptainServices.createCaptain(formData);
        if (response.status === 200 || response.status === 201) {
          messageApi.success("Captain created successfully");
        } else {
          messageApi.error("Failed to create captain user");
          return;
        }
      } else {
        response = await CaptainServices.updateCaptain(
          modal.record.id,
          formData
        );
        if (response.status === 200) {
          messageApi.success("Captain updated successfully");
        } else {
          messageApi.error("Failed to update captain user");
          return;
        }
      }

      setModal({ visible: false, mode: "create", record: null });
      setIsEditMode(false);
      form.resetFields();
      setFileList({ image: [], selfi_image: [] });
      await fetchCaptains(); // Refresh data
    } catch (err) {
      if (err?.errorFields) return;
      console.error(err);
      messageApi.error(err.message || "Operation failed");
    } finally {
      setLoading(false);
    }
  };

  const handlePreview = (url, title) => {
    setPreviewImage(url);
    setPreviewTitle(title);
    setPreviewVisible(true);
  };

  const handleDownloadCaptainPDF = async () => {
    try {
      const res = await CaptainServices.getCaptains({
        exportType: "pdf",
        is_master: true,
        view: true,
      });
      if (!(res.data instanceof Blob)) {
        messageApi.error("Server did not return a valid PDF file.");
        return;
      }
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `captain-users_${new Date().toISOString().split("T")[0]}.pdf`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      messageApi.success("Downloading Captain Users PDF...");
    } catch (err) {
      console.error("PDF download failed", err);
      messageApi.error("Failed to download Captain Users PDF");
    }
  };

  const handleTableChange = (pagination, filters) => {
    console.log("Table onChange - filters:", filters);

    // Handle pagination changes
    if (pagination.current !== currentPage) {
      setCurrentPage(pagination.current);
    }
    if (pagination.pageSize !== pageSize) {
      setPageSize(pagination.pageSize);
      setCurrentPage(1);
    }

    // Handle status filter changes
    const activeFilter = filters.is_active;
    console.log("Active filter received:", activeFilter);

    if (activeFilter && activeFilter.length > 0) {
      const filterValue = activeFilter[0];
      console.log("Setting status filter to:", filterValue, typeof filterValue);
      setStatusFilter(filterValue);
    } else {
      console.log("Clearing status filter - showing all records");
      setStatusFilter(null);
    }
  };

  const columns = [
    {
      title: "S.No.",
      render: (_, __, index) => (currentPage - 1) * pageSize + index + 1,
      width: 70,
    },
    {
      title: "Captain_id",
      dataIndex: "captain_id",
      key: "captain_id",
      render: (captainId) => captainId || "-",
      width: 150,
    },
    {
      title: "Image",
      dataIndex: "image",
      render: (img, record) =>
        img ? (
          <Avatar
            src={`data:image/png;base64,${img}`}
            style={{ cursor: "pointer" }}
            onClick={() =>
              handlePreview(
                `data:image/png;base64,${img}`,
                `Image of ${record.name}`
              )
            }
          />
        ) : (
          <Tag className="!bg-amber-200">No Image</Tag>
        ),
      width: 100,
    },
    {
      title: "Selfie",
      dataIndex: "selfi_image",
      render: (img, record) =>
        img ? (
          <Avatar
            src={`data:image/png;base64,${img}`}
            style={{ cursor: "pointer" }}
            onClick={() =>
              handlePreview(
                `data:image/png;base64,${img}`,
                `Selfie of ${record.name}`
              )
            }
          />
        ) : (
          <Tag className="!bg-yellow-200">No Selfie</Tag>
        ),
      width: 100,
    },
    {
      title: "Name",
      dataIndex: "name",
      render: (t) =>
        t ? t.charAt(0).toUpperCase() + t.slice(1).toLowerCase() : "-",
      width: 150,
    },
    {
      title: "Phone",
      dataIndex: "phone",
      render: (t) => t || "-",
      width: 130,
    },
    {
      title: "Email",
      dataIndex: "email",
      render: (t) => t || "-",
      width: 200,
    },
    {
      title: "Status",
      dataIndex: "is_active",
      key: "is_active",
      filters: [
        { text: "Active", value: true },
        { text: "Inactive", value: false },
      ],
      filteredValue: statusFilter !== null ? [statusFilter] : null,
      render: (status) => (
        <Tag color={status ? "green" : "red"}>
          {status ? "Active" : "Inactive"}
        </Tag>
      ),
      width: 100,
    },
    {
      title: "Actions",
      render: (_, record) => (
        <Dropdown
          trigger={["click"]}
          overlay={
            <Menu>
              <Menu.Item key="edit" onClick={() => openEditModal(record)}>
                <Space>
                  <EditOutlined /> Edit
                </Space>
              </Menu.Item>
              <Menu.Item key="delete" icon={<DeleteOutlined />}>
                <Popconfirm
                  title="Are you sure you want to delete this captain?"
                  onConfirm={() => handleDelete(record.id)}
                  okText="Yes"
                  cancelText="No"
                >
                  <span style={{ cursor: "pointer", color: "red" }}>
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
        >
          <Button icon={<MoreOutlined />} />
        </Dropdown>
      ),
      width: 80,
      fixed: "right",
    },
  ];

  return (
    <>
      {contextHolder}
      <div className="p-2 bg-gray-100">
        <div className="flex justify-between gap-4 mb-4">
          <Input
            placeholder="Search by name, phone, email"
            prefix={<SearchOutlined />}
            allowClear
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              border: "1px solid #e5e7eb",
              width: "300px",
              borderRadius: "10px",
            }}
          />
          <div className="flex gap-4">
            <Button
              onClick={handleDownloadCaptainPDF}
              loading={loading}
              icon={<DownloadOutlined />}
              className="w-full sm:w-auto !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
            >
              Export PDF
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={openCreateModal}
              className="!bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white"
            >
              Add Captain
            </Button>
          </div>
        </div>
        <Table
          className="overflow-auto"
          columns={columns}
          dataSource={getPaginatedData()}
          rowKey="id"
          loading={loading}
          onChange={handleTableChange}
          pagination={{
            current: currentPage,
            pageSize,
            total: totalRecords,
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50", "100"],
            showTotal: (total, range) =>
              `Showing ${range[0]}–${range[1]} of ${total} Captain Users`,
          }}
          scroll={{ x: 1200 }}
        />
        <Modal
          title={modal.mode === "create" ? "Add Captain" : "Edit Captain"}
          open={modal.visible}
          destroyOnClose
          onOk={handleModalOk}
          okText={modal.mode === "create" ? "Create" : "Update"}
          confirmLoading={loading}
          onCancel={() => {
            setModal({ visible: false, mode: "create", record: null });
            setIsEditMode(false);
          }}
          okButtonProps={{
            className:
              "!bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white",
          }}
          cancelButtonProps={{ danger: true }}
        >
          <Form form={form} layout="vertical">
            <Form.Item
              name="name"
              label="Name"
              rules={[
                { required: true, message: "Please enter name" },
                {
                  pattern: /^[A-Za-z\s]+$/,
                  message: "Name can only contain alphabets and spaces",
                },
              ]}
            >
              <Input placeholder="Captain name" />
            </Form.Item>
            <Form.Item
              name="phone"
              label="Phone"
              rules={[
                { required: true, message: "Please enter a phone number" },
                {
                  pattern: /^[0-9]{10}$/,
                  message: "Enter a valid 10-digit number",
                },
              ]}
            >
              <Input
                placeholder="Enter 10-digit phone number"
                maxLength={10}
                onKeyPress={(e) => {
                  if (!/[0-9]/.test(e.key)) e.preventDefault();
                }}
              />
            </Form.Item>
            <Form.Item
              name="email"
              label="Email"
              rules={[{ type: "email", message: "Enter a valid email" }]}
            >
              <Input placeholder="Email address" />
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
                placeholder={isEditMode ? "(unchanged)" : "Enter password"}
                disabled={isEditMode}
              />
            </Form.Item>
            {["image", "selfi_image"].map((field) => (
              <Form.Item
                key={field}
                name={field}
                label={field === "image" ? "Image" : "Selfie Image"}
              >
                <Upload
                  beforeUpload={(file) => {
                    const isImage = file.type.startsWith("image/");
                    const isLt2M = file.size / 1024 / 1024 < 2;
                    if (!isImage)
                      messageApi.error("You can only upload image files!");
                    if (!isLt2M)
                      messageApi.error("Image must be smaller than 2MB!");
                    return isImage && isLt2M ? false : Upload.LIST_IGNORE;
                  }}
                  accept="image/png,image/jpeg,image/jpg"
                  maxCount={1}
                  fileList={fileList[field]}
                  onChange={handleFileChange(field)}
                >
                  <Button icon={<UploadOutlined />}>
                    Upload {field === "image" ? "Image" : "Selfie"} (Max 2MB)
                  </Button>
                </Upload>
              </Form.Item>
            ))}
          </Form>
        </Modal>
        <Modal
          open={previewVisible}
          title={previewTitle}
          footer={null}
          onCancel={() => setPreviewVisible(false)}
        >
          <img
            alt="Preview"
            style={{ width: "100%", borderRadius: "10px" }}
            src={previewImage}
          />
        </Modal>
      </div>
    </>
  );
};

export default CaptainUser;
