<?php
declare(strict_types=1);

// Prevent PHP warnings/notices from corrupting JSON responses
@ini_set('display_errors', '0');

if (isset($_SERVER['SCRIPT_FILENAME']) && realpath($_SERVER['SCRIPT_FILENAME']) === __FILE__) {
    http_response_code(403);
    exit('Forbidden');
}

function saihira_json_response(int $status, array $payload): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, no-cache, must-revalidate');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function saihira_is_https(): bool
{
    if (!empty($_SERVER['HTTPS']) && strtolower((string) $_SERVER['HTTPS']) !== 'off') {
        return true;
    }
    if (isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && strtolower((string) $_SERVER['HTTP_X_FORWARDED_PROTO']) === 'https') {
        return true;
    }
    return isset($_SERVER['SERVER_PORT']) && (int) $_SERVER['SERVER_PORT'] === 443;
}

function saihira_request_host(): string
{
    $rawHost = isset($_SERVER['HTTP_HOST']) ? (string) $_SERVER['HTTP_HOST'] : '';
    $host = strtolower(trim($rawHost));
    if ($host !== '' && $host[0] !== '[') {
        $colonPos = strpos($host, ':');
        if ($colonPos !== false) {
            $host = substr($host, 0, $colonPos);
        }
    }
    return $host;
}

function saihira_require_method_same_origin(string $expectedMethod): void
{
    $method = isset($_SERVER['REQUEST_METHOD']) ? strtoupper((string) $_SERVER['REQUEST_METHOD']) : '';
    if ($method === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
    if ($method !== strtoupper($expectedMethod)) {
        saihira_json_response(405, ['error' => 'Method not allowed.']);
    }

    if ($method !== 'GET' && isset($_SERVER['HTTP_ORIGIN']) && $_SERVER['HTTP_ORIGIN'] !== '') {
        $originHost = parse_url((string) $_SERVER['HTTP_ORIGIN'], PHP_URL_HOST);
        $requestHost = saihira_request_host();
        if (!is_string($originHost) || $requestHost === '' || strtolower($originHost) !== $requestHost) {
            saihira_json_response(403, ['error' => 'Forbidden cross-origin request.']);
        }
    }
}

function saihira_require_post_same_origin(): void
{
    saihira_require_method_same_origin('POST');
}

function saihira_read_json_body(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        saihira_json_response(400, ['error' => 'Request body is empty.']);
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        saihira_json_response(400, ['error' => 'Invalid JSON request body.']);
    }
    return $decoded;
}

function saihira_read_env_value(string $name): string
{
    $val = getenv($name);
    if (is_string($val) && trim($val) !== '') {
        return trim($val);
    }
    if (isset($_ENV[$name]) && is_string($_ENV[$name]) && trim($_ENV[$name]) !== '') {
        return trim($_ENV[$name]);
    }
    if (isset($_SERVER[$name]) && is_string($_SERVER[$name]) && trim($_SERVER[$name]) !== '') {
        return trim($_SERVER[$name]);
    }
    return '';
}

/**
 * Loads config strictly from server environment variables or razorpay-config.php
 * located OUTSIDE public_html/ (never inside public_html/).
 */
function saihira_load_config(): array
{
    $config = [
        'RAZORPAY_KEY_ID' => saihira_read_env_value('RAZORPAY_KEY_ID'),
        'RAZORPAY_KEY_SECRET' => saihira_read_env_value('RAZORPAY_KEY_SECRET'),
        'ORDER_EMAIL_TO' => saihira_read_env_value('ORDER_EMAIL_TO'),
        'ORDER_EMAIL_FROM' => saihira_read_env_value('ORDER_EMAIL_FROM'),
        'ADMIN_USERNAME' => saihira_read_env_value('ADMIN_USERNAME'),
        'ADMIN_PASSWORD' => saihira_read_env_value('ADMIN_PASSWORD'),
        'ADMIN_PASSWORD_HASH' => saihira_read_env_value('ADMIN_PASSWORD_HASH'),
    ];

    foreach (saihira_config_candidates() as $item) {
        $path = $item['path'];
        if (@is_file($path) && @is_readable($path)) {
            $loaded = @include $path;
            if (is_array($loaded)) {
                foreach (array_keys($config) as $key) {
                    if ($config[$key] === '' && isset($loaded[$key]) && is_string($loaded[$key])) {
                        $config[$key] = trim($loaded[$key]);
                    }
                }
            }
            foreach (array_keys($config) as $key) {
                if ($config[$key] === '' && defined($key)) {
                    $val = constant($key);
                    if (is_string($val) && trim($val) !== '') {
                        $config[$key] = trim($val);
                    }
                }
            }
            if ($config['RAZORPAY_KEY_ID'] !== '' && $config['RAZORPAY_KEY_SECRET'] !== '') {
                break;
            }
        }
    }

    if ($config['ORDER_EMAIL_TO'] === '') {
        $config['ORDER_EMAIL_TO'] = 'ru@saihira.in';
    }
    if ($config['ORDER_EMAIL_FROM'] === '') {
        $host = saihira_request_host();
        if (strncmp($host, 'www.', 4) === 0) {
            $host = substr($host, 4);
        }
        $config['ORDER_EMAIL_FROM'] = ($host !== '' && strpos($host, '.') !== false)
            ? 'orders@' . $host
            : 'orders@saihira.in';
    }
    if ($config['ADMIN_USERNAME'] === '') {
        $config['ADMIN_USERNAME'] = 'admin';
    }

    return $config;
}

