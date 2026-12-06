import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\UserPortalController::store
 * @see app/Http/Controllers/UserPortalController.php:97
 * @route '/portal/inspections'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/portal/inspections',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\UserPortalController::store
 * @see app/Http/Controllers/UserPortalController.php:97
 * @route '/portal/inspections'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\UserPortalController::store
 * @see app/Http/Controllers/UserPortalController.php:97
 * @route '/portal/inspections'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\UserPortalController::store
 * @see app/Http/Controllers/UserPortalController.php:97
 * @route '/portal/inspections'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\UserPortalController::store
 * @see app/Http/Controllers/UserPortalController.php:97
 * @route '/portal/inspections'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
const inspections = {
    store: Object.assign(store, store),
}

export default inspections