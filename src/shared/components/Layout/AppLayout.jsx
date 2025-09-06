// src/shared/components/layout/AppLayout.jsx
import Sidebar from './Sidebar';
import MainLayout from './MainLayout';

const AppLayout = ({ children }) => (
  <MainLayout>
    <Sidebar />
    {children}
  </MainLayout>
);

export default AppLayout;