function saihira_config_candidates(): array
{
    // When api/ sits at /home/<user>/domains/<domain>/public_html/api/:
    //   dirname(__DIR__, 2) => /home/<user>/domains/<domain>  (1 folder above public_html)
    //   dirname(__DIR__, 3) => /home/<user>/domains           (2 folders above public_html)
    //   dirname(__DIR__, 4) => /home/<user>                   (account home directory)
    return [
        [
            'label' => 'domains/<your-domain>/razorpay-config.php (1 folder above public_html)',
            'path' => dirname(__DIR__, 2) . '/razorpay-config.php',
        ],
        [
            'label' => 'domains/razorpay-config.php (2 folders above public_html)',
            'path' => dirname(__DIR__, 3) . '/razorpay-config.php',
        ],
        [
            'label' => 'account home/razorpay-config.php (3 folders above public_html)',
            'path' => dirname(__DIR__, 4) . '/razorpay-config.php',
        ],
    ];
}

function saihira_config_inside_public_html(): bool
{
    return @is_file(dirname(__DIR__, 1) . '/razorpay-config.php')
        || @is_file(__DIR__ . '/razorpay-config.php')
        || @is_file(dirname(__DIR__, 1) . '/razorpay-config.php.txt');
}

function saihira_get_config_diagnostics(): array
{
    $checked = [];
    $found = false;
    $readable = false;
    $envKeyId = saihira_read_env_value('RAZORPAY_KEY_ID');
    $envKeySecret = saihira_read_env_value('RAZORPAY_KEY_SECRET');
    $keyIdSet = $envKeyId !== '';
    $keySecretSet = $envKeySecret !== '';
    $adminSet = saihira_read_env_value('ADMIN_PASSWORD') !== '' || saihira_read_env_value('ADMIN_PASSWORD_HASH') !== '';

    foreach (saihira_config_candidates() as $item) {
        $exists = @is_file($item['path']);
        $canRead = $exists && @is_readable($item['path']);
        $checked[] = [
            'label' => $item['label'],
            'exists' => $exists,
            'readable' => $canRead,
        ];
        if ($exists) {
            $found = true;
        }
        if ($canRead) {
            $readable = true;
            $loaded = @include $item['path'];
            if (is_array($loaded)) {
                if (!empty($loaded['RAZORPAY_KEY_ID']) && is_string($loaded['RAZORPAY_KEY_ID']) && trim($loaded['RAZORPAY_KEY_ID']) !== '') {
                    $keyIdSet = true;
                }
                if (!empty($loaded['RAZORPAY_KEY_SECRET']) && is_string($loaded['RAZORPAY_KEY_SECRET']) && trim($loaded['RAZORPAY_KEY_SECRET']) !== '') {
                    $keySecretSet = true;
                }
                if (
                    (!empty($loaded['ADMIN_PASSWORD']) && is_string($loaded['ADMIN_PASSWORD']) && trim($loaded['ADMIN_PASSWORD']) !== '')
                    || (!empty($loaded['ADMIN_PASSWORD_HASH']) && is_string($loaded['ADMIN_PASSWORD_HASH']) && trim($loaded['ADMIN_PASSWORD_HASH']) !== '')
                ) {
                    $adminSet = true;
                }
            }
            if (defined('RAZORPAY_KEY_ID') && trim((string) constant('RAZORPAY_KEY_ID')) !== '') {
                $keyIdSet = true;
            }
            if (defined('RAZORPAY_KEY_SECRET') && trim((string) constant('RAZORPAY_KEY_SECRET')) !== '') {
                $keySecretSet = true;
            }
        }
    }

    $storageWritable = false;
    $storePath = '';
    foreach ([dirname(__DIR__, 2) . '/saihira-data', dirname(__DIR__, 4) . '/saihira-data'] as $dir) {
        if ((@is_dir($dir) && @is_writable($dir)) || (!@file_exists($dir) && @is_writable(dirname($dir)))) {
            $storageWritable = true;
            $storePath = $dir . '/crm-store.json';
            break;
        }
    }

    $storeExists = $storePath !== '' && @is_file($storePath);
    $crmCounts = [
        'crmStoreExists' => $storeExists,
        'ordersCount' => 0,
        'customersCount' => 0,
        'inquiriesCount' => 0,
        'paymentsCount' => 0,
        'pendingRazorpayCount' => 0,
        'emailLogsCount' => 0,
        'lastOrderId' => null,
    ];
    if ($storeExists && @is_readable($storePath)) {
        $rawStore = @file_get_contents($storePath);
        $decodedStore = ($rawStore !== false && trim($rawStore) !== '') ? json_decode($rawStore, true) : null;
        if (is_array($decodedStore)) {
            $ordersArr = isset($decodedStore['orders']) && is_array($decodedStore['orders']) ? $decodedStore['orders'] : [];
            $crmCounts['ordersCount'] = count($ordersArr);
            $crmCounts['customersCount'] = isset($decodedStore['customers']) && is_array($decodedStore['customers']) ? count($decodedStore['customers']) : 0;
            $crmCounts['inquiriesCount'] = isset($decodedStore['inquiries']) && is_array($decodedStore['inquiries']) ? count($decodedStore['inquiries']) : 0;
            $crmCounts['paymentsCount'] = isset($decodedStore['payments']) && is_array($decodedStore['payments']) ? count($decodedStore['payments']) : 0;
            $crmCounts['pendingRazorpayCount'] = isset($decodedStore['pendingRazorpayOrders']) && is_array($decodedStore['pendingRazorpayOrders']) ? count($decodedStore['pendingRazorpayOrders']) : 0;
            $crmCounts['emailLogsCount'] = isset($decodedStore['emailLogs']) && is_array($decodedStore['emailLogs']) ? count($decodedStore['emailLogs']) : 0;
            if (count($ordersArr) > 0 && isset($ordersArr[0]['id'])) {
                $crmCounts['lastOrderId'] = (string) $ordersArr[0]['id'];
            }
        }
    }

    return [
        'phpVersion' => PHP_VERSION,
        'curlEnabled' => function_exists('curl_init'),
        'mailEnabled' => function_exists('mail'),
        'configFoundOutsidePublicHtml' => $found,
        'configReadable' => $readable,
        'insidePublicHtmlHint' => saihira_config_inside_public_html(),
        'razorpayKeyIdSet' => $keyIdSet,
        'razorpayKeySecretSet' => $keySecretSet,
        'adminPasswordSet' => $adminSet,
        'crmStorageWritable' => $storageWritable,
        'crmCounts' => $crmCounts,
        'checkedLocations' => $checked,
    ];
}

