import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import Chatbot from '../Chatbot';
import NotificationManager from '../NotificationManager';

export default function DashboardLayout() {
    return (
        <div className="app-layout">
            <Sidebar />
            <div className="main-content">
                <Topbar />
                <div className="page-inner">
                    <Outlet />
                </div>
            </div>
            <Chatbot />
            <NotificationManager />
        </div>
    );
}
