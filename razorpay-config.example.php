<?php
/**
 * Copy this file to Hostinger OUTSIDE public_html/ and rename it to:
 *   razorpay-config.php
 *
 * Exact recommended path on Hostinger:
 *   /home/<your-account>/domains/<your-domain>/razorpay-config.php
 *   (one folder ABOVE public_html/ — never inside public_html/)
 *
 * Also supported fallback path:
 *   /home/<your-account>/razorpay-config.php
 *
 * NEVER commit real keys/passwords to git or place this file inside public_html/.
 */
return [
    // Live Razorpay API credentials (server-side only)
    'RAZORPAY_KEY_ID' => '',
    'RAZORPAY_KEY_SECRET' => '',

    // Order & inquiry notification emails
    'ORDER_EMAIL_TO' => 'ru@saihira.in',
    'ORDER_EMAIL_FROM' => 'orders@saihira.in',

    // Admin CRM login credentials (set a strong password!)
    // Tip: you can set either ADMIN_PASSWORD (plain) or ADMIN_PASSWORD_HASH (bcrypt from password_hash()).
    'ADMIN_USERNAME' => 'admin',
    'ADMIN_PASSWORD' => '',
    'ADMIN_PASSWORD_HASH' => '',
];
