<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('budget_revisions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('budget_period_id')->constrained()->cascadeOnDelete();
            $table->foreignId('budget_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();
            $table->string('category_name', 50);
            $table->string('action', 20);
            $table->decimal('planned_amount_before', 15, 2)->nullable();
            $table->decimal('planned_amount_after', 15, 2)->nullable();
            $table->decimal('alert_threshold_before', 5, 2)->nullable();
            $table->decimal('alert_threshold_after', 5, 2)->nullable();
            $table->timestamps();

            $table->index(['budget_period_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('budget_revisions');
    }
};
