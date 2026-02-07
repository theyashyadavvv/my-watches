export default function StatusBadge({ status }) {
    const getStatusClass = (status) => {
        const statusMap = {
            'Order Placed': 'order-placed',
            'Admin Review': 'admin-review',
            'Confirmed': 'confirmed',
            'Packed': 'packed',
            'Dispatched': 'dispatched',
            'Delivered': 'delivered',
            'Cancelled': 'cancelled'
        };
        return statusMap[status] || 'order-placed';
    };

    return (
        <span className={`status-badge ${getStatusClass(status)}`}>
            {status}
        </span>
    );
}
