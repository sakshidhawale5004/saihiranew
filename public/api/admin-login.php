<?php
declare(strict_types=1);

require_once __DIR__ . '/razorpay-common.php';

saihira_require_post_same_origin();

$body = saihira_read_json_body();
$username = isset($body['username']) && is_string($body['username']) ? trim($body['username']) : '';
$password = isset($body['password']) && is_string($body['password']) ? $body['password'] : '';

$cfg = saihira_load_config();
$expectedUser = $cfg['ADMIN_USERNAME'];
$expectedHash = $cfg['ADMIN_PASSWORD_HASH'];
$expectedPlain = $cfg['ADMIN_PASSWORD'];

if ($expectedHash === '' && $expectedPlain === '') {
    saihira_json_response(500, [
        'error' => 'Admin password is not configured yet. Add ADMIN_PASSWORD (or ADMIN_PASSWORD_HASH) in razorpay-config.php outside public_html/.',
    ]);
}

$userOk = hash_equals(strtolower($expectedUser), strtolower($username));
$passOk = false;
if ($expectedHash !== '') {
    $passOk = password_verify($password, $expectedHash);
} elseif ($expectedPlain !== '') {
    $passOk = hash_equals($expectedPlain, $password);
}

if (!$userOk || !$passOk) {
    saihira_json_response(401, ['error' => 'Invalid admin username or password.']);
}

saihira_start_admin_session();
session_regenerate_id(true);
$_SESSION['saihira_admin_auth'] = true;
$_SESSION['saihira_admin_user'] = $expectedUser;

saihira_json_response(200, [
    'authenticated' => true,
    'username' => $expectedUser,
]);
