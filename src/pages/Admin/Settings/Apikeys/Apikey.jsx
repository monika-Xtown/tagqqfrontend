// import { useEffect, useState, useCallback } from "react";
// import {
//   Card,
//   Col,
//   Button,
//   Form,
//   Input,
//   Space,
//   message,
//   Typography,
//   Row,
//   Modal,
// } from "antd";
// import { EditOutlined, SaveOutlined, CloseOutlined } from "@ant-design/icons";
// import { thirdPartyApiKeyService } from "../service";

// const { Text } = Typography;

// const SERVICE_LABELS = {
//   twillo: "Twilio",
//   razorpay: "Razorpay",
//   smtp: "SMTP",
//   whatapp: "WhatsApp",
//   quickekyc: "QuickeKYC",
// };

// const pretty = (str) =>
//   str.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase());

// const FIELD_LABELS = {
//   accountSid: "Account SID",
//   authToken: "Auth Token",
//   apiKey: "API Key",
//   apiSecret: "API Secret",
//   merchantId: "Merchant ID",
//   username: "Username",
//   password: "Password",
//   host: "Host",
//   port: "Port",
//   senderNumber: "Sender Number",
//   templateId: "Template ID",
// };
// const isSensitive = (k) => /secret|token|password/i.test(k);

// export default function ApiKeyCards() {
//   const [form] = Form.useForm();
//   const [items, setItems] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [editingId, setEditingId] = useState(null);
//   const [hoveredId, setHoveredId] = useState(null);
//   const [messageApi, contextHolder] = message.useMessage();
//   const [isModalVisible, setIsModalVisible] = useState(false);
//   const [selectedRecordId, setSelectedRecordId] = useState(null);
//   const [passwordForm] = Form.useForm();

//   const verifyPassword = async (payload) => {
//     try {
//       const response = await thirdPartyApiKeyService.verifyPasswords(payload);
//       return response;
//     } catch (error) {
//       console.error("Error in verifyPassword:", error.message);
//       throw error;
//     }
//   };

//   const fetchAll = useCallback(async () => {
//     setLoading(true);
//     try {
//       const res = await thirdPartyApiKeyService.listApiKeys({
//         limit: 100,
//         page: 1,
//         search: "",
//       });
//       // console.log("keyres", res.data);

//       const list = res.data?.data?.data || [];
//       setItems(list);

//       const initialValues = {};
//       list.forEach((r) => (initialValues[r.id] = { ...r.keys }));
//       form.setFieldsValue(initialValues);
//     } catch (err) {
//       messageApi.error(
//         err.response?.data?.message || "Failed to fetch API keys"
//       );
//       console.error(err);
//     } finally {
//       setLoading(false);
//     }
//   }, [form, messageApi]);

//   useEffect(() => {
//     fetchAll();
//   }, [fetchAll]);

//   const saveRecord = async (record) => {
//     try {
//       const values = form.getFieldValue(record.id) || {};
//       const payload = { name: record.name, keys: values };

//       await thirdPartyApiKeyService.updateApiKey(record.id, payload);
//       messageApi.success(`${record.name} updated`);
//       setEditingId(null);
//       fetchAll();
//     } catch (err) {
//       messageApi.error(err.response?.data?.message || "Save failed");
//       console.error(err);
//     }
//   };

//   const handleEditClick = (recordId) => {
//     setSelectedRecordId(recordId);
//     setIsModalVisible(true);
//   };

//   const handlePasswordSubmit = async () => {
//     try {
//       const values = await passwordForm.validateFields();
//       await verifyPassword({ password: values.password });
//       setIsModalVisible(false);
//       setEditingId(selectedRecordId);
//       passwordForm.resetFields();
//     } catch (err) {
//       messageApi.error("Password verification failed");
//       console.error(err);
//     }
//   };

//   const handleModalCancel = () => {
//     setIsModalVisible(false);
//     passwordForm.resetFields();
//   };

//   return (
//     <>
//       {contextHolder}
//       <Form form={form} layout="vertical" className="p-5 bg-gray-50">
//         <Row gutter={[16, 16]}>
//           {items.length === 0 && (
//             <Col span={24}>
//               <Card loading={loading}>No API keys found</Card>
//             </Col>
//           )}

//           {items.map((rec, idx) => {
//             const keyFields = Object.entries(rec.keys || {});
//             const title = SERVICE_LABELS[rec.name] ?? pretty(rec.name);

