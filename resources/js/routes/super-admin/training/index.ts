import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\SuperAdminController::save
 * @see app/Http/Controllers/SuperAdminController.php:164
 * @route '/super-admin/training'
 */
export const save = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: save.url(options),
    method: 'post',
})

save.definition = {
    methods: ["post"],
    url: '/super-admin/training',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SuperAdminController::save
 * @see app/Http/Controllers/SuperAdminController.php:164
 * @route '/super-admin/training'
 */
save.url = (options?: RouteQueryOptions) => {
    return save.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SuperAdminController::save
 * @see app/Http/Controllers/SuperAdminController.php:164
 * @route '/super-admin/training'
 */
save.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: save.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SuperAdminController::save
 * @see app/Http/Controllers/SuperAdminController.php:164
 * @route '/super-admin/training'
 */
    const saveForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: save.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SuperAdminController::save
 * @see app/Http/Controllers/SuperAdminController.php:164
 * @route '/super-admin/training'
 */
        saveForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: save.url(options),
            method: 'post',
        })
    
    save.form = saveForm
/**
* @see \App\Http\Controllers\SuperAdminController::promote
 * @see app/Http/Controllers/SuperAdminController.php:245
 * @route '/super-admin/training/promote'
 */
export const promote = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: promote.url(options),
    method: 'post',
})

promote.definition = {
    methods: ["post"],
    url: '/super-admin/training/promote',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SuperAdminController::promote
 * @see app/Http/Controllers/SuperAdminController.php:245
 * @route '/super-admin/training/promote'
 */
promote.url = (options?: RouteQueryOptions) => {
    return promote.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SuperAdminController::promote
 * @see app/Http/Controllers/SuperAdminController.php:245
 * @route '/super-admin/training/promote'
 */
promote.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: promote.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SuperAdminController::promote
 * @see app/Http/Controllers/SuperAdminController.php:245
 * @route '/super-admin/training/promote'
 */
    const promoteForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: promote.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SuperAdminController::promote
 * @see app/Http/Controllers/SuperAdminController.php:245
 * @route '/super-admin/training/promote'
 */
        promoteForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: promote.url(options),
            method: 'post',
        })
    
    promote.form = promoteForm
const training = {
    save: Object.assign(save, save),
promote: Object.assign(promote, promote),
}

export default training