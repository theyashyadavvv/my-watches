import { useLocation } from 'react-router-dom';

const pageTitles = {
    '/admin': 'Overview',
    '/admin/watches': 'Manage Watches',
    '/admin/watches/add': 'Add New Watch',
    '/admin/stock': 'Stock Management',
    '/admin/orders': 'Orders',
    '/admin/customers': 'Customers'
};

export default function Header() {
    const location = useLocation();

    // Handle dynamic routes
    const getTitle = () => {
        if (location.pathname.startsWith('/admin/watches/edit/')) {
            return 'Edit Watch';
        }
        if (location.pathname.startsWith('/admin/orders/')) {
            return 'Order Details';
        }
        return pageTitles[location.pathname] || 'Dashboard';
    };

    return (
        <header className="header">
            <h1 className="header-title">{getTitle()}</h1>

            <div className="header-actions">
                <div className="header-user">
                    <div className="header-user-avatar">A</div>
                    <span className="header-user-name">Admin</span>
                </div>
            </div>
        </header>
    );
}
