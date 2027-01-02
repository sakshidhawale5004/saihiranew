<?php
declare(strict_types=1);

require_once __DIR__ . '/razorpay-common.php';
require_once __DIR__ . '/catalog.php';

saihira_require_post_same_origin();

$body = saihira_read_json_body();

$orderId = isset($body['orderId']) && is_string($body['orderId']) ? trim($body['orderId']) : '';
if (!preg_match('/^[A-Za-z0-9_-]{3,40}$/', $orderId)) {
    saihira_json_response(400, ['error' => 'Invalid order ID.']);
}

$customer = isset($body['customer']) && is_array($body['customer']) ? $body['customer'] : [];
$customerName = isset($customer['name']) && is_string($customer['name']) ? trim($customer['name']) : '';
$customerEmail = isset($customer['email']) && is_string($customer['email']) ? trim($customer['email']) : '';
$customerPhone = isset($customer['phone']) && is_string($customer['phone']) ? trim($customer['phone']) : '';
$address = isset($body['address']) && is_string($body['address']) ? trim($body['address']) : '';
$city = isset($body['city']) && is_string($body['city']) ? trim($body['city']) : '';

if ($customerName === '' || strlen($customerName) > 120) {
    saihira_json_response(400, ['error' => 'Please enter a valid full name.']);
}
if (!filter_var($customerEmail, FILTER_VALIDATE_EMAIL) || strlen($customerEmail) > 160) {
    saihira_json_response(400, ['error' => 'Please enter a valid email address.']);
}
if (strlen($customerPhone) < 8 || strlen($customerPhone) > 20) {
    saihira_json_response(400, ['error' => 'Please enter a valid phone number.']);
}

$items = isset($body['items']) && is_array($body['items']) ? $body['items'] : [];
if (count($items) < 1 || count($items) > 50) {
    saihira_json_response(400, ['error' => 'Your cart is empty or contains too many items.']);
}
$rawCoupon = isset($body['couponCode']) && is_string($body['couponCode']) ? trim($body['couponCode']) : '';

// Load effective server catalog (includes admin overrides & live stock) and validate optional coupon
$pricing = saihira_with_crm_store(function (array &$store, bool &$shouldSave) use ($items, $rawCoupon): array {
    $shouldSave = false;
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

    return [
        'subtotal' => $subtotal,
        'discountApplied' => $discountApplied,
        'couponCode' => $couponCode,
        'shipping' => $shipping,
        'totalINR' => $totalINR,
        'summaryParts' => $summaryParts,
        'lineItems' => $lineItems,
    ];
});

if (isset($pricing['error'])) {
    saihira_json_response(400, ['error' => $pricing['error']]);
}

$subtotal = (int) $pricing['subtotal'];
$discountApplied = (int) $pricing['discountApplied'];
$couponCode = (string) $pricing['couponCode'];
$summaryParts = $pricing['summaryParts'];
$lineItems = $pricing['lineItems'];
$totalINR = (int) $pricing['totalINR'];
$amountPaise = $totalINR * 100;

if ($amountPaise < 100) {
    saihira_json_response(400, ['error' => 'Order amount must be at least ₹1 for online payment.']);
}

$credentials = saihira_get_razorpay_credentials();

$payload = [
    'amount' => $amountPaise,
    'currency' => 'INR',
    'receipt' => $orderId,
    'notes' => [
        'order_id' => $orderId,
        'customer_name' => $customerName,
        'store' => 'SAIHIRA ASAL',
    ],
];

if (!function_exists('curl_init')) {
    saihira_json_response(500, ['error' => 'PHP cURL extension is required on the server for online Razorpay checkout.']);
}

$ch = curl_init('https://api.razorpay.com/v1/orders');
if ($ch === false) {
    saihira_json_response(500, ['error' => 'Could not initialize payment request.']);
}

