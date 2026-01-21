// import { Routes, Route, Navigate } from "react-router-dom";
// import MainLayout from "./components/Layout";
// import ProtectedRoute from "./context/ProtectedRoute";

// import PublicUrl from "./components/PublicUrl";
// import PublicEmergencyContact from "./components/EmergencyContacts";
// import EmergencyAlert from "./components/VerificationForm";
// import Landing from "./commonlogin/Landing";
// import Signin from "./pages/EndUser/Signin";
// import Signup from "./pages/EndUser/Signup";

// import Home from "./pages/EndUser/Home";
// import Profile from "./pages/EndUser/Profile";
// import UserVehicle from "./pages/EndUser/Vehicle";
// import Notification from "./pages/EndUser/Notification";
// import Order from "./pages/EndUser/Order";

// import Login from "./commonlogin/Login";
// import PartnerLogin from "./commonlogin/PartnerLogin";
// import Layout from "./Common/Layout";
// import ForgotPassword from "./commonlogin/ForgetPassword";
// import Register from "./commonlogin/Register";
// import Dashboard from "./pages/Admin/Dashboard/Dashboard";
// import UserTab from "./pages/Admin/PartnerManagement/Usertab";
// import AdminUsers from "./pages/Admin/AdminUsers/User";
// import UserManagementPage from "./pages/Admin/PartnerManagement/UserManagementPage";
// import QrCodePage from "./pages/Admin/qrcode/QrCode";
// import Vehicle from "./pages/Admin/Vehicle/Vehicle";
// import Ambulance from "./pages/Admin/Ambulances/Ambulance";
// import QrCodeTab from "./pages/Admin/qrcode/qrcodeTab";
// import BloodDonor from "./pages/Admin/Blood/BloodDonor";
// import AdminSettingsTab from "./pages/Admin/Settings/Adminsettingstab";
// import ReportTab from "./pages/Admin/Report/ReportTab";
// import Notificationdrawer from "./Common/Notificationdrawer";
// import DocumentPage from "./pages/Admin/Document/DocumentPage";
// import PartnerOrders from "./pages/Admin/Order Management/PartnerOrders";
// import Point from "./pages/Admin/Dashboard/points";
// import PartnerTargets from "./pages/Admin/PartnerManagement/partnertarget/partnerTargets";
// import CaptainAttendance from "./pages/Admin/PartnerManagement/Captain/CaptainAttendance";
// import Poster from "./pages/Admin/Poster/poster";

// import NotFoundPage from "./404/NotFound";

// import CompanyForm from "./pages/Admin/PartnerManagement/Forms/CompanyForm";

// // Agent folder
// import AgentUsers from "./pages/Agent/UserManagement/Users";
// import Purchaseqrcode from "./pages/Agent/Orderqrcode/Purchaseqrcode";
// import OrderQr from "./pages/Agent/Orderqrcode/OrderQr";
// import AgentUserTab from "./pages/Agent/UserManagement/UserTab";
// import OrderTab from "./pages/Admin/Order Management/OrderTab";
// import EmergencyContact from "./pages/EndUser/EmergencyContact";
// import AgentDashboard from "./pages/Agent/Dashboard/AgentDashboard";
// import AgentSetting from "./pages/Agent/Setting/AgentSetting";
// import AgentReport from "./pages/Agent/Report/AgentReport";
// import AgentForgotPassword from "./commonlogin/AgentForgotPassword";
// import Bank from "./pages/Agent/money hub/Bankdetails";
// import Earning from "./pages/Agent/money hub/Earnings";
// import MoneyHubTab from "./pages/Agent/money hub/Tab";

// const AppRoutes = () => {
//   return (
//     <Routes>
//       {/* Public Routes */}
//       <Route path="/" element={<Landing />} />
//       <Route path="*" element={<NotFoundPage />} />
//       <Route path="/login" element={<Signin />} />
//       <Route path="/signup" element={<Signup />} />
//       <Route path="/Register" element={<Register />} />

//       <Route path="/signin" element={<Signin />} />
//       <Route path="/forgot-password" element={<ForgotPassword />} />
//       <Route path="/admin" element={<Login />} />
//       <Route path="/partner" element={<PartnerLogin />} />
//       <Route path="/agentforgotpassword" element={<AgentForgotPassword />} />
//       <Route path="/public/alert" element={<EmergencyAlert />} />

//       <Route
//         path="/public-url/:id"
//         element={
//           // <RequireVerification>
//           <PublicUrl />
//           // </RequireVerification>
//         }
//       />

//       <Route
//         path="/public-emergency/:id/:contactName"
//         element={
//           // <RequireVerification>
//           <PublicEmergencyContact />
//           // </RequireVerification>
//         }
//       />

