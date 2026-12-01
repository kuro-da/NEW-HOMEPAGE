<?php
// GROWTH PLUS+ ステップメール 2〜5通目の送信（サーバーの cron で1日1回）。2026-11-07
//   php growth-step.php --dry-run              送らずに、今日送る予定だけ表示
//   php growth-step.php --dry-run --today=2026-11-20   日付を変えて予定を確認
//   php growth-step.php                        送る（送ったものは events.jsonl に記録し、二度送らない）
// 送る日・対象・飛ばす条件は growth-leads.php の gl_plan() に書いてある。
// ブラウザから開かれても何もしない（CLI 専用）。
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require __DIR__ . '/growth-leads.php';
mb_language('Japanese');
mb_internal_encoding('UTF-8');

$dry = in_array('--dry-run', $argv, true);
$today = date('Y-m-d');
foreach ($argv as $a) {
    if (preg_match('/^--today=(\d{4}-\d{2}-\d{2})$/', $a, $m)) {
        $today = $m[1];
    }
}

$plan = gl_plan(gl_read('leads.jsonl'), gl_read('events.jsonl'), $today);
echo ($dry ? '[dry-run] ' : '') . "{$today} 送信予定 " . count($plan) . " 通（保存先 " . gl_data_dir() . "）\n";

$ok = 0;
foreach ($plan as $p) {
    $l = $p['lead'];
    [$subject] = gl_step_mail($p['step'], $l);
    echo sprintf("  %d通目 %d日目 %s %s <%s> 見込み%s「%s」\n", $p['step'], $p['days'], $l['id'], $l['company'] ?? '', $l['email'], $l['score'] ?? '', $subject);
    if ($dry) {
        continue;
    }
    if (gl_send($l, $p['step'])) {
        gl_append('events.jsonl', ['type' => 'sent', 'email' => mb_strtolower($l['email']), 'id' => $l['id'], 'step' => $p['step'], 'at' => date('c')]);
        $ok++;
    } else {
        echo "    送信失敗（次回また送ります）\n";
    }
}
if (!$dry) {
    echo "送信 {$ok} 通\n";
}
