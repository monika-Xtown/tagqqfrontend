import Header from "./Header";
import { Layout } from "antd";
import { Outlet } from "react-router-dom";
import Footer from "./Footer";

const { Content } = Layout;

const MainLayout = () => {
  return (
    <Layout style={{ minHeight: "100vh", flexDirection: "column", background:"#f2fffc" }}>
      <Header />
      <Content style={{ flex: 1, padding: "16px" }}>
        <Outlet />
      </Content>
      <Footer />
    </Layout>
  );
};

export default MainLayout;
