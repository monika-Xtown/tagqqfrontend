import { Form, Input, Button, Typography, Row, Col, Select, message } from "antd";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import api from "../services/api";
// import onScanCircle from "../../../assets/tagqq_logo.png";
import onScanCircle from "../../assets/tagqq_logo.png";
const { Title } = Typography;
const { Option } = Select;

const Register = () => {
  const [form] = Form.useForm();
  const [isLoading, setIsLoading] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();
  const navigate = useNavigate();

  const handleRegister = async () => {
    try {
      setIsLoading(true);
      const values = form.getFieldsValue();
      const response = await api.post("/admin/admins/register", values);

      if (response.data.status === "success") {
        messageApi.success("Admin registered successfully!");
        localStorage.setItem("adminToken", response.data.data.token);
        navigate("/admin");
      } else {
        messageApi.error(response.data.message || "Registration failed");
      }
    } catch (error) {
      messageApi.error(error.response?.data?.message || "Error registering admin");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {contextHolder}
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          background: "linear-gradient(to right, #5b78ff, #ee54fa)",
          padding: 16,
        }}
      >
        <Row justify="center" align="middle" style={{ width: "100%" }}>
          <Col xs={24} sm={22} md={16} lg={12} xl={10}>
            <div
              style={{
                background: "rgba(255,255,255,0.95)",
                borderRadius: 12,
                padding: 20,
                boxShadow: "0 6px 16px rgba(0,0,0,0.12)",
                maxWidth: 500,
                margin: "0 auto",
              }}
            >
              <div style={{ textAlign: "center", marginBottom: 10 }}>
                <img src={onScanCircle} alt="Logo" style={{ width: 100 }} />
              </div>

              <Title
                level={2}
                style={{
                  textAlign: "center",
                  marginBottom: 12,
                  fontSize: 22,
                  fontWeight: "bold",
                }}
              >
                Admin Registration
              </Title>

              <Form
                form={form}
                layout="vertical"
                onFinish={handleRegister}
                initialValues={{ role: "Admin" }}
                style={{ fontSize: 14 }} // default smaller font
              >
                <Form.Item
                  name="username"
                  label={<span style={{ fontSize: 14 }}>Username</span>}
                  rules={[{ required: true, message: "Please enter username" }]}
                >
                  <Input placeholder="Enter your username" size="middle" />
                </Form.Item>

                <Form.Item
                  name="email"
                  label={<span style={{ fontSize: 14 }}>Email</span>}
                  rules={[
                    { required: true, message: "Please enter email" },
                    { type: "email", message: "Enter a valid email" },
                  ]}
                >
                  <Input placeholder="Enter your email" size="middle" />
                </Form.Item>

                <Form.Item
                  name="phone"
                  label={<span style={{ fontSize: 14 }}>Phone</span>}
                  rules={[
                    { required: true, message: "Please enter phone number" },
                    { pattern: /^\d{10,15}$/, message: "Enter a valid phone number" },
                  ]}
                >
                  <Input placeholder="Enter your phone number" size="middle" />
                </Form.Item>

                <Form.Item
                  name="password"
                  label={<span style={{ fontSize: 14 }}>Password</span>}
                  rules={[
                    { required: true, message: "Please enter password" },
                    { min: 6, message: "Minimum 6 characters required" },
                  ]}
                >
                  <Input.Password placeholder="Enter your password" size="middle" />
                </Form.Item>

                <Form.Item
                  name="role"
                  label={<span style={{ fontSize: 14 }}>Role</span>}
                  rules={[{ required: true }]}
                >
                  <Select size="middle" disabled>
                    <Option value="Admin">Admin</Option>
                  </Select>
                </Form.Item>

                <Form.Item style={{ textAlign: "center", marginTop: 10 }}>
                  <Button
                    type="primary"
                    htmlType="submit"
                    size="middle"
                    loading={isLoading}
                    style={{
                      borderRadius: 18,
                      backgroundColor: "#3A6158",
                      borderColor: "#3A6158",
                      fontWeight: "bold",
                      width: "70%",
                      padding: "10px 0",
                      fontSize: 14,
                    }}
                  >
                    Register
                  </Button>
                </Form.Item>

                <div style={{ textAlign: "center", marginTop: 8, fontSize: 13 }}>
                  <span>Already have an account? </span>
                  <a
                    onClick={() => navigate("/admin")}
                    style={{ color: "#3A6158", fontWeight: "bold", cursor: "pointer" }}
                  >
                    Login
                  </a>
                </div>
              </Form>
            </div>
          </Col>
        </Row>
      </div>
    </>
  );
};

export default Register;
