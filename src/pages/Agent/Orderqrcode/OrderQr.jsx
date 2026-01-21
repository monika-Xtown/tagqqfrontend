import { useEffect, useState } from "react";
import {
  Button,
  Form,
  Input,
  message,
  Modal,
  Table,
  Tag,
  Card,
  Spin,
  Tooltip,
  Pagination,
  Steps,
  Row,
  Col,
} from "antd";
import {
  AppstoreOutlined,
  UnorderedListOutlined,
  SearchOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { PartnerService } from "../Services/PartnerService";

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

const OrderQr = () => {
  const [form] = Form.useForm();
  const [qrOrders, setQrOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedData, setExpandedData] = useState({});
  const [meta, setMeta] = useState({});
  const [viewMode, setViewMode] = useState("table");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchText, setSearchText] = useState("");
  const [messageApi, contextHolder] = message.useMessage();
  const [total, setTotal] = useState(0);
  const [activeStepCard, setActiveStepCard] = useState(null);
  const [isFormModalVisible, setIsFormModalVisible] = useState(false);

  const fetchOrderData = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        size: pageSize,
        search: searchText,
        order: "desc",
      };
      const resp = await PartnerService.getOrderQr(params);
      console.log("reg", resp.data);

      const ordersArray = resp.data?.data?.data || [];
      const metaData = resp.data?.data?.meta || {};

      const expandedMap = {};
      for (const order of ordersArray) {
        expandedMap[order.id] = order;
      }

      setQrOrders(ordersArray);
      setMeta(metaData);
      setTotal(metaData.total);
      setExpandedData(expandedMap);
    } catch (error) {
      console.error(
        "❌ Error in fetch Order:",
        error.response?.data || error.message
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderData();
  }, [currentPage, pageSize, searchText]);

  const handlePlaceOrder = async (values) => {
    const no_of_qr_ordered = Number(values.no_of_qr_ordered);
    try {
      setLoading(true);
      const response = await PartnerService.orderQr({ no_of_qr_ordered });
      console.log(response);
      messageApi.success("QR order Placed successfully");
      setIsFormModalVisible(false);
      form.resetFields();
      fetchOrderData();
    } catch (error) {
      messageApi.error("Failed to place QR order.");
      console.error(
        "❌ Error in Qr Order:",
        error.response?.data || error.message
      );
    } finally {
      setLoading(false);
    }
  };

  const expandedRowRender = (record) => {
    const details = expandedData[record.id];
    if (!details) {
      return (
        <div style={{ textAlign: "center", padding: 16 }}>
          <Spin /> Loading details…
        </div>
      );
    }

    return (
      <div style={{ margin: "4px 0" }}>
        <Steps
          type="navigation"
          current={stepIndex[details.status] ?? 0}
          style={{ marginTop: 4 }}
        >
          {statusOptions.map((s) => (
            <Step key={s} title={s.charAt(0).toUpperCase() + s.slice(1)} />
          ))}
        </Steps>
      </div>
    );
  };

  const handlePaginationChange = (page, size) => {
    setCurrentPage(page);
    setPageSize(size);
  };

  const columns = [
    {
      title: "S.No",
      render: (_, __, idx) => (currentPage - 1) * pageSize + idx + 1,
    },
    {
      title: "Order No",
      dataIndex: "order_code",
      key: "id",
    },
    {
      title: "Quantity",
      dataIndex: "no_of_qr_ordered",
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (st) => (
        <Tag color={statusColors[st] || "default"}>
          {st.charAt(0).toUpperCase() + st.slice(1)}
        </Tag>
      ),
    },
  ];

  return (
    <>
      {contextHolder}
      <div className="p-4 w-full mx-auto  !bg-gray-100">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
          <h2 className="text-lg sm:text-xl font-semibold">Order QR </h2>
          <div className="flex gap-2 items-center">
            <Input
              placeholder="Search by order no"
              prefix={<SearchOutlined />}
              allowClear
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className=" w-full max-w-md hover:!bg-white hover:!border-[#5a43d6]"
              style={{
                border: "1px solid #e5e7eb",
                borderRadius: "50px",
                boxShadow: "0 1px 2px rgba(0, 0, 0, 0.33)",
              }}
            />

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setIsFormModalVisible(true)}
              className="!bg-[#5a43d6] !text-white border hover:!bg-white hover:!text-[#5a43d6] hover:!border-[#5a43d6]"
            >
              Order QR
            </Button>

            <Tooltip
              title={
                viewMode === "table"
                  ? "Switch to Card View"
                  : "Switch to Table View"
              }
              className="!p-2"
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
                  setViewMode(viewMode === "table" ? "card" : "table")
                }
              />
            </Tooltip>
          </div>
        </div>

        <Modal
          title="Place QR Code Order"
          open={isFormModalVisible}
          onCancel={() => setIsFormModalVisible(false)}
          footer={null}
          maskClosable={false}
        >
          <Form form={form} layout="vertical" onFinish={handlePlaceOrder}>
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Form.Item
                  name="no_of_qr_ordered"
                  label="Quantity"
                  rules={[
                    { required: true, message: "Enter number of QR codes" },
                  ]}
                  getValueFromEvent={(e) => Number(e.target.value)}
                >
                  <Input type="number" placeholder="Enter quantity" />
                </Form.Item>
              </Col>
            </Row>

            <div className="flex justify-end gap-4 mt-4">
              <Button danger onClick={() => setIsFormModalVisible(false)}>
                Cancel
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                className="!bg-[#5a43d6] !text-white border hover:!bg-white hover:!text-[#5a43d6] hover:!border-[#5a43d6]"
              >
                Place Order
              </Button>
            </div>
          </Form>
        </Modal>

        {viewMode === "table" && (
          <Card hoverable>
            <Table
              className="!overflow-auto"
              loading={loading}
              columns={columns}
              dataSource={qrOrders}
              rowKey="id"
              expandable={{
                expandedRowRender,
                expandRowByClick: true,
              }}
              pagination={{
                current: currentPage,
                pageSize: pageSize,
                total: total,
                showSizeChanger: true,
                pageSizeOptions: ["10", "20", "50", "100"],
                showTotal: (total, range) =>
                  `${range[0]}-${range[1]} of ${total} order`,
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
          </Card>
        )}

        {viewMode === "card" && (
          <>
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {qrOrders.map((order, idx) => (
                <Card
                  key={order.id}
                  hoverable
                  title={`Order #${(currentPage - 1) * pageSize + idx + 1}`}
                  className="shadow rounded-md cursor-pointer"
                  onClick={() =>
                    setActiveStepCard((prev) =>
                      prev === order.id ? null : order.id
                    )
                  }
                >
                  <div className="space-y-2 text-sm">
                    <p>
                      <strong>Ordered No:</strong> {order.order_code}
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
                  </div>

                  {activeStepCard === order.id && (
                    <div className="mt-4">
                      <Steps
                        direction="vertical"
                        size="small"
                        current={stepIndex[order.status]}
                      >
                        {statusOptions.map((status) => (
                          <Step
                            key={status}
                            title={
                              status.charAt(0).toUpperCase() + status.slice(1)
                            }
                          />
                        ))}
                      </Steps>
                    </div>
                  )}
                </Card>
              ))}
            </div>
            <div className="flex justify-end mt-6">
              <Pagination
                current={currentPage}
                pageSize={pageSize}
                total={meta.total || 0}
                showSizeChanger
                pageSizeOptions={["10", "20", "50", "100"]}
                showTotal={(total, range) =>
                  `${range[0]}-${range[1]} of ${total} order`
                }
                onChange={handlePaginationChange}
              />
            </div>
          </>
        )}
      </div>
    </>
  );
};
export default OrderQr;
