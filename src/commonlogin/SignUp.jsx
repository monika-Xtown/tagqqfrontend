import { Form, Input, Button, Typography, Layout, Row, Col, Select, message, } from "antd";
// import onScanCircle from "../../assets/tagqq_logo.png";
import onScanCircle from "../../assets/tagqq_logo.png";
import { userService } from "../services/service";
import { useNavigate } from "react-router-dom";

const { Title } = Typography;
const { Footer, Content } = Layout;
const { Option } = Select;

const Signup = () => {
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();
  const navigate = useNavigate();

  const handleSubmit = async () => {
    try {
      const { username, email, mobile, password, role } = form.getFieldsValue();
      const payload = {
        username,
        email,
        phone: mobile,    
        password,
        role,
      };
      const response = await userService.createUser(payload);
      if (response.status === 200 || response.status === 201) {
        navigate("/", {
          state: { successMessage: response.data.message },
        });
      } else {
        messageApi.error("Unexpected status " + response.status);
      }
    } catch {
      messageApi.error("Failed to create user");
    }
  };

  return (
    <>
      {contextHolder}
      <div
      
        style={{
          minHeight: "100vh",
          backgroundImage: "url('/src/assets/background.svg')",
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
        }}
      >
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
            <img style={{ width: 160 }} src={onScanCircle} alt="OnScan Circle" />
            {/* <img style={{ width: 160 }} src={onScanText} alt="OnScan Text" /> */}
          </div>

          {/* Form */}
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
                  Register <br className="hidden md:block" />
                  to access TagQQ
                </Title>

                <Form
                  layout="vertical"
                  form={form}
                  initialValues={{ role: "Admin" }}
                  style={{
                    background: "#3A615836",
                    borderRadius: 16,
                    padding: 32,
                    margin: "0 auto",
                    maxWidth: 400,
                    boxShadow: "0 8px 10px #00000040",
                  }}
                >
                  <Form.Item
                    label={<span className="font-bold text-white">Name</span>}
                    name="username"
                    rules={[
                      { required: true, message: "Please enter your user name" },
                    ]}
                  >
                    <Input size="large" placeholder="Enter your user name" />
                  </Form.Item>

                  <Form.Item
                    label={<span className="font-bold text-white">Email</span>}
                    name="email"
                    rules={[
                      { required: true, message: "Please enter your email" },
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
                      { required: true, message: "Please enter your mobile number" },
                      {
                        pattern: /^[0-9]{10}$/,
                        message: "Please enter a valid 10‑digit mobile number",
                      },
                    ]}
                  >
                    <Input size="large" placeholder="Enter your mobile number" />
                  </Form.Item>

                  <Form.Item
                    label={<span className="font-bold text-white">Password</span>}
                    name="password"
                    rules={[
                      { required: true, message: "Please enter your password" },
                    ]}
                  >
                    <Input.Password
                      size="large"
                      placeholder="Enter your password"
                    />
                  </Form.Item>

                  <Form.Item
                    label={<span className="font-bold text-white">Role</span>}
                    name="role"
                    rules={[{ required: true, message: "Please select a role" }]}
                  >
                    <Select size="large">
                      <Option value="Admin">Admin</Option>
                      <Option value="Technical Support">
                        Technical Support
                      </Option>
                    </Select>
                  </Form.Item>

                  <Form.Item>
                    <Button
                      type="primary"
                      htmlType="submit"
                      size="small"
                      block
                      style={{
                        borderRadius: 20,
                        backgroundColor: "#3A6158",
                        borderColor: "#3A6158",
                        fontWeight: "bold",
                        fontSize: 16,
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
            style={{ color: "#3A6158", fontWeight: "bold", margin: 0 }}
          >
            Powered By Xtown
          </Title>
        </Footer>
      </div>
    </>
  );
};

export default Signup;
