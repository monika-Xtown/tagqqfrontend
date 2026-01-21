import { Layout } from "antd";

const { Footer: AntFooter } = Layout;

const Footer = () => {
  return (
    <AntFooter
      style={{
        textAlign: "center",
        padding: "12px",
        background:"#f2fffc"
      }}
    >
      Powered By Xtown
    </AntFooter>
  );
};

export default Footer;
