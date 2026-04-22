import { Menu } from "@arco-design/web-react";
import { IconMessage, IconSettings } from "@arco-design/web-react/icon";
import { useNavigate, useLocation } from "react-router-dom";
import "./Sidebar.css";

const MenuItem = Menu.Item;

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { key: "/", icon: <IconMessage />, label: "对话" },
    { key: "/settings", icon: <IconSettings />, label: "设置" },
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h1 className="sidebar-title">Fictive Personality</h1>
      </div>
      <Menu
        className="sidebar-menu"
        selectedKeys={[location.pathname]}
        onClickMenuItem={(key) => navigate(key)}
      >
        {menuItems.map((item) => (
          <MenuItem key={item.key}>
            {item.icon}
            {item.label}
          </MenuItem>
        ))}
      </Menu>
      <div className="sidebar-footer">
        <span className="version">v0.1.0</span>
      </div>
    </div>
  );
}

export default Sidebar;
