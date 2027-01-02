<?php
declare(strict_types=1);

require_once __DIR__ . '/razorpay-common.php';

saihira_require_post_same_origin();
saihira_start_admin_session();

$_SESSION = [];
if (ini_get('session.use_cookies')) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], (bool) $params['secure'], (bool) $params['httponly']);
}
session_destroy();

saihira_json_response(200, ['authenticated' => false]);
