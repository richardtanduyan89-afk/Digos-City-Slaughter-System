<?php

namespace App\Exceptions;

use Throwable;

class ExternalApiException extends SlaughterhouseException
{
    /**
     * @param  array<string, mixed>  $context
     */
    public function __construct(
        string $message = 'External weather service is temporarily unavailable.',
        array $context = [],
        ?Throwable $previous = null,
    ) {
        parent::__construct(
            message: $message,
            statusCode: 503,
            errorCode: 'EXTERNAL_API_UNAVAILABLE',
            context: $context,
            previous: $previous,
        );
    }
}
