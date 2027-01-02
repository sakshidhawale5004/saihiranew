<?php
declare(strict_types=1);

require_once __DIR__ . '/razorpay-common.php';

saihira_require_method_same_origin('GET');
saihira_require_admin_session();

// Automatically promote any paid Razorpay orders whose browser callback didn't finish
saihira_reconcile_pending_razorpay_orders(5);

$data = saihira_with_crm_store(function (array &$store, bool &$shouldSave): array {
    $shouldSave = false;
    return saihira_sanitize_public_crm($store);
});

saihira_json_response(200, $data);
