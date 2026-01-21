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
import TagqqLogo from "../../../assets/tagqq_logo.png";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../../context/authContext";
import { EyeTwoTone, EyeInvisibleOutlined } from "@ant-design/icons";
import BG from "../../../assets/BG.png";

const { Title } = Typography;
const { Footer, Content } = Layout;

const Signin = () => {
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
      const userObj = await login("enduser", {
        identifier: email,
        password,
      });
      if (userObj) {
        messageApi.success("Login successful");
        navigate("/home", {
          state: { successMessage: "Welcome back!" },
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
              padding: "16px 0 0 16px",
              gap: 8,
            }}
          >
            <img style={{ width: 160 }} src={TagqqLogo} alt="OnScan Circle" />
            {/* <img style={{ width: 160 }} src={onScanText} alt="OnScan Text" /> */}
          </div>
          <Row
            justify="center"
            align="middle"
            style={{ minHeight: "75vh", padding: "0 16px" }}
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
                  to access Onscan Home
                </Title>
                <Form
                  layout="vertical"
                  style={{
                    background: "rgba(57,97,88,0.20)",
                    borderRadius: 16,
                    padding: 32,
                    margin: "0 auto",
                    maxWidth: 400,
                    boxShadow: "0 8px 10px #00000040",
                  }}
                  form={form}
                >
                  <Form.Item
                    label={
                      <span className="font-bold font- text-white text-[16px]">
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
                      className="!bg-[#D9D9D9] !rounded-xl !shadow-[rgba(57,97,88,0.20)] hover:!border-[rgba(57,97,88,0.20)] focus:!border-[rgba(57,97,88,0.20)]"
                      size="large"
                      placeholder="Enter your password"
                      iconRender={(visible) =>
                        visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                      }
                    />
                  </Form.Item>
                  <Form.Item>
                    <Button
                      className="hover:!bg-[rgba(57,97,88,0.20)] hover:!text-white hover:!border-none"
                      type="primary"
                      htmlType="submit"
                      size="small"
                      block
                      style={{
                        color: "rgba(0,0,0,0.67)",
                        borderRadius: "20px",
                        backgroundColor: "#D9D9D9",
                        fontWeight: "bold",
                        fontSize: "16px",
                        width: "60%",
                        padding: "20px",
                      }}
                      loading={isLoading}
                      onClick={handleSubmit}
                    >
                      Sign in
                    </Button>
                  </Form.Item>

                  <div>
                    <div className="flex justify-between items-center gap-2 text-white">
                      <span className="text-[rgba(0,0,0,0.67)]">
                        ______________________
                      </span>
                      <span className="font-bold">OR</span>
                      <span className="text-[rgba(0,0,0,0.67)]">
                        ______________________
                      </span>
                    </div>
                  </div>
                  <div>
                    <a
                      href="/signup"
                      size="small"
                      block
                      style={{
                        color: "white",
                        fontWeight: "bold",
                        fontSize: "16px",
                        width: "60%",
                        padding: "20px",
                      }}
                    >
                      Sign Up
                    </a>
                  </div>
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
            className="!text-[rgba(0,0,0,0.67)]"
            level={5}
            style={{ color: "rgba(0,0,0,0.67)", fontWeight: "bold", margin: 0 }}
          >
            Powered By Xtown
          </Title>
        </Footer>
      </div>
    </>
  );
};

export default Signin;
