import { useEffect, useState } from "react";
import {
  Button,
  Form,
  message,
  Modal,
  Select,
  Space,
  Table,
  Tag,
  Popconfirm,
  Dropdown,
  Steps,
  Descriptions,
  Spin,
  Input,
} from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  MoreOutlined,
  AppstoreOutlined,
  TableOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { OrderService } from "../services/orderService";

const statusOptions = ["Processing", "Packing", "Fulfilment"];
const statusColors = {
  Processing: "orange",
  Packing: "blue",
  Fulfilment: "green",
};
const stepIndex = {
  Processing: 0,
  Packing: 1,
  Fulfilment: 2,
};

const AdminOrderTracking = () => {
  const [form] = Form.useForm();
  const [trackingList, setTrackingList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [expandedRowKeys, setExpandedRowKeys] = useState([]);
  const [expandedData, setExpandedData] = useState({});
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [filterStatus, setFilterStatus] = useState("All");
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [viewMode, setViewMode] = useState("table");
  const [searchText, setSearchText] = useState("");
  const [messageApi, contextHolder] = message.useMessage();

  const fetchTrackingList = async () => {
    setLoading(true);
    try {
      const response = await OrderService.getOrderData({
        status: filterStatus === "All" ? undefined : filterStatus,
        page: pagination.current,
        limit: pagination.pageSize,
      });
      // console.log("wrfw", response);

      const raw = response.data || {};
      const data = Array.isArray(raw.data?.data) ? raw.data.data : [];
      const meta = raw.data?.meta || null;

      setTrackingList(data);
      setPagination((prev) => ({
        ...prev,
        current: meta?.currentPage || 1,
        total: meta?.total || data.length,
      }));
    } catch (err) {
      console.error("Fetch error:", err);
      messageApi.error("Data Not Found");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrackingList();
  }, [pagination.current, pagination.pageSize, filterStatus]);

  const handleTableChange = (pag) => {
    setPagination((prev) => ({
      ...prev,
      current: pag.current,
      pageSize: pag.pageSize,
    }));
  };

  const openModal = (record) => {
    setEditingItem(record);
    form.setFieldsValue({ status: record?.status });
    setIsModalVisible(true);
  };

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      if (editingItem) {
        await OrderService.updateOrderTracking(editingItem.id, values);
        messageApi.success("Order tracking updated successfully");
        await fetchTrackingList();
      }
      setIsModalVisible(false);
      form.resetFields();
    } catch (err) {
      console.error("Update error:", err);
      messageApi.error("Failed to update tracking");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await OrderService.deleteOrderTracking(id);
      messageApi.success("Order deleted successfully");
      await fetchTrackingList();
    } catch (err) {
      console.error("Delete error:", err);
      messageApi.error("Failed to delete order");
    }
  };

  const handleExpand = async (expanded, record) => {
    if (expanded) {
      try {
        const response = await OrderService.getOrderById(record.id);
        setExpandedData((prev) => ({
          ...prev,
          [record.id]: response.data?.data,
        }));
        setExpandedRowKeys([record.id]);
      } catch (error) {
        console.error("Expand error:", error);
        messageApi.error("Failed to fetch order details");
      }
    } else {
      setExpandedRowKeys([]);
    }
  };

  const filteredData = trackingList.filter((item) => {
    const search = searchText.toLowerCase();
    return (
      item.payment_id?.toLowerCase().includes(search) ||
      item.user?.username?.toLowerCase().includes(search) ||
      item.user?.email?.toLowerCase().includes(search)
    );
  });

  const columns = [
    {
      title: "S.No",
      width: 70,
      render: (_, __, idx) =>
        (pagination.current - 1) * pagination.pageSize + idx + 1,
    },
    // { title: "Payment ID", dataIndex: "payment_id", width: 120 },
    {
      title: "User Name",
      render: (r) =>
        r.user?.username
          ? r.user.username.charAt(0).toUpperCase() + r.user.username.slice(1)
          : "-",
      width: 150,
    },
    { title: "Email", render: (r) => r.user?.email || "-", width: 200 },
    { title: "Phone", render: (r) => r.user?.phone || "-", width: 150 },
    {
      title: "QR Count",
      dataIndex: "count_of_qr",
      align: "center",
      width: 100,
    },
    {
      title: "Delivery",
      width: 200,
      render: (r) => {
        const d = r.delivery || {};
        return `${d.address1 || ""}, ${d.district || ""}, ${d.pincode || ""}`;
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      width: 120,
      filters: statusOptions.map((s) => ({ text: s, value: s })),
      onFilter: (val, r) => r.status === val,
      render: (s) => <Tag color={statusColors[s] || "default"}>{s}</Tag>,
    },
    {
      title: "Created At",
      dataIndex: "createdAt",
      width: 180,
      render: (val) => new Date(val).toLocaleString(),
    },
    {
      title: "Actions",
      key: "actions",
      width: 100,
      render: (_, r) => (
        <Dropdown
          menu={{
            items: [
              {
                key: "view",
                label: (
                  <Button
                    type="text"
                    icon={<EyeOutlined />}
                    onClick={() => openModal(r)}
                    block
                  >
                    View
                  </Button>
                ),
              },
              {
                key: "edit",
                label: (
                  <Button
                    type="text"
                    icon={<EditOutlined />}
                    onClick={() => openModal(r)}
                    block
                  >
                    Edit
                  </Button>
                ),
              },
              {
                key: "delete",
                label: (
                  <Popconfirm
                    title="Are you sure you want to delete?"
                    onConfirm={() => handleDelete(r.id)}
                    okText="Yes"
                    cancelText="No"
                  >
                    <Button type="text" danger icon={<DeleteOutlined />} block>
                      Delete
                    </Button>
                  </Popconfirm>
                ),
              },
            ],
          }}
          trigger={["click"]}
        >
          <Button icon={<MoreOutlined />} />
        </Dropdown>
      ),
    },
  ];

  const expandedRowRender = (record) => {
    const details = expandedData[record.id];
    if (!details) return <Spin />;
    return (
      <div style={{ margin: "16px 0" }}>
        <Descriptions title="Order Details" bordered size="small" column={2}>
          <Descriptions.Item label="User">
            {details.user?.username || "-"}
          </Descriptions.Item>
          <Descriptions.Item label="Email">
            {details.user?.email || "-"}
          </Descriptions.Item>
          <Descriptions.Item label="Phone">
            {details.user?.phone || "-"}
          </Descriptions.Item>
          <Descriptions.Item label="Payment ID">
            {details.payment_id || "-"}
          </Descriptions.Item>
          <Descriptions.Item label="QR Count">
            {details.count_of_qr || "-"}
          </Descriptions.Item>
          <Descriptions.Item label="Status">
            <Tag color={statusColors[details.status] || "default"}>
              {details.status}
            </Tag>
          </Descriptions.Item>
        </Descriptions>

        <Steps
          className="custom-step-progress"
          style={{ marginTop: 24 }}
          current={stepIndex[details.status] ?? 0}
          items={statusOptions.map((status, index) => ({
            title: status,
            status:
              index < stepIndex[details.status]
                ? "finish"
                : index === stepIndex[details.status]
                ? "process"
                : "wait",
          }))}
        />
      </div>
    );
  };

  return (
    <div className="p-4 !bg-gray-100">
      <div className="flex justify-between items-center mb-3 gap-4  ">
        <h2 className="text-lg font-semibold ">Order Tracking</h2>
        <div className="flex items-center gap-2">
          <Input
            placeholder="Search by user/email/payment"
            prefix={<SearchOutlined />}
            className="w-full max-w-md"
            style={{
              border: "1px solid #e5e7eb",
              borderRadius: "50px",
              boxShadow: "0 1px 2px rgba(0, 0, 0, 0.33)",
            }}
            allowClear
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          <Button
            icon={
              viewMode === "table" ? <AppstoreOutlined /> : <TableOutlined />
            }
            onClick={() => setViewMode(viewMode === "table" ? "card" : "table")}
          >
            {/* {viewMode === "table" ? "Card" : "Table"}  */}
          </Button>
        </div>
      </div>

      {viewMode === "table" ? (
        <div className="overflow-auto">
          <Table
            rowKey="id"
            loading={loading}
            dataSource={filteredData}
            columns={columns}
            pagination={{
              ...pagination,
              showTotal: (total) => `Total ${total} Users orders`,
              showSizeChanger: true,
              pageSizeOptions: ["10", "20", "50", "100"],
            }}
            onChange={handleTableChange}
            expandable={{
              expandedRowKeys,
              onExpand: handleExpand,
              expandedRowRender,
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
                    }}
                  />
                ),
              },
              body: {
                cell: (props) => (
                  <td
                    {...props}
                    style={{
                      ...props.style,
                      padding: "8px 12px",
                    }}
                  />
                ),
              },
            }}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredData.map((order) => (
            <div
              key={order.id}
              className="border rounded-lg p-4 shadow-sm bg-white flex flex-col justify-between"
            >
              <div>
                <div className="mb-2 font-medium">
                  <span className="text-gray-500">Payment ID:</span>{" "}
                  {order.payment_id}
                </div>
                <div className="mb-2">
                  <Tag color={statusColors[order.status]}>{order.status}</Tag>
                </div>
                <div className="text-sm text-gray-600 mb-4">
                  <p>
                    {" "}
                    <strong>User:</strong> {order.user?.username || "-"}{" "}
                  </p>
                  <p>
                    {" "}
                    <strong>Email:</strong> {order.user?.email || "-"}{" "}
                  </p>
                  <p>
                    {" "}
                    <strong>Phone:</strong> {order.user?.phone || "-"}{" "}
                  </p>
                  <p>
                    {" "}
                    <strong>QR Count:</strong> {order.count_of_qr}{" "}
                  </p>
                  <p>
                    {" "}
                    <strong>Delivery:</strong> {order.delivery?.address1 || "-"}{" "}
                    ,{order.delivery?.district || "-"},{" "}
                    {order.delivery?.pincode || "-"}
                  </p>
                </div>
                <Steps
                  size="small"
                  current={stepIndex[order.status] ?? 0}
                  items={statusOptions.map((status, index) => ({
                    title: status,
                    status:
                      index < stepIndex[order.status]
                        ? "finish"
                        : index === stepIndex[order.status]
                        ? "process"
                        : "wait",
                  }))}
                />
              </div>
              <div className="mt-4 text-right">
                <Button size="small" onClick={() => openModal(order)}>
                  Edit
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        title={editingItem ? "Edit Order Tracking" : "View Order Tracking"}
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            label="Status"
            name="status"
            rules={[{ required: true, message: "Please select a status" }]}
          >
            <Select
              options={statusOptions.map((status) => ({
                label: status,      
                value: status,
              }))}
            />
          </Form.Item>
          <Form.Item>
            <Space style={{ justifyContent: "flex-end", width: "100%" }}>
              <Button onClick={() => setIsModalVisible(false)} danger>
                Cancel
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
              >
                Update
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminOrderTracking;
