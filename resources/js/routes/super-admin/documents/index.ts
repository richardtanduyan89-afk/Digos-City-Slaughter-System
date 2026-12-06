import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\SuperAdminController::store
 * @see app/Http/Controllers/SuperAdminController.php:401
 * @route '/super-admin/documents'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/super-admin/documents',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SuperAdminController::store
 * @see app/Http/Controllers/SuperAdminController.php:401
 * @route '/super-admin/documents'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SuperAdminController::store
 * @see app/Http/Controllers/SuperAdminController.php:401
 * @route '/super-admin/documents'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SuperAdminController::store
 * @see app/Http/Controllers/SuperAdminController.php:401
 * @route '/super-admin/documents'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SuperAdminController::store
 * @see app/Http/Controllers/SuperAdminController.php:401
 * @route '/super-admin/documents'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
const documents = {
    store: Object.assign(store, store),
}

export default documents