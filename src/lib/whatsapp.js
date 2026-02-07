/**
 * WhatsApp integration utilities
 */

const WHATSAPP_PHONE = '919082488490';

/**
 * Generate WhatsApp order link with pre-filled message
 */
export const generateWhatsAppLink = (watch, quantity = 1) => {
    const price = watch.discount_price || watch.price;
    const message = encodeURIComponent(
        `Hello, I want to order the following watch:

Brand: ${watch.brand}
Model: ${watch.model_name}
Copy Type: ${watch.copy_type || 'N/A'}
Price: ₹${price}
Quantity: ${quantity}

Please confirm availability.`
    );

    return `https://wa.me/${WHATSAPP_PHONE}?text=${message}`;
};

/**
 * Open WhatsApp with order message
 */
export const openWhatsAppOrder = (watch, quantity = 1) => {
    const link = generateWhatsAppLink(watch, quantity);
    window.open(link, '_blank');
};

/**
 * Format phone number for display
 */
export const formatPhoneNumber = (phone) => {
    if (!phone) return '';
    // Remove country code if present
    const cleaned = phone.replace(/^\+?91/, '');
    // Format as XXX-XXX-XXXX
    return cleaned.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3');
};
