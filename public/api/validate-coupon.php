<?php
declare(strict_types=1);

require_once __DIR__ . '/razorpay-common.php';
require_once __DIR__ . '/catalog.php';

saihira_require_post_same_origin();

$body = saihira_read_json_body();
$rawCode = isset($body['code']) && is_string($body['code']) ? trim($body['code']) : '';
$items = isset($body['items']) && is_array($body['items']) ? $body['items'] : [];

if ($rawCode === '') {
    saihira_json_response(400, ['valid' => false, 'reason' => 'Please enter a coupon code.']);
}
if (count($items) < 1 || count($items) > 50) {
    saihira_json_response(400, ['valid' => false, 'reason' => 'Your cart is empty.']);
}

$result = saihira_with_crm_store(function (array &$store, bool &$shouldSave) use ($rawCode, $items): array {
    $shouldSave = false;
    $catalog = saihira_get_effective_catalog($store);
    $subtotal = 0;

    foreach ($items as $item) {
        if (!is_array($item)) {
            return ['valid' => false, 'reason' => 'Invalid cart item.'];
        }
        $slug = isset($item['slug']) && is_string($item['slug']) ? trim($item['slug']) : '';
        $qtyRaw = isset($item['qty']) ? $item['qty'] : null;
        if (!is_int($qtyRaw) || $qtyRaw < 1 || $qtyRaw > 99) {
            return ['valid' => false, 'reason' => 'Invalid item quantity.'];
        }
        if (!isset($catalog[$slug])) {
            return ['valid' => false, 'reason' => 'Product not found: ' . $slug];
        }
        $subtotal += (int) $catalog[$slug]['price'] * $qtyRaw;
    }

    $eval = saihira_evaluate_coupon($store, $rawCode, $subtotal);
    if (empty($eval['valid'])) {
        return $eval;
    }

    $discountedSubtotal = max(0, $subtotal - (int) $eval['discountAmount']);
    $shipping = ($discountedSubtotal === 0 || $discountedSubtotal >= SAIHIRA_SHIPPING_FREE_ABOVE) ? 0 : SAIHIRA_SHIPPING_FEE;
    $eval['subtotal'] = $subtotal;
    $eval['shipping'] = $shipping;
    $eval['totalINR'] = $discountedSubtotal + $shipping;
    return $eval;
});

saihira_json_response(200, $result);
