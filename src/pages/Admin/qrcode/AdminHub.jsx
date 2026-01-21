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
import AdminNotPaidQrCodeTable from "./AdminNotpaidqrlList";
import { partnerServices } from "../services/Usermanagement";
import { PartnerService } from "../../Agent/Services/PartnerService";
import QRCode from "qrcode";
import { jsPDF } from "jspdf";

const AdminQrHub = () => {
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

  const fetchOrderData = async (page = 1, pageSize = 10) => {
    setLoading(true);
    try {
      const { data } = await PartnerService.getOrderPurchaseQr({
        page,
        limit: pageSize,
      });
      setOrders(data.data.items);
      setPagination({ current: page, pageSize, total: data.data.total });
    } catch {
      message.error("Failed to load QR orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderData(pagination.current, pagination.pageSize);
  }, [pagination.current, pagination.pageSize]);

  //  Fixed: Fetch partners by type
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

  //  Fixed: Fetch agents by partner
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

  const handleGenerate = async (values) => {
    setLoading(true);

    const payload = {
      no_of_qr_ordered: Number(values.no_of_qr_ordered),
      //   userAgent: values.agentId,
    };

    try {
      const response = await PartnerService.CreateorderQr(payload);

      messageApi.success(
        `Placed QR order for ${values.no_of_qr_ordered} codes.`
      );

      setIsFormModalVisible(false);
      form.resetFields();

      fetchOrderData(pagination.current, pagination.pageSize);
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
      code: record.code,
      emergencyData: record.emergencyData,
    });
    QRCode.toDataURL(qrValue, { width: 200, margin: 2 })
      .then((url) => {
        setQrImageUrl(url);
        setQrModalVisible(true);
      })
      .catch((err) => {
        console.error("QR generation error:", err);
        message.error("Failed to generate QR code");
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
      pdf.save(`${selectedQR.code}.pdf`);
    };
    img.src = svgUrl;
  };

  const handlePrint = () => setTimeout(() => window.print(), 100);

  const columns = [
    {
      title: "S.No",
      key: "index",
      render: (_, __, idx) =>
        (pagination.current - 1) * pagination.pageSize + idx + 1,
      width: 60,
    },
    { title: "Date", dataIndex: "date", key: "date" },
    { title: "QR Code", dataIndex: "code", key: "code" },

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
          <h3 className="text-2xl font-semibold">Admin QR Code Management</h3>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setIsFormModalVisible(true)}
            className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
          >
            Create New QR
          </Button>
        </div>
        <AdminNotPaidQrCodeTable
          data={orders}
          columns={columns}
          loading={loading}
          pagination={pagination}
          onChange={(pag) => fetchOrderData(pag.current, pag.pageSize)}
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
              <Col xs={24}>
                <Form.Item
                  name="no_of_qr_ordered"
                  label="Number of QR Codes"
                  rules={[
                    {
                      required: true,
                      message: "Please enter number of QR codes",
                    },
                  ]}
                  hasFeedback
                >
                  <Input type="number" placeholder="Enter quantity" />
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
          width={400}
        >
          {selectedQR && qrImageUrl && (
            <div className="text-center">
              {/* QR Code Image */}
              <img
                src={qrImageUrl}
                alt="QR Code"
                style={{ width: 200, height: 200 }}
              />

              <h3 className="font-semibold mb-2 mt-3">
                Emergency Contact Details
              </h3>
              <p>
                <strong>Name:</strong> {selectedQR.emergencyData.name}
              </p>
              <p>
                <strong>Blood Group:</strong>{" "}
                <Tag color="red">{selectedQR.emergencyData.bloodGroup}</Tag>
              </p>
              <p>
                <strong>Phone:</strong> {selectedQR.emergencyData.phone}
              </p>
              <p>
                <strong>Emergency Contact:</strong>{" "}
                {selectedQR.emergencyData.emergencyContact}
              </p>
              <p>
                <strong>Medical Conditions:</strong>{" "}
                {selectedQR.emergencyData.medicalConditions}
              </p>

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

export default AdminQrHub;
