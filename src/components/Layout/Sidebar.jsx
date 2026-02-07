import { NavLink, Link } from 'react-router-dom';

const navItems = [
    {
        section: 'Dashboard',
        items: [
            { path: '/admin', label: 'Overview', icon: '📊' }
        ]
    },
    {
        section: 'Inventory',
        items: [
            { path: '/admin/watches', label: 'Manage Watches', icon: '⌚' },
            { path: '/admin/watches/add', label: 'Add Watch', icon: '➕' },
            { path: '/admin/stock', label: 'Stock', icon: '📦' }
        ]
    },
    {
        section: 'Sales',
        items: [
            { path: '/admin/orders', label: 'Orders', icon: '🛒' },
            { path: '/admin/customers', label: 'Customers', icon: '👥' }
        ]
    }
];

export default function Sidebar() {
    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <div className="sidebar-logo-icon">⌚</div>
                    <span className="sidebar-logo-text">WatchAdmin</span>
                </div>
            </div>

            <nav className="sidebar-nav">
                {navItems.map((section) => (
                    <div key={section.section} className="nav-section">
                        <div className="nav-section-title">{section.section}</div>
                        {section.items.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.path === '/admin'}
                                className={({ isActive }) =>
                                    `nav-item ${isActive ? 'active' : ''}`
                                }
                            >
                                <span className="nav-item-icon">{item.icon}</span>
                                {item.label}
                            </NavLink>
                        ))}
                    </div>
                ))}
            </nav>

            <div style={{ padding: '16px 12px', borderTop: '1px solid var(--border)', marginTop: 'auto' }}>
                <Link to="/" className="nav-item" style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}>
                    <span className="nav-item-icon">🌐</span>
                    View Store
                </Link>
            </div>
        </aside>
    );
}
