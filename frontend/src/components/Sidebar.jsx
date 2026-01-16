import React from 'react';
import { NavLink } from 'react-router-dom';
import { FaUserMd, FaNetworkWired, FaProcedures, FaCogs, FaProjectDiagram } from 'react-icons/fa';
import './Sidebar.css';

const Sidebar = () => {
    return (
        <aside className="sidebar glass-panel">
            <div className="sidebar-header">
                <div className="logo-icon">
                    <FaProjectDiagram />
                </div>
                <div className="logo-text">
                    <h2>CausalSepsis</h2>
                    <span className="badge">v3.0 Beta</span>
                </div>
            </div>

            <nav className="sidebar-nav">
                <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                    <FaProcedures className="nav-icon" />
                    <span>Patient Cohort</span>
                </NavLink>

                <div className="nav-divider">ANALYTICS</div>

                <NavLink to="/patient/dummy" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                    <FaUserMd className="nav-icon" />
                    <span>Patient Detail (Demo)</span>
                </NavLink>

                <NavLink to="/causal-models" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                    <FaNetworkWired className="nav-icon" />
                    <span>Model Explainer</span>
                </NavLink>

                <div className="nav-divider">SYSTEM</div>

                <NavLink to="/settings" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                    <FaCogs className="nav-icon" />
                    <span>Configuration</span>
                </NavLink>
            </nav>

            <div className="sidebar-footer">
                <div className="status-indicator online"></div>
                <span>System Operational</span>
            </div>
        </aside>
    );
};

export default Sidebar;
