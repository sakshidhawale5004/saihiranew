<?php
declare(strict_types=1);

require_once __DIR__ . '/razorpay-common.php';

saihira_require_post_same_origin();

$body = saihira_read_json_body();

$paymentId = isset($body['paymentId']) && is_string($body['paymentId']) ? trim($body['paymentId']) : '';
$paymentLinkId = isset($body['paymentLinkId']) && is_string($body['paymentLinkId']) ? trim($body['paymentLinkId']) : '';
$referenceId = isset($body['referenceId']) && is_string($body['referenceId']) ? trim($body['referenceId']) : '';
$status = isset($body['status']) && is_string($body['status']) ? trim($body['status']) : '';
$signature = isset($body['signature']) && is_string($body['signature']) ? trim($body['signature']) : '';

if ($paymentId === '' || $paymentLinkId === '' || $status === '' || $signature === '') {
    saihira_json_response(400, [
        'verified' => false,
        'reason' => 'Missing Razorpay verification parameters.',
    ]);
}

if (strlen($paymentId) > 120 || strlen($paymentLinkId) > 120 || strlen($referenceId) > 120 || strlen($status) > 40 || strlen($signature) > 256) {
    saihira_json_response(400, [
        'verified' => false,
        'reason' => 'Invalid verification parameter length.',
    ]);
}

if (strtolower($status) !== 'paid') {
    saihira_json_response(200, [
        'verified' => false,
        'reason' => 'Payment status is "' . $status . '".',
    ]);
}

$credentials = saihira_get_razorpay_credentials();

$message = $paymentLinkId . '|' . $referenceId . '|' . $status . '|' . $paymentId;
$expectedSignature = hash_hmac('sha256', $message, $credentials['keySecret']);

if (!hash_equals(strtolower($expectedSignature), strtolower($signature))) {
    saihira_json_response(200, [
        'verified' => false,
        'reason' => 'Payment signature verification failed.',
    ]);
}

$fallbackOrder = isset($body['order']) && is_array($body['order']) ? $body['order'] : [];

$saved = saihira_with_crm_store(function (array &$store, bool &$shouldSave) use ($referenceId, $paymentId, $paymentLinkId, $fallbackOrder): array {
    $pending = ($referenceId !== '' && isset($store['pendingRazorpayOrders'][$referenceId]) && is_array($store['pendingRazorpayOrders'][$referenceId]))
        ? $store['pendingRazorpayOrders'][$referenceId]
        : null;

    $resolvedId = $pending ? (string) $pending['id'] : ($referenceId !== '' ? $referenceId : 'SH' . substr((string) round(microtime(true) * 1000), -6));
    $orderData = [
        'id' => $resolvedId,
        'customer' => $pending ? (string) $pending['customer'] : (string) ($fallbackOrder['customer'] ?? 'Patron Customer'),
        'email' => $pending ? (string) $pending['email'] : (string) ($fallbackOrder['email'] ?? ''),
        'phone' => $pending ? (string) $pending['phone'] : (string) ($fallbackOrder['phone'] ?? ''),
        'address' => $pending ? (string) $pending['address'] : (string) ($fallbackOrder['address'] ?? ''),
        'city' => $pending ? (string) $pending['city'] : (string) ($fallbackOrder['city'] ?? ''),
        'items' => $pending ? (string) $pending['items'] : (string) ($fallbackOrder['items'] ?? 'Online Razorpay Order'),
        'total' => $pending ? (int) $pending['total'] : (int) ($fallbackOrder['total'] ?? 0),
        'status' => 'Confirmed',
        'source' => 'Store Checkout',
        'paymentMode' => 'Razorpay Online',
        'paymentStatus' => 'Paid',
        'gatewayRef' => $paymentId,
        'note' => 'Razorpay Payment Link verified · Link: ' . $paymentLinkId,
    ];

    $res = saihira_sync_order_records($store, $orderData, false);
    if ($pending && isset($store['pendingRazorpayOrders'][$referenceId])) {
        unset($store['pendingRazorpayOrders'][$referenceId]);
    }
    $shouldSave = true;
    return ['res' => $res, 'settings' => $store['settings']];
});

$emailSent = false;
if (empty($saved['res']['duplicate'])) {
    $emailSent = saihira_dispatch_order_emails_after_save($saved['res']['order'], $saved['settings']);
}

saihira_json_response(200, [
    'verified' => true,
    'order' => $saved['res']['order'],
    'emailSent' => $emailSent,
]);
