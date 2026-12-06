import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\UserPortalController::index
 * @see app/Http/Controllers/UserPortalController.php:26
 * @route '/portal'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/portal',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\UserPortalController::index
 * @see app/Http/Controllers/UserPortalController.php:26
 * @route '/portal'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\UserPortalController::index
 * @see app/Http/Controllers/UserPortalController.php:26
 * @route '/portal'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\UserPortalController::index
 * @see app/Http/Controllers/UserPortalController.php:26
 * @route '/portal'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\UserPortalController::index
 * @see app/Http/Controllers/UserPortalController.php:26
 * @route '/portal'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\UserPortalController::index
 * @see app/Http/Controllers/UserPortalController.php:26
 * @route '/portal'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\UserPortalController::index
 * @see app/Http/Controllers/UserPortalController.php:26
 * @route '/portal'
 */
        indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index.form = indexForm
/**
* @see \App\Http\Controllers\UserPortalController::storeInspection
 * @see app/Http/Controllers/UserPortalController.php:97
 * @route '/portal/inspections'
 */
export const storeInspection = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeInspection.url(options),
    method: 'post',
})

storeInspection.definition = {
    methods: ["post"],
    url: '/portal/inspections',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\UserPortalController::storeInspection
 * @see app/Http/Controllers/UserPortalController.php:97
 * @route '/portal/inspections'
 */
storeInspection.url = (options?: RouteQueryOptions) => {
    return storeInspection.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\UserPortalController::storeInspection
 * @see app/Http/Controllers/UserPortalController.php:97
 * @route '/portal/inspections'
 */
storeInspection.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeInspection.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\UserPortalController::storeInspection
 * @see app/Http/Controllers/UserPortalController.php:97
 * @route '/portal/inspections'
 */
    const storeInspectionForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storeInspection.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\UserPortalController::storeInspection
 * @see app/Http/Controllers/UserPortalController.php:97
 * @route '/portal/inspections'
 */
        storeInspectionForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storeInspection.url(options),
            method: 'post',
        })
    
    storeInspection.form = storeInspectionForm
/**
* @see \App\Http\Controllers\UserPortalController::storeBatch
 * @see app/Http/Controllers/UserPortalController.php:123
 * @route '/portal/batches'
 */
export const storeBatch = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeBatch.url(options),
    method: 'post',
})

storeBatch.definition = {
    methods: ["post"],
    url: '/portal/batches',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\UserPortalController::storeBatch
 * @see app/Http/Controllers/UserPortalController.php:123
 * @route '/portal/batches'
 */
storeBatch.url = (options?: RouteQueryOptions) => {
    return storeBatch.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\UserPortalController::storeBatch
 * @see app/Http/Controllers/UserPortalController.php:123
 * @route '/portal/batches'
 */
storeBatch.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeBatch.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\UserPortalController::storeBatch
 * @see app/Http/Controllers/UserPortalController.php:123
 * @route '/portal/batches'
 */
    const storeBatchForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storeBatch.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\UserPortalController::storeBatch
 * @see app/Http/Controllers/UserPortalController.php:123
 * @route '/portal/batches'
 */
        storeBatchForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storeBatch.url(options),
            method: 'post',
        })
    
    storeBatch.form = storeBatchForm
/**
* @see \App\Http\Controllers\UserPortalController::storeForm
 * @see app/Http/Controllers/UserPortalController.php:149
 * @route '/portal/forms'
 */
export const storeForm = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeForm.url(options),
    method: 'post',
})

storeForm.definition = {
    methods: ["post"],
    url: '/portal/forms',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\UserPortalController::storeForm
 * @see app/Http/Controllers/UserPortalController.php:149
 * @route '/portal/forms'
 */
storeForm.url = (options?: RouteQueryOptions) => {
    return storeForm.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\UserPortalController::storeForm
 * @see app/Http/Controllers/UserPortalController.php:149
 * @route '/portal/forms'
 */
storeForm.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeForm.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\UserPortalController::storeForm
 * @see app/Http/Controllers/UserPortalController.php:149
 * @route '/portal/forms'
 */
    const storeFormForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storeForm.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\UserPortalController::storeForm
 * @see app/Http/Controllers/UserPortalController.php:149
 * @route '/portal/forms'
 */
        storeFormForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storeForm.url(options),
            method: 'post',
        })
    
    storeForm.form = storeFormForm
/**
* @see \App\Http\Controllers\UserPortalController::resubmitForm
 * @see app/Http/Controllers/UserPortalController.php:184
 * @route '/portal/forms/{requiredForm}/resubmit'
 */
export const resubmitForm = (args: { requiredForm: number | { id: number } } | [requiredForm: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resubmitForm.url(args, options),
    method: 'post',
})

