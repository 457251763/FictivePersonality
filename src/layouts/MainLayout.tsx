import { ReactNode } from "react";
import { Layout } from "@arco-design/web-react";
import Sidebar from "../components/Sidebar/Sidebar";
import "./MainLayout.css";

const { Sider, Content } = Layout;

interface MainLayoutProps {
  children: ReactNode;
}

function MainLayout({ children }: MainLayoutProps) {
  return (
    <Layout className="main-layout">
      <Sider 
        width={240} 
        className="main-sider"
        collapsible={false}
        collapsed={false}
      >
        <Sidebar />
      </Sider>
      <Content className="main-content">
        {children}
      </Content>
    </Layout>
  );
}

export default MainLayout;
