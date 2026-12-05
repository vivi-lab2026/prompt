import React from 'react';
import { Sidebar, SidebarProps, ActiveTab } from './Sidebar';

export { Sidebar, type ActiveTab, type SidebarProps };

// Backwards-compatible Navbar wrapper if referenced anywhere
export const Navbar: React.FC<any> = (props) => {
  return <Sidebar {...props} isMobileOpen={false} setIsMobileOpen={() => {}} />;
};