resubmitForm.definition = {
    methods: ["post"],
    url: '/portal/forms/{requiredForm}/resubmit',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\UserPortalController::resubmitForm
 * @see app/Http/Controllers/UserPortalController.php:184
 * @route '/portal/forms/{requiredForm}/resubmit'
 */
resubmitForm.url = (args: { requiredForm: number | { id: number } } | [requiredForm: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { requiredForm: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { requiredForm: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    requiredForm: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        requiredForm: typeof args.requiredForm === 'object'
                ? args.requiredForm.id
                : args.requiredForm,
                }

    return resubmitForm.definition.url
            .replace('{requiredForm}', parsedArgs.requiredForm.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\UserPortalController::resubmitForm
 * @see app/Http/Controllers/UserPortalController.php:184
 * @route '/portal/forms/{requiredForm}/resubmit'
 */
resubmitForm.post = (args: { requiredForm: number | { id: number } } | [requiredForm: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resubmitForm.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\UserPortalController::resubmitForm
 * @see app/Http/Controllers/UserPortalController.php:184
 * @route '/portal/forms/{requiredForm}/resubmit'
 */
    const resubmitFormForm = (args: { requiredForm: number | { id: number } } | [requiredForm: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: resubmitForm.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\UserPortalController::resubmitForm
 * @see app/Http/Controllers/UserPortalController.php:184
 * @route '/portal/forms/{requiredForm}/resubmit'
 */
        resubmitFormForm.post = (args: { requiredForm: number | { id: number } } | [requiredForm: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: resubmitForm.url(args, options),
            method: 'post',
        })
    
    resubmitForm.form = resubmitFormForm
/**
* @see \App\Http\Controllers\UserPortalController::approveForm
 * @see app/Http/Controllers/UserPortalController.php:211
 * @route '/portal/forms/{requiredForm}/approval'
 */
export const approveForm = (args: { requiredForm: number | { id: number } } | [requiredForm: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: approveForm.url(args, options),
    method: 'patch',
})

approveForm.definition = {
    methods: ["patch"],
    url: '/portal/forms/{requiredForm}/approval',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\UserPortalController::approveForm
 * @see app/Http/Controllers/UserPortalController.php:211
 * @route '/portal/forms/{requiredForm}/approval'
 */
approveForm.url = (args: { requiredForm: number | { id: number } } | [requiredForm: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { requiredForm: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { requiredForm: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    requiredForm: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        requiredForm: typeof args.requiredForm === 'object'
                ? args.requiredForm.id
                : args.requiredForm,
                }

    return approveForm.definition.url
            .replace('{requiredForm}', parsedArgs.requiredForm.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\UserPortalController::approveForm
 * @see app/Http/Controllers/UserPortalController.php:211
 * @route '/portal/forms/{requiredForm}/approval'
 */
approveForm.patch = (args: { requiredForm: number | { id: number } } | [requiredForm: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: approveForm.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\UserPortalController::approveForm
 * @see app/Http/Controllers/UserPortalController.php:211
 * @route '/portal/forms/{requiredForm}/approval'
 */
    const approveFormForm = (args: { requiredForm: number | { id: number } } | [requiredForm: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: approveForm.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\UserPortalController::approveForm
 * @see app/Http/Controllers/UserPortalController.php:211
 * @route '/portal/forms/{requiredForm}/approval'
 */
        approveFormForm.patch = (args: { requiredForm: number | { id: number } } | [requiredForm: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: approveForm.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    approveForm.form = approveFormForm
/**
* @see \App\Http\Controllers\UserPortalController::uploadDocument
 * @see app/Http/Controllers/UserPortalController.php:260
 * @route '/portal/documents'
 */
export const uploadDocument = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: uploadDocument.url(options),
    method: 'post',
})

uploadDocument.definition = {
    methods: ["post"],
    url: '/portal/documents',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\UserPortalController::uploadDocument
 * @see app/Http/Controllers/UserPortalController.php:260
 * @route '/portal/documents'
 */
uploadDocument.url = (options?: RouteQueryOptions) => {
    return uploadDocument.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\UserPortalController::uploadDocument
 * @see app/Http/Controllers/UserPortalController.php:260
 * @route '/portal/documents'
 */
uploadDocument.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: uploadDocument.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\UserPortalController::uploadDocument
 * @see app/Http/Controllers/UserPortalController.php:260
 * @route '/portal/documents'
 */
    const uploadDocumentForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: uploadDocument.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\UserPortalController::uploadDocument
 * @see app/Http/Controllers/UserPortalController.php:260
 * @route '/portal/documents'
 */
        uploadDocumentForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: uploadDocument.url(options),
            method: 'post',
        })
    
    uploadDocument.form = uploadDocumentForm
/**
* @see \App\Http\Controllers\UserPortalController::updateOwnPassword
 * @see app/Http/Controllers/UserPortalController.php:237
 * @route '/portal/password'
 */
export const updateOwnPassword = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateOwnPassword.url(options),
    method: 'patch',
})

updateOwnPassword.definition = {
    methods: ["patch"],
    url: '/portal/password',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\UserPortalController::updateOwnPassword
 * @see app/Http/Controllers/UserPortalController.php:237
 * @route '/portal/password'
 */
updateOwnPassword.url = (options?: RouteQueryOptions) => {
    return updateOwnPassword.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\UserPortalController::updateOwnPassword
 * @see app/Http/Controllers/UserPortalController.php:237
 * @route '/portal/password'
 */
updateOwnPassword.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateOwnPassword.url(options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\UserPortalController::updateOwnPassword
 * @see app/Http/Controllers/UserPortalController.php:237
 * @route '/portal/password'
 */
    const updateOwnPasswordForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateOwnPassword.url({
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\UserPortalController::updateOwnPassword
 * @see app/Http/Controllers/UserPortalController.php:237
 * @route '/portal/password'
 */
        updateOwnPasswordForm.patch = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateOwnPassword.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updateOwnPassword.form = updateOwnPasswordForm
const UserPortalController = { index, storeInspection, storeBatch, storeForm, resubmitForm, approveForm, uploadDocument, updateOwnPassword }

export default UserPortalController