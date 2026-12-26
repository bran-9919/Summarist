import type { ReactNode } from "react";
import Sidebar from "./Sidebar";
import SearchBar from "./SearchBar";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="app__wrapper">
      <Sidebar />
      <div className="app__main">
        <SearchBar />
        {children}
      </div>
    </div>
  );
}
