import { useState, useEffect } from "react";
import {
  Form,
  Input,
  Button,
  Row,
  Col,
  message,
  Modal,
  Space,
  Select,
  Tag,
} from "antd";
import {
  PlusOutlined,
  EyeOutlined,
  DownloadOutlined,
  PrinterOutlined,
} from "@ant-design/icons";
import NotPaidQrCodeTable from "./NotpaidqrlList";
import { partnerServices } from "../services/Usermanagement";
import { PartnerService } from "../../Agent/Services/PartnerService";
import QRCode from "qrcode";
import jsPDF from "jspdf";

const QrCodePage = () => {
  const [form] = Form.useForm();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isFormModalVisible, setIsFormModalVisible] = useState(false);
  const [qrModalVisible, setQrModalVisible] = useState(false);
  const [selectedQR, setSelectedQR] = useState(null);
  const [qrImageUrl, setQrImageUrl] = useState(null);
  const [partners, setPartners] = useState([]);
  const [agents, setAgents] = useState([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [messageApi, contextHolder] = message.useMessage();
  const partnerTypeOptions = ["showroom", "workshop", "ambulance", "delivery"];

  // Fetch paginated QR orders
  const fetchOrderData = async (page = 1, pageSize = 10) => {
    setLoading(true);
    try {
      console.log("🔍 Fetching QR orders - Page:", page, "PageSize:", pageSize);

      const response = await PartnerService.getOrderQrnot({
        page,
        pageSize,
        view: true,
      });

      console.log("📥 Full API Response:", response);

      const ordersData = response.data?.data?.data || [];
      const metaData = response.data?.data?.meta || {};

      console.log("✅ Orders received:", ordersData.length);
      console.log("📊 Meta data:", metaData);

      // Calculate actual pageSize backend is using
      const actualPageSize =
        metaData.total && metaData.totalPages
          ? Math.ceil(metaData.total / metaData.totalPages)
          : pageSize;

      setOrders(ordersData);
      setPagination({
        current: metaData.currentPage || page,
        pageSize: actualPageSize,
        total: metaData.total || 0,
      });
    } catch (error) {
      console.error("❌ Error fetching orders:", error);
      message.error("Failed to load QR orders");
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchOrderData(1, 10);
  }, []);

  // Fetch partners by type
  const fetchPartnersByType = async (type) => {
    try {
      const params = {
        partner_type: type,
        is_master: true,
      };
      const { data } = await partnerServices.listPartners(params);
      setPartners(data?.data?.data || []);
    } catch (err) {
      console.error("Error fetching partners:", err);
      message.error("Failed to fetch partners");
    }
  };

  // Fetch agents by partner
  const fetchAgentsByPartner = async (partnerId) => {
    try {
      const params = {
        partner_id: partnerId,
        is_master: true,
      };
      const { data } = await partnerServices.listAgent(params);
      setAgents(data?.data?.data?.userAgents || []);
    } catch (err) {
      console.error("Error fetching agents:", err);
      message.error("Failed to fetch agents");
    }
  };

  // Place a new QR order
  const handleGenerate = async (values) => {
    setLoading(true);

    const payload = {
      no_of_qr_ordered: Number(values.no_of_qr_ordered),
      userAgent: values.agentId,
    };

    try {
      await PartnerService.CreateorderQr(payload);

      messageApi.success(
        `Placed QR order for ${values.no_of_qr_ordered} codes.`
      );

      setIsFormModalVisible(false);
      form.resetFields();

      // Refresh data from page 1
      fetchOrderData(1, pagination.pageSize);
    } catch (error) {
      console.error("❌ Failed to place QR order:", error);
      messageApi.error("Failed to place QR order.");
    } finally {
      setLoading(false);
    }
  };

  const handleView = (record) => {
    setSelectedQR(record);
    const qrValue = JSON.stringify({
      code: record.code || record.order_code,
      emergencyData: record.emergencyData || {},
    });
    QRCode.toDataURL(qrValue, { width: 150, margin: 1 }, (err, url) => {
      if (err) return console.error(err);
      setQrImageUrl(url);
      setQrModalVisible(true);
    });
  };

  const handleDownloadPDF = () => {
    const svg = document.querySelector("#qr-svg");
    if (!svg) return;

    const serializer = new XMLSerializer();
    let source = serializer.serializeToString(svg);
    if (!source.includes('xmlns="http://www.w3.org/2000/svg"')) {
      source = source.replace(
        /^<svg/,
        `<svg xmlns="http://www.w3.org/2000/svg"`
      );
    }
    const svgUrl =
      "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 300;
      canvas.height = 300;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, 300, 300);
      ctx.drawImage(img, 0, 0);

      const pdf = new jsPDF({ unit: "px", format: [300, 300] });
      const imgData = canvas.toDataURL("image/png");
      pdf.addImage(imgData, "PNG", 0, 0, 300, 300);
      pdf.save(`${selectedQR.code || selectedQR.order_code}.pdf`);
    };
    img.src = svgUrl;
  };

  const handlePrint = () => setTimeout(() => window.print(), 100);

  // Handle pagination change - THE KEY FIX!
  const handleTableChange = (newPagination) => {
    console.log("📄 Pagination changed:", newPagination);

    // Fetch new data with new page/pageSize
    fetchOrderData(newPagination.current, newPagination.pageSize);
  };

  const columns = [
    {
      title: "S.No",
      key: "index",
      render: (_, __, idx) =>
        (pagination.current - 1) * pagination.pageSize + idx + 1,
      width: 60,
    },
    {
      title: "Date",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => (date ? new Date(date).toLocaleDateString() : "-"),
    },
    {
      title: "Order Code",
      dataIndex: "order_code",
      key: "order_code",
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
        const quantity = record.no_of_qr_ordered;
        if (value === "1-100") return quantity >= 1 && quantity <= 100;
        if (value === "101-500") return quantity >= 101 && quantity <= 500;
        if (value === "501-1000") return quantity >= 501 && quantity <= 1000;
        if (value === "1001-5000") return quantity >= 1001 && quantity <= 5000;
        if (value === "5001-10000")
          return quantity >= 5001 && quantity <= 10000;
        if (value === "10000+") return quantity > 10000;
        return true;
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => {
        const colors = {
          processing: "orange",
          delivered: "green",
          fulfillment: "blue",
        };
        return (
          <Tag color={colors[status] || "default"}>
            {status?.charAt(0).toUpperCase() + status?.slice(1)}
          </Tag>
        );
      },
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, rec) => (
        <Space>
          <Button
            type="primary"
            icon={<EyeOutlined />}
            onClick={() => handleView(rec)}
          >
            View
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <>
      {contextHolder}
      <div className="p-2 bg-gray-100">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-2xl font-semibold">QR Code Management</h3>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setIsFormModalVisible(true)}
            className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
          >
            Create New QR
          </Button>
        </div>

        <NotPaidQrCodeTable
          data={orders}
          columns={columns}
          loading={loading}
          pagination={pagination}
          onChange={handleTableChange}
        />

        {/* Generate QR Modal */}
        <Modal
          title="Generate QR Codes"
          open={isFormModalVisible}
          footer={null}
          onCancel={() => {
            setIsFormModalVisible(false);
            form.resetFields();
          }}
          width={700}
          maskClosable={false}
        >
          <Form
            form={form}
            layout="vertical"
            onFinish={handleGenerate}
            validateTrigger={["onChange", "onBlur"]}
          >
            <Row gutter={16}>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="partnerType"
                  label="Partner Type"
                  rules={[
                    { required: true, message: "Please select partner type" },
                  ]}
                  hasFeedback
                >
                  <Select
                    placeholder="Select type"
                    onChange={fetchPartnersByType}
                    allowClear
                  >
                    {partnerTypeOptions.map((t) => (
                      <Select.Option key={t} value={t}>
                        {t.charAt(0).toUpperCase() + t.slice(1)}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="partnerId"
                  label="Partner"
                  rules={[{ required: true, message: "Please select partner" }]}
                  hasFeedback
                >
                  <Select
                    placeholder="Select partner"
                    onChange={fetchAgentsByPartner}
                    allowClear
                  >
                    {partners.map((p) => (
                      <Select.Option key={p.id} value={p.id}>
                        {p.name}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="agentId"
                  label="Agent"
                  rules={[{ required: true, message: "Please select agent" }]}
                  hasFeedback
                >
                  <Select placeholder="Select agent" allowClear>
                    {agents.map((a) => (
                      <Select.Option key={a.id} value={a.id}>
                        {a.useragent_name}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="no_of_qr_ordered"
                  label="Number of QR Codes"
                  rules={[{ required: true, message: "Please enter quantity" }]}
                  hasFeedback
                >
                  <Input type="number" min="1" placeholder="Enter quantity" />
                </Form.Item>
              </Col>
            </Row>
            <div className="flex justify-end gap-3 mt-4">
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
                type="primary"
                htmlType="submit"
                loading={loading}
                className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
              >
                Generate
              </Button>
            </div>
          </Form>
        </Modal>

        {/* View QR Modal */}
        <Modal
          title="QR Code Details"
          open={qrModalVisible}
          footer={null}
          onCancel={() => setQrModalVisible(false)}
          width={600}
        >
          {selectedQR && qrImageUrl && (
            <div className="text-center">
              <svg
                id="qr-svg"
                xmlns="http://www.w3.org/2000/svg"
                width="300"
                height="300"
                viewBox="0 0 300 300"
                className="mx-auto mb-4"
              >
                <circle
                  cx="150"
                  cy="150"
                  r="145"
                  fill="#fff"
                  stroke="#4A90E2"
                  strokeWidth="2"
                />
                <image
                  x="75"
                  y="75"
                  width="150"
                  height="150"
                  href={qrImageUrl}
                />
                <rect
                  x="120"
                  y="15"
                  width="60"
                  height="25"
                  rx="12"
                  fill="#4A90E2"
                />
                <text
                  x="150"
                  y="32"
                  textAnchor="middle"
                  fill="#fff"
                  fontSize="14"
                  fontWeight="bold"
                >
                  TagQQ
                </text>
                <path
                  id="top-circle"
                  d="M 60,150 A 90,90 0 0,1 240,150"
                  fill="none"
                />
                <text fontSize="11" fontWeight="bold" fill="#4A90E2">
                  <textPath
                    href="#top-circle"
                    startOffset="50%"
                    textAnchor="middle"
                  >
                    EMERGENCY SCAN ID
                  </textPath>
                </text>
                <path
                  id="bottom-circle"
                  d="M 240,150 A 90,90 0 0,1 60,150"
                  fill="none"
                />
                <text fontSize="9" fontWeight="bold" fill="#4A90E2">
                  <textPath
                    href="#bottom-circle"
                    startOffset="50%"
                    textAnchor="middle"
                  >
                    THE POWER OF EVERY AGENCY TAG
                  </textPath>
                </text>
                <text
                  x="150"
                  y="270"
                  textAnchor="middle"
                  fontSize="10"
                  fill="#4A90E2"
                >
                  Powered by
                </text>
                <text
                  x="150"
                  y="285"
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="bold"
                  fill="#4A90E2"
                >
                  Xtown
                </text>
              </svg>

              <h3 className="font-semibold mb-2">Order Details</h3>
              <p>
                <strong>Order Code:</strong> {selectedQR.order_code || "-"}
              </p>
              <p>
                <strong>Quantity:</strong> {selectedQR.no_of_qr_ordered || "-"}
              </p>
              <p>
                <strong>Status:</strong>{" "}
                <Tag color={statusColors[selectedQR.status] || "default"}>
                  {selectedQR.status?.charAt(0).toUpperCase() +
                    selectedQR.status?.slice(1) || "-"}
                </Tag>
              </p>
              {selectedQR.emergencyData && (
                <>
                  <h3 className="font-semibold mb-2 mt-4">
                    Emergency Contact Details
                  </h3>
                  <p>
                    <strong>Name:</strong>{" "}
                    {selectedQR.emergencyData.name || "-"}
                  </p>
                  <p>
                    <strong>Blood Group:</strong>{" "}
                    <Tag color="red">
                      {selectedQR.emergencyData.bloodGroup || "-"}
                    </Tag>
                  </p>
                  <p>
                    <strong>Phone:</strong>{" "}
                    {selectedQR.emergencyData.phone || "-"}
                  </p>
                  <p>
                    <strong>Emergency Contact:</strong>{" "}
                    {selectedQR.emergencyData.emergencyContact || "-"}
                  </p>
                  <p>
                    <strong>Medical Conditions:</strong>{" "}
                    {selectedQR.emergencyData.medicalConditions || "-"}
                  </p>
                </>
              )}

              <div className="mt-4 space-x-2">
                <Button icon={<DownloadOutlined />} onClick={handleDownloadPDF}>
                  Download PDF
                </Button>
                <Button icon={<PrinterOutlined />} onClick={handlePrint}>
                  Print
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </div>

      <style jsx>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #qr-svg,
          #qr-svg * {
            visibility: visible;
          }
          #qr-svg {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 300px !important;
            height: 300px !important;
          }
        }
      `}</style>
    </>
  );
};

const statusColors = {
  processing: "orange",
  delivered: "green",
  fulfillment: "blue",
};

export default QrCodePage;
