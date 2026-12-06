import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
import inspections from './inspections'
import batches from './batches'
import forms from './forms'
import documents from './documents'
import password from './password'
import traineeSheets from './trainee-sheets'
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
const portal = {
    index: Object.assign(index, index),
inspections: Object.assign(inspections, inspections),
batches: Object.assign(batches, batches),
forms: Object.assign(forms, forms),
documents: Object.assign(documents, documents),
password: Object.assign(password, password),
traineeSheets: Object.assign(traineeSheets, traineeSheets),
}

export default portal