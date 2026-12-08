<?php

namespace App\Exceptions;

use Throwable;

class UnauthorizedModuleException extends SlaughterhouseException
{
    /**
     * @param  array<string, mixed>  $context
     */
    public function __construct(
        string $message = 'You do not have permission to perform this action.',
        array $context = [],
        ?Throwable $previous = null,
    ) {
        parent::__construct(
            message: $message,
            statusCode: 403,
            errorCode: 'UNAUTHORIZED_MODULE_ACCESS',
            context: $context,
            previous: $previous,
        );
    }
}