//             return (
//               <Col key={rec.id} xs={24}>
//                 <Card
//                   title={
//                     <Text className="text-base font-medium text-gray-900">
//                       {title}
//                     </Text>
//                   }
//                   loading={loading}
//                   className={`mb-6 rounded-lg border border-gray-200 bg-white shadow-sm transition-all duration-300 ${
//                     hoveredId === rec.id ? "shadow-lg -translate-y-0.5" : ""
//                   } animate-[fadeIn_0.5s_ease-in-out]`}
//                   style={{ animationDelay: `${idx * 0.1}s` }}
//                   onMouseEnter={() => setHoveredId(rec.id)}
//                   onMouseLeave={() => setHoveredId(null)}
//                   extra={
//                     editingId === rec.id ? (
//                       <Space>
//                         <Button
//                           type="primary"
//                           icon={<SaveOutlined />}
//                           onClick={() => saveRecord(rec)}
//                         >
//                           Save
//                         </Button>
//                         <Button
//                           icon={<CloseOutlined />}
//                           onClick={() => setEditingId(null)}
//                         >
//                           Cancel
//                         </Button>
//                       </Space>
//                     ) : (
//                       <Button
//                         type="text"
//                         icon={<EditOutlined />}
//                         onClick={() => handleEditClick(rec.id)}
//                       >
//                         Edit
//                       </Button>
//                     )
//                   }
//                 >
//                   {keyFields.map(([fieldName]) => {
//                     const label = FIELD_LABELS[fieldName] ?? pretty(fieldName);
//                     const InputCmp = isSensitive(fieldName)
//                       ? Input.Password
//                       : Input;

//                     return (
//                       <Form.Item
//                         key={fieldName}
//                         name={[rec.id, fieldName]}
//                         label={
//                           <Text className="text-sm text-gray-600">{label}</Text>
//                         }
//                         rules={[{ required: true, message: "Required" }]}
//                       >
//                         <InputCmp
//                           disabled={editingId !== rec.id}
//                           className={`rounded-md p-2 border ${
//                             editingId === rec.id
//                               ? "border-blue-500"
//                               : "border-gray-300"
//                           }`}
//                         />
//                       </Form.Item>
//                     );
//                   })}
//                 </Card>
//               </Col>
//             );
//           })}
//         </Row>
//       </Form>

//       <Modal
//         title="Verify Password"
//         open={isModalVisible}
//         onOk={handlePasswordSubmit}
//         onCancel={handleModalCancel}
//         okText="Verify"
//         cancelText="Cancel"
//         okButtonProps={{
//           className:
//             "transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border",
//         }}
//         cancelButtonProps={{
//           style: {
//             color: "#f5222d",
//             borderColor: "#f5222d",
//             padding: "6px 16px",
//             borderRadius: "6px",
//           },
//         }}
//       >
//         <Form form={passwordForm} layout="vertical">
//           <Form.Item
//             name="password"
//             label="Password"
//             rules={[{ required: true, message: "Please enter your password" }]}
//           >
//             <Input.Password placeholder="Enter your password" />
//           </Form.Item>
//         </Form>
//       </Modal>
//     </>
//   );
// }


//----------------------------//  ----------------------------//

import { useEffect, useState, useCallback } from "react";
import {
  Card,
  Col,
  Button,
  Form,
  Input,
  Space,
  message,
  Typography,
  Row,
  Modal,
} from "antd";
import { EditOutlined, SaveOutlined, CloseOutlined } from "@ant-design/icons";
import { thirdPartyApiKeyService } from "../service";

const { Text } = Typography;

// Predefined service names
const SERVICE_LABELS = {
  twillo: "Twilio",
  razorpay: "Razorpay",
  smtp: "SMTP",
  whatapp: "WhatsApp",
  quickekyc: "QuickeKYC",
};

// Prettify fallback label
const pretty = (str) =>
  str.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase());

// Label mapping for fields
const FIELD_LABELS = {
  accountSid: "Account SID",
  authToken: "Auth Token",
  apiKey: "API Key",
  apiSecret: "API Secret",
  merchantId: "Merchant ID",
  username: "Username",
  password: "Password",
  host: "Host",
  port: "Port",
  senderNumber: "Sender Number",
  templateId: "Template ID",
};

const isSensitive = (k) => /secret|token|password/i.test(k);