function saihira_get_razorpay_credentials(): array
{
    $config = saihira_load_config();
    $keyId = $config['RAZORPAY_KEY_ID'];
    $keySecret = $config['RAZORPAY_KEY_SECRET'];

    if ($keyId === '' || $keySecret === '') {
        $diag = saihira_get_config_diagnostics();
        if ($diag['insidePublicHtmlHint']) {
            $msg = 'razorpay-config.php was found inside public_html/ (or named .php.txt). Move it ONE folder ABOVE public_html/ (into domains/<your-domain>/razorpay-config.php) for security.';
        } elseif ($diag['configFoundOutsidePublicHtml'] && !$diag['configReadable']) {
            $msg = 'razorpay-config.php was found outside public_html/, but PHP cannot read it. Set its file permissions to 644 in Hostinger File Manager.';
        } elseif ($diag['configFoundOutsidePublicHtml']) {
            $msg = 'razorpay-config.php was found outside public_html/, but RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET is empty or invalid (check /api/health.php).';
        } else {
            $msg = 'razorpay-config.php was not found outside public_html/. Upload it into domains/<your-domain>/ (beside public_html, not inside it) — see /api/health.php.';
        }
        saihira_json_response(500, ['error' => $msg]);
    }

    return ['keyId' => $keyId, 'keySecret' => $keySecret];
}

function saihira_normalize_indian_phone(string $raw): string
{
    $digits = (string) preg_replace('/\D+/', '', $raw);
    $len = strlen($digits);
    if ($len === 10) {
        return '+91' . $digits;
    }
    if ($len === 12 && strncmp($digits, '91', 2) === 0) {
        return '+' . $digits;
    }
    return $len >= 10 ? '+' . $digits : $raw;
}

function saihira_clean_header_value(string $value): string
{
    return trim((string) preg_replace('/[\r\n]+/', ' ', $value));
}