//       {/* Protected Admin & Partner Routes */}
//       <Route element={<ProtectedRoute />}>
//         <Route element={<Layout />}>
//           <Route path="/dashboard" element={<Dashboard />} />
//           <Route path="/adminusers" element={<AdminUsers />} />
//           <Route path="/user-management" element={<UserManagementPage />} />
//           <Route path="/vehicle" element={<Vehicle />} />
//           <Route path="/ambulance" element={<Ambulance />} />
//           <Route path="/blood" element={<BloodDonor />} />
//           <Route path="/usertab" element={<UserTab />} />
//           <Route path="/user/:id" element={<AdminUsers />} /> {/* ✅ added */}
//           <Route path="/company-form" element={<CompanyForm />} />
//           <Route path="/user-management/edit/:id" element={<CompanyForm />} />
//           <Route path="/user-management/new" element={<CompanyForm />} />
//           <Route path="/ordertab" element={<OrderTab />} />
//           <Route path="/reportTab" element={<ReportTab />} />
//           <Route path="/notification" element={<Notificationdrawer />} />
//           <Route path="/document" element={<DocumentPage />} />
//           <Route path="/partnerordertracking" element={<PartnerOrders />} />
//           <Route path="/points" element={<Point />} />
//           <Route path="/targetassign" element={<PartnerTargets />} />
//           <Route path="/captainattendance" element={<CaptainAttendance />} />
//           <Route path="/poster" element={<Poster />} />
//           {/* Settings */}
//           <Route
//             path="/admin/adminsettingstab"
//             element={<AdminSettingsTab />}
//           />
//           {/* Agent Folder */}
//           <Route path="/agentdashboard" element={<AgentDashboard />} />
//           <Route path="/agentusertab" element={<AgentUserTab />} />
//           <Route path="/agentusers" element={<AgentUsers />} />
//           <Route path="/orderqr" element={<OrderQr />} />
//           <Route path="/purchaseqr" element={<Purchaseqrcode />} />
//           <Route path="/agentreport" element={<AgentReport />} />
//           <Route path="/agentsetting" element={<AgentSetting />} />
//           <Route path="/bank" element={<Bank />} />
//           <Route path="/earning" element={<Earning />} />
//           <Route path="/tab" element={<MoneyHubTab />} />
//           {/* QR code */}
//           <Route path="/qrcode" element={<QrCodePage />} />
//           <Route path="/qrcodetab" element={<QrCodeTab />} />
//         </Route>
//       </Route>

//       {/* End User (Client) Layout */}
//       <Route element={<MainLayout />}>
//         <Route path="/home" element={<Home />} />
//         <Route path="/profile" element={<Profile />} />
//         <Route path="/uservehicle" element={<UserVehicle />} />
//         <Route path="/order" element={<Order />} />
//         <Route path="/notification" element={<Notification />} />
//         <Route path="/emergencycontact" element={<EmergencyContact />} />
//       </Route>
//     </Routes>
//   );
// };

// export default AppRoutes;
import { Routes, Route } from "react-router-dom";
import MainLayout from "./components/Layout";
import ProtectedRoute from "./context/ProtectedRoute";

// Public
import Landing from "./commonlogin/Landing";
import Signin from "./pages/EndUser/Signin";
import Signup from "./pages/EndUser/Signup";
import Login from "./commonlogin/Login";
import PartnerLogin from "./commonlogin/PartnerLogin";
import ForgotPassword from "./commonlogin/ForgetPassword";
import Register from "./commonlogin/Register";
import PublicUrl from "./components/PublicUrl";
import PublicEmergencyContact from "./components/EmergencyContacts";
import EmergencyAlert from "./components/VerificationForm";
import NotFoundPage from "./404/NotFound";

// Admin
import Dashboard from "./pages/Admin/Dashboard/Dashboard";
import AdminUsers from "./pages/Admin/AdminUsers/User";
import UserManagementPage from "./pages/Admin/PartnerManagement/UserManagementPage";
import Vehicle from "./pages/Admin/Vehicle/Vehicle";
import Ambulance from "./pages/Admin/Ambulances/Ambulance";
import UserTab from "./pages/Admin/PartnerManagement/Usertab";
import QrCodePage from "./pages/Admin/qrcode/QrCode";
import QrCodeTab from "./pages/Admin/qrcode/qrcodeTab";
import BloodDonor from "./pages/Admin/Blood/BloodDonor";
import AdminSettingsTab from "./pages/Admin/Settings/Adminsettingstab";
import ReportTab from "./pages/Admin/Report/ReportTab";
import Notificationdrawer from "./Common/Notificationdrawer";
import DocumentPage from "./pages/Admin/Document/DocumentPage";
import PartnerOrders from "./pages/Admin/Order Management/PartnerOrders";
import Point from "./pages/Admin/Dashboard/points";
import PartnerTargets from "./pages/Admin/PartnerManagement/partnertarget/partnerTargets";
import CaptainAttendance from "./pages/Admin/PartnerManagement/Captain/CaptainAttendance";
import Poster from "./pages/Admin/Poster/poster";
import CompanyForm from "./pages/Admin/PartnerManagement/Forms/CompanyForm";
import EndUserQrCodePage from "./pages/Admin/qrcode/EnduserQr";

