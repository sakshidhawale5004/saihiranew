<?php
declare(strict_types=1);

require_once __DIR__ . '/razorpay-common.php';
require_once __DIR__ . '/catalog.php';

saihira_require_post_same_origin();

$body = saihira_read_json_body();

$orderId = isset($body['orderId']) && is_string($body['orderId']) ? trim($body['orderId']) : '';
if (!preg_match('/^[A-Za-z0-9_-]{3,40}$/', $orderId)) {
    $orderId = 'SH' . substr((string) round(microtime(true) * 1000), -6);
}

$customer = isset($body['customer']) && is_array($body['customer']) ? $body['customer'] : [];
$customerName = isset($customer['name']) && is_string($customer['name']) ? trim($customer['name']) : '';
$customerEmail = isset($customer['email']) && is_string($customer['email']) ? trim($customer['email']) : '';
$customerPhone = isset($customer['phone']) && is_string($customer['phone']) ? trim($customer['phone']) : '';
$address = isset($body['address']) && is_string($body['address']) ? trim($body['address']) : '';
$city = isset($body['city']) && is_string($body['city']) ? trim($body['city']) : '';
$paymentMethod = isset($body['paymentMethod']) && is_string($body['paymentMethod']) ? trim($body['paymentMethod']) : 'cod';
$upiRef = isset($body['upiRef']) && is_string($body['upiRef']) ? trim($body['upiRef']) : '';

if ($customerName === '' || strlen($customerName) > 120) {
    saihira_json_response(400, ['error' => 'Please enter a valid full name.']);
}
if (!filter_var($customerEmail, FILTER_VALIDATE_EMAIL) || strlen($customerEmail) > 160) {
    saihira_json_response(400, ['error' => 'Please enter a valid email address.']);
}
if (strlen($customerPhone) < 8 || strlen($customerPhone) > 20) {
    saihira_json_response(400, ['error' => 'Please enter a valid phone number.']);
}
if ($paymentMethod !== 'upi-qr' && $paymentMethod !== 'cod') {
    saihira_json_response(400, ['error' => 'Unsupported payment method.']);
}

$items = isset($body['items']) && is_array($body['items']) ? $body['items'] : [];
if (count($items) < 1 || count($items) > 50) {
    saihira_json_response(400, ['error' => 'Your cart is empty or contains too many items.']);
}
$rawCoupon = isset($body['couponCode']) && is_string($body['couponCode']) ? trim($body['couponCode']) : '';

$paymentMode = $paymentMethod === 'upi-qr' ? 'UPI Direct' : 'Cash on Delivery';

$saved = saihira_with_crm_store(function (array &$store, bool &$shouldSave) use ($orderId, $customerName, $customerEmail, $customerPhone, $address, $city, $items, $rawCoupon, $paymentMethod, $paymentMode, $upiRef): array {
    $catalog = saihira_get_effective_catalog($store);
    $subtotal = 0;
    $summaryParts = [];
    $lineItems = [];

    foreach ($items as $item) {
        if (!is_array($item)) {
            return ['error' => 'Invalid cart item.'];
        }
        $slug = isset($item['slug']) && is_string($item['slug']) ? trim($item['slug']) : '';
        $qtyRaw = isset($item['qty']) ? $item['qty'] : null;
        if (!is_int($qtyRaw) || $qtyRaw < 1 || $qtyRaw > 99) {
            return ['error' => 'Invalid item quantity.'];
        }
        if (!isset($catalog[$slug])) {
            return ['error' => 'Product not found in catalog: ' . $slug];
        }
        $subtotal += (int) $catalog[$slug]['price'] * $qtyRaw;
        $summaryParts[] = $catalog[$slug]['name'] . ' × ' . $qtyRaw;
        $lineItems[] = ['slug' => $slug, 'name' => $catalog[$slug]['name'], 'qty' => $qtyRaw];
    }

    $couponCode = '';
    $discountApplied = 0;
    if ($rawCoupon !== '') {
        $eval = saihira_evaluate_coupon($store, $rawCoupon, $subtotal);
        if (empty($eval['valid'])) {
            return ['error' => (string) ($eval['reason'] ?? 'Invalid coupon code.')];
        }
        $couponCode = (string) $eval['code'];
        $discountApplied = (int) $eval['discountAmount'];
    }

    $discountedSubtotal = max(0, $subtotal - $discountApplied);
    $shipping = ($discountedSubtotal === 0 || $discountedSubtotal >= SAIHIRA_SHIPPING_FREE_ABOVE) ? 0 : SAIHIRA_SHIPPING_FEE;
    $totalINR = $discountedSubtotal + $shipping;

    $note = $paymentMethod === 'upi-qr'
        ? ('Razorpay UPI QR · ' . ($upiRef !== '' ? 'UTR: ' . $upiRef : 'Payment verification pending'))
        : 'Cash on Delivery · Fresh batch dispatch';
    if ($couponCode !== '') {
        $note .= ' · Coupon: ' . $couponCode . ' (-₹' . $discountApplied . ')';
    }

    $orderData = [
        'id' => $orderId,
        'customer' => $customerName,
        'email' => $customerEmail,
        'phone' => $customerPhone,
        'address' => $address,
        'city' => $city,
        'items' => implode(', ', $summaryParts),
        'subtotal' => $subtotal,
        'discountApplied' => $discountApplied,
        'couponCode' => $couponCode,
        'lineItems' => $lineItems,
        'total' => $totalINR,
        'status' => 'Processing',
        'source' => 'Store Checkout',
        'paymentMode' => $paymentMode,
        'paymentStatus' => 'Pending',
        'gatewayRef' => ($paymentMethod === 'upi-qr' && $upiRef !== '') ? substr($upiRef, 0, 120) : '',
        'note' => $note,
    ];

    $res = saihira_sync_order_records($store, $orderData, false);
    $shouldSave = true;
    return ['res' => $res, 'settings' => $store['settings']];
});

if (isset($saved['error'])) {
    saihira_json_response(400, ['error' => $saved['error']]);
}

// Send emails AFTER releasing file lock so slow/failing mail() can never lose the saved order
$emailSent = false;
if (empty($saved['res']['duplicate'])) {
    $emailSent = saihira_dispatch_order_emails_after_save($saved['res']['order'], $saved['settings']);
}

saihira_json_response(200, [
    'order' => $saved['res']['order'],
    'emailSent' => $emailSent,
]);
