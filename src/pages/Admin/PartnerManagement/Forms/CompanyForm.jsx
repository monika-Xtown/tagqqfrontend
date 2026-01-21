

import { Form, Input, Button, message, Spin, Select } from "antd";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import { partnerServices } from "../../services/Usermanagement";

const { Option } = Select;

const PartnerForm = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const prefillType = location.state?.prefillType || "showroom";

  const [loading, setLoading] = useState(false);
  const [messageApi, ctxHolder] = message.useMessage();

  useEffect(() => {
    if (isEdit) {
      setLoading(true);
      partnerServices
        .getPartnerById(id)
        .then(({ data }) => {
          const p = data.data;
          form.setFieldsValue({
            partnerType: p.partner_type,
            showroomName: p.name,
            email: p.email,
            address1: p.address1,
            address2: p.address2 || "",
            district1: p.district,
            state1: p.state,
            pincode1: p.pincode,
            country: p.country || "India",
            gst: p.gst_in,
            udyog_aadhar: p.udyog_aadhar || "",
            rc: p.rc || "",
            phoneNo: p.phone,
          });
        })
        .catch(() => messageApi.error("Failed to load partner data"))
        .finally(() => setLoading(false));
    } else {
      // Create mode: seed partnerType
      form.setFieldsValue({ partnerType: prefillType });
    }
  }, [id, isEdit, form, messageApi, prefillType]);

  const fetchAddressFromPincode = async (pin) => {
    if (!/^\d{6}$/.test(pin)) return;
    try {
      setLoading(true);
      const res = await axios.get(`https://api.postalpincode.in/pincode/${pin}`);
      const info = res.data[0];
      if (info.Status === "Success" && info.PostOffice.length) {
        const po = info.PostOffice[0];
        form.setFieldsValue({
          district1: po.District,
          state1: po.State,
        });
        messageApi.success("Address auto-filled from pincode");
      } else {
        messageApi.warning("No address found for this pincode");
      }
    } catch {
      messageApi.error("Failed to fetch address");
    } finally {
      setLoading(false);
    }
  };

  const onFinish = async (values) => {
    const payload = {
      partner_type: values.partnerType,
      name: values.showroomName,
      email: values.email,
      address1: values.address1,
      address2: values.address2,
      district: values.district1,
      state: values.state1,
      country: values.country,
      pincode: values.pincode1,
      gst_in: values.gst,
      udyog_aadhar: values.udyog_aadhar,
      rc: values.rc,
      phone: values.phoneNo,
    };

    try {
      setLoading(true);
      if (isEdit) {
        await partnerServices.updatePartner(id, payload);
        messageApi.success("Partner updated successfully");
      } else {
        await partnerServices.createPartner(payload);
        messageApi.success("Partner created successfully");
        // console.log("ed",payload);

      }
      navigate("/usertab", { state: { activeTab: "2" } });
    } catch {
      messageApi.error(isEdit ? "Update failed" : "Creation failed");
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEdit) {
    return (
      <>
        {ctxHolder}
        <Spin tip="Loading partner…" style={{ margin: 50 }} />
      </>
    );
  }

  return (
    <>
      {ctxHolder}
      <div className="p-4">
        <h1 className="text-2xl font-semibold mb-6">
          {isEdit ? "Edit Partner" : "New Partner"}
        </h1>

        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{ partnerType: prefillType }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6"
        >
          {/* PARTNER TYPE (always disabled & prefilled) */}
          <Form.Item
            name="partnerType"
            label="Partner Type"
            rules={[{ required: true, message: "Please select partner type" }]}
          >
            <Select disabled>
              <Option value="showroom">Company</Option>
              <Option value="workshop">Workshop Partner</Option>
              <Option value="ambulance">Ambulance Partner</Option>
              <Option value="delivery_partner">Delivery Partner</Option>
            </Select>
          </Form.Item>

          {/* NAME */}
          <Form.Item
            name="showroomName"
            label="Name"
            rules={[{ required: true, message: "Please enter name" }]}
          >
            <Input className="rounded-md" />
          </Form.Item>

          {/* EMAIL */}
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: "Please enter email" },
              { type: "email", message: "Invalid email" },
            ]}
          >
            <Input className="rounded-md" />
          </Form.Item>

          {/* ADDRESS */}
          <Form.Item
            name="address1"
            label="Address"
            rules={[{ required: true, message: "Please enter address" }]}
          >
            <Input className="rounded-md" />
          </Form.Item>
          <Form.Item name="address2" label="City">
            <Input className="rounded-md" />
          </Form.Item>
          <Form.Item
            name="district1"
            label="District"
            rules={[{ required: true, message: "Please enter district" }]}
          >
            <Input className="rounded-md" />
          </Form.Item>
          <Form.Item
            name="state1"
            label="State"
            rules={[{ required: true, message: "Please enter state" }]}
          >
            <Input className="rounded-md" />
          </Form.Item>
          <Form.Item
            name="pincode1"
            label="Pincode"
            rules={[
              { required: true, message: "Please enter pincode" },
              { pattern: /^\d{6}$/, message: "6-digit pincode" },
            ]}
          >
            <Input
              maxLength={6}
              className="rounded-md"
              onChange={(e) => fetchAddressFromPincode(e.target.value)}
            />
          </Form.Item>

          {/* COUNTRY & GST */}
          <Form.Item
            name="country"
            label="Country"
            rules={[{ required: true, message: "Please enter country" }]}
          >
            <Input className="rounded-md" />
          </Form.Item>
          <Form.Item
            label="GST IN"
            name="gst_in"
            rules={[{ required: false }]}
          >
            <Input />
          </Form.Item>


          {/* OTHER IDENTIFIERS */}
          <Form.Item name="udyog_aadhar" label="Udyog Aadhar">
            <Input className="rounded-md" />
          </Form.Item>
          <Form.Item name="rc" label="RC Number">
            <Input className="rounded-md" />
          </Form.Item>

          {/* PHONE */}
          <Form.Item
            name="phoneNo"
            label="Phone Number"
            rules={[
              { required: true, message: "Please enter phone number" },
              {
                pattern: /^\d{10}$/,
                message: "Please enter a valid 10-digit number",
              },
              {
                validator: (_, value) => {
                  if (value && (/^(\d)\1{9}$/.test(value))) {
                    // Rejects numbers like 0000000000, 1111111111, etc.
                    return Promise.reject("Please enter a valid phone number");
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input
              maxLength={10}
              className="rounded-md"
              placeholder="Enter phone number"
            />
          </Form.Item>



          {/* ACTION BUTTONS */}
          <div className="col-span-full flex justify-end gap-2 mt-6">
            <Button onClick={() => navigate("/usertab", { state: { activeTab: "2" } })} danger>
              Cancel
            </Button>
            <Button
              htmlType="submit"
              type="primary"
              loading={loading}
              className="!bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
            >
              {isEdit ? "Update" : "Submit"}
            </Button>
          </div>
        </Form>
      </div>
    </>
  );
};

export default PartnerForm;

