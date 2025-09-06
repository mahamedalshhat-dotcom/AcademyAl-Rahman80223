<?php
header('Content-Type: text/html; charset=utf-8');

// الاتصال بقاعدة البيانات
$host = 'localhost';
$dbname = 'academya_alrahman';
$username = 'academya_alrahman';
$password = '89Qu1Bx^xvlA';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    
    echo "<h2>تصحيح بيانات الإدمن</h2>";
    
    // عرض جميع الاشتراكات
    $subscriptions = $pdo->query("SELECT * FROM subscriptions")->fetchAll();
    
    echo "<h3>الاشتراكات:</h3>";
    echo "<table border='1'>";
    echo "<tr><th>ID</th><th>الباقة</th><th>الحصص</th><th>الحالة</th></tr>";
    
    foreach ($subscriptions as $sub) {
        echo "<tr>";
        echo "<td>{$sub['id']}</td>";
        echo "<td>{$sub['packageName']}</td>";
        echo "<td>{$sub['sessions']}</td>";
        echo "<td>{$sub['status']}</td>";
        echo "</tr>";
    }
    echo "</table>";
    
} catch (PDOException $e) {
    echo "خطأ: " . $e->getMessage();
}
?>