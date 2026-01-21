import { useEffect, useRef, useState } from "react";
import { Button, Modal, message, Input, Form, Space, Table, Tag } from "antd";
import { QrcodeOutlined, UserAddOutlined } from "@ant-design/icons";
import { BrowserQRCodeReader } from "@zxing/browser";
import { PartnerService } from "../Services/PartnerService";

const AgentUsers = () => {
  const videoRef = useRef(null);
  const [isScannerModalOpen, setIsScannerModalOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [scanner, setScanner] = useState(null);
  const [stream, setStream] = useState(null);
  const [scannedId, setScannedId] = useState(null);
  const [form] = Form.useForm();
  const [userData, setUserData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [messageApi, contextHolder] = message.useMessage();

  console.log("id", scannedId);

  const openScannerModal = () => setIsScannerModalOpen(true);

  const closeScannerModal = () => {
    stopScanner();
    setIsScannerModalOpen(false);
  };

  const startScanner = async () => {
    try {
      const userMediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      setStream(userMediaStream);

      if (videoRef.current) {
        videoRef.current.srcObject = userMediaStream;
        await videoRef.current.play();
      }

      const codeReader = new BrowserQRCodeReader();
      setScanner(codeReader);

      const result = await codeReader.decodeOnceFromStream(
        userMediaStream,
        videoRef.current
      );

      const scannedText = result.getText();
      const id = scannedText.split("/").pop();
      setScannedId(id);

      messageApi.success("QR code scanned!");
      closeScannerModal();
      setIsRegisterModalOpen(true);
    } catch (err) {
      messageApi.error("Failed to scan QR code");
      console.error("Scan error:", err);
    }
  };

  const stopScanner = () => {
    try {
      stream?.getTracks().forEach((track) => track.stop());
      scanner?.reset();
    } catch (e) {
      console.warn("Stop scanner error:", e);
    }
    setStream(null);
    setScanner(null);
  };

  useEffect(() => {
    let timeout;
    if (isScannerModalOpen) {
      timeout = setTimeout(() => {
        startScanner();
      }, 800);
    }
    return () => {
      clearTimeout(timeout);
      stopScanner();
    };
  }, [isScannerModalOpen]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      const payload = {
        username: values.username,
        phone: values.phone,
        email: values.email,
        // password: values.password,
      };
      const res = await PartnerService.endUserRegister(payload, scannedId);
      console.log("create", res);
      fetchUsers();
      messageApi.success("User registered successfully!");
      form.resetFields();
      setIsRegisterModalOpen(false);
      setScannedId(null);
    } catch (error) {
      messageApi.error("Failed to register user");
    } finally {
      setLoading(false);
    }
  };

   const fetchUsers = async () => {
      try {
        setLoading(true);
        const params = {
          page: currentPage,
          limit: pageSize,
          order: "desc",
        };
        const response = await PartnerService.listPublicUrls(params);
        const records = response?.data?.data || [];
        setUserData(records);
        console.log("fetch", records);
        setTotal(response?.data?.meta?.totalcount);
      } catch (error) {
        message.error("Failed to fetch user data", error);
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    fetchUsers();
  }, [currentPage, pageSize]);

  const handleManualSubmit = (id) => {
    if (!id.trim()) {
      return messageApi.warning("Please enter a valid ID.");
    }
    setScannedId(id.trim());
    setIsRegisterModalOpen(true);
    messageApi.success("ID submitted manually!");
  };

  const handleTableChange = (pagination) => {
    setCurrentPage(pagination.current);
    setPageSize(pagination.pageSize);
  };

  const capitalizeFirstLetter = (str) =>
    str ? str.charAt(0).toUpperCase() + str.slice(1) : "—";

  return (
    <>
      {contextHolder}
      <div className="p-4">
        <div className="flex flex-wrap items-center">
          <h2 className="text-xl md:text-2xl font-semibold text-gray-800">
            QR Code Scanner & Registration
          </h2>
        </div>

        {/* Scanner Modal */}
        <Modal
          open={isScannerModalOpen}
          onCancel={closeScannerModal}
          footer={null}
          destroyOnClose
          width="100vw"
          centered
          style={{ top: 0, padding: 0, background: "black" }}
          bodyStyle={{ padding: 0, background: "black", margin: "15px" }}
        >
          <div className="relative w-full h-[80vh] bg-black overflow-hidden">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="absolute top-0 left-0 w-full h-full object-cover z-0"
            />
            <div className="absolute inset-0 z-10 flex justify-center items-center bg-black/40">
              <div className="relative w-64 h-64 border-2 border-white rounded-lg">
                <div className="absolute inset-0 animate-scanLine bg-gradient-to-b from-transparent via-white/60 to-transparent h-1 w-full" />
              </div>
            </div>
            <div className="absolute bottom-4 w-full text-center text-white z-20 text-sm">
              Align the QR code within the frame
            </div>
          </div>
          <style>
            {`
            @keyframes scanLine {
              0% { top: 0%; }
              100% { top: 100%; }
            }
            .animate-scanLine {
              animation: scanLine 2s linear infinite;
              position: absolute;
            }
          `}
          </style>
        </Modal>

        {/* Register Modal */}
        <Modal
          title="Register End User"
          open={isRegisterModalOpen}
          onCancel={() => {
            form.resetFields();
            setIsRegisterModalOpen(false);
            setScannedId(null);
          }}
          footer={[
            <Button
              key="cancel"
              onClick={() => {
                form.resetFields();
                setIsRegisterModalOpen(false);
                setScannedId(null);
              }}
              danger
            >
              Cancel
            </Button>,
            <Button
              key="submit"
              type="primary"
              loading={loading}
              onClick={handleSubmit}
              className="!bg-[#5a43d6] hover:!bg-white hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
            >
              Create
            </Button>,
          ]}
          width={600}
        >
          <Form form={form} layout="vertical" className="mt-4">
            <Form.Item
              name="username"
              label="User Name"
              rules={[{ required: true, message: "Enter user name" }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="phone"
              label="Mobile Number"
              rules={[{ required: true, message: "Enter mobile number" }]}
            >
              <Input maxLength={10} />
            </Form.Item>
            <Form.Item
              name="email"
              label="Email"
              rules={[
                { required: true, message: "Enter email" },
                { type: "email", message: "Invalid email" },
              ]}
            >
              <Input />
            </Form.Item>
            {/* <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: "Enter password" }]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item
            name="confirmPassword"
            label="Confirm Password"
            rules={[{ required: true, message: "Re-enter password" }]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item
            name="referalId"
            label="Referral (Agent User ID)"
            rules={[{ message: "Referral ID required" }]}
          >
            <Input />
          </Form.Item> */}
          </Form>
        </Modal>

        {/* Users Table */}
        <div className="mt-6 overflow-x-auto">
          <Table
            dataSource={userData}
            rowKey="id"
            loading={loading}
            pagination={{
              current: currentPage,
              pageSize: pageSize,
              total: total,
              showSizeChanger: true,
              pageSizeOptions: ["10", "20", "50", "100"],
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} users`,
            }}
            onChange={handleTableChange}
            columns={[
              {
                title: "S.no",
                key: "index",
                render: (_, __, index) =>
                  (currentPage - 1) * pageSize + index + 1,
              },
              {
                title: "Username",
                key: "username",
                dataIndex: ["user", "username"],
                render: (_, record) =>
                  capitalizeFirstLetter(record.user?.username) || "—",
              },
              {
                title: "Email",
                key: "email",
                dataIndex: ["user", "email"],
                render: (_, record) => record.user?.email || "—",
              },
              {
                title: "Phone",
                key: "phone",
                dataIndex: ["user", "phone"],
                render: (_, record) => record.user?.phone || "—",
              },
              {
                title: "Status",
                key: "status",
                dataIndex: "status",
                render: (status) => (
                  <Tag color={status === "Paid" ? "green" : "red"}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </Tag>
                ),
              },
              {
                title: "Public ID",
                key: "id",
                dataIndex: "id",
              },
              {
                title: "Actions",
                render: (_, record) => (
                  <Space>
                    <Button
                      icon={<UserAddOutlined />}
                      onClick={() => handleManualSubmit(record.id)}
                    />
                    <Button
                      icon={<QrcodeOutlined />}
                      onClick={() => openScannerModal()}
                    />
                  </Space>
                ),
              },
            ]}
          />
        </div>
      </div>
    </>
  );
};

export default AgentUsers;
