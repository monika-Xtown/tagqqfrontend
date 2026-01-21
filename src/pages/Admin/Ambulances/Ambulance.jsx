import { useState, useEffect } from "react";
import {
  Card,
  Modal,
  Button,
  Form,
  Input,
  Select,
  Table,
  Row,
  Col,
  Menu,
  Popconfirm,
} from "antd";
import {
  PlusOutlined,
  TableOutlined,
  AppstoreOutlined,
  EditOutlined,
  DeleteOutlined,
} from "@ant-design/icons";

const Ambulance = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [vehicleList, setVehicleList] = useState([]);
  const [form] = Form.useForm();

  const { Option } = Select;
  const [viewMode, setViewMode] = useState("table");
  const showModal = () => setIsModalOpen(true);
  const [isMobile, setIsMobile] = useState(false);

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

  const handleOk = () => {
    form.validateFields().then((values) => {
      setVehicleList((prev) => [...prev, values]);
      setIsModalOpen(false);
      form.resetFields();
    });
  };

  // For an  input validation
  const validateField = (fieldName) => {
    form
      .validateFields([fieldName])
      .then(() => {
        const fieldElement = document.querySelector(`[name="${fieldName}"]`);
        if (fieldElement) {
          fieldElement.parentElement.classList.add("validated");
        }
      })
      .catch(() => {
        const fieldElement = document.querySelector(`[name="${fieldName}"]`);
        if (fieldElement) {
          fieldElement.parentElement.classList.remove("validated");
        }
      });
  };

  const successStyle = {
    position: "relative",
  };

  const FormItemWithValidation = ({ name, label, rules, children }) => (
    <Form.Item
      name={name}
      label={label}
      rules={rules}
      hasFeedback
      validateTrigger={["onChange", "onBlur"]}
      style={successStyle}
      onChange={() => validateField(name)}
    >
      {children}
    </Form.Item>
  );

  const rowSelection = {
    type: "checkbox",
    onChange: (selectedRowKeys, selectedRows) => {
      // console.log("Selected Row Keys:", selectedRowKeys);
      // console.log("Selected Rows:", selectedRows);
    },
  };

  const columns = [
    {
      title: "S.No",
      dataIndex: "serial",
      key: "serial",
    },
    {
      title: "Ambulance Type",
      dataIndex: "ambulanceType",
      key: "ambulanceType",
    },
    {
      title: "Ambulance No",
      dataIndex: "ambulanceNo",
      key: "ambulanceNo",
    },
    {
      title: "RC No",
      dataIndex: "rcNo",
      key: "rcNo",
    },
    {
      title: "Vehicle Model",
      dataIndex: "vehicleModel",
      key: "vehicleModel",
    },
    {
      title: "Driver Name",
      dataIndex: "driverName",
      key: "driverName",
    },
    {
      title: "Driver Mobile",
      dataIndex: "driverMobile",
      key: "driverMobile",
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => {
        <Menu>
          <Menu.Item
            key="edit"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            Edit
          </Menu.Item>
          <Menu.Item key="delete" icon={<DeleteOutlined />}>
            <Popconfirm
              title="Are you sure want to delete this driver?"
              onConfirm={() => handleDelete(record)}
              okText="Yes"
              cancelText="No"
              placement="topleft"
            >
              <span className="!text-red-500">Delete</span>
            </Popconfirm>
          </Menu.Item>
        </Menu>;
      },
    },
  ];

  return (
    <div className="min-h-screen p-3">
      <div className="mb-4 p-3 flex items-center justify-between">
        <h1 className="font-semibold text-2xl ">Ambulance Information</h1>
        <div className="flex gap-3">
          <Button
            className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
            icon={<PlusOutlined />}
            onClick={showModal}
          >
            Add Ambulance
          </Button>
          <Button
            icon={
              viewMode === "table" ? <AppstoreOutlined /> : <TableOutlined />
            }
            onClick={() =>
              !isMobile &&
              setViewMode((mode) => (mode === "table" ? "card" : "table"))
            }
            disabled={isMobile}
            className="!text-[#9daeae] !transition-colors"
          />
        </div>
      </div>

      {viewMode === "card" || isMobile ? (
        <div
          className={`${
            isMobile
              ? "grid grid-cols-1 gap-4 px-4"
              : "flex flex-wrap gap-2 ml-2"
          }`}
        >
          {vehicleList.map((vehicle, index) => (
            <Card
              key={index}
              type="inner"
              className="w-full sm:w-[300px] border border-gray-200 !shadow-[0_0_10px_rgba(0,0,0,0.5)] !hover:shadow-[0_0_15px_rgba(0,0,0,0.4)]  !text-black"
              style={{
                backgroundColor: "var(--content-color)",
                borderRadius: "10px",
              }}
            >
              <p className="mb-2 text-base">
                <strong className="mr-2">S.No:</strong> {index + 1}
              </p>
              <p className="mb-2 text-base">
                <strong className="mr-2">Ambulance Type:</strong>{" "}
                {vehicle.ambulanceType}
              </p>
              <p className="mb-2 text-base">
                <strong className="mr-2">Ambulance No:</strong>{" "}
                {vehicle.ambulanceNo}
              </p>
              <p className="mb-2 text-base">
                <strong className="mr-2">RC No:</strong> {vehicle.rcNo}
              </p>
              <p className="mb-2 text-base">
                <strong className="mr-2">Vehicle Model:</strong>{" "}
                {vehicle.vehicleModel}
              </p>
              <p className="mb-2 text-base">
                <strong className="mr-2">Driver Name:</strong>{" "}
                {vehicle.driverName}
              </p>
              <p className="mb-2 text-base">
                <strong className="mr-2">Driver Mobile:</strong>{" "}
                {vehicle.driverMobile}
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
            // rowSelection={rowSelection}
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
      )}

      <Modal
        title="Add Ambulance"
        open={isModalOpen}
        onCancel={handleCancel}
        footer={null}
        width={window.innerWidth < 768 ? "90%" : 900}
        // Styles={{ maxHeight: "70vh", overflowY: "auto" }}
        style={{ top: 20 }}
      >
        <Form layout="vertical" form={form} onFinish={handleOk}>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <FormItemWithValidation
                label="Ambulance Type"
                name="ambulanceType"
                rules={[
                  { required: true, message: "Please select Ambulance Type" },
                ]}
              >
                <Select placeholder="Select Ambulance Type">
                  <Option value="BLS">Basic Life Support (BLS)</Option>
                  <Option value="ALS">Advanced Life Support (ALS)</Option>
                  <Option value="ICU">ICU Ambulance</Option>
                </Select>
              </FormItemWithValidation>
            </Col>

            <Col xs={24} sm={12}>
              <FormItemWithValidation
                label="Ambulance No"
                name="ambulanceNo"
                rules={[
                  { required: true, message: "Please enter Ambulance number" },
                ]}
              >
                <Input placeholder="Enter Ambulance number" />
              </FormItemWithValidation>
            </Col>

            <Col xs={24} sm={12}>
              <FormItemWithValidation
                label="RC No"
                name="rcNo"
                rules={[{ required: true, message: "Please enter RC number" }]}
              >
                <Input placeholder="Enter RC number" />
              </FormItemWithValidation>
            </Col>

            <Col xs={24} sm={12}>
              <FormItemWithValidation
                label="Vehicle Model"
                name="vehicleModel"
                rules={[
                  { required: true, message: "Please enter vehicle model" },
                ]}
              >
                <Input placeholder="Enter vehicle model" />
              </FormItemWithValidation>
            </Col>

            {/* <Col xs={24} sm={12}>
              <FormItemWithValidation
                label="Vehicle Capacity"
                name="vehicleCapacity"
                rules={[{ required: true, message: "Please enter capacity" }]}
              >
                <Input placeholder="Enter vehicle capacity" />
              </FormItemWithValidation>
            </Col> */}

            <Col xs={24} sm={12}>
              <FormItemWithValidation
                label="Driver Name"
                name="driverName"
                rules={[
                  { required: true, message: "Please enter driver name" },
                ]}
              >
                <Input placeholder="Enter driver name" />
              </FormItemWithValidation>
            </Col>

            <Col xs={24} sm={12}>
              <FormItemWithValidation
                label="Driver Mobile Number"
                name="driverMobile"
                rules={[
                  { required: true, message: "Please enter mobile number" },
                ]}
              >
                <Input placeholder="Enter driver mobile number" />
              </FormItemWithValidation>
            </Col>

            <Col xs={24} sm={12}>
              <FormItemWithValidation
                label="Aadhar Number"
                name="Aadharnumber"
                rules={[
                  { required: true, message: "Please enter Aadhar Number" },
                  {
                    pattern: /^[0-9]{12}$/,
                    message: "Please enter valid 12 digit Aadhar Number",
                  },
                  {
                    max: 12,
                    message: "Aadhar Number cannot exceed 12 digits",
                  },
                ]}
              >
                <Input
                  placeholder="Enter Aadhar Number"
                  type="number"
                  maxLength={12}
                  onKeyPress={(e) => {
                    const value = e.target.value;
                    if (value && value.length >= 12) {
                      e.preventDefault();
                    }
                    if (!/[0-9]/.test(e.key)) {
                      e.preventDefault();
                    }
                  }}
                />
              </FormItemWithValidation>
            </Col>

            {/* <Col xs={24} sm={12}>
              <FormItemWithValidation
                label="Assigned Branch / Hospital"
                name="assignedBranch"
                rules={[
                  {
                    required: true,
                    message: "Please enter branch/hospital name",
                  },
                ]}
              >
                <Input placeholder="Enter branch or hospital name" />
              </FormItemWithValidation>
            </Col> */}
          </Row>

          <div className="flex justify-end gap-2 mt-4">
            <Button
              onClick={handleCancel}
              // className="!bg-[#bf0000] hover:!bg-[#ff0000] !text-white !border-none !transition-colors"
              danger
            >
              Cancel
            </Button>
            <Button
              htmlType="submit"
              className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
            >
              Submit
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default Ambulance;
