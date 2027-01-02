<?php
declare(strict_types=1);

if (isset($_SERVER['SCRIPT_FILENAME']) && realpath($_SERVER['SCRIPT_FILENAME']) === __FILE__) {
    http_response_code(403);
    exit('Forbidden');
}

// Authoritative product catalog synced from src/lib/products.ts and src/lib/cart.tsx.
// Used strictly server-side so payment amounts can never be tampered with from the browser.
const SAIHIRA_SHIPPING_FREE_ABOVE = 499;
const SAIHIRA_SHIPPING_FEE = 50;

function saihira_get_catalog(): array {
    return [
        'methi-bhakhri' => ['name' => 'Methi Bhakhri', 'price' => 140],
        'jeera-bhakhri' => ['name' => 'Jeera Bhakhri', 'price' => 140],
        'masala-bhakhri' => ['name' => 'Masala Bhakhri', 'price' => 140],
        'plain-bhakhri' => ['name' => 'Plain Bhakhri', 'price' => 140],
        'bajari-bhakhri' => ['name' => 'Bajari Bhakhri', 'price' => 140],
        'kotmir-marcha-bhakhri' => ['name' => 'Kotmir Marcha Bhakhri', 'price' => 140],
        'garlic-bhakhri' => ['name' => 'Garlic Bhakhri', 'price' => 140],
        'mari-black-pepper-bhakhri' => ['name' => 'Mari (Black Pepper) Bhakhri', 'price' => 140],
        'pav-bhaji-bhakhri' => ['name' => 'Pav Bhaji Bhakhri', 'price' => 140],
        'pani-puri-bhakhri' => ['name' => 'Pani Puri Bhakhri', 'price' => 140],
        'bajari-methi-premium-bhakhri' => ['name' => 'Bajari Methi Bhakhri', 'price' => 150],
        'koki-bites-bhakhri' => ['name' => 'Koki Bites Bhakhri', 'price' => 150],
        'lola-bites-bhakhri' => ['name' => 'Lola Bites Bhakhri', 'price' => 150],
        'onion-pepper-bhakhri' => ['name' => 'Onion Pepper Bhakhri', 'price' => 150],
        'barley-jav-bhakhri' => ['name' => 'Barley (Jav) Bhakhri', 'price' => 150],
        'raggi-nachni-bhakhri' => ['name' => 'Raggi (Nachni) Bhakhri', 'price' => 150],
        'jaggery-bhakhri' => ['name' => 'Jaggery Bhakhri', 'price' => 150],
        'farali-bhakhri' => ['name' => 'Farali Bhakhri', 'price' => 150],
        'fafdi-ghatiya-bhakhri' => ['name' => 'Fafdi Ghatiya Bhakhri', 'price' => 150],
        'moong-bhakhri' => ['name' => 'Moong Bhakhri', 'price' => 150],
        'curry-patta-bhakhri' => ['name' => 'Curry Patta Bhakhri', 'price' => 150],
        'no-salt-methi-bhakhri' => ['name' => 'No-Salt Methi Bhakhri', 'price' => 140],
        'no-salt-jeera-bhakhri' => ['name' => 'No-Salt Jeera Bhakhri', 'price' => 140],
        'no-salt-masala-bhakhri' => ['name' => 'No-Salt Masala Bhakhri', 'price' => 140],
        'no-salt-bajari-bhakhri' => ['name' => 'No-Salt Bajari Bhakhri', 'price' => 140],
        'gluten-free-methi-bhakhri' => ['name' => 'Gluten Free Methi Bhakhri', 'price' => 160],
        'gluten-free-jeera-bhakhri' => ['name' => 'Gluten Free Jeera Bhakhri', 'price' => 160],
        'gluten-free-masala-bhakhri' => ['name' => 'Gluten Free Masala Bhakhri', 'price' => 160],
        'gluten-free-kotmir-marcha-bhakhri' => ['name' => 'Gluten Free Kotmir Marcha Bhakhri', 'price' => 160],
        'gluten-free-koki-bites-bhakhri' => ['name' => 'Gluten Free Koki Bites Bhakhri', 'price' => 160],
        'gluten-free-onion-pepper-bhakhri' => ['name' => 'Gluten Free Onion Pepper Bhakhri', 'price' => 160],
        'bajari-rotla' => ['name' => 'Bajari Rotla', 'price' => 130],
        'bajari-gud-rotla' => ['name' => 'Bajari Gud Rotla', 'price' => 130],
        'methi-khakhra' => ['name' => 'Methi Khakhra', 'price' => 120],
        'jeera-khakhra' => ['name' => 'Jeera Khakhra', 'price' => 120],
        'masala-khakhra' => ['name' => 'Masala Khakhra', 'price' => 120],
        'kothmir-marcha-khakhra' => ['name' => 'Kothmir Mircha Khakhra', 'price' => 120],
        'pani-puri-khakhra' => ['name' => 'Pani Puri Khakhra', 'price' => 120],
        'oats-masala-khakhra' => ['name' => 'Oats Masala Khakhra', 'price' => 120],
        'ragi-khakhra' => ['name' => 'Raagi (Nachni) Khakhra', 'price' => 120],
        'bajri-methi-khakhra' => ['name' => 'Bajari Methi Khakhra', 'price' => 120],
        'chilli-garlic-khakhra' => ['name' => 'Chilly Garlic Khakhra', 'price' => 120],
        'plain-khakhra' => ['name' => 'Plain Khakhra', 'price' => 120],
        'farali-khakhra' => ['name' => 'Farali Khakhra', 'price' => 120],
        'mug-khakhra' => ['name' => 'Mug (Moong) Khakhra', 'price' => 120],
        'lemon-chilli-khakhra' => ['name' => 'Lemon Chilli Khakhra', 'price' => 120],
        'chorafali-khakhra' => ['name' => 'Chorafali Khakhra', 'price' => 120],
        'jiralu-khakhra' => ['name' => 'Jiralu Khakhra', 'price' => 120],
        'mobile-bajari-methi-khakhra' => ['name' => 'Bajari Methi Mobile Khakhra', 'price' => 110],
        'mobile-jeera-ajwain-khakhra' => ['name' => 'Jeera Ajwain Mobile Khakhra', 'price' => 110],
        'mobile-raagi-khakhra' => ['name' => 'Raagi Mobile Khakhra', 'price' => 110],
        'mobile-koki-bite-khakhra' => ['name' => 'Koki Bite Mobile Khakhra', 'price' => 110],
        'mobile-lasuni-palak-khakhra' => ['name' => 'Lasuni Palak Mobile Khakhra', 'price' => 110],
        'mobile-juvar-khakhra' => ['name' => 'Juvar Mobile Khakhra', 'price' => 110],
    ];
}
