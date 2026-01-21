import { useState, useEffect, useRef } from "react";
import { Layout as AntLayout } from "antd";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Header from "./Header";

const { Content } = AntLayout;

const Layout = ({ menuItems }) => {
  const [selectedParent, setSelectedParent] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const sidebarRef = useRef(null);

  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      const newWidth = window.innerWidth;
      setWindowWidth(newWidth);
      setSidebarOpen(newWidth > 768);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Handle click outside for mobile/tablet only
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (windowWidth <= 768 && sidebarOpen) {
        const toggleButton = document.getElementById("toggle-btn");
        if (
          sidebarRef.current &&
          !sidebarRef.current.contains(event.target) &&
          !(toggleButton && toggleButton.contains(event.target))
        ) {
          setSidebarOpen(false);
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [sidebarOpen, windowWidth]);

  return (
    <div className="min-h-screen flex bg-[#ffffff]">
      <div
        ref={sidebarRef}
        className={`
          fixed inset-y-0 left-0 z-30 bg-[#ccf4eb] shadow-lg
          transition-transform duration-300 ease-in-out
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
          w-[240px]
        `}
      >
        <Sidebar
          collapsed={!sidebarOpen}
          selectedParent={selectedParent}
          setSelectedParent={setSelectedParent}
        />
      </div>

      {/* Main area */}
      <div
        className={`
          flex-1 flex flex-col
          transition-all duration-300 ease-in-out
          ${sidebarOpen ? "ml-[240px]" : "ml-0"}
          ${sidebarOpen ? "w-[calc(100%-240px)]" : "w-full"}
        `}
      >
        <Header
          toggleSidebar={toggleSidebar}
          isSidebarOpen={sidebarOpen}
          windowWidth={windowWidth}
        />

        <Content className="p-4 flex-1 overflow-y-auto bg-gray-100">
          <Outlet />
        </Content>
      </div>

      {/* Overlay for mobile/tablet */}
      {sidebarOpen && windowWidth <= 768 && (
        <div
          className="fixed inset-0 bg-black/50 z-20"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default Layout;
