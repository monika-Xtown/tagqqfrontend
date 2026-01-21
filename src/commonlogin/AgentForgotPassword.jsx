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
import { Link, useNavigate } from "react-router-dom";
import { EyeTwoTone, EyeInvisibleOutlined } from "@ant-design/icons";
import { AgentForgetPasswordservice } from "../services/service.js";
// import onScanCircle from "../assets/tagqq_logo.png";
import onScanCircle from "../../assets/tagqq_logo.png";
import BG from "../../assets/BG.png";

const { Title, Text } = Typography;
const { Content, Footer } = Layout;

const AgentForgotPassword = () => {
  const [form] = Form.useForm();
  const [step, setStep] = useState("email");
  const [otpToken, setOtpToken] = useState("");
  const [otpValue, setOtpValue] = useState("");
  const [timer, setTimer] = useState(90);
  const [isLoading, setIsLoading] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();
  const navigate = useNavigate();

  useEffect(() => {
    let iv;
    if (step === "otp" && timer > 0) {
      iv = setInterval(() => setTimer((t) => t - 1), 1000);
    }
    if (timer === 0) {
      messageApi.error("OTP expired, please request again.");
      setStep("email");
      setTimer(60);
      setOtpToken("");
      setOtpValue("");
    }
    return () => clearInterval(iv);
  }, [step, timer, messageApi]);

  const sendOtp = async () => {
    setIsLoading(true);
    try {
      const { email } = form.getFieldsValue();
      const res = await AgentForgetPasswordservice.forgetPassword({ email });
      if (res?.status === 200 && res.data.success) {
        setOtpToken(res.data.otpToken);
        setStep("otp");
        messageApi.success("OTP sent!");
      } else {
        messageApi.error(res?.data.error || "Failed to send OTP");
      }
    } catch (err) {
      messageApi.error(err.response?.data.error || "Failed to send OTP");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpNext = () => {
    form
      .validateFields(["otp"])
      .then(() => {
        setOtpValue(form.getFieldValue("otp"));
        setStep("password");
      })
      .catch(() => {});
  };

  const resetPassword = async () => {
    setIsLoading(true);
    const { newPassword, confirmPassword } = form.getFieldsValue();
    if (newPassword !== confirmPassword) {
      messageApi.error("Passwords do not match");
      setIsLoading(false);
      return;
    }
    try {
      const res = await AgentForgetPasswordservice.changePassword({
        otpToken,
        otp: otpValue,
        newPassword,
      });
      if (res?.status === 200 && res.data.success) {
        messageApi.success("Password reset SuccessFully");
        setTimeout(() => navigate("/partner"), 2000);
      } else {
        messageApi.error(res?.data.error || "Reset failed");
      }
    } catch (err) {
      messageApi.error(err.response?.data.error || "Reset failed");
    } finally {
      setIsLoading(false);
    }
  };

  const renderButtons = () => {
    const styleBtn = {
      borderRadius: 20,
      fontWeight: "bold",
      fontSize: 16,
      padding: "20px",
    };

    if (step === "email") {
      return (
        <Row gutter={16}>
          <Col span={10}>
            <Button
              className="hover:!bg-[rgba(57,97,88,0.20)] hover:!border-none hover:!text-white"
              htmlType="submit"
              type="primary"
              block
              size="large"
              onClick={() => navigate("/partner")}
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
              Back
            </Button>
          </Col>
          <Col span={14}>
            <Button
              className="hover:!bg-[rgba(57,97,88,0.20)] hover:!border-none hover:!text-white"
              htmlType="submit"
              type="primary"
              block
              size="large"
              loading={isLoading}
              onClick={sendOtp}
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
              className="hover:!bg-[rgba(57,97,88,0.20)] hover:!border-none hover:!text-white"
              htmlType="submit"
              type="primary"
              block
              size="large"
              onClick={() => {
                setStep("email");
                setTimer(60);
                form.resetFields(["otp"]);
                setOtpValue("");
              }}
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
              Back
            </Button>
          </Col>
          <Col span={14}>
            <Button
              className="hover:!bg-[rgba(57,97,88,0.20)] hover:!border-none hover:!text-white"
              htmlType="submit"
              type="primary"
              block
              size="large"
              onClick={handleOtpNext}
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
            className="hover:!bg-[rgba(57,97,88,0.20)] hover:!border-none hover:!text-white"
            htmlType="submit"
            type="primary"
            block
            size="large"
            onClick={() => {
              setStep("otp");
              form.resetFields(["newPassword", "confirmPassword"]);
            }}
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
            Back
          </Button>
        </Col>
        <Col span={14}>
          <Button
            type="primary"
            block
            size="large"
            loading={isLoading}
            onClick={resetPassword}
            style={{ ...styleBtn, backgroundColor: "#D9D9D9" }}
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
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `url(${BG}) center/cover no-repeat`,
            opacity: 0.5,
            zIndex: 0,
          }}
        />

        <Content>
          <div
            style={{
              padding: 16,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <img src={onScanCircle} alt="Logo" style={{ width: 160 }} />
          </div>
          <Row
            justify="center"
            align="middle"
            style={{ minHeight: "80vh", padding: 16 }}
          >
            <Col xs={24} sm={20} md={14} lg={10} xl={8}>
              <div style={{ textAlign: "center" }}>
                <Title
                  level={2}
                  style={{
                    color: "rgba(0,0,0,0.67)",
                    fontWeight: "semibold",
                    fontSize: 28,
                    marginBottom: 24,
                    textShadow: "0 8px 10px #0000001A",
                  }}
                >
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
                        <Text className="font-bold !text-white">Email</Text>
                      }
                      required={false}
                      rules={[{ required: true, message: "Enter your email" }]}
                    >
                      <Input
                        size="large"
                        placeholder="Enter your email"
                        className="!bg-[#D9D9D9] !rounded-xl !shadow-[rgba(57,97,88,0.20)] hover:!border-[rgba(57,97,88,0.20)] focus:!border-[rgba(57,97,88,0.20)]"
                      />
                    </Form.Item>
                  )}

                  {step === "otp" && (
                    <>
                      <Form.Item
                        name="otp"
                        label={
                          <Text className="font-bold text-white">OTP</Text>
                        }
                        rules={[{ required: true, message: "Enter the OTP" }]}
                      >
                        <Input
                          size="large"
                          placeholder="Enter OTP"
                          className="!bg-[#D9D9D9] !rounded-xl !shadow-[rgba(57,97,88,0.20)] hover:!border-[rgba(57,97,88,0.20)] focus:!border-[rgba(57,97,88,0.20)]"
                          value={otpValue}
                          onChange={(e) => setOtpValue(e.target.value)}
                        />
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
                        rules={[
                          { required: true, message: "Enter new password" },
                        ]}
                      >
                        <Input.Password
                          size="large"
                          placeholder="New password"
                          iconRender={(vis) =>
                            vis ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                          }
                          className="!bg-[#D9D9D9] !rounded-xl !shadow-[rgba(57,97,88,0.20)] hover:!border-[rgba(57,97,88,0.20)] focus:!border-[rgba(57,97,88,0.20)]"
                        />
                      </Form.Item>
                      <Form.Item
                        name="confirmPassword"
                        label={
                          <Text className="font-bold text-white">
                            Confirm Password
                          </Text>
                        }
                        rules={[
                          { required: true, message: "Confirm your password" },
                        ]}
                      >
                        <Input.Password
                          size="large"
                          placeholder="Confirm password"
                          iconRender={(vis) =>
                            vis ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                          }
                          className="!bg-[#D9D9D9] !rounded-xl !shadow-[rgba(57,97,88,0.20)] hover:!border-[rgba(57,97,88,0.20)] focus:!border-[rgba(57,97,88,0.20)]"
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

export default AgentForgotPassword;
