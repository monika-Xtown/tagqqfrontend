// src/pages/PartnerLogin.jsx
import {
  Form,
  Input,
  Button,
  Typography,
  Layout,
  Row,
  Col,
  message,
} from "antd";
import onScanCircle from "../../assets/tagqq_logo.png";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../context/authContext";
import { EyeTwoTone, EyeInvisibleOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";
import BG from "../../assets/BG.png";

const { Title, Text } = Typography;
const { Footer, Content } = Layout;

const PartnerLogin = () => {
  const [messageApi, contextHolder] = message.useMessage();
  const location = useLocation();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (location.state?.successMessage) {
      messageApi.success(location.state.successMessage);
      navigate(location.pathname, { replace: true });
    }
  }, [location.state, messageApi, navigate, location.pathname]);

  const handleSubmit = async (values) => {
    try {
      setIsLoading(true);
      const { email, password } = values;
      const token = await login("useragent", {
        identifier: email,
        password,
      });

      if (token) {
        messageApi.success("Login successful");
        navigate("/agentdashboard", {
          state: { successMessage: "Welcome Partner!" },
        });
      } else {
        messageApi.error("Login error");
      }
    } catch (err) {
      console.error(err);
      messageApi.error("Failed to login");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {contextHolder}
      <div
        style={{ position: "relative", minHeight: "100vh", overflow: "hidden" }}
      >
        {/* Background Image Layer */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: `url(${BG})`,
            backgroundSize: "cover",
            backgroundRepeat: "no-repeat",
            backgroundPosition: "center",
            opacity: 0.5,
            zIndex: 0,
          }}
        />

        <Content>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "16px 0 0 16px",
              gap: 8,
            }}
          >
            <img
              className="w-30 sm:w-25 md:w-30 lg:w-40"
              // style={{ width: 160 }}
              src={onScanCircle}
              alt="OnScan Circle"
            />
            {/* <img style={{ width: 160 }} src={onScanText}   alt="OnScan Text" /> */}
          </div>
          <Row
            justify="center"
            align="middle"
            style={{ minHeight: "80vh", padding: "0 16px" }}
          >
            <Col xs={24} sm={20} md={14} lg={10} xl={8}>
              <div style={{ textAlign: "center" }}>
                <Title
                  level={3}
                  style={{
                    color: "rgba(0,0,0,0.67)",
                    // fontWeight: "bold",
                    marginBottom: 24,
                    textShadow: "0 8px 10px #0000001A",
                  }}
                >
                  Sign in <br className="hidden md:block" />
                  to access TagQQ Partner
                </Title>
                <Form
                  form={form}
                  layout="vertical"
                  onFinish={handleSubmit}
                  style={{
                    background: "rgba(57,97,88,0.20)",
                    borderRadius: 16,
                    padding: 35,
                    margin: "0 auto",
                    maxWidth: 400,
                    boxShadow: "0 8px 10px #00000040",
                  }}
                >
                  <Form.Item
                    label={
                      <span className="font-bold text-white text-[16px]">
                        Email
                      </span>
                    }
                    name="email"
                    required={false}
                    rules={[
                      { required: true, message: "Please enter your email" },
                    ]}
                  >
                    <Input
                      size="large"
                      placeholder="Enter Your email"
                      className="!bg-[#D9D9D9] !rounded-xl !shadow-[rgba(57,97,88,0.20)] hover:!border-[rgba(57,97,88,0.20)] focus:!border-[rgba(57,97,88,0.20)]"
                    />
                  </Form.Item>

                  <Form.Item
                    label={
                      <span className="font-bold text-white text-[16px]">
                        Password
                      </span>
                    }
                    name="password"
                    required={false}
                    rules={[
                      { required: true, message: "Please enter your password" },
                    ]}
                  >
                    <Input.Password
                      size="large"
                      placeholder="Enter your password"
                      iconRender={(visible) =>
                        visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                      }
                      className="!bg-[#D9D9D9] !rounded-xl !shadow-[rgba(57,97,88,0.20)] hover:!border-[rgba(57,97,88,0.20)] focus:!border-[rgba(57,97,88,0.20)]"
                    />
                  </Form.Item>

                  {/* Forgot Password Link */}
                  <Form.Item className="text-left ">
                    <Text style={{ color: "#fff" }}>
                      <Link
                        className="!text-[rgba(0,0,0,0.67)] font-semibold hover:!text-[rgba(57,97,88,0.20)]"
                        to="/agentforgotpassword"
                      >
                        Forgot password?
                      </Link>
                    </Text>
                  </Form.Item>

                  <Form.Item>
                    <Button
                      className="hover:!bg-[rgba(57,97,88,0.20)] hover:!border-none hover:!text-white"
                      htmlType="submit"
                      type="primary"
                      block
                      size="large"
                      loading={isLoading}
                      style={{
                        backgroundColor: "#D9D9D9",
                        color: "rgba(0,0,0,0.67)",
                        borderRadius: 20,
                        fontWeight: "bold",
                        fontSize: 16,
                        padding: "10px",
                        width: "60%",
                      }}
                    >
                      Sign in
                    </Button>
                  </Form.Item>
                </Form>
              </div>
            </Col>
          </Row>
        </Content>

        <Footer
          style={{
            background: "transparent",
            textAlign: "center",
            padding: "16px 0",
          }}
        >
          <Title
            level={5}
            style={{ color: "#3A6158", fontWeight: "bold", margin: 0 }}
          >
            Powered By Xtown
          </Title>
        </Footer>
      </div>
    </>
  );
};

export default PartnerLogin;