// Agent
import AgentUsers from "./pages/Agent/UserManagement/Users";
import Purchaseqrcode from "./pages/Agent/Orderqrcode/Purchaseqrcode";
import OrderQr from "./pages/Agent/Orderqrcode/OrderQr";
import AgentUserTab from "./pages/Agent/UserManagement/UserTab";
import OrderTab from "./pages/Admin/Order Management/OrderTab";
import AgentDashboard from "./pages/Agent/Dashboard/AgentDashboard";
import AgentSetting from "./pages/Agent/Setting/AgentSetting";
import AgentReport from "./pages/Agent/Report/AgentReport";
import AgentForgotPassword from "./commonlogin/AgentForgotPassword";
import Bank from "./pages/Agent/money hub/Bankdetails";
import Earning from "./pages/Agent/money hub/Earnings";
import MoneyHubTab from "./pages/Agent/money hub/Tab";

// End User
import Home from "./pages/EndUser/Home";
import Profile from "./pages/EndUser/Profile";
import UserVehicle from "./pages/EndUser/Vehicle";
import Notification from "./pages/EndUser/Notification";
import Order from "./pages/EndUser/Order";
import EmergencyContact from "./pages/EndUser/EmergencyContact";
import Layout from "./Common/Layout";
import EndUserManagement from "./pages/Admin/PartnerManagement/Enduser";
import UserPage from "./pages/Admin/PartnerManagement/UserManagementPage";
import UserTable from "./pages/Admin/PartnerManagement/UserManagementTable";

const AppRoutes = () => {
  return (
    <Routes>
      {/* PUBLIC */}
      <Route path="/" element={<Landing />} />
      <Route path="*" element={<NotFoundPage />} />
      <Route path="/login" element={<Signin />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/Register" element={<Register />} />
      <Route path="/signin" element={<Signin />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/admin" element={<Login />} />
      <Route path="/partner" element={<PartnerLogin />} />
      <Route path="/agentforgotpassword" element={<AgentForgotPassword />} />
      <Route path="/public/alert" element={<EmergencyAlert />} />
      <Route path="/public-url/:id" element={<PublicUrl />} />
      <Route
        path="/public-emergency/:id/:contactName"
        element={<PublicEmergencyContact />}
      />

      {/* PROTECTED: Admin + Agent + Partner */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          {/* ADMIN PAGES */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/adminusers" element={<AdminUsers />} />
          <Route path="/user-management" element={<UserManagementPage />} />
          <Route path="/vehicle" element={<Vehicle />} />
          <Route path="/ambulance" element={<Ambulance />} />
          <Route path="/usertab" element={<UserTab />} />
          <Route path="/blood" element={<BloodDonor />} />
          <Route path="/company-form" element={<CompanyForm />} />
          <Route path="/user-management/edit/:id" element={<CompanyForm />} />
          <Route path="/user-management/new" element={<CompanyForm />} />
          <Route path="/ordertab" element={<OrderTab />} />
          <Route path="/reportTab" element={<ReportTab />} />
          <Route path="/notification" element={<Notificationdrawer />} />
          <Route path="/document" element={<DocumentPage />} />
          <Route path="/partnerordertracking" element={<PartnerOrders />} />
          <Route path="/points" element={<Point />} />
          <Route path="/targetassign" element={<PartnerTargets />} />
          <Route path="/captainattendance" element={<CaptainAttendance />} />
          <Route path="/poster" element={<Poster />} />
          <Route
            path="/admin/adminsettingstab"
            element={<AdminSettingsTab />}
          />

          {/* AGENT PAGES */}
          <Route path="/agentdashboard" element={<AgentDashboard />} />
          <Route path="/agentusertab" element={<AgentUserTab />} />
          <Route path="/agentusers" element={<AgentUsers />} />
          <Route path="/orderqr" element={<OrderQr />} />
          <Route path="/purchaseqr" element={<Purchaseqrcode />} />
          <Route path="/agentreport" element={<AgentReport />} />
          <Route path="/agentsetting" element={<AgentSetting />} />
          <Route path="/bank" element={<Bank />} />
          <Route path="/earning" element={<Earning />} />
          <Route path="/tab" element={<MoneyHubTab />} />
          <Route path="/qrcode" element={<QrCodePage />} />
          <Route path="/qrcodetab" element={<QrCodeTab />} />
          <Route path="/Enduserqr" element={<EndUserQrCodePage />} />

          {/* DYNAMIC DETAIL ROUTES — NOW INSIDE LAYOUT */}
          <Route path="/user/:id" element={<EndUserManagement />} />
          <Route path="/partner/:id" element={<UserTable />} />
          <Route path="/vehicle/:id" element={<Vehicle />} />
          <Route path="/ambulance/:id" element={<Ambulance />} />
        </Route>
      </Route>

      {/* END USER LAYOUT */}
      <Route element={<MainLayout />}>
        <Route path="/home" element={<Home />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/uservehicle" element={<UserVehicle />} />
        <Route path="/order" element={<Order />} />
        <Route path="/notification" element={<Notification />} />
        <Route path="/emergencycontact" element={<EmergencyContact />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
