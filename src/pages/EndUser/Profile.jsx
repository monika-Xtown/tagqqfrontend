import { HomeOutlined, UserOutlined } from "@ant-design/icons";
import { Breadcrumb, Space } from "antd";
import UserProfile from "./UserProfile";
import EmergencyContact from "./EmergencyContact";

const Profile = () => {
  return (
    <>
      <div className="p-4 bg-[#f2fffc]">
        <Breadcrumb
          items={[
            {
              href: "/home",
              title: (
                <HomeOutlined style={{ color: "#3a6158", fontSize: "18px" }} />
              ),
            },
            {
              title: (
                <Space>
                  <UserOutlined
                    style={{ color: "#3a6158", fontSize: "18px" }}
                  />
                  <span style={{ color: "#3a6158" }}>Profile</span>
                </Space>
              ),
            },
          ]}
        />

        <UserProfile />

        <EmergencyContact />
      </div>
    </>
  );
};

export default Profile;
