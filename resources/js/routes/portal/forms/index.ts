import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\UserPortalController::store
 * @see app/Http/Controllers/UserPortalController.php:149
 * @route '/portal/forms'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/portal/forms',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\UserPortalController::store
 * @see app/Http/Controllers/UserPortalController.php:149
 * @route '/portal/forms'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\UserPortalController::store
 * @see app/Http/Controllers/UserPortalController.php:149
 * @route '/portal/forms'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\UserPortalController::store
 * @see app/Http/Controllers/UserPortalController.php:149
 * @route '/portal/forms'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\UserPortalController::store
 * @see app/Http/Controllers/UserPortalController.php:149
 * @route '/portal/forms'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\UserPortalController::resubmit
 * @see app/Http/Controllers/UserPortalController.php:184
 * @route '/portal/forms/{requiredForm}/resubmit'
 */
export const resubmit = (args: { requiredForm: number | { id: number } } | [requiredForm: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resubmit.url(args, options),
    method: 'post',
})

resubmit.definition = {
    methods: ["post"],
    url: '/portal/forms/{requiredForm}/resubmit',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\UserPortalController::resubmit
 * @see app/Http/Controllers/UserPortalController.php:184
 * @route '/portal/forms/{requiredForm}/resubmit'
 */
resubmit.url = (args: { requiredForm: number | { id: number } } | [requiredForm: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return resubmit.definition.url
            .replace('{requiredForm}', parsedArgs.requiredForm.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\UserPortalController::resubmit
 * @see app/Http/Controllers/UserPortalController.php:184
 * @route '/portal/forms/{requiredForm}/resubmit'
 */
resubmit.post = (args: { requiredForm: number | { id: number } } | [requiredForm: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resubmit.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\UserPortalController::resubmit
 * @see app/Http/Controllers/UserPortalController.php:184
 * @route '/portal/forms/{requiredForm}/resubmit'
 */
    const resubmitForm = (args: { requiredForm: number | { id: number } } | [requiredForm: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: resubmit.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\UserPortalController::resubmit
 * @see app/Http/Controllers/UserPortalController.php:184
 * @route '/portal/forms/{requiredForm}/resubmit'
 */
        resubmitForm.post = (args: { requiredForm: number | { id: number } } | [requiredForm: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: resubmit.url(args, options),
            method: 'post',
        })
    
    resubmit.form = resubmitForm
/**
* @see \App\Http\Controllers\UserPortalController::approval
 * @see app/Http/Controllers/UserPortalController.php:211
 * @route '/portal/forms/{requiredForm}/approval'
 */
export const approval = (args: { requiredForm: number | { id: number } } | [requiredForm: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: approval.url(args, options),
    method: 'patch',
})

approval.definition = {
    methods: ["patch"],
    url: '/portal/forms/{requiredForm}/approval',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\UserPortalController::approval
 * @see app/Http/Controllers/UserPortalController.php:211
 * @route '/portal/forms/{requiredForm}/approval'
 */
approval.url = (args: { requiredForm: number | { id: number } } | [requiredForm: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return approval.definition.url
            .replace('{requiredForm}', parsedArgs.requiredForm.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\UserPortalController::approval
 * @see app/Http/Controllers/UserPortalController.php:211
 * @route '/portal/forms/{requiredForm}/approval'
 */
approval.patch = (args: { requiredForm: number | { id: number } } | [requiredForm: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: approval.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\UserPortalController::approval
 * @see app/Http/Controllers/UserPortalController.php:211
 * @route '/portal/forms/{requiredForm}/approval'
 */
    const approvalForm = (args: { requiredForm: number | { id: number } } | [requiredForm: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: approval.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\UserPortalController::approval
 * @see app/Http/Controllers/UserPortalController.php:211
 * @route '/portal/forms/{requiredForm}/approval'
 */
        approvalForm.patch = (args: { requiredForm: number | { id: number } } | [requiredForm: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: approval.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    approval.form = approvalForm
const forms = {
    store: Object.assign(store, store),
resubmit: Object.assign(resubmit, resubmit),
approval: Object.assign(approval, approval),
}

export default forms