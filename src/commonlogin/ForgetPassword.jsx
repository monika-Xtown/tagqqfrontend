import { useState, useEffect } from "react";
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
import { useNavigate } from "react-router-dom";
import { EyeTwoTone, EyeInvisibleOutlined } from "@ant-design/icons";
import { ForgetPasswordservice } from "../services/service";

import onScanCircle from "../../assets/tagqq_logo.png";
import BG from "../../assets/BG.png";

const { Title, Text } = Typography;
const { Content, Footer } = Layout;

const ForgotPassword = () => {
  const [form] = Form.useForm();
  const [step, setStep] = useState("email");
  const [otpToken, setOtpToken] = useState("");
  const [otpValue, setOtpValue] = useState("");
  const [timer, setTimer] = useState(90);
  const [isLoading, setIsLoading] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();
  const navigate = useNavigate();

  /* ================= OTP TIMER ================= */
  useEffect(() => {
    let interval;
    if (step === "otp" && timer > 0) {
      interval = setInterval(() => {
        setTimer((t) => t - 1);
      }, 1000);
    }

    if (timer === 0 && step === "otp") {
      messageApi.error("OTP expired, please request again.");
      setStep("email");
      setTimer(90);
      setOtpToken("");
      setOtpValue("");
      form.resetFields();
    }

    return () => clearInterval(interval);
  }, [step, timer]);

  /* ================= SEND OTP ================= */
  const sendOtp = async () => {
    setIsLoading(true);
    try {
      const { email } = form.getFieldsValue();
      const res = await ForgetPasswordservice.forgetPassword({ email });

      if (res?.status === 200 && res.data.success) {
        setOtpToken(res.data.otpToken);
        setStep("otp");
        setTimer(90);
        messageApi.success("OTP sent successfully");
      } else {
        messageApi.error(res?.data?.error || "Failed to send OTP");
      }
    } catch (err) {
      messageApi.error(err?.response?.data?.error || "Failed to send OTP");
    } finally {
      setIsLoading(false);
    }
  };

  /* ================= OTP NEXT ================= */
  const handleOtpNext = () => {
    form
      .validateFields(["otp"])
      .then(() => {
        setOtpValue(form.getFieldValue("otp"));
        setStep("password");
      })
      .catch(() => {});
  };

  /* ================= RESET PASSWORD ================= */
  const resetPassword = async () => {
    setIsLoading(true);
    const { newPassword, confirmPassword } = form.getFieldsValue();

    if (newPassword !== confirmPassword) {
      messageApi.error("Passwords do not match");
      setIsLoading(false);
      return;
    }

    try {
      const res = await ForgetPasswordservice.resetPassword({
        otpToken,
        otp: otpValue,
        newPassword,
      });

      if (res?.status === 200 && res.data.success) {
        messageApi.success("Password reset successfully");
        setTimeout(() => navigate("/admin"), 2000);
      } else {
        messageApi.error(res?.data?.error || "Reset failed");
      }
    } catch (err) {
      messageApi.error(err?.response?.data?.error || "Reset failed");
    } finally {
      setIsLoading(false);
    }
  };

  /* ================= BUTTONS ================= */
  const renderButtons = () => {
    const btnStyle = {
      backgroundColor: "#D9D9D9",
      color: "rgba(0,0,0,0.67)",
      borderRadius: 20,
      fontWeight: "bold",
      fontSize: 16,
      padding: "10px",
      width: "60%",
    };

    if (step === "email") {
      return (
        <Row gutter={16}>
          <Col span={10}>
            <Button
              block
              size="large"
              style={btnStyle}
              onClick={() => navigate("/admin")}
            >
              Back
            </Button>
          </Col>
          <Col span={14}>
            <Button
              block
              size="large"
              loading={isLoading}
              style={btnStyle}
              onClick={sendOtp}
            >
              Next
            </Button>
          </Col>
        </Row>
      );
    }

    if (step === "otp") {
      return (
        <Row gutter={16}>
          <Col span={10}>
            <Button
              block
              size="large"
              style={btnStyle}
              onClick={() => {
                setStep("email");
                setTimer(90);
                form.resetFields(["otp"]);
              }}
            >
              Back
            </Button>
          </Col>
          <Col span={14}>
            <Button block size="large" style={btnStyle} onClick={handleOtpNext}>
              Next
            </Button>
          </Col>
        </Row>
      );
    }

    return (
      <Row gutter={16}>
        <Col span={10}>
          <Button
            block
            size="large"
            style={btnStyle}
            onClick={() => setStep("otp")}
          >
            Back
          </Button>
        </Col>
        <Col span={14}>
          <Button
            block
            size="large"
            loading={isLoading}
            style={btnStyle}
            onClick={resetPassword}
          >
            Reset
          </Button>
        </Col>
      </Row>
    );
  };

  return (
    <>
      {contextHolder}

      <div
        style={{ position: "relative", minHeight: "100vh", overflow: "hidden" }}
      >
        {/* Background */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `url(${BG})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            opacity: 0.5,
            zIndex: 0,
          }}
        />

        {/* Content */}
        <Content style={{ position: "relative", zIndex: 1 }}>
          <div style={{ padding: 16 }}>
            <img src={onScanCircle} alt="Logo" style={{ width: 160 }} />
          </div>

          <Row justify="center" align="middle" style={{ minHeight: "80vh" }}>
            <Col xs={24} sm={20} md={14} lg={10} xl={8}>
              <div style={{ textAlign: "center", marginTop: "-120px" }}>
                <Title level={2} style={{ color: "rgba(0,0,0,0.67)" }}>
                  {step === "email"
                    ? "Forgot Password"
                    : step === "otp"
                    ? "Enter OTP"
                    : "Set New Password"}
                </Title>

                <Form
                  form={form}
                  layout="vertical"
                  style={{
                    background: "rgba(57,97,88,0.20)",
                    borderRadius: 16,
                    padding: 35,
                    boxShadow: "0 8px 10px #00000040",
                    maxWidth: 400,
                    margin: "0 auto",
                  }}
                >
                  {step === "email" && (
                    <Form.Item
                      name="email"
                      label={
                        <Text className="font-bold text-white">Email</Text>
                      }
                      rules={[{ required: true, message: "Enter your email" }]}
                    >
                      <Input size="large" placeholder="Enter email" />
                    </Form.Item>
                  )}

                  {step === "otp" && (
                    <>
                      <Form.Item
                        name="otp"
                        label={
                          <Text className="font-bold text-white">OTP</Text>
                        }
                        rules={[{ required: true, message: "Enter OTP" }]}
                      >
                        <Input size="large" placeholder="Enter OTP" />
                      </Form.Item>
                      <Text className="text-white">
                        Time remaining: {timer}s
                      </Text>
                    </>
                  )}

                  {step === "password" && (
                    <>
                      <Form.Item
                        name="newPassword"
                        label={
                          <Text className="font-bold text-white">
                            New Password
                          </Text>
                        }
                        rules={[{ required: true }]}
                      >
                        <Input.Password
                          size="large"
                          iconRender={(v) =>
                            v ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                          }
                        />
                      </Form.Item>

                      <Form.Item
                        name="confirmPassword"
                        label={
                          <Text className="font-bold text-white">
                            Confirm Password
                          </Text>
                        }
                        rules={[{ required: true }]}
                      >
                        <Input.Password
                          size="large"
                          iconRender={(v) =>
                            v ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                          }
                        />
                      </Form.Item>
                    </>
                  )}

                  {renderButtons()}
                </Form>
              </div>
            </Col>
          </Row>
        </Content>

        <Footer style={{ background: "transparent", textAlign: "center" }}>
          <Title level={5} style={{ color: "#3A6158", margin: 0 }}>
            Powered By Xtown
          </Title>
        </Footer>
      </div>
    </>
  );
};

export default ForgotPassword;
