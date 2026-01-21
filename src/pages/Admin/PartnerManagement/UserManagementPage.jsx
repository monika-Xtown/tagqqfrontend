import { useState, useEffect } from "react";
import {
  Select,
  Card,
  Statistic,
  Button,
  Row,
  Col,
  Typography,
  Space,
} from "antd";
import {
  ShopOutlined,
  CarOutlined,
  MedicineBoxOutlined,
  CarryOutOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { dashboardService } from "../services/dashboard";

const { Option } = Select;
const { Title, Text } = Typography;

const partnerServices = {
  listPartners: ({ partner_type }) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          data: {
            data: [
              { id: 1, name: `${partner_type} Partner 1`, status: "active" },
              { id: 2, name: `${partner_type} Partner 2`, status: "active" },
            ],
          },
        });
      }, 500);
    });
  },
};

const cardConfigs = [
  {
    key: "showroom",
    title: "Total ShowRooms",
    Icon: ShopOutlined,
    gradient: "from-green-500 to-emerald-600",
  },
  {
    key: "workshop",
    title: "Workshop Partners",
    Icon: CarOutlined,
    gradient: "from-blue-500 to-indigo-600",
  },
  {
    key: "ambulance",
    title: "Ambulance Partners",
    Icon: MedicineBoxOutlined,
    gradient: "from-rose-500 to-pink-600",
  },
  {
    key: "delivery_partner",
    title: "Delivery Partners",
    Icon: CarryOutOutlined,
    gradient: "from-yellow-500 to-amber-600",
  },
];

export default function UserPage() {
  const navigate = useNavigate();
  const [partnerType, setPartnerType] = useState(null);
  const [partners, setPartners] = useState([]);
  const [partnerTypeCounts, setPartnerTypeCounts] = useState({});
  const [loading, setLoading] = useState(false);

  const navigateForm = (type) => {
    navigate("/company-form", { state: { prefillType: type } });
  };

  useEffect(() => {
    const fetchPartnerCount = async () => {
      setLoading(true);
      try {
        const response = await dashboardService.getPartnerCount();
        // console.log("rfe", response.data);

        const result = response?.data?.data ?? [];

        const counts = result.reduce((acc, item) => {
          acc[item.partner_type] = item.partner_count;
          return acc;
        }, {});

        setPartnerTypeCounts(counts);
      } catch (error) {
        console.error("Failed to fetch partner counts:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPartnerCount();
  }, []);

  useEffect(() => {
    if (!partnerType) return;
    partnerServices
      .listPartners({ partner_type: partnerType })
      .then(({ data }) => setPartners(data?.data ?? []))
      .catch(console.error);
  }, [partnerType]);

  return (
    <div className="bg-gradient-to-b from-gray-100 to-gray-100 min-h-screen p-4 sm:p-6 lg:p-4">
      <div className="w-full mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-6 mb-2">
          <Title level={4} className="!m-0 text-gray-500 font-semibold">
            Partner Management
          </Title>
          <Space direction="horizontal" size={12} className="w-full sm:w-auto">
            <Select
              placeholder="Add new partner"
              className="w-full sm:w-48 rounded-lg shadow-sm hover:shadow-md transition-shadow"
              onChange={navigateForm}
              classNames={{ popup: { root: "custom-select-dropdown" } }}
            >
              <Option value="showroom">Company</Option>
              <Option value="workshop">Workshop</Option>
              <Option value="ambulance">Ambulance</Option>
              <Option value="delivery_partner">Delivery</Option>
            </Select>
          </Space>
        </div>

        <Row gutter={[16, 16]}>
          {cardConfigs.map(({ key, title, Icon, gradient }) => {
            const count = partnerTypeCounts[key] || 0;

            return (
              <Col xs={24} sm={12} lg={6} key={key}>
                <Card
                  border={false}
                  className="rounded-xl shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-white overflow-hidden"
                  onClick={() => {
                    setPartnerType(key);
                    navigate("/usertab", {
                      state: { activeTab: "2", partnerType: key },
                    });
                  }}
                >
                  <Button
                    type="primary"
                    shape="circle"
                    icon={<PlusOutlined />}
                    size="middle"
                    className="absolute top-3 right-3 bg-blue-500 hover:bg-blue-600 shadow-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigateForm(key);
                    }}
                  />
                  <div className="flex items-start">
                    <div
                      className={`w-12 h-12 flex items-center justify-center rounded-lg bg-gradient-to-br ${gradient} mr-4 shadow-sm`}
                    >
                      <Icon className="text-white text-xl" />
                    </div>
                    <div>
                      <Text className="uppercase text-xs font-medium text-gray-500 tracking-wide">
                        {title}
                      </Text>
                      <Statistic
                        value={count}
                        valueStyle={{
                          fontSize: "1.75rem",
                          fontWeight: 700,
                          color: "#1f2a44",
                        }}
                      />
                      {/* <Text className="text-xs text-gray-500">
                        {partners.length} active now
                      </Text> */}
                    </div>
                  </div>
                </Card>
              </Col>
            );
          })}
        </Row>
      </div>
    </div>
  );
}
