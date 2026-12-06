import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\UserPortalController::store
 * @see app/Http/Controllers/UserPortalController.php:123
 * @route '/portal/batches'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/portal/batches',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\UserPortalController::store
 * @see app/Http/Controllers/UserPortalController.php:123
 * @route '/portal/batches'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\UserPortalController::store
 * @see app/Http/Controllers/UserPortalController.php:123
 * @route '/portal/batches'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\UserPortalController::store
 * @see app/Http/Controllers/UserPortalController.php:123
 * @route '/portal/batches'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\UserPortalController::store
 * @see app/Http/Controllers/UserPortalController.php:123
 * @route '/portal/batches'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
const batches = {
    store: Object.assign(store, store),
}

export default batches