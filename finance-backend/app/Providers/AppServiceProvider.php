<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        RateLimiter::for('login', function (Request $request): array {
            $email = Str::lower((string) $request->input('email'));

            return [
                Limit::perMinute(10)->by('login:email:'.$email.'|'.$request->ip()),
                Limit::perMinute(30)->by('login:ip:'.$request->ip()),
            ];
        });

        RateLimiter::for('register', function (Request $request): Limit {
            return Limit::perMinute(10)->by('register:ip:'.$request->ip());
        });

        RateLimiter::for('finance', function (Request $request): Limit {
            $identity = $request->user()?->id ?? $request->ip();

            return Limit::perMinute(120)->by('finance:'.$identity);
        });
    }
}
