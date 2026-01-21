import { useState, useEffect } from "react";
import {
  Button,
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  Radio,
  Row,
  Space,
  Upload,
  Typography,
  message,
  Checkbox,
  Image,
  Select,
  DatePicker,
  Spin,
  Avatar,
  Descriptions,
  Tooltip,
  Modal,
} from "antd";
import { EditOutlined, PlusOutlined, UserOutlined ,MailOutlined ,PhoneOutlined} from "@ant-design/icons";
import { profileService } from "../../services/EndUserService";
import { Country, State, City } from "country-state-city";
import { useProfile } from "../../context/profileContext";
import axios from "axios";
import dayjs from "dayjs";
import CryptoJS from "crypto-js";
import { userService } from "../../services/EndUserService";
import { useAuth } from "../../context/authContext";

const { Title, Text, Paragraph } = Typography;

const normFile = (e) => {
  if (Array.isArray(e)) return e;
  return e?.fileList;
};

const UserProfile = () => {
  const { profile, setProfile } = useProfile();
  const [messageApi, contextHolder] = message.useMessage();
  const [previewVisible, setPreviewVisible] = useState(false);
  const [showForm, setShowForm] = useState(!profile);
  const [isEditMode, setIsEditMode] = useState(!!profile);
  const [currentAddress, setCurrentAddress] = useState({
    country: null,
    state: null,
    city: null,
  });
  const [permanentAddress, setPermanentAddress] = useState({
    country: null,
    state: null,
    city: null,
  });
  const [sameAddress, setSameAddress] = useState(false);
  const [originalPermanentAddress, setOriginalPermanentAddress] = useState({});
  const [avatarBase64, setAvatarBase64] = useState(null);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const { auth, updateUser } = useAuth();
  const username = auth?.profile?.user?.username || "N/A";
  const phone = auth?.profile?.user?.phone || "N/A";
  const email = auth?.profile?.user?.email || "N/A";
  const id = auth?.profile?.user?.id || "N/A";

  const fetchAddressFromPincode = async (pincode, isPermanent) => {
    if (!/^\d{6}$/.test(pincode)) return;
    try {
      setLoading(true);
      const res = await axios.get(
        `https://api.postalpincode.in/pincode/${pincode}`
      );
      const data = res.data[0];
      if (data.Status === "Success") {
        const postOffice = data.PostOffice[0];
        const city = postOffice.Block || postOffice.Taluk || postOffice.Name;
        const district = postOffice.District;
        const state = postOffice.State;
        const country = postOffice.Country;

        const currentValues = form.getFieldsValue();
        const updates = isPermanent
          ? {
              permanent_city: currentValues.permanent_city || city,
              permanent_district: currentValues.permanent_district || district,
              permanent_state: currentValues.permanent_state || state,
              permanent_country: currentValues.permanent_country || country,
            }
          : {
              city: currentValues.city || city,
              district: currentValues.district || district,
              state: currentValues.state || state,
              country: currentValues.country || country,
            };

        form.setFieldsValue(updates);
        if (isPermanent) {
          setPermanentAddress((prev) => ({
            ...prev,
            country: updates.permanent_country,
            state: updates.permanent_state,
            city: updates.permanent_district,
          }));
        } else {
          setCurrentAddress((prev) => ({
            ...prev,
            country: updates.country,
            state: updates.state,
            city: updates.district,
          }));
        }
        messageApi.success("Address auto-filled from pincode");
      } else {
        messageApi.warning("No address found for this pincode");
      }
    } catch (error) {
      messageApi.error("Failed to fetch address from pincode:", error);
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
    form.setFieldsValue({
      username: username !== "N/A" ? username : "",
      email: email !== "N/A" ? email : "",
      contact_no: phone !== "N/A" ? phone : "",
    });

    if (profile) {
      setCurrentAddress({
        country: profile.data.address?.country || null,
        state: profile.data.address?.state || null,
        city: profile.data.address?.district || null,
      });
      setPermanentAddress({
        country: profile.data.permanent_address?.permanent_country || null,
        state: profile.data.permanent_address?.permanent_state || null,
        city: profile.data.permanent_address?.permanent_district || null,
      });
      setOriginalPermanentAddress({
        permanent_street:
          profile.data.permanent_address?.permanent_street || "",
        permanent_city: profile.data.permanent_address?.permanent_city || "",
        permanent_district:
          profile.data.permanent_address?.permanent_district || "",
        permanent_state: profile.data.permanent_address?.permanent_state || "",
        permanent_country:
          profile.data.permanent_address?.permanent_country || "",
        permanent_pincode:
          profile.data.permanent_address?.permanent_pincode || "",
      });
      form.setFieldsValue({
        gender: profile.data.gender,
        date_of_birth: profile.data.date_of_birth
          ? dayjs(profile.data.date_of_birth)
          : null,
        blood: profile.data.blood,
        street: profile.data.address?.street || "",
        city: profile.data.address?.city || "",
        district: profile.data.address?.district || "",
        state: profile.data.address?.state || "",
        country: profile.data.address?.country || "",
        pincode: profile.data.address?.pincode || "",
        permanent_street:
          profile.data.permanent_address?.permanent_street || "",
        permanent_city: profile.data.permanent_address?.permanent_city || "",
        permanent_district:
          profile.data.permanent_address?.permanent_district || "",
        permanent_state: profile.data.permanent_address?.permanent_state || "",
        permanent_country:
          profile.data.permanent_address?.permanent_country || "",
        permanent_pincode:
          profile.data.permanent_address?.permanent_pincode || "",
        avatar: profile.profile_image
          ? [
              {
                uid: "-1",
                name: "avatar",
                status: "done",
                url: profile.profile_image,
              },
            ]
          : [],
      });
      setAvatarBase64(profile.profile_image || null);
      setShowForm(false);
    } else {
      form.resetFields();
      setAvatarBase64(null);
      setCurrentAddress({ country: null, state: null, city: null });
      setPermanentAddress({ country: null, state: null, city: null });
      setOriginalPermanentAddress({});
      setShowForm(true);
    }
  }, [profile, form, email, username, phone]);

  useEffect(() => {
    if (sameAddress) {
      const currentAddressValues = form.getFieldsValue([
        "street",
        "city",
        "district",
        "state",
        "country",
        "pincode",
      ]);
      form.setFieldsValue({
        permanent_street: currentAddressValues.street,
        permanent_city: currentAddressValues.city,
        permanent_district: currentAddressValues.district,
        permanent_state: currentAddressValues.state,
        permanent_country: currentAddressValues.country,
        permanent_pincode: currentAddressValues.pincode,
      });
      setPermanentAddress({
        country: currentAddressValues.country,
        state: currentAddressValues.state,
        city: currentAddressValues.district,
      });
    } else {
      form.setFieldsValue(originalPermanentAddress);
      setPermanentAddress({
        country: originalPermanentAddress.permanent_country || null,
        state: originalPermanentAddress.permanent_state || null,
        city: originalPermanentAddress.permanent_district || null,
      });
    }
  }, [sameAddress, form, originalPermanentAddress]);

  const toBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });

  const generateImageHash = (base64) => {
    return CryptoJS.SHA256(base64).toString().substring(0, 20);
  };

  const handleAvatarChange = async ({ file }) => {
    try {
      if (!file || !(file instanceof File)) {
        messageApi.error("Invalid file format. Please select a valid image.");
        return;
      }
      const validTypes = ["image/jpeg", "image/png", "image/gif"];
      if (!validTypes.includes(file.type)) {
        messageApi.error("Only JPEG, PNG, or GIF images are allowed.");
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        messageApi.error("Image size must be less than 2MB.");
        return;
      }
      const base64 = await toBase64(file);
      // const imageHash = generateImageHash(base64);
      setAvatarBase64(base64);
      form.setFieldsValue({
        avatar: [
          { uid: file.uid, name: file.name, status: "done", url: base64 },
        ],
      });
      messageApi.success("Profile picture uploaded successfully!");
    } catch (err) {
      messageApi.error(err.message || "Failed to upload profile picture.");
    }
  };

  const handleButtonClick = async () => {
    if (!showForm) {
      setShowForm(true);
    } else {
      await handleProfileSave();
    }
  };

  const handleProfileSave = async () => {
    try {
      const values = await form.validateFields();
      const userPayload = {
        username: values.username,
        email: values.email,
        phone: values.contact_no,
      };
      const profilePayload = {
        docs_name: "Profile",
        profile_image: avatarBase64,
        data: {
          gender: values.gender,
          date_of_birth: values.date_of_birth
            ? values.date_of_birth.format("YYYY-MM-DD")
            : null,
          blood: values.blood,
          address: {
            street: values.street,
            city: values.city,
            district: values.district,
            state: values.state,
            country: values.country,
            pincode: values.pincode,
          },
          permanent_address: {
            permanent_street: values.permanent_street,
            permanent_city: values.permanent_city,
            permanent_district: values.permanent_district,
            permanent_state: values.permanent_state,
            permanent_country: values.permanent_country,
            permanent_pincode: values.permanent_pincode,
          },
        },
      };

      console.log("User Profile Data:", profilePayload);

      let userResponse, profileResponse;
      if (isEditMode && profile) {
        userResponse = await userService.updateUser(id, userPayload);
        profileResponse = await profileService.updateProfile(
          profile.id,
          profilePayload
        );
        if (
          (userResponse.status === 200 || userResponse.status === 201) &&
          (profileResponse.status === 200 || profileResponse.status === 201)
        ) {
          updateUser(userResponse.data.user);
          setProfile(profileResponse.data.data);
          setOriginalPermanentAddress({
            permanent_street: values.permanent_street,
            permanent_city: values.permanent_city,
            permanent_district: values.permanent_district,
            permanent_state: values.permanent_state,
            permanent_country: values.permanent_country,
            permanent_pincode: values.permanent_pincode,
          });
          messageApi.success("Profile updated successfully");
          setShowForm(false);
        } else {
          messageApi.error("Failed to update profile");
        }
      } else {
        profileResponse = await profileService.createProfile(profilePayload);
        if (profileResponse.status === 200 || profileResponse.status === 201) {
          setProfile(profileResponse.data.data);
          setIsEditMode(true);
          setOriginalPermanentAddress({
            permanent_street: values.permanent_street,
            permanent_city: values.permanent_city,
            permanent_district: values.permanent_district,
            permanent_state: values.permanent_state,
            permanent_country: values.permanent_country,
            permanent_pincode: values.permanent_pincode,
          });
          messageApi.success("Profile created successfully");
          setShowForm(false);
        } else {
          messageApi.error("Failed to create profile");
        }
      }
    } catch (error) {
      messageApi.error(
        error.response?.data?.error?.message || "Failed to save profile"
      );
    }
  };

  const renderSummary = () => {
    if (!profile) return null;
    const d = profile.data || {};
    const avatarUrl = profile.profile_image || undefined;
    const currentAddressLines = [
      d.address?.street,
      d.address?.city,
      d.address?.district,
      d.address?.state,
      d.address?.country,
      d.address?.pincode,
    ]
      .filter(Boolean)
      .join(", ");
    const permanentAddressLines = [
      d.permanent_address?.permanent_street,
      d.permanent_address?.permanent_city,
      d.permanent_address?.permanent_district,
      d.permanent_address?.permanent_state,
      d.permanent_address?.permanent_country,
      d.permanent_address?.permanent_pincode,
    ]
      .filter(Boolean)
      .join(", ");

    return (
      <div className="mt-4 p-4 sm:p-6 bg-white rounded-2xl shadow-lg max-w-5xl mx-auto">
        {/* Header with avatar and basic info */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <Tooltip title="Click to preview">
            <Avatar
              size={100}
              src={avatarUrl}
              icon={!avatarUrl && <UserOutlined />}
              className="cursor-pointer border-2 border-gray-300 shadow"
              onClick={() => setPreviewVisible(true)}
            />
          </Tooltip>

          <div className="text-center sm:text-left">
            <Title level={4} className="mb-1">
              {username || "User"}
            </Title>
            {email && (
              <Paragraph
                type="secondary"
                className="flex items-center justify-center sm:justify-start gap-2 text-sm"
              >
                <MailOutlined /> {email}
              </Paragraph>
            )}
            {phone && (
              <Paragraph
                type="secondary"
                className="flex items-center justify-center sm:justify-start gap-2 text-sm"
              >
                <PhoneOutlined /> {phone}
              </Paragraph>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="mt-6 overflow-x-auto">
          <Descriptions
            bordered
            column={{ xs: 1, sm: 1, md: 2 }}
            size="middle"
            labelStyle={{ fontWeight: 600 }}
          >
            <Descriptions.Item label="Gender">
              {d.gender || "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Date of Birth">
              {d.date_of_birth
                ? dayjs(d.date_of_birth).format("YYYY-MM-DD")
                : "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Blood Group">
              {d.blood || "-"}
            </Descriptions.Item>
            {/* <Descriptions.Item label="Contact No">
              {phone || "-"}
            </Descriptions.Item> */}
            <Descriptions.Item label="Current Address" span={2}>
              <Paragraph className="mb-0 break-words">
                {currentAddressLines || "-"}
              </Paragraph>
            </Descriptions.Item>
            <Descriptions.Item label="Permanent Address" span={2}>
              <Paragraph className="mb-0 break-words">
                {permanentAddressLines || "-"}
              </Paragraph>
            </Descriptions.Item>
          </Descriptions>
        </div>

        {/* Modal Image Preview */}
        <Modal
          open={previewVisible}
          footer={null}
          onCancel={() => setPreviewVisible(false)}
          centered
        >
          <img
            alt="Profile"
            src={avatarUrl}
            className="w-full h-auto object-contain rounded"
          />
        </Modal>
      </div>
    );
  };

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
                User Info
              </Title>
              <Button
                type={showForm ? "primary" : "default"}
                icon={
                  showForm ? null : isEditMode ? (
                    <EditOutlined />
                  ) : (
                    <PlusOutlined />
                  )
                }
                onClick={handleButtonClick}
                disabled={loading}
              >
                {showForm
                  ? isEditMode
                    ? "Update"
                    : "Submit"
                  : isEditMode
                  ? "Edit"
                  : "Add"}
              </Button>
            </Space>
          }
        >
          {!showForm && (
            <>
              {profile ? (
                renderSummary()
              ) : (
                <div style={{ padding: 16 }}>
                  <Text>
                    No profile found. Click “Add” to create your profile.
                  </Text>
                </div>
              )}
            </>
          )}
          {showForm && (
            <Form form={form} layout="vertical" name="profile_form">
              <Row gutter={24}>
                <Col
                  xs={24}
                  md={6}
                  className="!flex !items-center !justify-center"
                >
                  <Form.Item
                    label="Profile Picture"
                    name="avatar"
                    valuePropName="fileList"
                    getValueFromEvent={normFile}
                  >
                    <Upload
                      name="avatar"
                      listType="picture-circle"
                      showUploadList={false}
                      customRequest={handleAvatarChange}
                      accept="image/jpeg,image/png,image/gif"
                    >
                      {avatarBase64 ? (
                        <Image
                          src={avatarBase64}
                          alt="Profile picture"
                          style={{
                            width: 100,
                            height: 100,
                            borderRadius: "50%",
                          }}
                          preview={false}
                        />
                      ) : (
                        <div>
                          <PlusOutlined />
                          <div style={{ marginTop: 8 }}>Upload</div>
                        </div>
                      )}
                    </Upload>
                  </Form.Item>
                </Col>
                <Col xs={24} md={18}>
                  <Row gutter={16}>
                    {isEditMode && (
                      <>
                        <Col xs={24} md={8}>
                          <Form.Item
                            label="Username"
                            name="username"
                            rules={[
                              {
                                required: true,
                                message: "Username is required",
                              },
                            ]}
                          >
                            <Input placeholder="Enter your name" />
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={8}>
                          <Form.Item
                            label="Email"
                            name="email"
                            rules={[
                              {
                                required: true,
                                type: "email",
                                message: "Valid email is required",
                              },
                            ]}
                          >
                            <Input placeholder="example@mail.com" />
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={8}>
                          <Form.Item
                            label="Contact No"
                            name="contact_no"
                            rules={[
                              {
                                required: true,
                                message: "Contact number is required",
                              },
                              {
                                pattern: /^[0-9]{10}$/,
                                message: "Enter a valid 10-digit phone number",
                              },
                            ]}
                          >
                            <InputNumber
                              addonBefore="+91"
                              style={{ width: "100%" }}
                              placeholder="Phone number"
                            />
                          </Form.Item>
                        </Col>
                      </>
                    )}
                    <Col xs={24} md={8}>
                      <Form.Item label="Gender" name="gender">
                        <Radio.Group>
                          <Radio value="Male">Male</Radio>
                          <Radio value="Female">Female</Radio>
                        </Radio.Group>
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="Date of Birth" name="date_of_birth">
                        <DatePicker
                          style={{ width: "100%" }}
                          format="YYYY-MM-DD"
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="Blood Group" name="blood">
                        <Select placeholder="Select blood group" showSearch>
                          {[
                            "A+",
                            "A-",
                            "A1+",
                            "A1-",
                            "A1B+",
                            "A1B-",
                            "A2+",
                            "A2-",
                            "A2B+",
                            "A2B-",
                            "B+",
                            "B-",
                            "AB+",
                            "AB-",
                            "O+",
                            "O-",
                            "Bombay Blood",
                            "INRA",
                          ].map((group) => (
                            <Select.Option key={group} value={group}>
                              {group}
                            </Select.Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row gutter={24} className="flex justify-between">
                <Col xs={24} md={12}>
                  <p className="mb-2">
                    <span className="font-semibold text-[16px]">
                      Current Address
                    </span>
                  </p>
                  <Row gutter={16}>
                    <Col xs={24} md={8}>
                      <Form.Item label="Address" name="street">
                        <Input placeholder="Street / House No." />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="City" name="city">
                        <Input placeholder="Area / City" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="District" name="district">
                        <Select
                          options={getCityOptions(
                            currentAddress.country,
                            currentAddress.state
                          )}
                          onChange={(value) =>
                            setCurrentAddress((prev) => ({
                              ...prev,
                              city: value,
                            }))
                          }
                          placeholder="Select District / City"
                          showSearch
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="State" name="state">
                        <Select
                          options={getStateOptions(currentAddress.country)}
                          onChange={(value) => {
                            setCurrentAddress((prev) => ({
                              ...prev,
                              state: value,
                              city: null,
                            }));
                            form.setFieldsValue({ district: null });
                          }}
                          placeholder="Select State"
                          showSearch
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="Country" name="country">
                        <Select
                          options={countryOptions}
                          onChange={(value) => {
                            setCurrentAddress({
                              country: value,
                              state: null,
                              city: null,
                            });
                            form.setFieldsValue({
                              state: null,
                              district: null,
                            });
                          }}
                          placeholder="Select Country"
                          showSearch
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item
                        label="Pincode"
                        name="pincode"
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
                            fetchAddressFromPincode(value, false)
                          }
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>
                <Col xs={24} md={12}>
                  <p className="mb-2 flex justify-between items-center">
                    <span className="font-semibold text-[16px]">
                      Permanent Address
                    </span>
                    <Checkbox
                      onChange={(e) => setSameAddress(e.target.checked)}
                    >
                      Same as Current Address
                    </Checkbox>
                  </p>
                  <Row gutter={16}>
                    <Col xs={24} md={8}>
                      <Form.Item label="Address" name="permanent_street">
                        <Input placeholder="Street / House No." />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="City" name="permanent_city">
                        <Input placeholder="Area / City" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="District" name="permanent_district">
                        <Select
                          options={getCityOptions(
                            permanentAddress.country,
                            permanentAddress.state
                          )}
                          onChange={(value) =>
                            setPermanentAddress((prev) => ({
                              ...prev,
                              city: value,
                            }))
                          }
                          placeholder="Select District / City"
                          showSearch
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="State" name="permanent_state">
                        <Select
                          options={getStateOptions(permanentAddress.country)}
                          onChange={(value) => {
                            setPermanentAddress((prev) => ({
                              ...prev,
                              state: value,
                              city: null,
                            }));
                            form.setFieldsValue({ permanent_district: null });
                          }}
                          placeholder="Select State"
                          showSearch
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="Country" name="permanent_country">
                        <Select
                          options={countryOptions}
                          onChange={(value) => {
                            setPermanentAddress({
                              country: value,
                              state: null,
                              city: null,
                            });
                            form.setFieldsValue({
                              permanent_state: null,
                              permanent_district: null,
                            });
                          }}
                          placeholder="Select Country"
                          showSearch
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item
                        label="Pincode"
                        name="permanent_pincode"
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
                            fetchAddressFromPincode(value, true)
                          }
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>
              </Row>
            </Form>
          )}
        </Card>
      </Spin>
    </>
  );
};

export default UserProfile;
