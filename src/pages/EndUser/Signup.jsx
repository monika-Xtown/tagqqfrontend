import { useState } from "react";
import {
  Form,
  Input,
  Button,
  Typography,
  Layout,
  Row,
  Col,
  Checkbox,
  message,
} from "antd";
import { userService } from "../../services/EndUserService";
import { useNavigate } from "react-router-dom";
// import TagqqLogo from "../../assets/tagqq_logo.png";
import TagqqLogo from "../../../assets/tagqq_logo.png";
// import TagqqText from "../../assets/Tagqq.svg";

const { Title } = Typography;
const { Footer, Content } = Layout;

const Signup = () => {
  const [showReferral, setShowReferral] = useState(false);

  const [form] = Form.useForm();

  const [messageApi, contextHolder] = message.useMessage();

  const navigate = useNavigate();

  const handleSubmit = async () => {
    try {
      const values = form.getFieldsValue();

      const payload = {
        username: values.username,
        email: values.email,
        phone: values.mobile,
        password: values.password,
      };

      const response = await userService.createUser(payload);

      if (response.status === 200 || response.status === 201) {
        navigate("/login", {
          state: { successMessage: response.data.message },
        });
      }
    } catch (error) {
      console.error("Error during user creation:", error);

      const errorMsg =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to create user";

      messageApi.error(errorMsg);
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
            backgroundImage: "url('/src/assets/BG.png')",
            backgroundSize: "cover",
            backgroundRepeat: "no-repeat",
            backgroundPosition: "center",
            opacity: 0.5,
            zIndex: 0,
          }}
        />

        {/* Foreground Content */}
        <div style={{ position: "relative", zIndex: 1 }}>
          <Content>
            {/* Logo */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "16px 0 0 16px",
                gap: 8,
              }}
            >
              <img style={{ width: 160 }} src={TagqqLogo} alt="OnScan Circle" />
            </div>

            {/* Form */}
            <Row
              justify="center"
              align= "top"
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
                    Register <br className="hidden md:block" />
                    to access Onscan Home
                  </Title>

                  <Form
                    layout="vertical"
                    style={{
                      background: "#3A615836",
                      borderRadius: 16,
                      padding: 32,
                      margin: "0 auto",
                      maxWidth: 400,
                      boxShadow: "0 8px 10px #00000040",
                    }}
                    form={form}
                  >
                    <Form.Item
                      label={<span className="font-bold text-white">Name</span>}
                      name="username"
                      rules={[
                        {
                          required: true,

                          message: "Please enter your user name",
                        },
                      ]}
                    >
                      <Input size="large" placeholder="Enter your user name" />
                    </Form.Item>

                    <Form.Item
                      label={
                        <span className="font-bold text-white">Email</span>
                      }
                      name="email"
                      rules={[
                        { required: true, message: "Please Enter your email" },
                      ]}
                    >
                      <Input size="large" placeholder="Enter your email" />
                    </Form.Item>

                    <Form.Item
                      label={
                        <span className="font-bold text-white">
                          Mobile Number
                        </span>
                      }
                      name="mobile"
                      rules={[
                        {
                          required: true,

                          message: "Please enter your mobile number",
                        },

                        {
                          pattern: /^[0-9]{10}$/,

                          message:
                            "Please enter a valid 10-digit mobile number",
                        },
                      ]}
                    >
                      <Input
                        size="large"
                        placeholder="Enter your mobile number"
                      />
                    </Form.Item>

                    <Form.Item
                      label={
                        <span className="font-bold text-white">Password</span>
                      }
                      name="password"
                      rules={[
                        {
                          required: true,

                          message: "Please enter your password",
                        },
                      ]}
                    >
                      <Input.Password
                        className="!bg-[#ffffff]"
                        size="large"
                        placeholder="Enter your password"
                      />
                    </Form.Item>

                    {/* Checkbox for Referral */}

                    <Form.Item>
                      <Checkbox
                        checked={showReferral}
                        onChange={(e) => setShowReferral(e.target.checked)}
                        style={{
                          color: "white",

                          display: "flex",

                          fontSize: "12px",
                        }}
                      >
                        Do you have a referral code?
                      </Checkbox>
                    </Form.Item>

                    {/* Conditional Referral Input */}

                    {showReferral && (
                      <Form.Item
                        label={
                          <span className="font-bold text-white">
                            Referral Number
                          </span>
                        }
                        name="referal"
                      >
                        <Input
                          size="large"
                          placeholder="Enter your referral number"
                        />
                      </Form.Item>
                    )}

                    <Form.Item>
                      <Button  className="hover:!bg-[rgba(57,97,88,0.20)] hover:!border-none hover:!text-white"
                        type="primary"
                        htmlType="submit"
                        size="small"
                        block
                        style={{
                          borderRadius: "20px",
                          backgroundColor: "#3A6158",
                          borderColor: "#3A6158",
                          fontWeight: "bold",
                          fontSize: "16px",
                          width: "60%",
                          padding: "20px",
                        }}
                        onClick={handleSubmit}
                      >
                        Sign Up
                      </Button>
                    </Form.Item>
                  </Form>
                </div>
              </Col>
            </Row>
          </Content>

          {/* Footer */}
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
              style={{
                color: "rgba(0,0,0,0.67)",
                fontWeight: "bold",
                fontSize: 14,
                // marginBottom: 15,
                textShadow: "0 8px 10px #0000001A",
              }}
            >
              Powered By Xtown
            </Title>
          </Footer>
        </div>
      </div>
    </>
  );
};

export default Signup;
