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

$catalog = saihira_get_catalog();
$subtotal = 0;
$summaryParts = [];

foreach ($items as $item) {
    if (!is_array($item)) {
        saihira_json_response(400, ['error' => 'Invalid cart item.']);
    }
    $slug = isset($item['slug']) && is_string($item['slug']) ? trim($item['slug']) : '';
    $qtyRaw = isset($item['qty']) ? $item['qty'] : null;
    if (!is_int($qtyRaw) || $qtyRaw < 1 || $qtyRaw > 99) {
        saihira_json_response(400, ['error' => 'Invalid item quantity.']);
    }
    if (!isset($catalog[$slug])) {
        saihira_json_response(400, ['error' => 'Product not found in catalog: ' . $slug]);
    }
    $subtotal += (int) $catalog[$slug]['price'] * $qtyRaw;
    $summaryParts[] = $catalog[$slug]['name'] . ' × ' . $qtyRaw;
}

$shipping = ($subtotal === 0 || $subtotal >= SAIHIRA_SHIPPING_FREE_ABOVE) ? 0 : SAIHIRA_SHIPPING_FEE;
$totalINR = $subtotal + $shipping;
$amountPaise = $totalINR * 100;

if ($amountPaise < 100) {
    saihira_json_response(400, ['error' => 'Order amount must be at least ₹1 for online payment.']);
}

$credentials = saihira_get_razorpay_credentials();

$description = 'SAIHIRA Order #' . $orderId . ' — ' . implode(', ', $summaryParts);
if (strlen($description) > 195) {
    $description = function_exists('mb_substr')
        ? mb_substr($description, 0, 195, 'UTF-8')
        : substr($description, 0, 195);
}

$payload = [
    'amount' => $amountPaise,
    'currency' => 'INR',
    'accept_partial' => false,
    'reference_id' => $orderId,
    'description' => $description,
    'customer' => [
        'name' => $customerName,
        'email' => $customerEmail,
        'contact' => saihira_normalize_indian_phone($customerPhone),
    ],
    'notify' => [
        'sms' => false,
        'email' => false,
    ],
    'reminder_enable' => false,
    'notes' => [
        'order_id' => $orderId,
        'store' => 'SAIHIRA ASAL',
    ],
];

// Attach redirect callback only for HTTPS URLs on the same host (prevents open redirects)
$callbackUrl = isset($body['callbackUrl']) && is_string($body['callbackUrl']) ? trim($body['callbackUrl']) : '';
if ($callbackUrl !== '' && strncmp($callbackUrl, 'https://', 8) === 0) {
    $cbHost = parse_url($callbackUrl, PHP_URL_HOST);
    $requestHost = saihira_request_host();
    if (is_string($cbHost) && $requestHost !== '' && strtolower($cbHost) === $requestHost) {
        $payload['callback_url'] = $callbackUrl;
        $payload['callback_method'] = 'get';
    }
}

if (!function_exists('curl_init')) {
    saihira_json_response(500, ['error' => 'PHP cURL extension is required on the server for online Razorpay checkout.']);
}

$ch = curl_init('https://api.razorpay.com/v1/payment_links');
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
if (!is_array($result) || $httpStatus < 200 || $httpStatus >= 300 || empty($result['short_url']) || empty($result['id'])) {
    $reason = (is_array($result) && isset($result['error']['description']) && is_string($result['error']['description']))
        ? $result['error']['description']
        : 'Could not create Razorpay payment link.';
    saihira_json_response($httpStatus >= 400 && $httpStatus < 600 ? $httpStatus : 502, ['error' => $reason]);
}

// Persist pending order details server-side so callback verification works even across tabs
$itemsSummary = implode(', ', $summaryParts);
saihira_with_crm_store(function (array &$store, bool &$shouldSave) use ($orderId, $customerName, $customerEmail, $customerPhone, $address, $city, $itemsSummary, $totalINR, $result): void {
    if (!isset($store['pendingRazorpayOrders']) || !is_array($store['pendingRazorpayOrders'])) {
        $store['pendingRazorpayOrders'] = [];
    }
    $store['pendingRazorpayOrders'][$orderId] = [
        'id' => $orderId,
        'customer' => $customerName,
        'email' => $customerEmail,
        'phone' => $customerPhone,
        'address' => $address,
        'city' => $city,
        'items' => $itemsSummary,
        'total' => $totalINR,
        'paymentLinkId' => (string) $result['id'],
        'createdAt' => date('c'),
    ];
    // Cap stored pending drafts to latest 200
    if (count($store['pendingRazorpayOrders']) > 200) {
        $store['pendingRazorpayOrders'] = array_slice($store['pendingRazorpayOrders'], -200, null, true);
    }
    $shouldSave = true;
});

saihira_json_response(200, [
    'paymentLinkId' => (string) $result['id'],
    'redirectUrl' => (string) $result['short_url'],
    'amountINR' => $totalINR,
]);
