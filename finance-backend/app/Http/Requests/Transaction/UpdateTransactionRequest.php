<?php

namespace App\Http\Requests\Transaction;

use App\Models\Transaction;

class UpdateTransactionRequest extends TransactionRequest
{
    protected function prepareForValidation(): void
    {
        parent::prepareForValidation();

        $exists = Transaction::query()
            ->where('user_id', $this->user()->id)
            ->whereKey($this->route('id'))
            ->exists();

        if (! $exists) {
            abort(404);
        }
    }
}
