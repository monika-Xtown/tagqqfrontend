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

const Purchaseqrcode = () => {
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

  const fetchOrderData = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        size: pageSize,
        search: searchText,
        status: "fulfillment",
        order: "desc",
      };
      const resp = await PartnerService.getOrderPurchaseQr(params);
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
      title: "Order Date",
      dataIndex: "createdAt",
      render: (date) => new Date(date).toISOString().split("T")[0], // yyyy-mm-dd
    },
    {
      title: "Recived Date",
      dataIndex: "updatedAt",
      render: (date) => new Date(date).toISOString().split("T")[0], // yyyy-mm-dd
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
          <h2 className="text-lg sm:text-xl font-semibold">Order History </h2>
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
                      <strong>Order Date:</strong>{" "}
                      {new Date(order.createdAt).toISOString().split("T")[0]}
                    </p>
                    <p>
                      <strong>Received Date:</strong>{" "}
                      {new Date(order.updatedAt).toISOString().split("T")[0]}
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
export default Purchaseqrcode;
