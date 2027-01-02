<?php
declare(strict_types=1);

require_once __DIR__ . '/razorpay-common.php';

saihira_require_method_same_origin('GET');

// Public catalog sync endpoint: returns only admin product overrides, deleted slugs, and live stock counts.
$payload = saihira_with_crm_store(function (array &$store, bool &$shouldSave): array {
    $shouldSave = false;
    return [
        'overrides' => isset($store['productOverrides']) && is_array($store['productOverrides']) ? $store['productOverrides'] : new stdClass(),
        'deletedSlugs' => isset($store['deletedProductSlugs']) && is_array($store['deletedProductSlugs']) ? array_values($store['deletedProductSlugs']) : [],
        'stockBySlug' => isset($store['stockBySlug']) && is_array($store['stockBySlug']) ? $store['stockBySlug'] : new stdClass(),
    ];
});

saihira_json_response(200, $payload);