export default function ApiKeyCards() {
  const [form] = Form.useForm();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [messageApi, contextHolder] = message.useMessage();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedRecordId, setSelectedRecordId] = useState(null);
  const [passwordForm] = Form.useForm();

  const verifyPassword = async (payload) => {
    try {
      const response = await thirdPartyApiKeyService.verifyPasswords(payload);
      return response;
    } catch (error) {
      console.error("Error in verifyPassword:", error.message);
      throw error;
    }
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const res = await thirdPartyApiKeyService.listApiKeys({
        limit: 100,
        page: 1,
        search: "",
      });
      console.log("resapi",res.data);
      
      const list = res.data?.data?.data || [];
      setItems(list);

      const initialValues = {};
      list.forEach((r) => (initialValues[r.id] = { ...r.keys }));
      form.setFieldsValue(initialValues);
    } catch (err) {
      messageApi.error(
        err.response?.data?.message || "Failed to fetch API keys"
      );
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [form, messageApi]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const saveRecord = async (record) => {
    try {
      const values = form.getFieldValue(record.id) || {};
      const payload = { name: record.name, keys: values };

      await thirdPartyApiKeyService.updateApiKey(record.id, payload);
      messageApi.success(`${record.name} updated`);
      setEditingId(null);
      fetchAll();
    } catch (err) {
      messageApi.error(err.response?.data?.message || "Save failed");
      console.error(err);
    }
  };

  const handleEditClick = (recordId) => {
    setSelectedRecordId(recordId);
    setIsModalVisible(true);
  };

  const handlePasswordSubmit = async () => {
    try {
      const values = await passwordForm.validateFields();
      await verifyPassword({ password: values.password });
      setIsModalVisible(false);
      setEditingId(selectedRecordId);
      passwordForm.resetFields();
    } catch (err) {
      messageApi.error("Password verification failed");
      console.error(err);
    }
  };

  const handleModalCancel = () => {
    setIsModalVisible(false);
    passwordForm.resetFields();
  };

  return (
    <>
      {contextHolder}
      <Form form={form} layout="vertical" className="p-5 bg-gray-50">
        <Row gutter={[16, 16]}>
          {items.length === 0 && (
            <Col span={24}>
              <Card loading={loading}>No API keys found</Card>
            </Col>
          )}

          {items.map((rec, idx) => {
            const keyFields = Object.entries(rec.keys || {});
            const title = SERVICE_LABELS[rec.name] ?? pretty(rec.name);

            return (
              <Col key={rec.id} xs={24}>
                <Card
                  title={
                    <Text className="text-base font-medium text-gray-900">
                      {title}
                    </Text>
                  }
                  loading={loading}
                  className={`mb-6 rounded-lg border border-gray-200 bg-white shadow-sm transition-all duration-300 ${
                    hoveredId === rec.id ? "shadow-lg -translate-y-0.5" : ""
                  } animate-[fadeIn_0.5s_ease-in-out]`}
                  style={{ animationDelay: `${idx * 0.1}s` }}
                  onMouseEnter={() => setHoveredId(rec.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  extra={
                    editingId === rec.id ? (
                      <Space>
                        <Button
                          type="primary"
                          icon={<SaveOutlined />}
                          onClick={() => saveRecord(rec)}
                        >
                          Save
                        </Button>
                        <Button
                          icon={<CloseOutlined />}
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </Button>
                      </Space>
                    ) : (
                      <Button
                        type="text"
                        icon={<EditOutlined />}
                        onClick={() => handleEditClick(rec.id)}
                      >
                        Edit
                      </Button>
                    )
                  }
                >
                  {keyFields.map(([fieldName]) => {
                    const label = FIELD_LABELS[fieldName] ?? pretty(fieldName);
                    const InputCmp = isSensitive(fieldName)
                      ? Input.Password
                      : Input;

                    return (
                      <Form.Item
                        key={fieldName}
                        name={[rec.id, fieldName]}
                        label={
                          <Text className="text-sm text-gray-600">{label}</Text>
                        }
                        rules={[{ required: true, message: "Required" }]}
                      >
                        <InputCmp
                          disabled={editingId !== rec.id}
                          className={`rounded-md p-2 border ${
                            editingId === rec.id
                              ? "border-blue-500"
                              : "border-gray-300"
                          }`}
                        />
                      </Form.Item>
                    );
                  })}
                </Card>
              </Col>
            );
          })}
        </Row>
      </Form>

      <Modal
        title="Verify Password"
        open={isModalVisible}
        onOk={handlePasswordSubmit}
        onCancel={handleModalCancel}
        okText="Verify"
        cancelText="Cancel"
        okButtonProps={{
          className:
            "transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border",
        }}
        cancelButtonProps={{
          style: {
            color: "#f5222d",
            borderColor: "#f5222d",
            padding: "6px 16px",
            borderRadius: "6px",
          },
        }}
      >
        <Form form={passwordForm} layout="vertical">
          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: "Please enter your password" }]}
          >
            <Input.Password placeholder="Enter your password" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
