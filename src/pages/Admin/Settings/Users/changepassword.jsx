import { ForgetPasswordservice } from "../../../../services/service";
import { useState } from "react";
import { Form, message, Input, Button } from "antd";

const Changepassword = () => {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();

  const handleResetPassword = async (values) => {
    const { currentPassword, newPassword } = values;
    try {
      setLoading(true);
      const payload = { currentPassword, newPassword };
      const response = await ForgetPasswordservice.changePassword(payload);

      if (response.status === 200 || response.status === 201) {
        messageApi.success("Password updated successfully");
        form.resetFields();
      }
    } catch (error) {
      // Show backend validation error under current password field
      if (error?.response?.data?.message === "Current password is incorrect") {
        form.setFields([
          {
            name: "currentPassword",
            errors: ["Current password is incorrect"],
          },
        ]);
      } else {
        messageApi.error(
          error?.response?.data?.message || "Failed to update password"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {contextHolder}
      <div className="flex items-center bg-gray-100 md:p-4">
        <div className="w-full max-w-md rounded-xl shadow-md p-4">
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
              rules={[{ required: true, message: "Please enter your current password" }]}
            >
              <Input.Password placeholder="Enter current password" />
            </Form.Item>

            <Form.Item
              label="New Password"
              name="newPassword"
              rules={[
                { required: true, message: "Please enter a new password" },
                { min: 6, message: "Password must be at least 6 characters" },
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

export default Changepassword;
