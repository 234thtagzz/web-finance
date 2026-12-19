<?php

namespace App\Services\Budget;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class BudgetRecommendationAiClient
{
    public function isConfigured(): bool
    {
        return (bool) config('services.ai.enabled', false)
            && filled(config('services.ai.api_key'))
            && filled(config('services.ai.base_url'))
            && filled(config('services.ai.model'));
    }

    /**
     * @param  array<string, mixed>  $context
     * @return array<string, mixed>|null
     */
    public function recommend(array $context): ?array
    {
        if (! $this->isConfigured()) {
            return null;
        }

        try {
            $response = Http::timeout(max(1, (int) config('services.ai.timeout', 20)))
                ->connectTimeout(5)
                ->withToken((string) config('services.ai.api_key'))
                ->acceptJson()
                ->asJson()
                ->post(rtrim((string) config('services.ai.base_url'), '/').'/chat/completions', [
                    'model' => (string) config('services.ai.model'),
                    'temperature' => 0.2,
                    'response_format' => ['type' => 'json_object'],
                    'messages' => [
                        ['role' => 'system', 'content' => $this->systemPrompt()],
                        [
                            'role' => 'user',
                            'content' => json_encode($context, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR),
                        ],
                    ],
                ]);

            if (! $response->successful()) {
                return null;
            }

            $content = $response->json('choices.0.message.content');

            if (! is_string($content) || trim($content) === '') {
                return null;
            }

            $decoded = json_decode($this->stripCodeFence($content), true, 512, JSON_THROW_ON_ERROR);

            return is_array($decoded) ? $decoded : null;
        } catch (Throwable $exception) {
            Log::warning('Rekomendasi AI tidak tersedia; memakai perhitungan deterministik.', [
                'exception' => $exception::class,
            ]);

            return null;
        }
    }

    private function stripCodeFence(string $content): string
    {
        $trimmed = trim($content);

        if (preg_match('/^```(?:json)?\s*(.*?)\s*```$/is', $trimmed, $matches)) {
            return $matches[1];
        }

        return $trimmed;
    }

    private function systemPrompt(): string
    {
        return <<<'PROMPT'
You are a personal finance budget analyst for an Indonesian student budgeting app based in Surakarta (Solo), Central Java, Indonesia.
All monetary values are in Indonesian Rupiah (Rp) and must be expressed as decimal strings without currency symbols or thousand separators (e.g. "250000.00").
Use only the provided data; do not invent categories, income, debts, or personal details.
Priority categories (priority=true) should receive stronger consideration.
Historical amounts are aggregates; when history is insufficient, give a conservative estimate.
Respond in Indonesian for summary and reason fields.

Consider Indonesian cost of living in Surakarta when suggesting amounts:
- Food (makanan): daily meals typically Rp 30.000 - Rp 70.000 per day depending on lifestyle.
- Transport (transportasi): monthly city transport typically Rp 200.000 - Rp 600.000.
- Boarding/lodging (kos): monthly rent typically Rp 1.000.000 - Rp 2.500.000.
- Education (akademik): monthly costs vary; use historical data if available.
- Entertainment (hiburan): discretionary, keep modest relative to essentials.
- Emergency (darurat): reserve a small buffer.

Return ONLY a valid JSON object (no markdown) with this exact shape:
{
  "summary": "ringkasan analisis singkat",
  "categories": [
    {
      "category_id": 1,
      "recommended_amount": "string angka desimal dua digit tanpa simbol mata uang atau pemisah ribuan",
      "reason": "alasan singkat berbasis data",
      "confidence": "high|medium|low"
    }
  ]
}

Rules:
- Include every category_id from the input exactly once and no other category_id.
- recommended_amount must be a non-negative decimal string such as "250000.00".
- Keep the sum of all recommended_amount values less than or equal to the remaining_amount in the context.
- If already_allocated_categories is present, those categories are already budgeted; do not recommend them again unless they also appear in the categories list.
- Use historical_average_amount as the strongest signal for realistic Solo pricing when available.
PROMPT;
    }
}
