import Sidebar from "@/app/dashboard/Sidebar";
export default function DashBoardLayout({children}:{children:React.ReactNode}){return <div className="dashboard-shell"><Sidebar/><main className="dashboard-main">{children}</main></div>}
