import { useState, useEffect } from "react";
import {
  Card,
  Modal,
  Button,
  Form,
  Input,
  Select,
  Table,
  message,
  Breadcrumb,
  Space,
} from "antd";
import {
  PlusOutlined,
  TableOutlined,
  AppstoreOutlined,
  HomeOutlined,
  CarOutlined,
} from "@ant-design/icons";
import { VechicleService } from "../../services/EndUserService";

const Vehicle = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [vehicleList, setVehicleList] = useState([]);
  const [form] = Form.useForm();

  const { Option } = Select;
  const [viewMode, setViewMode] = useState("card");
  const [isMobile, setIsMobile] = useState(false);

  const showModal = () => setIsModalOpen(true);

  const handleSubmit = async () => {
    try {
      const vechicleNo = form.getFieldValue("vehicleNo").toUpperCase();
      const payload = { id_number: vechicleNo };
      const response = await VechicleService.VerifyVechicle(payload);
      if (response.status === 200 || response.status === 201) {
        fetchVehicle();
        setIsModalOpen(false);
        message.success("RC verified successfully");
      }
    } catch (error) {
      message.error("RC verification failed");
    }
  };

  const fetchVehicle = async () => {
    try {
      const params = { docs_name: "RC" };
      const response = await VechicleService.getVechicle(params);
      if (response.status === 200 || response.status === 201) {
        setVehicleList(response.data?.data?.data || []);
      }
    } catch (error) {
      message.error("Failed to fetch vehicle");
    }
  };

  useEffect(() => {
    fetchVehicle();
  }, []);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const handleCancel = () => {
    setIsModalOpen(false);
    form.resetFields();
  };

  const rowSelection = {
    type: "checkbox",
    onChange: (selectedRowKeys, selectedRows) => {
      console.log("Selected Row Keys:", selectedRowKeys);
      console.log("Selected Rows:", selectedRows);
    },
  };

  const columns = [
    {
      title: "S.No",
      dataIndex: "serial",
      key: "serial",
    },
    {
      title: "Name",
      dataIndex: ["data", "data", "owner_name"],
      key: "name",
      render: (text) => text || "",
    },
    {
      title: "Vehicle Type",
      dataIndex: ["data", "data", "vehicle_category"],
      key: "vehicleType",
      render: (text) => text || "",
    },
    {
      title: "Vehicle No",
      dataIndex: ["data", "data", "rc_number"],
      key: "vehicleNo",
      render: (text) => text || "",
    },
    {
      title: "Vehicle Modal",
      dataIndex: ["data", "data", "maker_model"],
      key: "rcNo",
      render: (text) => text || "",
    },
  ];

  return (
    <div className="min-h-screen p-3">
      <Breadcrumb
        items={[
          {
            href: "/home",
            title: <HomeOutlined style={{ color: "#3a6158", fontSize: "18px" }} />,
          },
          {
            title: (
              <Space>
                <CarOutlined style={{ color: "#3a6158", fontSize: "18px" }} />
                <span style={{ color: "#3a6158" }}>Vehicle</span>
              </Space>
            ),
          },
        ]}
      />

      <div className="mb-4 p-3 flex items-center justify-between">
        <h1 className="font-semibold text-2xl">Vehicle Information</h1>
        <Button
          icon={viewMode === "table" ? <AppstoreOutlined /> : <TableOutlined />}
          onClick={() =>
            !isMobile && setViewMode((mode) => (mode === "table" ? "card" : "table"))
          }
          disabled={isMobile}
          className="!text-[#9daeae]  !transition-colors"
        />
      </div>

      {viewMode === "card" || isMobile ? (
        <div
          className={`${
            isMobile ? "grid grid-cols-1 gap-4 px-4" : "flex flex-wrap gap-2 ml-2"
          }`}
        >
          {vehicleList.map((vehicle, index) => (
            <Card
              key={index}
              type="inner"
              className="w-full sm:w-[300px] border border-gray-200 !shadow-[0_0_10px_rgba(0,0,0,0.5)] !hover:shadow-[0_0_15px_rgba(0,0,0,0.4)] !text-black"
              style={{ backgroundColor: "var(--content-color)" }}
            >
              <p className="mb-3 text-base">
                <strong className="mr-2">Vehicle Modal:</strong>{" "}
                {vehicle?.data?.data?.maker_model || ""}
              </p>
              <p className="mb-3 text-base">
                <strong className="mr-2">Vehicle No:</strong>{" "}
                {vehicle?.data?.data?.rc_number || ""}
              </p>
              <p className="mb-3 text-base">
                <strong className="mr-2">Vehicle Type:</strong>{" "}
                {vehicle?.data?.data?.vehicle_category || ""}
              </p>
              <p className="text-base">
                <strong className="mr-2">Owner Name:</strong>{" "}
                {vehicle?.data?.data?.owner_name || ""}
              </p>
            </Card>
          ))}

          <Card
            className="w-full sm:w-[300px] h-[150px] shadow cursor-pointer"
            onClick={showModal}
          >
            <div className="flex justify-center items-center h-full mt-8">
              <PlusOutlined
                style={{ fontSize: 28 }}
                className="text-[#1677ff] hover:!text-green-800 transition-transform duration-300 hover:scale-125 hover:shadow-lg"
              />
            </div>
          </Card>
        </div>
      ) : (
        <div className="overflow-auto p-2">
          <Table
            rowSelection={rowSelection}
            columns={columns}
            dataSource={vehicleList.map((vehicle, index) => ({
              ...vehicle,
              key: index,
              serial: index + 1,
            }))}
            bordered
            pagination={{
              pageSize: 5,
              showSizeChanger: true,
              pageSizeOptions: ["5", "10", "20", "50"],
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} items`,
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
            }}
          />
        </div>
      )}

      <Modal
        title="Add Vehicle"
        open={isModalOpen}
        onCancel={handleCancel}
        footer={null}
        width={window.innerWidth < 768 ? "90%" : 300}
        style={{ top: 20 }}
      >
        <Form layout="vertical" form={form} onFinish={handleSubmit}>
          <div className="grid grid-cols-1 gap-4">
            <Form.Item
              label="Vehicle No"
              name="vehicleNo"
              rules={[{ required: true, message: "Please enter vehicle number" }]}
            >
              <Input placeholder="Enter vehicle number" />
            </Form.Item>
          </div>

          <div className="flex justify-end gap-2 mt-2">
            <Button
              onClick={handleCancel}
              className="!bg-[#bf0000] hover:!bg-[#ff0000] !text-white !border-none"
            >
              Cancel
            </Button>
            <Button
              htmlType="submit"
              className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
            >
              Verify
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default Vehicle;