function saihira_start_admin_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    session_name('SAIHIRA_ADMIN_SESS');
    session_set_cookie_params([
        'lifetime' => 86400 * 7,
        'path' => '/',
        'domain' => '',
        'secure' => saihira_is_https(),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function saihira_require_admin_session(): void
{
    saihira_start_admin_session();
    if (empty($_SESSION['saihira_admin_auth']) || $_SESSION['saihira_admin_auth'] !== true) {
        saihira_json_response(401, ['error' => 'Unauthorized. Please sign in.']);
    }
}

/* ---------------- Persistent Server CRM Store (Outside public_html) ---------------- */

function saihira_default_settings(): array
{
    $cfg = saihira_load_config();
    $storeEmail = $cfg['ORDER_EMAIL_TO'] !== '' ? $cfg['ORDER_EMAIL_TO'] : 'ru@saihira.in';
    return [
        'storeName' => 'SAIHIRA ASAL',
        'tagline' => 'Authentic Slow-Roasted Bhakhris & Gossamer Khakhras',
        'phone' => '+91 98201 23456',
        'whatsapp' => '919820123456',
        'email' => $storeEmail,
        'address' => 'Plot 12-B, Industrial Estate, Mahad / Navi Mumbai, Maharashtra - 410206',
        'gstin' => '27AAACS9821L1Z4',
        'freeDeliveryThreshold' => 499,
        'shippingFee' => 50,
        'currencySymbol' => '₹',
        'razorpayEnabled' => true,
        'razorpayMode' => 'live',
        'razorpayKeyId' => '',
        'razorpayKeySecret' => '',
        'razorpayMerchantName' => 'SAIHIRA ASAL FOODS',
        'razorpayThemeColor' => '#c8501e',
        'notificationEmail' => $storeEmail,
        'smtpHost' => '',
        'smtpPort' => 465,
        'smtpUser' => '',
        'smtpPass' => '',
        'notifTriggerOrder' => true,
        'notifTriggerInquiry' => true,
        'notifTriggerFailedPay' => true,
        'notifTriggerLowStock' => true,
        'notifTriggerCustReceipt' => true,
        'activeRole' => 'Super Admin',
    ];
}

function saihira_default_coupons(): array
{
    return [
        [
            'code' => 'ASAL20',
            'description' => '20% festive celebration discount on all artisan bhakhris',
            'discountType' => 'percentage',
            'discountValue' => 20,
            'minOrder' => 499,
            'redeemedCount' => 0,
            'expiryDate' => '2026-12-31',
            'isActive' => true,
        ],
        [
            'code' => 'WELCOME50',
            'description' => 'Flat ₹50 introductory off on first roasted snack box',
            'discountType' => 'fixed',
            'discountValue' => 50,
            'minOrder' => 299,
            'redeemedCount' => 0,
            'expiryDate' => '2026-12-31',
            'isActive' => true,
        ],
        [
            'code' => 'CRUNCH15',
            'description' => '15% off on Khakhra mega family assortment bundle',
            'discountType' => 'percentage',
            'discountValue' => 15,
            'minOrder' => 699,
            'redeemedCount' => 0,
            'expiryDate' => '2026-11-30',
            'isActive' => true,
        ],
    ];
}

function saihira_default_store(): array
{
    return [
        'orders' => [],
        'customers' => [],
        'inquiries' => [],
        'payments' => [],
        'shipments' => [],
        'stockLogs' => [],
        'returns' => [],
        'coupons' => saihira_default_coupons(),
        'tickets' => [],
        'reviews' => [],
        'emailLogs' => [],
        'settings' => saihira_default_settings(),
        'pendingRazorpayOrders' => [],
        'productOverrides' => [],
        'deletedProductSlugs' => [],
        'stockBySlug' => [],
    ];
}

function saihira_get_effective_catalog(array $store): array
{
    require_once __DIR__ . '/catalog.php';
    $base = saihira_get_catalog();
    $deleted = isset($store['deletedProductSlugs']) && is_array($store['deletedProductSlugs'])
        ? array_flip(array_map('strval', $store['deletedProductSlugs']))
        : [];
    $overrides = isset($store['productOverrides']) && is_array($store['productOverrides'])
        ? $store['productOverrides']
        : [];
    $stockBySlug = isset($store['stockBySlug']) && is_array($store['stockBySlug'])
        ? $store['stockBySlug']
        : [];

    $catalog = [];
    foreach ($base as $slug => $entry) {
        if (isset($deleted[$slug])) {
            continue;
        }
        $stock = isset($stockBySlug[$slug]) ? (int) $stockBySlug[$slug] : 40;
        $catalog[$slug] = [
            'name' => (string) $entry['name'],
            'price' => (int) $entry['price'],
            'stock' => max(0, $stock),
        ];
    }

    foreach ($overrides as $slug => $override) {
        if (!is_string($slug) || $slug === '' || isset($deleted[$slug]) || !is_array($override)) {
            continue;
        }
        $existingName = isset($catalog[$slug]['name']) ? (string) $catalog[$slug]['name'] : $slug;
        $existingPrice = isset($catalog[$slug]['price']) ? (int) $catalog[$slug]['price'] : 0;
        $name = (isset($override['name']) && is_string($override['name']) && trim($override['name']) !== '')
            ? trim($override['name'])
            : $existingName;
        $price = (isset($override['price']) && is_numeric($override['price']) && (int) round((float) $override['price']) > 0)
            ? (int) round((float) $override['price'])
            : $existingPrice;
        $stock = isset($stockBySlug[$slug])
            ? (int) $stockBySlug[$slug]
            : (isset($override['stock']) && is_numeric($override['stock']) ? (int) round((float) $override['stock']) : 40);
        if ($price > 0) {
            $catalog[$slug] = [
                'name' => $name,
                'price' => $price,
                'stock' => max(0, $stock),
            ];
        }
    }

    return $catalog;
}

/**
 * Validates and calculates a promo coupon strictly on the server.
 */
function saihira_evaluate_coupon(array $store, string $rawCode, int $subtotal): array
{
    $code = strtoupper(trim($rawCode));
    if ($code === '') {
        return ['valid' => false, 'reason' => 'Please enter a coupon code.'];
    }
    $coupons = isset($store['coupons']) && is_array($store['coupons']) ? $store['coupons'] : [];
    $found = null;
    foreach ($coupons as $c) {
        if (is_array($c) && strtoupper(trim((string) ($c['code'] ?? ''))) === $code) {
            $found = $c;
            break;
        }
    }
    if ($found === null) {
        return ['valid' => false, 'reason' => 'Coupon code "' . $code . '" not found.'];
    }
    if (empty($found['isActive'])) {
        return ['valid' => false, 'reason' => 'Coupon code "' . $code . '" is currently inactive.'];
    }
    $expiry = isset($found['expiryDate']) && is_string($found['expiryDate']) ? trim($found['expiryDate']) : '';
    if ($expiry !== '' && preg_match('/^\d{4}-\d{2}-\d{2}$/', $expiry) && $expiry < date('Y-m-d')) {
        return ['valid' => false, 'reason' => 'Coupon code "' . $code . '" has expired.'];
    }
    $minOrder = isset($found['minOrder']) && is_numeric($found['minOrder']) ? (int) round((float) $found['minOrder']) : 0;
    if ($subtotal < $minOrder) {
        return ['valid' => false, 'reason' => 'Add ₹' . ($minOrder - $subtotal) . ' more to use "' . $code . '" (min order ₹' . $minOrder . ').'];
    }

    $discountType = (isset($found['discountType']) && $found['discountType'] === 'percentage') ? 'percentage' : 'fixed';
    $discountValue = isset($found['discountValue']) && is_numeric($found['discountValue']) ? (float) $found['discountValue'] : 0.0;
    $discountAmount = $discountType === 'percentage'
        ? (int) round(($subtotal * $discountValue) / 100)
        : (int) round($discountValue);
    if ($discountAmount < 0) {
        $discountAmount = 0;
    }
    if ($discountAmount > $subtotal) {
        $discountAmount = $subtotal;
    }

    return [
        'valid' => true,
        'code' => $code,
        'description' => (string) ($found['description'] ?? ''),
        'discountType' => $discountType,
        'discountValue' => $discountValue,
        'discountAmount' => $discountAmount,
    ];
}

function saihira_get_data_dir(): string
{
    $candidates = [
        dirname(__DIR__, 2) . '/saihira-data',
        dirname(__DIR__, 4) . '/saihira-data',
    ];
    foreach ($candidates as $dir) {
        if (@is_dir($dir) && @is_writable($dir)) {
            return $dir;
        }
        if (!@file_exists($dir) && @mkdir($dir, 0750, true) && @is_writable($dir)) {
            return $dir;
        }
    }
    saihira_json_response(500, [
        'error' => 'Server CRM storage folder outside public_html/ is not writable.',
    ]);
    return '';
}

/**
 * Runs a locked read-modify-write transaction on crm-store.json outside public_html/.
 */
function saihira_with_crm_store(callable $callback)
{
    $dataDir = saihira_get_data_dir();
    $storePath = $dataDir . '/crm-store.json';

    $fp = @fopen($storePath, 'c+');
    if ($fp === false) {
        saihira_json_response(500, ['error' => 'Could not open server CRM storage file.']);
    }

    if (!flock($fp, LOCK_EX)) {
        fclose($fp);
        saihira_json_response(500, ['error' => 'Could not lock server CRM storage file.']);
    }

    try {
        rewind($fp);
        $raw = stream_get_contents($fp);
        $defaults = saihira_default_store();
        $decoded = ($raw !== false && trim($raw) !== '') ? json_decode($raw, true) : null;
        $store = is_array($decoded) ? array_merge($defaults, $decoded) : $defaults;
        if (!is_array($store['settings'])) {
            $store['settings'] = saihira_default_settings();
        } else {
            $store['settings'] = array_merge(saihira_default_settings(), $store['settings']);
        }
        // Never keep secrets in CRM JSON
        $store['settings']['razorpayKeySecret'] = '';
        $store['settings']['smtpPass'] = '';

        $shouldSave = false;
        $result = $callback($store, $shouldSave);

        if ($shouldSave) {
            $encoded = json_encode($store, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
            if ($encoded !== false) {
                ftruncate($fp, 0);
                rewind($fp);
                fwrite($fp, $encoded);
                fflush($fp);
            }
        }

        return $result;
    } finally {
        flock($fp, LOCK_UN);
        fclose($fp);
    }
}

function saihira_sanitize_public_crm(array $store): array
{
    unset($store['pendingRazorpayOrders']);
    if (isset($store['settings']) && is_array($store['settings'])) {
        $store['settings']['razorpayKeySecret'] = '';
        $store['settings']['smtpPass'] = '';
    }
    return $store;
}

function saihira_append_email_log(array &$store, string $recipient, string $subject, string $event, bool $ok): void
{
    $entry = [
        'id' => 'MAIL-' . substr((string) round(microtime(true) * 1000), -6),
        'timestamp' => date('h:i:s A') . ' (' . date('Y-m-d') . ')',
        'recipient' => $recipient,
        'subject' => $subject,
        'event' => $event,
        'status' => $ok ? 'Delivered' : 'Failed',
    ];
    array_unshift($store['emailLogs'], $entry);
    $store['emailLogs'] = array_slice($store['emailLogs'], 0, 150);
}

function saihira_send_html_email(string $to, string $subject, string $htmlBody, string $replyTo = ''): bool
{
    $toClean = saihira_clean_header_value($to);
    if (!filter_var($toClean, FILTER_VALIDATE_EMAIL)) {
        return false;
    }

    $cfg = saihira_load_config();
    $fromEmail = saihira_clean_header_value($cfg['ORDER_EMAIL_FROM']);
    if (!filter_var($fromEmail, FILTER_VALIDATE_EMAIL)) {
        $fromEmail = 'orders@saihira.in';
    }

    $subjectClean = saihira_clean_header_value($subject);
    $headers = [
        'MIME-Version: 1.0',
        'Content-Type: text/html; charset=UTF-8',
        'From: SAIHIRA ASAL <' . $fromEmail . '>',
    ];

    $replyClean = saihira_clean_header_value($replyTo);
    if ($replyClean !== '' && filter_var($replyClean, FILTER_VALIDATE_EMAIL)) {
        $headers[] = 'Reply-To: ' . $replyClean;
    }

    $headers[] = 'X-Mailer: PHP/' . phpversion();

    return @mail($toClean, $subjectClean, $htmlBody, implode("\r\n", $headers));
}

function saihira_build_order_email_html(array $order, bool $forCustomer): string
{
    $esc = function (string $s): string {
        return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    };
    $heading = $forCustomer
        ? 'Thank you for your SAIHIRA order!'
        : 'New Order Received — #' . $esc((string) $order['id']);
    $intro = $forCustomer
        ? 'We have received your order and our kitchen is preparing it fresh. Here is your summary:'
        : 'A new order has been placed on the SAIHIRA storefront.';

    $rows = [
        'Order ID' => '#' . (string) $order['id'],
        'Date' => (string) $order['date'] . (isset($order['time']) ? ' · ' . (string) $order['time'] : ''),
        'Customer' => (string) $order['customer'],
        'Phone' => (string) $order['phone'],
        'Email' => (string) $order['email'],
        'Address' => trim(((string) ($order['address'] ?? '')) . ', ' . ((string) ($order['city'] ?? '')), ', '),
        'Items' => (string) $order['items'],
        'Total' => '₹' . number_format((float) $order['total']),
        'Payment Mode' => (string) ($order['paymentMode'] ?? 'Cash on Delivery'),
        'Payment Status' => (string) ($order['paymentStatus'] ?? 'Pending'),
        'Reference / UTR' => (string) ($order['gatewayRef'] ?? '—'),
        'Order Status' => (string) $order['status'],
    ];

    $tableRows = '';
    foreach ($rows as $label => $value) {
        $tableRows .= '<tr>'
            . '<td style="padding:8px 12px;border-bottom:1px solid #eadfd2;color:#6c5243;font-size:13px;width:150px;"><strong>' . $esc($label) . '</strong></td>'
            . '<td style="padding:8px 12px;border-bottom:1px solid #eadfd2;color:#24150d;font-size:13px;">' . $esc($value) . '</td>'
            . '</tr>';
    }

    return '<!doctype html><html><body style="font-family:Arial,sans-serif;background:#faf6f0;padding:24px;margin:0;">'
        . '<div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e7ded5;border-radius:12px;overflow:hidden;">'
        . '<div style="background:#24150d;color:#fff9f2;padding:20px 24px;">'
        . '<div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#f4c484;">SAIHIRA · SHM Asal</div>'
        . '<h2 style="margin:6px 0 0;font-size:20px;font-weight:600;">' . $heading . '</h2>'
        . '</div>'
        . '<div style="padding:20px 24px;">'
        . '<p style="margin:0 0 16px;color:#38271d;font-size:14px;line-height:1.5;">' . $esc($intro) . '</p>'
        . '<table style="width:100%;border-collapse:collapse;">' . $tableRows . '</table>'
        . (!empty($order['note'])
            ? '<p style="margin:16px 0 0;padding:10px 12px;background:#faf6f0;border-radius:8px;color:#5c3620;font-size:12px;"><strong>Note:</strong> ' . $esc((string) $order['note']) . '</p>'
            : '')
        . '</div>'
        . '<div style="padding:14px 24px;background:#faf6f0;color:#6c5243;font-size:11px;text-align:center;">SAIHIRA ASAL · Authentic Handmade Gujarati Bhakhris &amp; Khakhras</div>'
        . '</div></body></html>';
}

function saihira_sync_order_records(array &$store, array $orderData, bool $sendEmails): array
{
    $id = (string) $orderData['id'];
    $date = isset($orderData['date']) && is_string($orderData['date']) ? $orderData['date'] : date('Y-m-d');
    $time = isset($orderData['time']) && is_string($orderData['time']) ? $orderData['time'] : date('h:i A');
    $paymentMode = (string) ($orderData['paymentMode'] ?? 'Cash on Delivery');
    $paymentStatus = (string) ($orderData['paymentStatus'] ?? ($paymentMode === 'Razorpay Online' ? 'Paid' : 'Pending'));
    $total = (int) round((float) $orderData['total']);
    $awb = isset($orderData['awb']) && $orderData['awb'] !== ''
        ? (string) $orderData['awb']
        : 'DEL-' . substr((string) round(microtime(true) * 1000), -7);

    $existingIdx = -1;
    foreach ($store['orders'] as $idx => $existing) {
        if (isset($existing['id']) && $existing['id'] === $id) {
            $existingIdx = $idx;
            break;
        }
    }

    // If order is already recorded and already Paid, keep idempotent (avoid duplicate emails/customer spend)
    if ($existingIdx >= 0 && ($store['orders'][$existingIdx]['paymentStatus'] ?? '') === 'Paid') {
        return ['order' => $store['orders'][$existingIdx], 'emailSent' => false, 'duplicate' => true];
    }

    $order = [
        'id' => $id,
        'customer' => (string) $orderData['customer'],
        'email' => (string) $orderData['email'],
        'phone' => (string) $orderData['phone'],
        'address' => (string) ($orderData['address'] ?? ''),
        'city' => (string) ($orderData['city'] ?? ''),
        'items' => (string) $orderData['items'],
        'total' => $total,
        'status' => (string) ($orderData['status'] ?? 'Processing'),
        'date' => $date,
        'time' => $time,
        'note' => (string) ($orderData['note'] ?? ''),
        'source' => (string) ($orderData['source'] ?? 'Store Checkout'),
        'paymentMode' => $paymentMode,
        'paymentStatus' => $paymentStatus,
        'gatewayRef' => (string) ($orderData['gatewayRef'] ?? ''),
        'courierPartner' => 'Delhivery Express',
        'awb' => $awb,
        'trackingUrl' => 'https://www.delhivery.com/track/package/' . $awb,
        'podVerified' => false,
        'subtotal' => (int) ($orderData['subtotal'] ?? round($total * 0.95)),
        'taxAmount' => (int) round($total * 0.05),
        'couponCode' => (string) ($orderData['couponCode'] ?? ''),
        'discountApplied' => (int) ($orderData['discountApplied'] ?? 0),
        'lineItems' => isset($orderData['lineItems']) && is_array($orderData['lineItems']) ? $orderData['lineItems'] : [],
    ];

    if ($existingIdx >= 0) {
        $store['orders'][$existingIdx] = $order;
    } else {
        array_unshift($store['orders'], $order);
    }

    // Decrement live product stock and record stock movements when inserting a new order
    if ($existingIdx === -1) {
        if (!isset($store['stockBySlug']) || !is_array($store['stockBySlug'])) {
            $store['stockBySlug'] = [];
        }
        $lineItems = $order['lineItems'];
        if (count($lineItems) > 0) {
            foreach ($lineItems as $li) {
                if (!is_array($li)) {
                    continue;
                }
                $liSlug = (string) ($li['slug'] ?? '');
                $liQty = max(1, (int) ($li['qty'] ?? 1));
                $liName = (string) ($li['name'] ?? $liSlug);
                if ($liSlug === '') {
                    continue;
                }
                $baseStock = isset($store['stockBySlug'][$liSlug])
                    ? (int) $store['stockBySlug'][$liSlug]
                    : (isset($store['productOverrides'][$liSlug]['stock']) ? (int) $store['productOverrides'][$liSlug]['stock'] : 40);
                $nextStock = max(0, $baseStock - $liQty);
                $store['stockBySlug'][$liSlug] = $nextStock;
                array_unshift($store['stockLogs'], [
                    'id' => 'MOV-' . substr((string) round(microtime(true) * 1000), -6) . '-' . substr(md5($liSlug), 0, 3),
                    'timestamp' => date('d/m/Y, h:i A'),
                    'productName' => $liName,
                    'productSlug' => $liSlug,
                    'movementType' => 'Order Placed',
                    'delta' => -$liQty,
                    'resultingStock' => $nextStock,
                ]);
            }
            $store['stockLogs'] = array_slice($store['stockLogs'], 0, 150);
        }
        // Increment coupon redemption counter if a coupon was applied
        if ($order['couponCode'] !== '' && isset($store['coupons']) && is_array($store['coupons'])) {
            $usedCode = strtoupper($order['couponCode']);
            foreach ($store['coupons'] as $ci => $c) {
                if (is_array($c) && strtoupper((string) ($c['code'] ?? '')) === $usedCode) {
                    $store['coupons'][$ci]['redeemedCount'] = (int) ($c['redeemedCount'] ?? 0) + 1;
                    break;
                }
            }
        }
    }

    // Sync customer record only when inserting new order
    if ($existingIdx === -1) {
        $cleanEmail = strtolower(trim($order['email']));
        $cleanPhone = (string) preg_replace('/\D+/', '', $order['phone']);
        $custIdx = -1;
        foreach ($store['customers'] as $i => $c) {
            $cEmail = strtolower(trim((string) ($c['email'] ?? '')));
            $cPhone = (string) preg_replace('/\D+/', '', (string) ($c['phone'] ?? ''));
            if (($cleanEmail !== '' && $cleanEmail === $cEmail) || ($cleanPhone !== '' && $cleanPhone === $cPhone)) {
                $custIdx = $i;
                break;
            }
        }
        if ($custIdx >= 0) {
            $c = $store['customers'][$custIdx];
            $newCount = (int) ($c['ordersCount'] ?? 0) + 1;
            $newSpend = (int) ($c['totalSpend'] ?? 0) + $total;
            $segment = ($newSpend > 5000 || $newCount >= 5)
                ? 'VIP Reserve'
                : ($newSpend > 2000 ? 'Loyal Patron' : (string) ($c['segment'] ?? 'Regular Patron'));
            $store['customers'][$custIdx] = array_merge($c, [
                'name' => $order['customer'],
                'phone' => $order['phone'],
                'city' => $order['city'],
                'ordersCount' => $newCount,
                'totalSpend' => $newSpend,
                'lastOrder' => $date,
                'segment' => $segment,
            ]);
        } else {
            array_unshift($store['customers'], [
                'id' => 'CUST-' . substr((string) round(microtime(true) * 1000), -4),
                'name' => $order['customer'],
                'email' => $order['email'],
                'phone' => $order['phone'],
                'city' => $order['city'],
                'segment' => $total > 2000 ? 'VIP Reserve' : 'Regular Patron',
                'ordersCount' => 1,
                'totalSpend' => $total,
                'lastOrder' => $date,
            ]);
        }
    }

    // Sync payment transaction
    $txn = [
        'id' => 'TXN-' . $id,
        'orderId' => $id,
        'customer' => $order['customer'],
        'phone' => $order['phone'],
        'amount' => $total,
        'gatewayRef' => $order['gatewayRef'] !== '' ? $order['gatewayRef'] : 'PENDING-' . $id,
        'paymentMode' => $paymentMode,
        'status' => $paymentStatus === 'Paid' ? 'Settled' : 'Pending',
        'netSettled' => (int) round($total * 0.976),
        'feeDeducted' => (int) round($total * 0.024),
        'date' => $date,
    ];
    $payIdx = -1;
    foreach ($store['payments'] as $i => $p) {
        if (($p['orderId'] ?? '') === $id) {
            $payIdx = $i;
            break;
        }
    }
    if ($payIdx >= 0) {
        $store['payments'][$payIdx] = $txn;
    } else {
        array_unshift($store['payments'], $txn);
    }

    // Sync shipping record
    $ship = [
        'id' => 'SHIP-' . $id,
        'orderId' => $id,
        'customer' => $order['customer'],
        'destination' => $order['city'] !== '' ? $order['city'] : 'India',
        'courier' => 'Delhivery Express',
        'awb' => $awb,
        'status' => 'Packing',
        'podVerified' => false,
        'date' => $date,
    ];
    $shipIdx = -1;
    foreach ($store['shipments'] as $i => $s) {
        if (($s['orderId'] ?? '') === $id) {
            $shipIdx = $i;
            break;
        }
    }
    if ($shipIdx >= 0) {
        $store['shipments'][$shipIdx] = $ship;
    } else {
        array_unshift($store['shipments'], $ship);
    }

    // Stock audit fallback entry only when no lineItems were provided
    if ($existingIdx === -1 && count($order['lineItems']) === 0) {
        $firstItem = trim(explode('×', $order['items'])[0] ?? 'Artisan Snack');
        array_unshift($store['stockLogs'], [
            'id' => 'MOV-' . substr((string) round(microtime(true) * 1000), -6),
            'timestamp' => date('d/m/Y, h:i A'),
            'productName' => $firstItem,
            'productSlug' => 'order-' . $id,
            'movementType' => 'Order Placed',
            'delta' => -1,
            'resultingStock' => 39,
        ]);
        $store['stockLogs'] = array_slice($store['stockLogs'], 0, 150);
    }

    $adminEmailSent = false;
    if ($sendEmails) {
        $cfg = saihira_load_config();
        $notifyTo = isset($store['settings']['notificationEmail']) && filter_var((string) $store['settings']['notificationEmail'], FILTER_VALIDATE_EMAIL)
            ? (string) $store['settings']['notificationEmail']
            : $cfg['ORDER_EMAIL_TO'];

        $adminSubject = '[SAIHIRA Order] #' . $id . ' — ₹' . $total . ' (' . $paymentMode . ')';
        if (!empty($store['settings']['notifTriggerOrder'])) {
            $adminEmailSent = saihira_send_html_email(
                $notifyTo,
                $adminSubject,
                saihira_build_order_email_html($order, false),
                $order['email']
            );
            saihira_append_email_log($store, $notifyTo, $adminSubject, 'New Store Order (' . $paymentMode . ')', $adminEmailSent);
        }

        if (!empty($store['settings']['notifTriggerCustReceipt']) && filter_var($order['email'], FILTER_VALIDATE_EMAIL)) {
            $custSubject = 'Order Received: #' . $id . ' — SAIHIRA ASAL';
            $custSent = saihira_send_html_email(
                $order['email'],
                $custSubject,
                saihira_build_order_email_html($order, true),
                $notifyTo
            );
            saihira_append_email_log($store, $order['email'], $custSubject, 'Customer Order Confirmation', $custSent);
        }
    }

    return ['order' => $order, 'emailSent' => $adminEmailSent, 'duplicate' => false];
}

/**
 * Safely sends order emails OUTSIDE the crm-store file lock so slow/failing mail()
 * can never block or lose a saved order, then appends the real email logs.
 */
function saihira_dispatch_order_emails_after_save(array $order, array $settingsSnapshot): bool
{
    $cfg = saihira_load_config();
    $notifyTo = isset($settingsSnapshot['notificationEmail']) && filter_var((string) $settingsSnapshot['notificationEmail'], FILTER_VALIDATE_EMAIL)
        ? (string) $settingsSnapshot['notificationEmail']
        : $cfg['ORDER_EMAIL_TO'];
    $id = (string) $order['id'];
    $total = (int) round((float) $order['total']);
    $paymentMode = (string) ($order['paymentMode'] ?? 'Cash on Delivery');

    $logs = [];
    $adminEmailSent = false;

    if (!empty($settingsSnapshot['notifTriggerOrder'])) {
        $adminSubject = '[SAIHIRA Order] #' . $id . ' — ₹' . $total . ' (' . $paymentMode . ')';
        $adminEmailSent = saihira_send_html_email(
            $notifyTo,
            $adminSubject,
            saihira_build_order_email_html($order, false),
            (string) ($order['email'] ?? '')
        );
        $logs[] = [
            'recipient' => $notifyTo,
            'subject' => $adminSubject,
            'event' => 'New Store Order (' . $paymentMode . ')',
            'ok' => $adminEmailSent,
        ];
    }

    $custEmail = (string) ($order['email'] ?? '');
    if (!empty($settingsSnapshot['notifTriggerCustReceipt']) && filter_var($custEmail, FILTER_VALIDATE_EMAIL)) {
        $custSubject = 'Order Received: #' . $id . ' — SAIHIRA ASAL';
        $custSent = saihira_send_html_email(
            $custEmail,
            $custSubject,
            saihira_build_order_email_html($order, true),
            $notifyTo
        );
        $logs[] = [
            'recipient' => $custEmail,
            'subject' => $custSubject,
            'event' => 'Customer Order Confirmation',
            'ok' => $custSent,
        ];
    }

    if (count($logs) > 0) {
        saihira_with_crm_store(function (array &$store, bool &$shouldSave) use ($logs): void {
            foreach ($logs as $entry) {
                saihira_append_email_log($store, $entry['recipient'], $entry['subject'], $entry['event'], $entry['ok']);
            }
            $shouldSave = true;
        });
    }

    return $adminEmailSent;
}

/**
 * Checks Razorpay API for any pending Standard Checkout orders that were paid
 * (e.g. customer paid via UPI app and closed the tab before JS handler fired)
 * and promotes them into Confirmed / Paid CRM orders automatically.
 */
function saihira_reconcile_pending_razorpay_orders(int $maxChecks = 5): int
{
    if (!function_exists('curl_init')) {
        return 0;
    }
    $cfg = saihira_load_config();
    $keyId = $cfg['RAZORPAY_KEY_ID'];
    $keySecret = $cfg['RAZORPAY_KEY_SECRET'];
    if ($keyId === '' || $keySecret === '') {
        return 0;
    }

    $pendingSnapshot = saihira_with_crm_store(function (array &$store, bool &$shouldSave): array {
        $shouldSave = false;
        return isset($store['pendingRazorpayOrders']) && is_array($store['pendingRazorpayOrders'])
            ? $store['pendingRazorpayOrders']
            : [];
    });

    if (count($pendingSnapshot) === 0) {
        return 0;
    }

    $toCheck = array_slice($pendingSnapshot, -$maxChecks, null, true);
    $promoted = 0;

    foreach ($toCheck as $rzpId => $pending) {
        if (!is_string($rzpId) || strncmp($rzpId, 'order_', 6) !== 0 || !is_array($pending)) {
            continue;
        }
        $ch = curl_init('https://api.razorpay.com/v1/orders/' . rawurlencode($rzpId) . '/payments');
        if ($ch === false) {
            continue;
        }
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 6,
            CURLOPT_CONNECTTIMEOUT => 4,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_SSL_VERIFYHOST => 2,
            CURLOPT_USERPWD => $keyId . ':' . $keySecret,
            CURLOPT_HTTPHEADER => ['Accept: application/json'],
        ]);
        $raw = curl_exec($ch);
        $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($raw === false || $status < 200 || $status >= 300) {
            continue;
        }
        $decoded = json_decode($raw, true);
        $items = (is_array($decoded) && isset($decoded['items']) && is_array($decoded['items'])) ? $decoded['items'] : [];
        $paidPayment = null;
        foreach ($items as $payment) {
            if (!is_array($payment)) {
                continue;
            }
            $pStatus = strtolower((string) ($payment['status'] ?? ''));
            if ($pStatus === 'captured' || $pStatus === 'authorized') {
                $paidPayment = $payment;
                break;
            }
        }
        if ($paidPayment === null || empty($paidPayment['id'])) {
            continue;
        }

        $paymentId = (string) $paidPayment['id'];
        $outcome = saihira_with_crm_store(function (array &$store, bool &$shouldSave) use ($rzpId, $pending, $paymentId): array {
            $orderData = [
                'id' => (string) $pending['id'],
                'customer' => (string) ($pending['customer'] ?? 'Patron Customer'),
                'email' => (string) ($pending['email'] ?? ''),
                'phone' => (string) ($pending['phone'] ?? ''),
                'address' => (string) ($pending['address'] ?? ''),
                'city' => (string) ($pending['city'] ?? ''),
                'items' => (string) ($pending['items'] ?? 'Online Razorpay Order'),
                'total' => (int) ($pending['total'] ?? 0),
                'status' => 'Confirmed',
                'source' => 'Store Checkout',
                'paymentMode' => 'Razorpay Online',
                'paymentStatus' => 'Paid',
                'gatewayRef' => $paymentId,
                'note' => 'Razorpay Payment auto-reconciled · Order: ' . $rzpId,
            ];
            $res = saihira_sync_order_records($store, $orderData, false);
            unset($store['pendingRazorpayOrders'][$rzpId]);
            $shouldSave = true;
            return ['res' => $res, 'settings' => $store['settings']];
        });

        if (empty($outcome['res']['duplicate'])) {
            saihira_dispatch_order_emails_after_save($outcome['res']['order'], $outcome['settings']);
            $promoted++;
        }
    }

    return $promoted;
}
