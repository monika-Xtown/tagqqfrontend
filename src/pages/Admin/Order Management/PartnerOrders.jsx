import { useEffect, useState, useCallback } from "react";
import {
  Button,
  Form,
  message,
  Modal,
  Table,
  Tag,
  Card,
  Dropdown,
  Spin,
  Tooltip,
  Pagination,
  Descriptions,
  Steps,
  Select,
  Space,
  Input,
  InputNumber,
} from "antd";
import {
  MoreOutlined,
  PlusOutlined,
  AppstoreOutlined,
  UnorderedListOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  RollbackOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import { PartnerService } from "../../Agent/Services/PartnerService";
import { useLocation } from "react-router-dom";

const { Step } = Steps;
const statusOptions = ["processing", "delivered", "fulfillment"];
const statusColors = {
  processing: "orange",
  delivered: "green",
  fulfillment: "blue",
};
const stepIndex = statusOptions.reduce(
  (acc, status, idx) => ({ ...acc, [status]: idx }),
  {}
);
const partnerTypeColors = {
  showroom: "red",
  workshop: "green",
  ambulance: "blue",
  delivery: "purple",
};

const PartnerOrdersTracking = () => {
  const [form] = Form.useForm();
  const [qrOrders, setQrOrders] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedData, setExpandedData] = useState({});
  const [meta, setMeta] = useState({
    currentPage: 1,
    pageSize: 10,
    total: 0,
    totalPages: 1,
  });
  const [viewMode, setViewMode] = useState("table");
  const [isFormModalVisible, setIsFormModalVisible] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [messageApi, contextHolder] = message.useMessage();
  const [expandedRowKeys, setExpandedRowKeys] = useState([]);
  const [combinedFilter, setCombinedFilter] = useState(null);
  const [filterQuantity, setFilterQuantity] = useState(null);
  const location = useLocation();

  useEffect(() => {
    if (location.state?.itemId) {
      setExpandedRowKeys([location.state.itemId]);
    }
  }, [location.state?.itemId]);

  /* --------------------------------------------------------------
     FETCH ALL orders (once)
     -------------------------------------------------------------- */
  const fetchAllOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: 1,
        pageSize: 9999,
        order: "desc",
        view: true,
      };
      const resp = await PartnerService.getOrderQrnot(params);
      const raw = resp.data?.data?.data || [];

      raw.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      setAllOrders(raw);
      const map = {};
      raw.forEach((o) => (map[o.id] = o));
      setExpandedData(map);

      setMeta((prev) => ({
        ...prev,
        total: raw.length,
        totalPages: Math.ceil(raw.length / prev.pageSize),
      }));
    } catch (e) {
      console.error(e);
      message.error("Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  /* --------------------------------------------------------------
     LOCAL FILTER + SEARCH + PAGINATION
     -------------------------------------------------------------- */
  const applyLocalFilters = useCallback(() => {
    let list = [...allOrders];

    // ---- SEARCH (starts-with for name, contains for email & code) ----
    // if (searchText.trim()) {
    //   const lower = searchText.toLowerCase();
    //   list = list.filter(o => {
    //     const name = (o.partner?.name || "").toLowerCase();
    //     const email = (o.partner?.email || "").toLowerCase();
    //     const code = (o.order_code || "").toLowerCase();

    //     // 1. name starts with the typed letter(s)
    //     const nameStartsWith = name.startsWith(lower);
    //     // 2. or email / code contains the text
    //     const otherMatch = email.includes(lower) || code.includes(lower);

    //     return nameStartsWith || otherMatch;
    //   });
    // }
    // ---- SEARCH (Smart: starts-with name OR contains in email/code) ----
    // ---- SEARCH (Smart: starts-with name OR contains in email/code) ----
    if (searchText.trim()) {
      const lower = searchText.toLowerCase().trim();
      list = list.filter((o) => {
        const partner = o.partner || {};
        const name = (partner.name || "").toLowerCase();
        const email = (partner.email || "").toLowerCase();
        const code = (o.order_code || "").toLowerCase();

        // 1. Name starts with the search term (priority)
        const nameStartsWith = name.startsWith(lower);

        // 2. Or name contains the term (for longer matches)
        const nameContains = name.includes(lower);

        // 3. Or email or order code contains
        const otherMatch = email.includes(lower) || code.includes(lower);

        return nameStartsWith || nameContains || otherMatch;
      });
    }
    // ---- STATUS / PARTNER-TYPE FILTER ----
    if (combinedFilter) {
      if (statusOptions.includes(combinedFilter)) {
        list = list.filter((o) => o.status === combinedFilter);
      } else {
        list = list.filter((o) => o.partner?.partner_type === combinedFilter);
      }
    }

    // ---- QUANTITY RANGE (table column filter) ----
    if (filterQuantity) {
      const [min, max] = filterQuantity.split("-").map(Number);
      list = list.filter((o) => {
        const q = o.no_of_qr_ordered;
        return q >= min && (isNaN(max) || q <= max);
      });
    }

    // ---- PAGINATION ----
    const start = (meta.currentPage - 1) * meta.pageSize;
    const pageData = list.slice(start, start + meta.pageSize);

    setQrOrders(pageData);
    setMeta((prev) => ({
      ...prev,
      total: list.length,
      totalPages: Math.ceil(list.length / prev.pageSize),
    }));
  }, [
    allOrders,
    searchText,
    combinedFilter,
    filterQuantity,
    meta.currentPage,
    meta.pageSize,
  ]);

  // fetch once
  useEffect(() => {
    fetchAllOrders();
  }, [fetchAllOrders]);

  // re-apply on any change
  useEffect(() => {
    applyLocalFilters();
  }, [applyLocalFilters]);

  /* --------------------------------------------------------------
     ALL YOUR ORIGINAL HANDLERS (unchanged)
     -------------------------------------------------------------- */
  const handlePlaceOrder = async (values) => {
    setLoading(true);
    try {
      await PartnerService.CreateorderQr({
        no_of_qr_ordered: Number(values.no_of_qr_ordered),
      });
      message.success(`Placed QR order for ${values.no_of_qr_ordered} codes.`);
      setIsFormModalVisible(false);
      form.resetFields();
      fetchAllOrders();
    } catch (error) {
      console.error(error);
      message.error("Failed to place QR order.");
    } finally {
      setLoading(false);
    }
  };

  const expandedRowRender = (record) => {
    const details = expandedData[record.id];
    if (!details)
      return (
        <div style={{ textAlign: "center", padding: 16 }}>
          <Spin /> Loading details...
        </div>
      );
    const partner = details.partner || {};
    return (
      <div style={{ margin: "11px 0" }}>
        <Descriptions bordered size="small" column={2} title="Order Details">
          <Descriptions.Item label="Partner Name">
            {partner.name || "-"}
          </Descriptions.Item>
          <Descriptions.Item label="Email">
            {partner.email || "-"}
          </Descriptions.Item>
          <Descriptions.Item label="Phone">
            {partner.phone || "-"}
          </Descriptions.Item>
          <Descriptions.Item label="Partner Type">
            <Tag color={partnerTypeColors[partner?.partner_type] || "default"}>
              {partner?.partner_type || "-"}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Quantity">
            {details.no_of_qr_ordered || "-"}
          </Descriptions.Item>
          <Descriptions.Item label="Status">
            <Tag color={statusColors[details.status] || "blue"}>
              {details.status.charAt(0).toUpperCase() + details.status.slice(1)}
            </Tag>
          </Descriptions.Item>
        </Descriptions>
        <Steps
          type="navigation"
          current={stepIndex[details.status] ?? 0}
          style={{ marginTop: 24 }}
        >
          {statusOptions.map((s) => (
            <Step key={s} title={s.charAt(0).toUpperCase() + s.slice(1)} />
          ))}
        </Steps>
      </div>
    );
  };

  const openStatusModal = (record) => {
    setEditingItem(record);
    const validStatus = statusOptions.includes(record.status)
      ? record.status
      : statusOptions[0];
    form.setFieldsValue({
      status: validStatus,
      no_of_qr_ordered: record.no_of_qr_ordered,
    });
    setIsModalVisible(true);
  };

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      await PartnerService.updateOrder(editingItem.id, {
        status: values.status,
        no_of_qr_ordered: values.no_of_qr_ordered,
      });
      messageApi.success("Status updated.");
      setIsModalVisible(false);
      fetchAllOrders();
    } catch (error) {
      console.error(error);
      messageApi.error("Failed to update status");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await PartnerService.deleteOrder(id);
      messageApi.success("Order deleted.");
      fetchAllOrders();
    } catch (error) {
      console.error(error);
      messageApi.error("Failed to delete.");
    }
  };

  const handleRestore = async (id) => {
    try {
      await PartnerService.restoreOrder(id);
      messageApi.success("Order restored.");
      fetchAllOrders();
    } catch (error) {
      console.error(error);
      messageApi.error("Failed to restore.");
    }
  };

  const handleMenuClick = (key, record) => {
    if (key === "edit") openStatusModal(record);
    else if (key === "delete") handleDelete(record.id);
    else if (key === "restore") handleRestore(record.id);
  };

  const handlePaginationChange = (page, size) => {
    setMeta((prev) => ({
      ...prev,
      currentPage: size !== prev.pageSize ? 1 : page,
      pageSize: size,
    }));
  };

  const columns = [
    {
      title: "S.No",
      render: (_, __, idx) => (meta.currentPage - 1) * meta.pageSize + idx + 1,
    },
    { title: "Order No", dataIndex: "order_code", key: "id" },
    {
      title: "Partner Name",
      dataIndex: "partner",
      render: (partner) => {
        if (!partner?.name) return "-";
        const name = partner.name;
        return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
      },
    },
    {
      title: "Partner Email",
      dataIndex: "partner",
      render: (partner) => partner?.email || "-",
    },
    {
      title: "Quantity",
      dataIndex: "no_of_qr_ordered",
      filters: [
        { text: "1-100", value: "1-100" },
        { text: "101-500", value: "101-500" },
        { text: "501-1000", value: "501-1000" },
        { text: "1001-5000", value: "1001-5000" },
        { text: "5001-10000", value: "5001-10000" },
        { text: "10000+", value: "10000+" },
      ],
      onFilter: (value, record) => {
        const q = record.no_of_qr_ordered;
        if (value === "1-100") return q >= 1 && q <= 100;
        if (value === "101-500") return q >= 101 && q <= 500;
        if (value === "501-1000") return q >= 501 && q <= 1000;
        if (value === "1001-5000") return q >= 1001 && q <= 5000;
        if (value === "5001-10000") return q >= 5001 && q <= 10000;
        if (value === "10000+") return q > 10000;
        return true;
      },
      filterMultiple: false,
    },
    // {
    //   title: "Status",
    //   dataIndex: "status",
    //   render: (st) => (
    //     <Tag color={statusColors[st] || "default"}>
    //       {st.charAt(0).toUpperCase() + st.slice(1)}
    //     </Tag>
    //   ),
    // },
    {
      title: "Status",
      dataIndex: "status",
      filters: statusOptions.map((s) => ({
        text: s.charAt(0).toUpperCase() + s.slice(1),
        value: s,
      })),
      onFilter: (value, record) => record.status === value,
      render: (st) => (
        <Tag color={statusColors[st] || "default"}>
          {st.charAt(0).toUpperCase() + st.slice(1)}
        </Tag>
      ),
    },
    {
      title: "Partner Type",
      dataIndex: "partner",
      render: (partner) => {
        const type = partner?.partner_type;
        return (
          <Tag color={partnerTypeColors[type] || "default"}>{type || "-"}</Tag>
        );
      },
    },
    {
      title: "Action",
      render: (_, rec) => (
        <Dropdown
          getPopupContainer={(trigger) => trigger.parentElement}
          trigger={["click"]}
          placement="bottomRight"
          menu={{
            style: { minWidth: 100 },
            items: [
              {
                key: "edit",
                label: (
                  <span>
                    <EditOutlined /> Edit
                  </span>
                ),
              },
              {
                key: "delete",
                label: (
                  <span className="flex items-center gap-1">
                    <DeleteOutlined />
                    <span style={{ color: "red" }}>Delete</span>
                  </span>
                ),
              },

              {
                key: "restore",
                label: (
                  <span>
                    <RollbackOutlined /> Restore
                  </span>
                ),
              },
            ],
            onClick: ({ key }) => handleMenuClick(key, rec),
          }}
        >
          <Button icon={<MoreOutlined />} />
        </Dropdown>
      ),
    },
  ];

  const handleDownloadPdf = async () => {
    try {
      setLoading(true);
      const res = await PartnerService.getOrderQr(
        1,
        1000,
        searchText,
        null,
        null,
        true,
        "pdf"
      );
      const url = window.URL.createObjectURL(
        new Blob([res.data], { type: "application/pdf" })
      );
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `Partner_Orders_${new Date().toISOString().split("T")[0]}.pdf`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      messageApi.success("PDF download started.");
    } catch (err) {
      console.error(err);
      messageApi.error("Failed to download PDF");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {contextHolder}
      <div className="p-2 w-full mx-auto !bg-gray-100">
        {/* Header */}
        <div className="flex flex-col gap-3 mb-4">
          <h2 className="text-lg sm:text-xl font-semibold">Partner Order QR</h2>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="w-full flex justify-start">
              {/* <Input
                placeholder="Search by partner name, email, or order code"
                prefix={<SearchOutlined />}
                allowClear
                value={searchText}
                onChange={(e) => {
                  setSearchText(e.target.value);
                  setMeta(prev => ({ ...prev, currentPage: 1 }));
                }}
                className="w-full max-w-[300px]"
                style={{ border: "1px solid #e5e7eb", borderRadius: "10px" }}
              /> */}
              <Input
                placeholder="Search by name , email, or order code"
                prefix={<SearchOutlined />}
                allowClear
                value={searchText}
                onChange={(e) => {
                  const value = e.target.value;
                  setSearchText(value);
                  setMeta((prev) => ({ ...prev, currentPage: 1 })); // Reset to page 1
                }}
                className="w-full max-w-[300px]"
                style={{ border: "1px solid #e5e7eb", borderRadius: "10px" }}
              />
            </div>

            <div className="flex gap-2 w-full sm:w-auto">
              <Select
                allowClear
                placeholder="Filter by Status or Partner Type"
                value={combinedFilter}
                onChange={(v) => {
                  setCombinedFilter(v);
                  setMeta((prev) => ({ ...prev, currentPage: 1 }));
                }}
                className="w-full sm:w-[250px]"
                options={[
                  {
                    label: "Statuses",
                    options: statusOptions.map((s) => ({
                      label: s.charAt(0).toUpperCase() + s.slice(1),
                      value: s,
                    })),
                  },
                  {
                    label: "Partner Types",
                    options: Object.keys(partnerTypeColors).map((t) => ({
                      label: t.charAt(0).toUpperCase() + t.slice(1),
                      value: t,
                    })),
                  },
                ]}
              />

              <Tooltip
                title={
                  viewMode === "table"
                    ? "Switch to Card View"
                    : "Switch to Table View"
                }
              >
                <Button
                  icon={
                    viewMode === "table" ? (
                      <AppstoreOutlined />
                    ) : (
                      <UnorderedListOutlined />
                    )
                  }
                  onClick={() =>
                    setViewMode((vm) => (vm === "table" ? "card" : "table"))
                  }
                />
              </Tooltip>

              <Button
                icon={<PlusOutlined />}
                type="primary"
                onClick={() => setIsFormModalVisible(true)}
                className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
              >
                Place Order
              </Button>
            </div>
          </div>
        </div>

        {/* TABLE VIEW */}
        {viewMode === "table" && (
          <div className="bg-gray-100">
            <Table
              rowKey="id"
              columns={columns}
              dataSource={qrOrders}
              loading={loading}
              expandable={{
                expandedRowRender,
                expandedRowKeys,
                onExpand: (expanded, record) => {
                  setExpandedRowKeys(expanded ? [record.id] : []);
                },
              }}
              pagination={{
                current: meta.currentPage,
                pageSize: meta.pageSize,
                total: meta.total,
                showSizeChanger: true,
                pageSizeOptions: ["10", "20", "50", "100"],
                onChange: handlePaginationChange,
                onShowSizeChange: handlePaginationChange,
                showTotal: (total) => `Total ${total} orders`,
              }}
            />
          </div>
        )}

        {/* CARD VIEW */}
        {viewMode === "card" && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {qrOrders.map((order, idx) => {
                const details = expandedData[order.id] || {};
                const partner = details.partner || {};
                return (
                  <Card
                    key={order.id}
                    hoverable
                    title={`Order #${
                      (meta.currentPage - 1) * meta.pageSize + idx + 1
                    }`}
                    extra={
                      <Dropdown
                        getPopupContainer={(trigger) => trigger.parentElement}
                        trigger={["click"]}
                        placement="bottomRight"
                        menu={{
                          items: [
                            {
                              key: "edit",
                              label: (
                                <span>
                                  <EditOutlined /> Edit
                                </span>
                              ),
                            },
                            {
                              key: "delete",
                              label: (
                                <span style={{ color: "#f5222f" }}>
                                  <DeleteOutlined /> Delete
                                </span>
                              ),
                            },
                            {
                              key: "restore",
                              label: (
                                <span>
                                  <RollbackOutlined /> Restore
                                </span>
                              ),
                            },
                          ],
                          onClick: ({ key }) => handleMenuClick(key, order),
                        }}
                      >
                        <Button icon={<MoreOutlined />} shape="circle" />
                      </Dropdown>
                    }
                  >
                    <p>
                      <strong>Ordered At:</strong>{" "}
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                    <p>
                      <strong>Quantity:</strong> {order.no_of_qr_ordered}
                    </p>
                    <p>
                      <strong>Status:</strong>{" "}
                      <Tag color={statusColors[order.status] || "blue"}>
                        {order.status.charAt(0).toUpperCase() +
                          order.status.slice(1)}
                      </Tag>
                    </p>
                    <p>
                      <strong>Partner Type:</strong>{" "}
                      <Tag
                        color={
                          partnerTypeColors[partner.partner_type] || "default"
                        }
                      >
                        {partner.partner_type || "-"}
                      </Tag>
                    </p>
                    <Steps size="small" current={stepIndex[order.status]}>
                      {statusOptions.map((s) => (
                        <Step
                          key={s}
                          title={s.charAt(0).toUpperCase() + s.slice(1)}
                        />
                      ))}
                    </Steps>
                  </Card>
                );
              })}
            </div>

            <div className="flex justify-end mt-6">
              <Pagination
                current={meta.currentPage}
                pageSize={meta.pageSize}
                total={meta.total}
                showSizeChanger
                pageSizeOptions={["10", "20", "50", "100"]}
                onChange={handlePaginationChange}
                onShowSizeChange={handlePaginationChange}
                showTotal={(total) => `Total ${total} orders`}
              />
            </div>
          </>
        )}

        {/* EDIT MODAL */}
        <Modal
          title="Edit Order Tracking"
          open={isModalVisible}
          onCancel={() => {
            setIsModalVisible(false);
            form.resetFields();
          }}
          footer={null}
        >
          <Form form={form} layout="vertical" onFinish={handleSubmit}>
            <Form.Item
              label="No. of QR Codes"
              name="no_of_qr_ordered"
              rules={[{ required: true, message: "Please enter a quantity" }]}
            >
              <InputNumber
                min={1}
                style={{ width: "100%" }}
                disabled={editingItem?.status === "fulfillment"}
              />
            </Form.Item>
            <Form.Item
              label="Status"
              name="status"
              rules={[{ required: true, message: "Please select a status" }]}
            >
              <Select
                options={statusOptions.map((s) => ({
                  label: s.charAt(0).toUpperCase() + s.slice(1),
                  value: s,
                }))}
                disabled={editingItem?.status === "fulfillment"}
              />
            </Form.Item>
            <Form.Item>
              <Space style={{ width: "100%", justifyContent: "flex-end" }}>
                <Button
                  onClick={() => {
                    setIsModalVisible(false);
                    form.resetFields();
                  }}
                >
                  Cancel
                </Button>
                <Button htmlType="submit" type="primary" loading={loading}>
                  Update
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Modal>

        {/* PLACE ORDER MODAL */}
        <Modal
          title="Place QR Code Order"
          open={isFormModalVisible}
          onCancel={() => {
            setIsFormModalVisible(false);
            form.resetFields();
          }}
          footer={null}
        >
          <Form form={form} layout="vertical" onFinish={handlePlaceOrder}>
            <Form.Item
              name="no_of_qr_ordered"
              label="Quantity"
              rules={[{ required: true, message: "Enter number of QR codes" }]}
            >
              <Input type="number" placeholder="Enter quantity" />
            </Form.Item>
            <div className="flex justify-end gap-2">
              <Button
                onClick={() => {
                  setIsFormModalVisible(false);
                  form.resetFields();
                }}
                danger
              >
                Cancel
              </Button>
              <Button
                htmlType="submit"
                type="primary"
                loading={loading}
                className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
              >
                Place Order
              </Button>
            </div>
          </Form>
        </Modal>
      </div>
    </>
  );
};

export default PartnerOrdersTracking;
