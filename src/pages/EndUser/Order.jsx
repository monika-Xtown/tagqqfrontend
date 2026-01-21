import { useEffect, useState } from "react";
import {
  Breadcrumb,
  Space,
  Card,
  Button,
  message,
  Row,
  Col,
  Typography,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  Steps,
} from "antd";
import {
  HomeOutlined,
  ShoppingOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { VechicleService } from "../../services/EndUserService";
import { useAuth } from "../../context/authContext";
import Ordertracking from "../EndUser/OrderTracking";

const { Title, Paragraph } = Typography;
const { Option } = Select;

const Order = () => {
  const [vehicleList, setVehicleList] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [addressModalVisible, setAddressModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [addressForm] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();
  const { auth } = useAuth();
  const user_id = auth?.profile?.user?.id;
  const [paymentSuccessData, setPaymentSuccessData] = useState(null);
  // const [countOfQR, setCountOfQR] = useState(1);

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const triggerRazorpay = async (order) => {
    const res = await loadRazorpayScript();
    if (!res) {
      messageApi.error("Razorpay SDK failed to load.");
      return;
    }

    console.log("order", order);
    console.log("amount", order?.data?.razorpayOrder?.amount);
    const options = {
      key: "rzp_test_eMic8CRvCtMHHj",
      amount: order?.data?.razorpayOrder?.amount,
      currency: order?.data?.razorpayOrder?.currency,
      name: "XTown",
      description: "QR Purchase",
      order_id: order?.data?.razorpayOrder?.id,
      handler: (response) => {
        console.log("Payment response", response);
        handlePaymentSuccess(response);
      },
      prefill: {
        name: auth.profile.user.username,
        email: auth.profile.user.email,
        contact: auth.profile.user.phone,
      },
      theme: {
        color: "#3a6158",
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  useEffect(() => {
    fetchVehicle();
    fetchAddresses();
    fetchOrder();
  }, []);

  const fetchVehicle = async () => {
    try {
      const params = { docs_name: "RC" };
      const response = await VechicleService.getVechicle(params);
      if (response.status === 200 || response.status === 201) {
        setVehicleList(response.data.data.data || []);
      }
    } catch (error) {
      messageApi.error("Failed to fetch vehicles: " + error.message);
    }
  };

  const fetchAddresses = async () => {
    try {
      const response = await VechicleService.getDeliveryAddress();
      if (response.status === 200 || response.status === 201) {
        setAddresses(response.data.data.addresses);
      }
    } catch (error) {
      messageApi.error("Failed to fetch addresses: " + error.message);
    }
  };

  // const handleBuyQR = async (vehicle) => {
  //   if (!selectedAddress) {
  //     messageApi.warning("Please select a delivery address.");
  //     return;
  //   }
  //   setLoading(true);
  //   try {
  //     const payload = {
  //       amount: 10000,
  //       currency: "INR",
  //       user_type: "USER",
  //       payment_method: "UPI",
  //       // address_id: selectedAddress.id,
  //       // vehicle_id: vehicle.id,
  //     };
  //     const response = await VechicleService.createOrder(payload);
  //     if (response.status === 200 || response.status === 201) {
  //       const order = response.data;
  //       console.log("Order Id of the Express", order);
  //       triggerRazorpay(order);
  //     } else {
  //       messageApi.error("Failed to create order");
  //     }
  //   } catch (error) {
  //     messageApi.error("Error creating order: " + error.message);
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  const handleBuyQR = async (vehicle) => {
    if (!selectedAddress) {
      messageApi.warning("Please select a delivery address.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        amount: 10000,
        currency: "INR",
        user_type: "USER",
        payment_method: "UPI",
        // address_id: selectedAddress.id,
        // vehicle_id: vehicle.id,
      };

      console.log("🔹 Payload sent to API:", payload);

      const response = await VechicleService.createOrder(payload);

      console.log("🔸 Full API Response:", response);
      console.log("🔹 Response Status:", response.status);
      console.log("🔹 Response Data:", response.data);

      if (response.status === 200 || response.status === 201) {
        const order = response.data;
        console.log("✅ Order Created Successfully:", order);
        triggerRazorpay(order);
      } else {
        console.error("❌ Failed to create order:", response);
        messageApi.error("Failed to create order");
      }
    } catch (error) {
      console.error("🚨 Error creating order:", error);
      messageApi.error("Error creating order: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = async (razorpayResponse) => {
    try {
      console.log("razorpay res", razorpayResponse);
      const verifyPayload = {
        razorpay_payment_id: razorpayResponse.razorpay_payment_id,
        razorpay_order_id: razorpayResponse.razorpay_order_id,
        razorpay_signature: razorpayResponse.razorpay_signature,
        delivery_address_id: selectedAddress.id,
        // count_of_qr: countOfQR,
      };
      console.log(verifyPayload);
      const res = await VechicleService.verifyPayment(verifyPayload);
      console.log("res res", res);
      if (res.status === 200) {
        messageApi.success("Payment verified and QR order confirmed!");
        setPaymentSuccessData({ ...res.data, razorpay: razorpayResponse });
      } else {
        messageApi.warning("Payment verification failed.");
      }
    } catch (error) {
      messageApi.error("Failed to verify payment: " + error.message);
    }
  };

  const fetchOrder = async () => {
    try {
      const res = await VechicleService.getOrderTracking();
      console.log("order res", res);
      if (res.status === 200) {
        const data = res.data.data;
        setPaymentSuccessData(data.data[0]);
      } else {
        messageApi.warning("Unable to fetch order tracking details.");
      }
    } catch (err) {
      messageApi.error("Error fetching order tracking: " + err.message);
    }
  };

  const handleAddressSubmit = async () => {
    try {
      const values = await addressForm.validateFields();
      const payload = {
        user_id: user_id,
        address1: values.address1,
        address2: values.address2,
        district: values.district,
        state: values.state,
        country: values.country,
        pincode: values.pincode,
      };
      const response = await VechicleService.createDeliveryAddress(payload);
      if (response.status === 200 || response.status === 201) {
        messageApi.success("Address added successfully");
        setAddressModalVisible(false);
        fetchAddresses();
        addressForm.resetFields();
      }
    } catch (error) {
      messageApi.error("Failed to add address: " + error.message);
    }
  };

  const trackingSteps = [
    {
      status: "processing",
      title: "Processing",
      description: "We are preparing your QR code.",
    },
    {
      status: "dispatched",
      title: "Dispatched",
      description: "Your QR code is on the way.",
    },
    {
      status: "delivered",
      title: "Delivered",
      description: "Your QR code has been delivered.",
    },
  ];

  const currentStep = trackingSteps.findIndex(
    (step) => step.status === paymentSuccessData?.status
  );

  return (
    <>
      {contextHolder}
      <div className="min-h-screen p-4 sm:p-6 bg-gray-50">
        <Breadcrumb
          items={[
            {
              href: "/home",
              title: (
                <HomeOutlined style={{ color: "#3a6158", fontSize: "18px" }} />
              ),
            },
            {
              title: (
                <Space>
                  <ShoppingOutlined
                    style={{ color: "#3a6158", fontSize: "18px" }}
                  />
                  <span style={{ color: "#3a6158" }}>Order</span>
                </Space>
              ),
            },
          ]}
        />

        <Title level={3} className="mt-4 text-[#3a6158]">
          Vehicle List
        </Title>

        <Row gutter={[16, 16]}>
          {vehicleList.length > 0 ? (
            vehicleList.map((vehicle, index) => {
              const data = vehicle.data?.data || {};
              return (
                <Col key={index} xs={24} sm={24} md={12} lg={12}>
                  <Card
                    hoverable
                    className="rounded-xl shadow-lg"
                    title={
                      <div className="font-semibold text-[#3a6158]">
                        <strong>Owner:</strong> {data.owner_name || "-"}
                      </div>
                    }
                    actions={[
                      <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={() => handleBuyQR(vehicle)}
                        loading={loading}
                      >
                        Buy QR
                      </Button>,
                    ]}
                  >
                    <Paragraph>
                      <strong>RC Number:</strong> {data.rc_number || "-"}
                    </Paragraph>
                    <Paragraph>
                      <strong>Model:</strong> {data.maker_model || "-"}
                    </Paragraph>
                    <Paragraph>
                      <strong>Type:</strong> {data.vehicle_category || "-"}
                    </Paragraph>
                    <Paragraph>
                      <strong>Subscribe Amount:</strong> ₹100
                    </Paragraph>
                    {/* <div className="mb-2">
                      <Form layout="vertical">
                        <Form.Item>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                            }}
                          >
                            <label style={{ marginBottom: 0 }}>
                              No. of QR Codes:
                            </label>
                            <InputNumber
                              min={1}
                              max={5}
                              value={countOfQR}
                              onChange={(value) => setCountOfQR(value)}
                            />
                          </div>
                        </Form.Item>
                      </Form>
                    </div> */}
                    <div>
                      <Title level={5}>Select Delivery Address</Title>
                      {addresses.map((addr) => {
                        const fullAddress = [
                          addr.address1,
                          addr.address2,
                          addr.district,
                          addr.state,
                          addr.country,
                          addr.pincode,
                        ]
                          .filter(Boolean)
                          .join(", ");

                        return (
                          <div key={addr.id} style={{ marginBottom: 8 }}>
                            <input
                              type="checkbox"
                              checked={selectedAddress?.id === addr.id}
                              onChange={() => setSelectedAddress(addr)}
                            />{" "}
                            {fullAddress}
                          </div>
                        );
                      })}

                      <Button
                        type="link"
                        onClick={() => setAddressModalVisible(true)}
                      >
                        + Add Address
                      </Button>
                    </div>
                  </Card>
                </Col>
              );
            })
          ) : (
            <Col span={24}>
              <p className="text-center text-gray-500">No vehicles found.</p>
            </Col>
          )}
        </Row>

        <Modal
          open={addressModalVisible}
          onCancel={() => {
            setAddressModalVisible(false);
            addressForm.resetFields();
          }}
          title="Add Delivery Address"
          onOk={handleAddressSubmit}
          okText="Save"
        >
          <Form layout="vertical" form={addressForm}>
            <Form.Item
              label="Address Line 1"
              name="address1"
              rules={[{ required: true }]}
            >
              <Input />
            </Form.Item>
            <Form.Item label="Address Line 2" name="address2">
              <Input />
            </Form.Item>
            <Form.Item
              label="District"
              name="district"
              rules={[{ required: true }]}
            >
              <Input />
            </Form.Item>
            <Form.Item label="State" name="state" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item
              label="Country"
              name="country"
              rules={[{ required: true }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              label="Pincode"
              name="pincode"
              rules={[{ required: true }]}
            >
              <InputNumber style={{ width: "100%" }} />
            </Form.Item>
          </Form>
        </Modal>

        {/* <Title level={3} className="mt-4 text-[#3a6158]">
          Order Tracking
        </Title>

        {paymentSuccessData && (
          <Col xs={24} sm={24} md={12} lg={12}>
            <Card title="Order Details" style={{ marginTop: 24 }}>
              <Paragraph>
                <strong>Order ID:</strong> {paymentSuccessData.payment_id}
              </Paragraph>
              <Steps direction="vertical" size="small" current={currentStep}>
                {trackingSteps.map((step) => (
                  <Steps.Step
                    key={step.status}
                    title={step.title}
                    description={step.description}
                  />
                ))}
              </Steps>
            </Card>
          </Col>
        )} */}
        <div>
          <Ordertracking />
        </div>
      </div>
    </>
  );
};

export default Order;

