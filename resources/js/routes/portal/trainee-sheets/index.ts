import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\TraineeSheetController::upsert
 * @see app/Http/Controllers/TraineeSheetController.php:36
 * @route '/portal/trainee-sheets'
 */
export const upsert = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: upsert.url(options),
    method: 'post',
})

upsert.definition = {
    methods: ["post"],
    url: '/portal/trainee-sheets',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\TraineeSheetController::upsert
 * @see app/Http/Controllers/TraineeSheetController.php:36
 * @route '/portal/trainee-sheets'
 */
upsert.url = (options?: RouteQueryOptions) => {
    return upsert.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\TraineeSheetController::upsert
 * @see app/Http/Controllers/TraineeSheetController.php:36
 * @route '/portal/trainee-sheets'
 */
upsert.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: upsert.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\TraineeSheetController::upsert
 * @see app/Http/Controllers/TraineeSheetController.php:36
 * @route '/portal/trainee-sheets'
 */
    const upsertForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: upsert.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\TraineeSheetController::upsert
 * @see app/Http/Controllers/TraineeSheetController.php:36
 * @route '/portal/trainee-sheets'
 */
        upsertForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: upsert.url(options),
            method: 'post',
        })
    
    upsert.form = upsertForm
const traineeSheets = {
    upsert: Object.assign(upsert, upsert),
}

export default traineeSheets