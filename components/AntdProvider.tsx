"use client";

import "@ant-design/v5-patch-for-react-19";
import { ConfigProvider } from "antd";
import idID from "antd/locale/id_ID";
import type { ReactNode } from "react";

type AntdProviderProps = {
  children: ReactNode;
};

export function AntdProvider({ children }: AntdProviderProps) {
  return (
    <ConfigProvider
      locale={idID}
      theme={{
        token: {
          colorPrimary: "#14213d",
          colorInfo: "#14213d",
          colorSuccess: "#2fbf71",
          colorWarning: "#f8b84e",
          borderRadius: 12,
          fontFamily: "inherit",
        },
        components: {
          Button: {
            controlHeight: 42,
            fontWeight: 700,
          },
          Card: {
            borderRadiusLG: 18,
          },
          Tabs: {
            itemSelectedColor: "#14213d",
            inkBarColor: "#f8b84e",
          },
        },
      }}
    >
      {children}
    </ConfigProvider>
  );
}
