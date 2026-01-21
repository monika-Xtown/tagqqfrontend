import React, { useState, useEffect } from "react";
import {
  Breadcrumb,
  Space,
  Card,
  Image,
  Modal,
  Button,
  message,
  Typography,
  Row,
  Col,
  Avatar,
  Skeleton,
} from "antd";
import {
  HomeOutlined,
  EditOutlined,
  UserOutlined,
  ScanOutlined,
  HeartOutlined,
  SafetyOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import { useProfile } from "../../context/profileContext";
import { useAuth } from "../../context/authContext";
import { useNavigate } from "react-router-dom";

const { Title, Text } = Typography;

const Home = () => {
  const { profile, loading, hasPromptedProfile, setHasPromptedProfile } =
    useProfile();
  const { auth } = useAuth();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();
  const navigate = useNavigate();

  const username =
    profile?.data?.username || auth?.profile?.user?.username || "N/A";
  const phone =
    profile?.data?.contact_no || auth?.profile?.user?.phone || "N/A";
  const email = profile?.data?.email || auth?.profile?.user?.email || "N/A";
  const blood = profile?.data?.blood || "N/A";
  const dateOfBirth = profile?.data?.date_of_birth || "N/A";
  const profileImage = profile?.profile_image || null;

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!profile && auth && !hasPromptedProfile) {
        setIsModalVisible(true);
        messageApi.info({
          content:
            "You haven't created your profile yet. Click 'Create Profile' or skip to continue.",
          duration: 3,
          key: "profilePrompt",
          onClose: () => setHasPromptedProfile(true),
        });
      }
    }, 1000);

    return () => clearTimeout(timeout);
  }, [profile, auth, hasPromptedProfile, setHasPromptedProfile, messageApi]);

  const handleModalOk = () => {
    setIsModalVisible(false);
    setHasPromptedProfile(true);
    navigate("/profile");
  };

  const handleModalCancel = () => {
    setIsModalVisible(false);
    setHasPromptedProfile(true);
  };

  const handleFeatureClick = (feature) => {
    messageApi.info(`${feature} feature coming soon!`);
  };

  const featureCards = [
    {
      icon: <ScanOutlined className="text-3xl" />,
      title: "QR Scanner",
      description: "Scan QR codes quickly",
      color: "from-blue-500 to-blue-600",
      onClick: () => handleFeatureClick("QR Scanner"),
    },
    {
      icon: <HeartOutlined className="text-3xl" />,
      title: "Blood Donor",
      description: "Donate blood & save lives",
      color: "from-red-500 to-red-600",
      onClick: () => handleFeatureClick("Blood Donor"),
    },
    {
      icon: <SafetyOutlined className="text-3xl" />,
      title: "Insurance",
      description: "Manage your insurance",
      color: "from-green-500 to-green-600",
      onClick: () => handleFeatureClick("Insurance"),
    },
    {
      icon: <FileTextOutlined className="text-3xl" />,
      title: "Documents",
      description: "Store & manage docs",
      color: "from-purple-500 to-purple-600",
      onClick: () => handleFeatureClick("Documents"),
    },
  ];

  return (
    <>
      {contextHolder}
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        {/* Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {/* Welcome */}
          <div className="mb-8">
            <Title level={2} className="!text-slate-800 !mb-2">
              Welcome back, {username}! 👋
            </Title>
            <Text className="text-slate-600 text-lg">
              Manage your profile and access all your important features
            </Text>
          </div>

          {/* Profile */}
          {loading ? (
            <Card className="mb-8 shadow-lg border-0 rounded-xl overflow-hidden">
              <Skeleton avatar active paragraph={{ rows: 4 }} />
            </Card>
          ) : auth ? (
            <Card
              className="mb-8 shadow-lg border-0 rounded-xl overflow-hidden hover:shadow-xl transition-all duration-300"
              bodyStyle={{ padding: 0 }}
            >
              <div className="bg-gradient-to-r from-indigo-600 to-purple-600 h-24 relative">
                <div className="absolute -bottom-8 left-6">
                  <Avatar
                    size={80}
                    src={profileImage}
                    icon={!profileImage && <UserOutlined />}
                    className="border-4 border-white shadow-lg bg-gradient-to-r from-indigo-500 to-purple-500"
                  />
                </div>
              </div>

              <div className="pt-12 p-6 lg:p-8">
                <Row gutter={[24, 24]}>
                  <Col xs={24} lg={16}>
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <Title level={3} className="!mb-1 !text-slate-800">
                            {username}
                          </Title>
                          <Text className="text-slate-500">{email}</Text>
                        </div>
                        <Button
                          type="primary"
                          icon={<EditOutlined />}
                          size="large"
                          className="mt-3 sm:mt-0 bg-indigo-600 hover:bg-indigo-700 border-0 shadow-lg hover:shadow-xl transition-all duration-300"
                          onClick={() => navigate("/profile")}
                        >
                          Edit Profile
                        </Button>
                      </div>

                      <Row gutter={[16, 16]} className="mt-6">
                        <Col xs={12} sm={6}>
                          <div className="text-center p-3 bg-slate-50 rounded-lg">
                            <Text className="block text-xs text-slate-500 mb-1">
                              Contact
                            </Text>
                            <Text className="font-semibold text-slate-800">
                              {phone}
                            </Text>
                          </div>
                        </Col>
                        <Col xs={12} sm={6}>
                          <div className="text-center p-3 bg-red-50 rounded-lg">
                            <Text className="block text-xs text-slate-500 mb-1">
                              Blood Group
                            </Text>
                            <Text className="font-semibold text-red-600">
                              {blood}
                            </Text>
                          </div>
                        </Col>
                        <Col xs={12} sm={6}>
                          <div className="text-center p-3 bg-blue-50 rounded-lg">
                            <Text className="block text-xs text-slate-500 mb-1">
                              Birth Date
                            </Text>
                            <Text className="font-semibold text-blue-600">
                              {dateOfBirth}
                            </Text>
                          </div>
                        </Col>
                        <Col xs={12} sm={6}>
                          <div className="text-center p-3 bg-green-50 rounded-lg">
                            <Text className="block text-xs text-slate-500 mb-1">
                              Status
                            </Text>
                            <Text className="font-semibold text-green-600">
                              Active
                            </Text>
                          </div>
                        </Col>
                      </Row>
                    </div>
                  </Col>
                </Row>
              </div>
            </Card>
          ) : (
            <Card className="mb-8 text-center py-12 shadow-lg border-0 rounded-xl">
              <UserOutlined className="text-6xl text-slate-300 mb-4" />
              <Title level={4} className="!text-slate-600 !mb-2">
                Please log in to view your profile
              </Title>
              <Text className="text-slate-500">
                Access your dashboard and manage your information
              </Text>
            </Card>
          )}

          {/* Features */}
          <div className="mb-6">
            <Title level={3} className="!text-slate-800 !mb-6">
              Quick Actions
            </Title>
            <Row gutter={[16, 16]}>
              {featureCards.map((feature, index) => (
                <Col xs={12} sm={12} md={6} key={index}>
                  <Card
                    hoverable
                    className="h-full border-0 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer overflow-hidden group"
                    bodyStyle={{ padding: 0 }}
                    onClick={feature.onClick}
                  >
                    <div
                      className={`bg-gradient-to-br ${feature.color} p-6 text-white relative overflow-hidden`}
                    >
                      <div className="relative z-10">
                        <div className="flex items-center justify-center mb-3">
                          {feature.icon}
                        </div>
                        <Title
                          level={5}
                          className="!text-white !mb-1 text-center"
                        >
                          {feature.title}
                        </Title>
                        <Text className="text-white/80 text-xs text-center block">
                          {feature.description}
                        </Text>
                      </div>
                      <div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-full -translate-y-8 translate-x-8 group-hover:scale-150 transition-transform duration-500"></div>
                      <div className="absolute bottom-0 left-0 w-12 h-12 bg-white/10 rounded-full translate-y-6 -translate-x-6 group-hover:scale-150 transition-transform duration-500"></div>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          </div>

          {/* Stats */}
          <Row gutter={[16, 16]} className="mt-8">
            <Col xs={24} sm={8}>
              <Card className="text-center border-0 rounded-xl shadow-md bg-gradient-to-br from-blue-50 to-indigo-50">
                <Title level={2} className="!text-blue-600 !mb-1">
                  12
                </Title>
                <Text className="text-slate-600">Documents Stored</Text>
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card className="text-center border-0 rounded-xl shadow-md bg-gradient-to-br from-green-50 to-emerald-50">
                <Title level={2} className="!text-green-600 !mb-1">
                  3
                </Title>
                <Text className="text-slate-600">Blood Donations</Text>
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card className="text-center border-0 rounded-xl shadow-md bg-gradient-to-br from-purple-50 to-pink-50">
                <Title level={2} className="!text-purple-600 !mb-1">
                  5
                </Title>
                <Text className="text-slate-600">QR Scans Today</Text>
              </Card>
            </Col>
          </Row>
        </div>

        {/* Modal */}
        <Modal
          title={
            <div className="flex items-center space-x-2">
              <UserOutlined className="text-indigo-600" />
              <span>Create Your Profile</span>
            </div>
          }
          open={isModalVisible}
          onOk={handleModalOk}
          onCancel={handleModalCancel}
          okText="Create Profile"
          cancelText="Skip"
          centered
          className="rounded-xl"
          okButtonProps={{
            className: "bg-indigo-600 hover:bg-indigo-700 border-0",
          }}
        >
          <div className="py-4">
            <Text className="text-slate-600">
              It looks like you haven't created your profile yet. Would you like
              to create one now to unlock all features?
            </Text>
          </div>
        </Modal>
      </div>
    </>
  );
};

export default Home;
