import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\TraineePortalController::index
 * @see app/Http/Controllers/TraineePortalController.php:23
 * @route '/trainee'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/trainee',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\TraineePortalController::index
 * @see app/Http/Controllers/TraineePortalController.php:23
 * @route '/trainee'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\TraineePortalController::index
 * @see app/Http/Controllers/TraineePortalController.php:23
 * @route '/trainee'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\TraineePortalController::index
 * @see app/Http/Controllers/TraineePortalController.php:23
 * @route '/trainee'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\TraineePortalController::index
 * @see app/Http/Controllers/TraineePortalController.php:23
 * @route '/trainee'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\TraineePortalController::index
 * @see app/Http/Controllers/TraineePortalController.php:23
 * @route '/trainee'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\TraineePortalController::index
 * @see app/Http/Controllers/TraineePortalController.php:23
 * @route '/trainee'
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
const TraineePortalController = { index }

export default TraineePortalController