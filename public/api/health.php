<?php
declare(strict_types=1);

require_once __DIR__ . '/razorpay-common.php';

$method = isset($_SERVER['REQUEST_METHOD']) ? strtoupper((string) $_SERVER['REQUEST_METHOD']) : '';
if ($method !== 'GET') {
    saihira_json_response(405, ['error' => 'Method not allowed.']);
}

// Non-secret diagnostic check: never returns key values, passwords, or full server paths.
saihira_json_response(200, saihira_get_config_diagnostics());
