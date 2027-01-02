<?php
declare(strict_types=1);

require_once __DIR__ . '/razorpay-common.php';

saihira_require_post_same_origin();

$body = saihira_read_json_body();

$razorpayOrderId = isset($body['razorpayOrderId']) && is_string($body['razorpayOrderId']) ? trim($body['razorpayOrderId']) : '';
$razorpayPaymentId = isset($body['razorpayPaymentId']) && is_string($body['razorpayPaymentId']) ? trim($body['razorpayPaymentId']) : '';
$razorpaySignature = isset($body['razorpaySignature']) && is_string($body['razorpaySignature']) ? trim($body['razorpaySignature']) : '';

if ($razorpayOrderId === '' || $razorpayPaymentId === '' || $razorpaySignature === '') {
    saihira_json_response(400, [
        'verified' => false,
        'reason' => 'Missing Razorpay verification parameters.',
    ]);
}

if (strlen($razorpayOrderId) > 120 || strlen($razorpayPaymentId) > 120 || strlen($razorpaySignature) > 256) {
    saihira_json_response(400, [
        'verified' => false,
        'reason' => 'Invalid verification parameter length.',
    ]);
}

$credentials = saihira_get_razorpay_credentials();

$expectedSignature = hash_hmac('sha256', $razorpayOrderId . '|' . $razorpayPaymentId, $credentials['keySecret']);
if (!hash_equals(strtolower($expectedSignature), strtolower($razorpaySignature))) {
    saihira_json_response(200, [
        'verified' => false,
        'reason' => 'Payment signature verification failed.',
    ]);
}

$fallbackOrder = isset($body['order']) && is_array($body['order']) ? $body['order'] : [];

$saved = saihira_with_crm_store(function (array &$store, bool &$shouldSave) use ($razorpayOrderId, $razorpayPaymentId, $fallbackOrder): array {
    $pending = (isset($store['pendingRazorpayOrders'][$razorpayOrderId]) && is_array($store['pendingRazorpayOrders'][$razorpayOrderId]))
        ? $store['pendingRazorpayOrders'][$razorpayOrderId]
        : null;

    $resolvedId = $pending
        ? (string) $pending['id']
        : (isset($fallbackOrder['id']) && is_string($fallbackOrder['id']) && $fallbackOrder['id'] !== ''
            ? $fallbackOrder['id']
            : 'SH' . substr((string) round(microtime(true) * 1000), -6));

    $orderData = [
        'id' => $resolvedId,
        'customer' => $pending ? (string) $pending['customer'] : (string) ($fallbackOrder['customer'] ?? 'Patron Customer'),
        'email' => $pending ? (string) $pending['email'] : (string) ($fallbackOrder['email'] ?? ''),
        'phone' => $pending ? (string) $pending['phone'] : (string) ($fallbackOrder['phone'] ?? ''),
        'address' => $pending ? (string) $pending['address'] : (string) ($fallbackOrder['address'] ?? ''),
        'city' => $pending ? (string) $pending['city'] : (string) ($fallbackOrder['city'] ?? ''),
        'items' => $pending ? (string) $pending['items'] : (string) ($fallbackOrder['items'] ?? 'Online Razorpay Order'),
        'subtotal' => $pending ? (int) ($pending['subtotal'] ?? $pending['total']) : (int) ($fallbackOrder['total'] ?? 0),
        'discountApplied' => $pending ? (int) ($pending['discountApplied'] ?? 0) : 0,
        'couponCode' => $pending ? (string) ($pending['couponCode'] ?? '') : '',
        'lineItems' => ($pending && isset($pending['lineItems']) && is_array($pending['lineItems'])) ? $pending['lineItems'] : [],
        'total' => $pending ? (int) $pending['total'] : (int) ($fallbackOrder['total'] ?? 0),
        'status' => 'Confirmed',
        'source' => 'Store Checkout',
        'paymentMode' => 'Razorpay Online',
        'paymentStatus' => 'Paid',
        'gatewayRef' => $razorpayPaymentId,
        'note' => 'Razorpay Standard Checkout verified · Order: ' . $razorpayOrderId,
    ];

    $res = saihira_sync_order_records($store, $orderData, false);
    if ($pending && isset($store['pendingRazorpayOrders'][$razorpayOrderId])) {
        unset($store['pendingRazorpayOrders'][$razorpayOrderId]);
    }
    $shouldSave = true;
    return ['res' => $res, 'settings' => $store['settings']];
});

// Send emails AFTER releasing file lock so slow/failing mail() can never lose the saved order
$emailSent = false;
if (empty($saved['res']['duplicate'])) {
    $emailSent = saihira_dispatch_order_emails_after_save($saved['res']['order'], $saved['settings']);
}

saihira_json_response(200, [
    'verified' => true,
    'order' => $saved['res']['order'],
    'emailSent' => $emailSent,
]);
