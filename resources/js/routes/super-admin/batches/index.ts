import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\SuperAdminController::note
 * @see app/Http/Controllers/SuperAdminController.php:131
 * @route '/super-admin/batches/{slaughterBatch}/note'
 */
export const note = (args: { slaughterBatch: number | { id: number } } | [slaughterBatch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: note.url(args, options),
    method: 'patch',
})

note.definition = {
    methods: ["patch"],
    url: '/super-admin/batches/{slaughterBatch}/note',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\SuperAdminController::note
 * @see app/Http/Controllers/SuperAdminController.php:131
 * @route '/super-admin/batches/{slaughterBatch}/note'
 */
note.url = (args: { slaughterBatch: number | { id: number } } | [slaughterBatch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { slaughterBatch: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { slaughterBatch: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    slaughterBatch: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        slaughterBatch: typeof args.slaughterBatch === 'object'
                ? args.slaughterBatch.id
                : args.slaughterBatch,
                }

    return note.definition.url
            .replace('{slaughterBatch}', parsedArgs.slaughterBatch.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SuperAdminController::note
 * @see app/Http/Controllers/SuperAdminController.php:131
 * @route '/super-admin/batches/{slaughterBatch}/note'
 */
note.patch = (args: { slaughterBatch: number | { id: number } } | [slaughterBatch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: note.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\SuperAdminController::note
 * @see app/Http/Controllers/SuperAdminController.php:131
 * @route '/super-admin/batches/{slaughterBatch}/note'
 */
    const noteForm = (args: { slaughterBatch: number | { id: number } } | [slaughterBatch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: note.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SuperAdminController::note
 * @see app/Http/Controllers/SuperAdminController.php:131
 * @route '/super-admin/batches/{slaughterBatch}/note'
 */
        noteForm.patch = (args: { slaughterBatch: number | { id: number } } | [slaughterBatch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: note.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    note.form = noteForm
const batches = {
    note: Object.assign(note, note),
}

export default batches