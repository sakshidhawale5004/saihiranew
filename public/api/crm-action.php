<?php
declare(strict_types=1);

require_once __DIR__ . '/razorpay-common.php';

saihira_require_post_same_origin();
saihira_require_admin_session();

$body = saihira_read_json_body();
$action = isset($body['action']) && is_string($body['action']) ? trim($body['action']) : '';

if ($action === '') {
    saihira_json_response(400, ['error' => 'Missing CRM action.']);
}

$response = saihira_with_crm_store(function (array &$store, bool &$shouldSave) use ($action, $body): array {
    $shouldSave = true;

    switch ($action) {
        case 'update_order_status': {
            $id = (string) ($body['id'] ?? '');
            $status = (string) ($body['status'] ?? '');
            $isDelivered = ($status === 'Delivered');
            foreach ($store['orders'] as $i => $o) {
                if (($o['id'] ?? '') === $id) {
                    $prevStatus = (string) ($o['status'] ?? '');
                    $store['orders'][$i]['status'] = $status;
                    // Restore live stock when cancelling a non-cancelled order
                    if ($status === 'Cancelled' && $prevStatus !== 'Cancelled' && isset($o['lineItems']) && is_array($o['lineItems'])) {
                        if (!isset($store['stockBySlug']) || !is_array($store['stockBySlug'])) {
                            $store['stockBySlug'] = [];
                        }
                        foreach ($o['lineItems'] as $li) {
                            if (!is_array($li)) {
                                continue;
                            }
                            $liSlug = (string) ($li['slug'] ?? '');
                            $liQty = max(1, (int) ($li['qty'] ?? 1));
                            $liName = (string) ($li['name'] ?? $liSlug);
                            if ($liSlug === '') {
                                continue;
                            }
                            $curStock = isset($store['stockBySlug'][$liSlug]) ? (int) $store['stockBySlug'][$liSlug] : 40;
                            $nextStock = $curStock + $liQty;
                            $store['stockBySlug'][$liSlug] = $nextStock;
                            array_unshift($store['stockLogs'], [
                                'id' => 'MOV-' . substr((string) round(microtime(true) * 1000), -6) . '-' . substr(md5($liSlug), 0, 3),
                                'timestamp' => date('d/m/Y, h:i A'),
                                'productName' => $liName,
                                'productSlug' => $liSlug,
                                'movementType' => 'Order Cancelled',
                                'delta' => $liQty,
                                'resultingStock' => $nextStock,
                            ]);
                        }
                        $store['stockLogs'] = array_slice($store['stockLogs'], 0, 150);
                    }
                    if ($isDelivered) {
                        $store['orders'][$i]['podVerified'] = true;
                        if (($o['paymentMode'] ?? '') === 'Cash on Delivery') {
                            $store['orders'][$i]['paymentStatus'] = 'Paid';
                        }
                    }
                    break;
                }
            }
            foreach ($store['shipments'] as $i => $s) {
                if (($s['orderId'] ?? '') === $id) {
                    if ($status === 'Delivered') {
                        $store['shipments'][$i]['status'] = 'Delivered';
                        $store['shipments'][$i]['podVerified'] = true;
                    } elseif ($status === 'Dispatched') {
                        $store['shipments'][$i]['status'] = 'Dispatched';
                    } elseif ($status === 'Out for Delivery') {
                        $store['shipments'][$i]['status'] = 'Out for Delivery';
                    } else {
                        $store['shipments'][$i]['status'] = 'In-Transit';
                    }
                    break;
                }
            }
            return ['ok' => true];
        }

        case 'update_payment_status': {
            $orderId = (string) ($body['orderId'] ?? '');
            $payStatus = (string) ($body['status'] ?? 'Settled');
            $orderPayStatus = $payStatus === 'Settled' ? 'Paid' : ($payStatus === 'Refunded' ? 'Refunded' : ($payStatus === 'Failed' ? 'Failed' : 'Pending'));
            foreach ($store['payments'] as $i => $p) {
                if (($p['orderId'] ?? '') === $orderId) {
                    $store['payments'][$i]['status'] = $payStatus;
                    break;
                }
            }
            foreach ($store['orders'] as $i => $o) {
                if (($o['id'] ?? '') === $orderId) {
                    $store['orders'][$i]['paymentStatus'] = $orderPayStatus;
                    if ($orderPayStatus === 'Paid' && (($o['status'] ?? '') === 'Processing' || ($o['status'] ?? '') === 'Pending')) {
                        $store['orders'][$i]['status'] = 'Confirmed';
                    }
                    break;
                }
            }
            return ['ok' => true];
        }

        case 'delete_order': {
            $id = (string) ($body['id'] ?? '');
            $store['orders'] = array_values(array_filter($store['orders'], function ($o) use ($id) {
                return ($o['id'] ?? '') !== $id;
            }));
            return ['ok' => true];
        }

        case 'clear_orders': {
            $store['orders'] = [];
            return ['ok' => true];
        }

        case 'update_inquiry_status': {
            $id = (string) ($body['id'] ?? '');
            $status = (string) ($body['status'] ?? 'Contacted');
            foreach ($store['inquiries'] as $i => $inq) {
                if (($inq['id'] ?? '') === $id) {
                    $store['inquiries'][$i]['status'] = $status;
                    break;
                }
            }
            return ['ok' => true];
        }

        case 'delete_inquiry': {
            $id = (string) ($body['id'] ?? '');
            $store['inquiries'] = array_values(array_filter($store['inquiries'], function ($inq) use ($id) {
                return ($inq['id'] ?? '') !== $id;
            }));
            return ['ok' => true];
        }

        case 'update_shipment_status': {
            $orderId = (string) ($body['orderId'] ?? '');
            $status = (string) ($body['status'] ?? 'In-Transit');
            foreach ($store['shipments'] as $i => $s) {
                if (($s['orderId'] ?? '') === $orderId) {
                    $store['shipments'][$i]['status'] = $status;
                    $store['shipments'][$i]['podVerified'] = ($status === 'Delivered');
                    break;
                }
            }
            return ['ok' => true];
        }

        case 'add_return': {
            $req = isset($body['returnRequest']) && is_array($body['returnRequest']) ? $body['returnRequest'] : [];
            array_unshift($store['returns'], $req);
            return ['ok' => true];
        }

        case 'update_return_status': {
            $id = (string) ($body['id'] ?? '');
            $status = (string) ($body['status'] ?? 'Approved');
            foreach ($store['returns'] as $i => $r) {
                if (($r['id'] ?? '') === $id) {
                    $store['returns'][$i]['status'] = $status;
                    break;
                }
            }
            return ['ok' => true];
        }

        case 'add_coupon': {
            $coupon = isset($body['coupon']) && is_array($body['coupon']) ? $body['coupon'] : [];
            $codeUpper = strtoupper((string) ($coupon['code'] ?? ''));
            $store['coupons'] = array_values(array_filter($store['coupons'], function ($c) use ($codeUpper) {
                return strtoupper((string) ($c['code'] ?? '')) !== $codeUpper;
            }));
            array_unshift($store['coupons'], $coupon);
            return ['ok' => true];
        }

        case 'toggle_coupon': {
            $code = (string) ($body['code'] ?? '');
            foreach ($store['coupons'] as $i => $c) {
                if (($c['code'] ?? '') === $code) {
                    $store['coupons'][$i]['isActive'] = empty($c['isActive']);
                    break;
                }
            }
            return ['ok' => true];
        }

        case 'delete_coupon': {
            $code = (string) ($body['code'] ?? '');
            $store['coupons'] = array_values(array_filter($store['coupons'], function ($c) use ($code) {
                return ($c['code'] ?? '') !== $code;
            }));
            return ['ok' => true];
        }

        case 'add_ticket': {
            $ticket = isset($body['ticket']) && is_array($body['ticket']) ? $body['ticket'] : [];
            array_unshift($store['tickets'], $ticket);
            return ['ok' => true];
        }

        case 'update_ticket_status': {
            $id = (string) ($body['id'] ?? '');
            $status = (string) ($body['status'] ?? 'Resolved');
            foreach ($store['tickets'] as $i => $t) {
                if (($t['id'] ?? '') === $id) {
                    $store['tickets'][$i]['status'] = $status;
                    break;
                }
            }
            return ['ok' => true];
        }

        case 'delete_ticket': {
            $id = (string) ($body['id'] ?? '');
            $store['tickets'] = array_values(array_filter($store['tickets'], function ($t) use ($id) {
                return ($t['id'] ?? '') !== $id;
            }));
            return ['ok' => true];
        }

        case 'update_review_status': {
            $id = (string) ($body['id'] ?? '');
            $status = (string) ($body['status'] ?? 'Approved');
            foreach ($store['reviews'] as $i => $rev) {
                if (($rev['id'] ?? '') === $id) {
                    $store['reviews'][$i]['status'] = $status;
                    break;
                }
            }
            return ['ok' => true];
        }

        case 'add_stock_movement': {
            $item = isset($body['movement']) && is_array($body['movement']) ? $body['movement'] : [];
            array_unshift($store['stockLogs'], $item);
            $store['stockLogs'] = array_slice($store['stockLogs'], 0, 150);
            return ['ok' => true];
        }

        case 'upsert_product': {
            $product = isset($body['product']) && is_array($body['product']) ? $body['product'] : [];
            $slug = isset($product['slug']) && is_string($product['slug']) ? trim($product['slug']) : '';
            if ($slug === '') {
                $shouldSave = false;
                return ['ok' => false, 'error' => 'Product slug is required.'];
            }
            if (!isset($store['productOverrides']) || !is_array($store['productOverrides'])) {
                $store['productOverrides'] = [];
            }
            $store['productOverrides'][$slug] = $product;
            if (isset($product['stock']) && is_numeric($product['stock'])) {
                if (!isset($store['stockBySlug']) || !is_array($store['stockBySlug'])) {
                    $store['stockBySlug'] = [];
                }
                $store['stockBySlug'][$slug] = max(0, (int) round((float) $product['stock']));
            }
            if (isset($store['deletedProductSlugs']) && is_array($store['deletedProductSlugs'])) {
                $store['deletedProductSlugs'] = array_values(array_filter($store['deletedProductSlugs'], function ($s) use ($slug) {
                    return (string) $s !== $slug;
                }));
            }
            return ['ok' => true];
        }

        case 'delete_product': {
            $slug = isset($body['slug']) && is_string($body['slug']) ? trim($body['slug']) : '';
            if ($slug === '') {
                $shouldSave = false;
                return ['ok' => false, 'error' => 'Product slug is required.'];
            }
            if (isset($store['productOverrides'][$slug])) {
                unset($store['productOverrides'][$slug]);
            }
            if (!isset($store['deletedProductSlugs']) || !is_array($store['deletedProductSlugs'])) {
                $store['deletedProductSlugs'] = [];
            }
            if (!in_array($slug, $store['deletedProductSlugs'], true)) {
                $store['deletedProductSlugs'][] = $slug;
            }
            return ['ok' => true];
        }

        case 'reset_products': {
            $store['productOverrides'] = [];
            $store['deletedProductSlugs'] = [];
            $store['stockBySlug'] = [];
            return ['ok' => true];
        }

        case 'clear_email_logs': {
            $store['emailLogs'] = [];
            return ['ok' => true];
        }

        case 'save_settings': {
            $settings = isset($body['settings']) && is_array($body['settings']) ? $body['settings'] : [];
            unset($settings['razorpayKeySecret'], $settings['smtpPass']);
            $store['settings'] = array_merge($store['settings'], $settings);
            return ['ok' => true];
        }

        case 'send_test_email': {
            $cfg = saihira_load_config();
            $to = isset($body['to']) && is_string($body['to']) && filter_var(trim($body['to']), FILTER_VALIDATE_EMAIL)
                ? trim($body['to'])
                : ((isset($store['settings']['notificationEmail']) && filter_var((string) $store['settings']['notificationEmail'], FILTER_VALIDATE_EMAIL))
                    ? (string) $store['settings']['notificationEmail']
                    : $cfg['ORDER_EMAIL_TO']);
            $subject = '[SAIHIRA CRM] Test Order Email — ' . date('d M Y, h:i A');
            $html = '<!doctype html><html><body style="font-family:Arial,sans-serif;padding:24px;background:#faf6f0;">'
                . '<div style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #e7ded5;border-radius:12px;padding:24px;">'
                . '<h2 style="margin:0 0 8px;color:#24150d;">Email Delivery Working!</h2>'
                . '<p style="margin:0;color:#5c3620;font-size:14px;">This test email confirms your Hostinger PHP mail setup for SAIHIRA order notifications is working properly.</p>'
                . '</div></body></html>';
            $sent = saihira_send_html_email($to, $subject, $html);
            saihira_append_email_log($store, $to, $subject, 'Admin Test Email', $sent);
            return ['ok' => $sent, 'recipient' => $to, 'error' => $sent ? '' : 'Hostinger PHP mail() returned false. Verify your domain email setup in hPanel.'];
        }

        case 'restore_backup': {
            $backup = isset($body['backup']) && is_array($body['backup']) ? $body['backup'] : [];
            $allowed = ['orders', 'customers', 'inquiries', 'payments', 'shipments', 'stockLogs', 'returns', 'coupons', 'tickets', 'reviews'];
            foreach ($allowed as $key) {
                if (isset($backup[$key]) && is_array($backup[$key])) {
                    $store[$key] = $backup[$key];
                }
            }
            if (isset($backup['stockLog']) && is_array($backup['stockLog'])) {
                $store['stockLogs'] = $backup['stockLog'];
            }
            if (isset($backup['settings']) && is_array($backup['settings'])) {
                unset($backup['settings']['razorpayKeySecret'], $backup['settings']['smtpPass']);
                $store['settings'] = array_merge($store['settings'], $backup['settings']);
            }
            return ['ok' => true];
        }

        default: {
            $shouldSave = false;
            return ['ok' => false, 'error' => 'Unknown CRM action.'];
        }
    }
});

if (empty($response['ok']) && isset($response['error'])) {
    saihira_json_response(400, $response);
}

saihira_json_response(200, $response);
