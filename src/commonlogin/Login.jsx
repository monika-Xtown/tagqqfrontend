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
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../context/authContext";
import { EyeTwoTone, EyeInvisibleOutlined } from "@ant-design/icons";
// import BG from "../../../assets/BG.png";
import BG from "../../assets/BG.png";
import onScanCircle from "../../assets/tagqq_logo.png";
// import onScanText from "../assets/OnScanText.svg";

const { Title, Text } = Typography;
const { Footer, Content } = Layout;

const Login = () => {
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

  const handleSubmit = async () => {
    try {
      setIsLoading(true);
      const { email, password } = form.getFieldsValue();
      const userObj = await login("superadmin", {
        identifier: email,
        password,
      });
      if (userObj) {
        messageApi.success("Login successful");
        navigate("/dashboard", {
          state: { successMessage: "Welcome Admin!" },
        });
      } else {
        messageApi.error("Login error");
      }
    } catch {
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
      // className="bg-gradient-to-br from-[#5b78ff] via-[#5b78ff] to-[#ee54fa]"
      >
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
              padding: "16px 0 0 16px",
              gap: 8,
            }}
          >
            <img
              style={{ width: 160 }}
              src={onScanCircle}
              alt="OnScan Circle"
            />
            {/* <img style={{ width: 160 }} src={onScanText} alt="OnScan Text" /> */}
          </div>
          <Row
            justify="center"
            align="middle"
            style={{ minHeight: "80vh", padding: "0 16px" }}
          >
            <Col xs={24} sm={20} md={14} lg={10} xl={8}>
              <div style={{ textAlign: "center" }}>
                <Title
                  level={2}
                  style={{
                    color: "rgba(0,0,0,0.67)",
                    fontWeight: "bold",
                    fontSize: 30,
                    marginBottom: 24,
                    textShadow: "0 8px 10px #0000001A",
                  }}
                >
                  Sign in <br className="hidden md:block" />
                  to access TagQQ Admin
                </Title>
                <Form
                  layout="vertical"
                  form={form}
                  style={{
                    background: "rgba(57,97,88,0.20)",
                    borderRadius: 16,
                    padding: 35,
                    margin: "0 auto",
                    maxWidth: 400,
                    boxShadow: "0 8px 10px #00000040",
                  }}
                  onFinish={handleSubmit}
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
                      className="!bg-[#D9D9D9] !rounded-xl !shadow-[rgba(57,97,88,0.20)] hover:!border-[rgba(57,97,88,0.20)] focus:!border-[rgba(57,97,88,0.20)]"
                      size="large"
                      placeholder="Enter Your email"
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
                      className="!bg[#D9D9D9] !rounded-xl !shadow-[rgba(57,97,88,0.20)] hover:!border-[rgba(57,97,88,0.20)] focus:!border-[rgba(57,97,88,0.20)]"
                      size="large"
                      placeholder="Enter your password"
                      iconRender={(visible) =>
                        visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                      }
                    />
                  </Form.Item>

                  {/* Forgot Password Link */}
                  <Form.Item className="text-left">
                    <Text style={{ color: "#fff" }}>
                      <Link
                        className="!text-[rgba(0,0,0,0.67)] font-semibold hover:!text-[rgba(57,97,88,0.20)]"
                        to="/forgot-password"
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

                  {/* Register link */}
                  {/* <div style={{ textAlign: "center", marginTop: 10 }}>
                    <Text style={{ color: "#fff" }}>
                      Don’t have an account?{" "}
                      <Link
                        to="/Register"
                        className="!text-[rgba(0,0,0,0.67)] font-semibold hover:!text-[#3A6158]"
                      >
                        Register
                      </Link>
                    </Text>
                  </div> */}

                </Form>
              </div>
            </Col>
          </Row>
        </Content>
        <Footer
          style={{
            background: "transparent",
            textAlign: "center",
            width: "100%",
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

export default Login;
