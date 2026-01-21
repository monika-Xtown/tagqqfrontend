import { useEffect, useState } from "react";
import {
  Tabs,
  Card,
  Avatar,
  Typography,
  Descriptions,
  Row,
  Col,
  Divider,
  Form,
  Input,
  Button,
  message,
} from "antd";
import {
  UserOutlined,
  LockOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  BarcodeOutlined,
} from "@ant-design/icons";
import { useAuth } from "../../../context/authContext";
import { PartnerService } from "../Services/PartnerService";

const { TabPane } = Tabs;
const { Title, Text } = Typography;

// Profile Tab
const ProfileTab = () => {
  const { auth } = useAuth();
  const [partner, setPartner] = useState(null);

  const partner_id = auth?.profile?.partner_id;

  const fetchPartner = async () => {
    try {
      const params = { partner_id };
      const { data } = await PartnerService.getPartnerById(params);
      setPartner(data?.data?.data?.[0] || {});
    } catch (err) {
      console.error("Error fetching partners:", err);
      setPartner({});
    }
  };

  useEffect(() => {
    fetchPartner();
  }, []);

  const fullAddress = [
    partner?.address1,
    partner?.address2,
    partner?.district,
    partner?.state,
    partner?.country,
    partner?.pincode,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="w-full">
      <Card bordered={false} className="rounded-xl shadow-md">
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={6} md={4} className="text-center">
            <Avatar
              size={80}
              icon={<UserOutlined />}
              style={{ backgroundColor: "#1890ff" }}
            />
          </Col>
          <Col xs={24} sm={18} md={20}>
            <Title level={4} className="mb-0">
              {partner?.name || "Agent Name"}
            </Title>
            <Text type="secondary">{partner?.email || "agent@email.com"}</Text>
          </Col>
        </Row>

        <Divider />

        <Row gutter={[16, 16]}>
          <Col xs={24} md={12}>
            <Descriptions
              column={1}
              title="Company Info"
              labelStyle={{ fontWeight: 500, color: "#666" }}
            >
              <Descriptions.Item label={<PhoneOutlined />}>
                {partner?.phone || "Not available"}
              </Descriptions.Item>
              <Descriptions.Item label={<BarcodeOutlined />}>
                {partner?.gst_in || "Not available"}
              </Descriptions.Item>
              <Descriptions.Item label={<EnvironmentOutlined />}>
                {fullAddress || "No address provided"}
              </Descriptions.Item>
            </Descriptions>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

// Reset Password Tab
const ResetPasswordTab = ({messageApi}) => {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const handleResetPassword = async (values) => {
    const { currentPassword, newPassword } = values;
    try {
      setLoading(true);
      const payload = {
        currentPassword,
        newPassword,
      };
      const response = await PartnerService.changePassword(payload);
      console.log(response);

      if (response.status === "true" || response.status === 200 || response.status === 201) {
        messageApi.success("Password updated successfully");
        form.resetFields();
      }
    } catch (error) {
      messageApi.error(
        error?.response?.data?.message || "Failed to update password"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="flex  items-start bg-gray-50 md:p-4">
        <div className="bg-white w-full max-w-md rounded-xl shadow-md p-4">
          <h2 className="text-xl font-semibold mb-4 text-center text-gray-700">
            Reset Password
          </h2>
          <Form
            layout="vertical"
            form={form}
            onFinish={handleResetPassword}
            autoComplete="off"
          >
            <Form.Item
              label="Current Password"
              name="currentPassword"
              rules={[
                {
                  required: true,
                  message: "Please enter your current password",
                },
              ]}
            >
              <Input.Password placeholder="Enter current password" />
            </Form.Item>

            <Form.Item
              label="New Password"
              name="newPassword"
              rules={[
                { required: true, message: "Please enter a new password" },
              ]}
            >
              <Input.Password placeholder="Enter new password" />
            </Form.Item>

            <Form.Item
              label="Confirm New Password"
              name="confirmPassword"
              dependencies={["newPassword"]}
              rules={[
                { required: true, message: "Please confirm your new password" },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue("newPassword") === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error("Passwords do not match"));
                  },
                }),
              ]}
            >
              <Input.Password placeholder="Confirm new password" />
            </Form.Item>

            <Form.Item>
              <div className="flex justify-center">
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  className="!bg-[#5a43d6] !text-white border hover:!bg-white hover:!text-[#5a43d6] hover:!border-[#5a43d6]"
                >
                  Change Password
                </Button>
              </div>
            </Form.Item>
          </Form>
        </div>
      </div>
    </>
  );
};

// Agent Setting Main Component
const AgentSetting = () => {
    const [messageApi, contextHolder] = message.useMessage();

  return (
    <>
      {contextHolder}
      <div className="p-4 bg-gray-100 min-h-screen">
      <Card className="rounded-xl shadow-lg">
        <Tabs
          defaultActiveKey="1"
          type="line"
          size="large"
          className="custom-tabs"
        >
          <TabPane
            tab={
              <span>
                <UserOutlined /> Profile
              </span>
            }
            key="1"
          >
            <ProfileTab />
          </TabPane>
          <TabPane
            tab={
              <span>
                <LockOutlined /> Reset Password
              </span>
            }
            key="2"
          >
            <ResetPasswordTab messageApi={messageApi} />
          </TabPane>
        </Tabs>
      </Card>
    </div>
    </>
  );
};

export default AgentSetting;
