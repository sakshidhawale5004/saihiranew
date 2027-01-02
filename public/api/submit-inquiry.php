<?php
declare(strict_types=1);

require_once __DIR__ . '/razorpay-common.php';

saihira_require_post_same_origin();

$body = saihira_read_json_body();

$name = isset($body['name']) && is_string($body['name']) ? trim($body['name']) : '';
$email = isset($body['email']) && is_string($body['email']) ? trim($body['email']) : '';
$phone = isset($body['phone']) && is_string($body['phone']) ? trim($body['phone']) : '';
$interest = isset($body['interest']) && is_string($body['interest']) ? trim($body['interest']) : 'General Inquiry';
$message = isset($body['message']) && is_string($body['message']) ? trim($body['message']) : '';

if ($name === '' || strlen($name) > 120) {
    saihira_json_response(400, ['error' => 'Please enter your name.']);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 160) {
    saihira_json_response(400, ['error' => 'Please enter a valid email address.']);
}
if (strlen($message) > 4000) {
    saihira_json_response(400, ['error' => 'Message is too long.']);
}

$inquiry = [
    'id' => 'INQ-' . substr((string) round(microtime(true) * 1000), -4),
    'name' => $name,
    'email' => $email,
    'phone' => substr($phone, 0, 30),
    'interest' => substr($interest, 0, 140),
    'message' => $message,
    'date' => date('Y-m-d'),
    'time' => date('h:i A'),
    'status' => 'New Lead',
];

$emailSent = saihira_with_crm_store(function (array &$store, bool &$shouldSave) use ($inquiry): bool {
    array_unshift($store['inquiries'], $inquiry);
    $shouldSave = true;

    if (empty($store['settings']['notifTriggerInquiry'])) {
        return false;
    }

    $cfg = saihira_load_config();
    $notifyTo = isset($store['settings']['notificationEmail']) && filter_var((string) $store['settings']['notificationEmail'], FILTER_VALIDATE_EMAIL)
        ? (string) $store['settings']['notificationEmail']
        : $cfg['ORDER_EMAIL_TO'];

    $esc = function (string $s): string {
        return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    };
    $subject = '[SAIHIRA Inquiry] ' . $inquiry['interest'] . ' — ' . $inquiry['name'];
    $html = '<!doctype html><html><body style="font-family:Arial,sans-serif;background:#faf6f0;padding:24px;">'
        . '<div style="max-width:600px;margin:0 auto;background:#fff;border:1px solid #e7ded5;border-radius:12px;overflow:hidden;">'
        . '<div style="background:#24150d;color:#fff9f2;padding:18px 24px;"><h2 style="margin:0;font-size:18px;">New Kitchen Inquiry</h2></div>'
        . '<div style="padding:20px 24px;font-size:14px;color:#24150d;line-height:1.6;">'
        . '<p><strong>Name:</strong> ' . $esc($inquiry['name']) . '</p>'
        . '<p><strong>Phone:</strong> ' . $esc($inquiry['phone']) . '</p>'
        . '<p><strong>Email:</strong> ' . $esc($inquiry['email']) . '</p>'
        . '<p><strong>Interest:</strong> ' . $esc($inquiry['interest']) . '</p>'
        . '<p><strong>Message:</strong><br>' . nl2br($esc($inquiry['message'])) . '</p>'
        . '</div></div></body></html>';

    $sent = saihira_send_html_email($notifyTo, $subject, $html, $inquiry['email']);
    saihira_append_email_log($store, $notifyTo, $subject, 'New Contact Inquiry', $sent);
    return $sent;
});

saihira_json_response(200, [
    'inquiry' => $inquiry,
    'emailSent' => $emailSent,
]);
