import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\SuperAdminController::note
 * @see app/Http/Controllers/SuperAdminController.php:100
 * @route '/super-admin/inspections/{meatInspection}/note'
 */
export const note = (args: { meatInspection: number | { id: number } } | [meatInspection: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: note.url(args, options),
    method: 'patch',
})

note.definition = {
    methods: ["patch"],
    url: '/super-admin/inspections/{meatInspection}/note',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\SuperAdminController::note
 * @see app/Http/Controllers/SuperAdminController.php:100
 * @route '/super-admin/inspections/{meatInspection}/note'
 */
note.url = (args: { meatInspection: number | { id: number } } | [meatInspection: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { meatInspection: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { meatInspection: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    meatInspection: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        meatInspection: typeof args.meatInspection === 'object'
                ? args.meatInspection.id
                : args.meatInspection,
                }

    return note.definition.url
            .replace('{meatInspection}', parsedArgs.meatInspection.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SuperAdminController::note
 * @see app/Http/Controllers/SuperAdminController.php:100
 * @route '/super-admin/inspections/{meatInspection}/note'
 */
note.patch = (args: { meatInspection: number | { id: number } } | [meatInspection: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: note.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\SuperAdminController::note
 * @see app/Http/Controllers/SuperAdminController.php:100
 * @route '/super-admin/inspections/{meatInspection}/note'
 */
    const noteForm = (args: { meatInspection: number | { id: number } } | [meatInspection: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
 * @see app/Http/Controllers/SuperAdminController.php:100
 * @route '/super-admin/inspections/{meatInspection}/note'
 */
        noteForm.patch = (args: { meatInspection: number | { id: number } } | [meatInspection: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: note.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    note.form = noteForm
const inspections = {
    note: Object.assign(note, note),
}

export default inspections