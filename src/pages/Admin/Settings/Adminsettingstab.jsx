// import { Tabs } from "antd";
// import {
//   SettingOutlined,
//   UserOutlined,
//   LockOutlined,
//   NotificationOutlined,
//   BgColorsOutlined,
// } from "@ant-design/icons";
// import { useNavigate, useParams, Outlet } from "react-router-dom";

// const { TabPane } = Tabs;

// const mainTabs = [
//   { key: "apikey", label: "Api Key", icon: <SettingOutlined /> },
//   { key: "users", label: "Users", icon: <UserOutlined /> },
//   { key: "permissions", label: "Permissions", icon: <LockOutlined /> },
//   {
//     key: "notifications",
//     label: "Notifications",
//     icon: <NotificationOutlined />,
//   },
//   { key: "appearance", label: "Appearance", icon: <BgColorsOutlined /> },
// ];

// const subTabsMap = {
//   users: [
//     { key: "list", label: "User List" },
//     { key: "roles", label: "Roles" },
//     { key: "activity", label: "Activity" },
//   ],
//   permissions: [
//     { key: "groups", label: "Groups" },
//     { key: "policies", label: "Policies" },
//     { key: "audit", label: "Audit" },
//   ],
//   notifications: [
//     { key: "email", label: "Email" },
//     { key: "sms", label: "SMS" },
//     { key: "push", label: "Push" },
//   ],
//   appearance: [
//     { key: "themes", label: "Themes" },
//     { key: "layout", label: "Layout" },
//     { key: "fonts", label: "Fonts" },
//   ],
// };

// export default function AdminSettingsTab() {
//   const { main = "apikey", sub } = useParams();
//   const navigate = useNavigate();

//   const handleMainChange = (nextMainKey) => {
//     if (nextMainKey === "apikey") {
//       navigate(`/admin/adminsettingstab/${nextMainKey}`);
//     } else {
//       const firstSub = subTabsMap[nextMainKey][0].key;
//       navigate(`/admin/adminsettingstab/${nextMainKey}/${firstSub}`);
//     }
//   };

//   const handleSubChange = (nextSubKey) => {
//     navigate(`/admin/adminsettingstab/${main}/${nextSubKey}`);
//   };

//   return (
//     <div className="p-2">
//       <Tabs
//         activeKey={main}
//         onChange={handleMainChange}
//         className="modern-tabs !bg-gray-100"
//         type="card"
//         size="middle"
//         tabBarGutter={32}
//         style={{ marginBottom: 24 }}
//       >
//         {mainTabs.map((parent) => {
//           const childTabs = subTabsMap[parent.key] || [];

//           return (
//             <TabPane
//               key={parent.key}
//               tab={
//                 <span>
//                   {parent.icon}
//                   <span style={{ marginLeft: 8 }}>{parent.label}</span>
//                 </span>
//               }
//             >
//               {parent.key !== "apikey" ? (
//                 <>
//                   <Tabs
//                     activeKey={sub || childTabs[0].key}
//                     onChange={handleSubChange}
//                     className="modern-tabs !bg-gray-100"
//                     size="small"
//                   >
//                     {childTabs.map((child) => (
//                       <TabPane tab={child.label} key={child.key} />
//                     ))}
//                   </Tabs>
//                   <div className="mt-4">
//                     <Outlet />
//                   </div>
//                 </>
//               ) : (
//                 <div className="mt-4">
//                   <Outlet />
//                 </div>
//               )}
//             </TabPane>
//           );
//         })}
//       </Tabs>
//     </div>
//   );
// }

import { useState, useEffect } from "react";
import { Tabs } from "antd";
import { useLocation } from "react-router-dom";
import {
  SettingOutlined,
  LockOutlined,
  NotificationOutlined,
  BgColorsOutlined,
} from "@ant-design/icons";

import Apikey from "../Settings/Apikeys/Apikey";
import Changepassword from "./Users/changepassword";
import BloodGroup from "./BloodGroup/Bloodgroup";
import { FaTint } from "react-icons/fa";

const AdminSettingsTab = () => {
  const location = useLocation();
  const initialKey = location.state?.activeTab ?? "apikey";
  const [activeKey, setActiveKey] = useState(initialKey);

  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveKey(location.state.activeTab);
    }
  }, [location.state]);

  const items = [
    {
      key: "apikey",
      label: (
        <span className="flex items-center gap-2">
          <SettingOutlined />
          API Key
        </span>
      ),
      children: <Apikey />,
    },
    {
      key: "users",
      label: (
        <span className="flex items-center gap-2">
          <LockOutlined />
          Reset Password
        </span>
      ),
      children: <Changepassword />,
    },
    {
      key: "blood",
      label: (
        <span className="flex items-center gap-2">
          <FaTint size={12} />
          Blood Group
        </span>
      ),
      children: <BloodGroup />,
    },
    // {
    //   key: "notifications",
    //   label: (
    //     <span className="flex items-center gap-2">
    //       <NotificationOutlined />
    //       Notifications
    //     </span>
    //   ),
    //   children: <NotificationsSettings />,
    // },
    // {
    //   key: "appearance",
    //   label: (
    //     <span className="flex items-center gap-2">
    //       <BgColorsOutlined />
    //       Appearance
    //     </span>
    //   ),
    //   children: <AppearanceSettings />,
    // },
  ];

  return (
    <div className="p-2">
      <h1 className="text-2xl font-semibold mb-2">Admin Settings</h1>
      <Tabs
        activeKey={activeKey}
        onChange={setActiveKey}
        items={items}
        size="middle"
        className="modern-tabs"
        animated={{ tabPane: true }}
      />
    </div>
  );
};

export default AdminSettingsTab;
