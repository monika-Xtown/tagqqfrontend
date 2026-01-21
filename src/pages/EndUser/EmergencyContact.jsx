import { useState, useEffect } from "react";
import { EditOutlined, PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import {
  Button,
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  Row,
  Space,
  Typography,
  message,
  Spin,
  Radio,
  Select,
} from "antd";
import { profileService } from "../../services/EndUserService";
import { Country, State, City } from "country-state-city";
import axios from "axios";
import { useAuth } from "../../context/authContext";

const { Title } = Typography;

const EmergencyContact = () => {
  const [emergencyDisabled, setEmergencyDisabled] = useState(true);
  const [emergencyForm] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();
  const [loading, setLoading] = useState(false);
  const [emergency, setEmergency] = useState(null);
  const [address, setAddress] = useState({
    country: null,
    state: null,
    city: null,
  });

  const { user } = useAuth();
  const user_id = user?.id;

  const fetchAddressFromPincode = async (pincode, index) => {
    if (!/^\d{6}$/.test(pincode)) return;
    try {
      setLoading(true);
      const res = await axios.get(
        `https://api.postalpincode.in/pincode/${pincode}`
      );
      const data = res.data[0];

      if (data.Status === "Success" && data.PostOffice?.length > 0) {
        const postOffice = data.PostOffice[0];
        const updates = {
          city: postOffice.Block || postOffice.Taluk || postOffice.Name,
          district: postOffice.District,
          state: postOffice.State,
          country: postOffice.Country,
        };

        emergencyForm.setFieldsValue({
          emergency_contacts: {
            [index]: updates,
          },
        });

        messageApi.success("Address auto-filled from pincode");
      } else {
        messageApi.warning("No address found for this pincode");
      }
    } catch (error) {
      messageApi.error("Failed to fetch address from pincode", error);
    } finally {
      setLoading(false);
    }
  };

  const countryOptions = Country.getAllCountries().map((c) => ({
    label: c.name,
    value: c.isoCode,
  }));

  const getStateOptions = (countryCode) =>
    countryCode
      ? State.getStatesOfCountry(countryCode).map((s) => ({
          label: s.name,
          value: s.isoCode,
        }))
      : [];

  const getCityOptions = (countryCode, stateCode) =>
    countryCode && stateCode
      ? City.getCitiesOfState(countryCode, stateCode).map((c) => ({
          label: c.name,
          value: c.name,
        }))
      : [];

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user_id) return;
      setLoading(true);
      try {
        const params = {
          docs_name: "Emergency",
          user_id,
        };
        const response = await profileService.getProfile(params);
        const data = response.data?.data?.data || [];

        if (data.length > 0) {
          const EmergencyData = data[0];
          setEmergency(EmergencyData);
          emergencyForm.setFieldsValue({
            emergency_contacts: Array.isArray(EmergencyData.data)
              ? EmergencyData.data.map((contact) => ({
                  ...contact,
                  ...contact.address,
                }))
              : [],
          });
        } else {
          setEmergency(null);
          emergencyForm.resetFields();
        }
      } catch (error) {
        messageApi.error(
          error.response?.data?.error?.message || "Failed to fetch profile"
        );
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [messageApi, user_id, emergencyForm]);

  const handleEmergencySave = async () => {
    setLoading(true);
    try {
      const values = await emergencyForm.validateFields();
      const contacts = values.emergency_contacts || [];

      if (contacts.length < 1) {
        messageApi.warning("At least one emergency contact is required");
        return;
      }

      if (contacts.length > 3) {
        messageApi.warning("You can only add up to 3 emergency contacts");
        return;
      }

      const contactArray = contacts.map((contact) => ({
        name: contact.name,
        emergency_email: contact.emergency_email,
        emergency_contact: contact.emergency_contact,
        gender: contact.gender,
        blood: contact.blood,
        relation: contact.relation,
        address: {
          street: contact.street,
          city: contact.city,
          district: contact.district,
          state: contact.state,
          country: contact.country,
          pincode: contact.pincode,
        },
      }));

      const payload = {
        docs_name: "Emergency",
        data: {
          emergency_contacts: contactArray,
        },
      };

      const response = await profileService.createProfile(payload);
      if (response.status === 200 || response.status === 201) {
        setEmergency(response.data.data);
        setEmergencyDisabled(true);
        messageApi.success("Emergency contacts saved successfully");
      }
    } catch (error) {
      messageApi.error(
        error.response?.data?.error?.message || "Failed to save profile"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEmergencyEdit = () => setEmergencyDisabled(false);

  return (
    <>
      {contextHolder}
      <Spin spinning={loading}>
        <Card
          style={{ marginTop: 20, borderRadius: 12 }}
          className="!shadow-xl"
          title={
            <Space className="flex justify-between w-full">
              <Title level={4} style={{ margin: 0 }}>
                Emergency Contact
              </Title>
              {emergencyDisabled ? (
                <Button
                  icon={<EditOutlined />}
                  onClick={handleEmergencyEdit}
                  disabled={loading}
                />
              ) : (
                <Button
                  type="primary"
                  onClick={handleEmergencySave}
                  disabled={loading}
                >
                  Save
                </Button>
              )}
            </Space>
          }
        >
          <Form
            form={emergencyForm}
            layout="vertical"
            disabled={emergencyDisabled}
            initialValues={{
              emergency_contacts: [
                {
                  name: "",
                  emergency_email: "",
                  emergency_contact: "",
                  gender: "",
                  blood: "",
                  relation: "",
                  street: "",
                  city: "",
                  district: "",
                  state: "",
                  country: "",
                  pincode: "",
                },
              ],
            }}
          >
            <Form.List name="emergency_contacts">
              {(fields, { add, remove }) => (
                <>
                  {fields.map((field) => (
                    <div
                      key={field.key}
                      className="border border-gray-300 rounded-md p-4 mb-4"
                    >
                      {!emergencyDisabled && fields.length > 1 && (
                        <div className="w-full flex justify-end">
                          <Button
                            type="text"
                            danger
                            icon={<DeleteOutlined />}
                            onClick={() => {
                              if (fields.length > 1) {
                                remove(field.name);
                              } else {
                                messageApi.warning(
                                  "At least one contact is required"
                                );
                              }
                            }}
                          />
                        </div>
                      )}
                      <Row gutter={16}>
                        <Col xs={24} md={6}>
                          <Form.Item
                            {...field}
                            label="Name"
                            name={[field.name, "name"]}
                            rules={[
                              { required: true, message: "Name is required" },
                            ]}
                          >
                            <Input placeholder="Enter name" />
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={6}>
                          <Form.Item
                            {...field}
                            label="Emergency Email"
                            name={[field.name, "emergency_email"]}
                            rules={[
                              { required: true, message: "Email is required" },
                              { type: "email", message: "Invalid email" },
                            ]}
                          >
                            <Input placeholder="example@mail.com" />
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={6}>
                          <Form.Item
                            {...field}
                            label="Emergency Contact"
                            name={[field.name, "emergency_contact"]}
                            rules={[
                              {
                                required: true,
                                message: "Contact is required",
                              },
                              {
                                pattern: /^[0-9]{10}$/,
                                message: "Enter a valid 10-digit phone number",
                              },
                            ]}
                          >
                            <InputNumber
                              addonBefore="+91"
                              maxLength={10}
                              style={{ width: "100%" }}
                              placeholder="Phone number"
                            />
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={6}>
                          <Form.Item
                            label="Gender"
                            name={[field.name, "gender"]}
                          >
                            <Radio.Group>
                              <Radio value="Male">Male</Radio>
                              <Radio value="Female">Female</Radio>
                            </Radio.Group>
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={6}>
                          <Form.Item
                            label="Blood Group"
                            name={[field.name, "blood"]}
                          >
                            <Select placeholder="Select blood group" showSearch>
                              {[
                                "A+",
                                "A-",
                                "B+",
                                "B-",
                                "AB+",
                                "AB-",
                                "O+",
                                "O-",
                                "Bombay Blood",
                              ].map((group) => (
                                <Select.Option key={group} value={group}>
                                  {group}
                                </Select.Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={6}>
                          <Form.Item
                            label="Relation"
                            name={[field.name, "relation"]}
                          >
                            <Select placeholder="Select Relation" showSearch>
                              {[
                                "Father",
                                "Mother",
                                "Brother",
                                "Sister",
                                "Husband",
                                "Wife",
                                "Son",
                                "Daughter",
                                "Friend",
                              ].map((relation) => (
                                <Select.Option key={relation} value={relation}>
                                  {relation}
                                </Select.Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={6}>
                          <Form.Item
                            label="Address"
                            name={[field.name, "street"]}
                          >
                            <Input placeholder="Street / House No." />
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={6}>
                          <Form.Item label="City" name={[field.name, "city"]}>
                            <Input placeholder="Area / City" />
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={6}>
                          <Form.Item
                            label="District"
                            name={[field.name, "district"]}
                          >
                            <Select
                              options={getCityOptions(
                                address.country,
                                address.state
                              )}
                              onChange={(value) =>
                                setAddress((prev) => ({
                                  ...prev,
                                  city: value,
                                }))
                              }
                              placeholder="Select District"
                              showSearch
                            />
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={6}>
                          <Form.Item label="State" name={[field.name, "state"]}>
                            <Select
                              options={getStateOptions(address.country)}
                              onChange={(value) =>
                                setAddress((prev) => ({
                                  ...prev,
                                  state: value,
                                  city: null,
                                }))
                              }
                              placeholder="Select State"
                              showSearch
                            />
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={6}>
                          <Form.Item
                            label="Country"
                            name={[field.name, "country"]}
                          >
                            <Select
                              options={countryOptions}
                              onChange={(value) =>
                                setAddress({
                                  country: value,
                                  state: null,
                                  city: null,
                                })
                              }
                              placeholder="Select Country"
                              showSearch
                            />
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={6}>
                          <Form.Item
                            label="Pincode"
                            name={[field.name, "pincode"]}
                            rules={[
                              {
                                pattern: /^[0-9]{6}$/,
                                message: "Enter a valid 6-digit pincode",
                              },
                            ]}
                          >
                            <InputNumber
                              style={{ width: "100%" }}
                              placeholder="e.g., 641001"
                              onChange={(value) =>
                                fetchAddressFromPincode(value, field.name)
                              }
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    </div>
                  ))}
                  {!emergencyDisabled && fields.length < 3 && (
                    <Form.Item className="flex justify-end">
                      <Button
                        type="dashed"
                        icon={<PlusOutlined />}
                        onClick={() => add()}
                        disabled={loading}
                      >
                        Add Emergency Contact
                      </Button>
                    </Form.Item>
                  )}
                </>
              )}
            </Form.List>
          </Form>
        </Card>
      </Spin>
    </>
  );
};

export default EmergencyContact;