$encodedPayload = json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 20,
    CURLOPT_CONNECTTIMEOUT => 10,
    CURLOPT_SSL_VERIFYPEER => true,
    CURLOPT_SSL_VERIFYHOST => 2,
    CURLOPT_USERPWD => $credentials['keyId'] . ':' . $credentials['keySecret'],
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'Accept: application/json',
    ],
    CURLOPT_POSTFIELDS => $encodedPayload,
]);

$rawResponse = curl_exec($ch);
$curlError = curl_error($ch);
$httpStatus = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($rawResponse === false || $curlError !== '') {
    saihira_json_response(502, ['error' => 'Could not connect to Razorpay right now. Please try UPI QR or Cash on Delivery.']);
}

$result = json_decode($rawResponse, true);
if (!is_array($result) || $httpStatus < 200 || $httpStatus >= 300 || empty($result['id'])) {
    $reason = (is_array($result) && isset($result['error']['description']) && is_string($result['error']['description']))
        ? $result['error']['description']
        : 'Could not create Razorpay order.';
    saihira_json_response($httpStatus >= 400 && $httpStatus < 600 ? $httpStatus : 502, ['error' => $reason]);
}

$razorpayOrderId = (string) $result['id'];
$itemsSummary = implode(', ', $summaryParts);
$normalizedPhone = saihira_normalize_indian_phone($customerPhone);

saihira_with_crm_store(function (array &$store, bool &$shouldSave) use ($orderId, $razorpayOrderId, $customerName, $customerEmail, $normalizedPhone, $address, $city, $itemsSummary, $subtotal, $discountApplied, $couponCode, $lineItems, $totalINR): void {
    if (!isset($store['pendingRazorpayOrders']) || !is_array($store['pendingRazorpayOrders'])) {
        $store['pendingRazorpayOrders'] = [];
    }
    $store['pendingRazorpayOrders'][$razorpayOrderId] = [
        'id' => $orderId,
        'razorpayOrderId' => $razorpayOrderId,
        'customer' => $customerName,
        'email' => $customerEmail,
        'phone' => $normalizedPhone,
        'address' => $address,
        'city' => $city,
        'items' => $itemsSummary,
        'subtotal' => $subtotal,
        'discountApplied' => $discountApplied,
        'couponCode' => $couponCode,
        'lineItems' => $lineItems,
        'total' => $totalINR,
        'createdAt' => date('c'),
    ];
    if (count($store['pendingRazorpayOrders']) > 200) {
        $store['pendingRazorpayOrders'] = array_slice($store['pendingRazorpayOrders'], -200, null, true);
    }

    // Immediately record the order in CRM as Pending so it is visible even if the customer closes the modal early
    saihira_sync_order_records($store, [
        'id' => $orderId,
        'customer' => $customerName,
        'email' => $customerEmail,
        'phone' => $normalizedPhone,
        'address' => $address,
        'city' => $city,
        'items' => $itemsSummary,
        'subtotal' => $subtotal,
        'discountApplied' => $discountApplied,
        'couponCode' => $couponCode,
        'lineItems' => $lineItems,
        'total' => $totalINR,
        'status' => 'New Orders',
        'source' => 'Store Checkout',
        'paymentMode' => 'Razorpay Online',
        'paymentStatus' => 'Pending',
        'gatewayRef' => $razorpayOrderId,
        'note' => 'Awaiting Razorpay payment completion' . ($couponCode !== '' ? ' · Coupon: ' . $couponCode : '') . ' · Order: ' . $razorpayOrderId,
    ], false);

    $shouldSave = true;
});

// Return only the publishable Key ID required by Razorpay Checkout.js — never Key Secret.
saihira_json_response(200, [
    'orderId' => $orderId,
    'razorpayOrderId' => $razorpayOrderId,
    'keyId' => $credentials['keyId'],
    'amount' => $amountPaise,
    'amountINR' => $totalINR,
    'currency' => 'INR',
    'contact' => $normalizedPhone,
    'description' => 'Order #' . $orderId . ' — ' . (function_exists('mb_substr') ? mb_substr($itemsSummary, 0, 140, 'UTF-8') : substr($itemsSummary, 0, 140)),
]);
