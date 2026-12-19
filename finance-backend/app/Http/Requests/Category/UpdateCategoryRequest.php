<?php

namespace App\Http\Requests\Category;

use App\Models\Category;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCategoryRequest extends FormRequest
{
    private ?Category $ownedCategory = null;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'name' => is_string($this->name) ? trim($this->name) : $this->name,
        ]);

        $this->ownedCategory = Category::query()
            ->where('user_id', $this->user()->id)
            ->find($this->route('id'));

        if (! $this->ownedCategory) {
            abort(404);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:50'],
            'type' => ['required', 'string', Rule::in(Category::types())],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Nama kategori wajib diisi.',
            'name.string' => 'Nama kategori harus berupa teks.',
            'name.min' => 'Nama kategori minimal 2 karakter.',
            'name.max' => 'Nama kategori maksimal 50 karakter.',
            'type.required' => 'Tipe kategori wajib dipilih.',
            'type.in' => 'Tipe kategori harus pemasukan atau pengeluaran.',
        ];
    }

    public function withValidator(\Illuminate\Validation\Validator $validator): void
    {
        $validator->after(function ($validator): void {
            $name = $this->input('name');
            $type = $this->input('type');

            if (! is_string($name) || ! is_string($type)) {
                return;
            }

            $category = $this->ownedCategory;

            if (! $category) {
                return;
            }

            $duplicate = Category::query()
                ->where('user_id', $this->user()->id)
                ->where('type', $type)
                ->where('id', '!=', $category->id)
                ->whereRaw('LOWER(name) = ?', [mb_strtolower($name)])
                ->exists();

            if ($duplicate) {
                $validator->errors()->add('name', 'Nama kategori sudah digunakan untuk tipe ini.');
            }

            if ($category->type !== $type && $category->transactions()->exists()) {
                $validator->errors()->add('type', 'Tipe kategori tidak dapat diubah karena kategori masih memiliki transaksi.');
            }
        });
    }
}
