import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\SuperAdminController::index
 * @see app/Http/Controllers/SuperAdminController.php:26
 * @route '/dashboard'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\SuperAdminController::index
 * @see app/Http/Controllers/SuperAdminController.php:26
 * @route '/dashboard'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SuperAdminController::index
 * @see app/Http/Controllers/SuperAdminController.php:26
 * @route '/dashboard'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\SuperAdminController::index
 * @see app/Http/Controllers/SuperAdminController.php:26
 * @route '/dashboard'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\SuperAdminController::index
 * @see app/Http/Controllers/SuperAdminController.php:26
 * @route '/dashboard'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\SuperAdminController::index
 * @see app/Http/Controllers/SuperAdminController.php:26
 * @route '/dashboard'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\SuperAdminController::index
 * @see app/Http/Controllers/SuperAdminController.php:26
 * @route '/dashboard'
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
/**
* @see \App\Http\Controllers\SuperAdminController::noteInspection
 * @see app/Http/Controllers/SuperAdminController.php:100
 * @route '/super-admin/inspections/{meatInspection}/note'
 */
export const noteInspection = (args: { meatInspection: number | { id: number } } | [meatInspection: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: noteInspection.url(args, options),
    method: 'patch',
})

noteInspection.definition = {
    methods: ["patch"],
    url: '/super-admin/inspections/{meatInspection}/note',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\SuperAdminController::noteInspection
 * @see app/Http/Controllers/SuperAdminController.php:100
 * @route '/super-admin/inspections/{meatInspection}/note'
 */
noteInspection.url = (args: { meatInspection: number | { id: number } } | [meatInspection: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return noteInspection.definition.url
            .replace('{meatInspection}', parsedArgs.meatInspection.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SuperAdminController::noteInspection
 * @see app/Http/Controllers/SuperAdminController.php:100
 * @route '/super-admin/inspections/{meatInspection}/note'
 */
noteInspection.patch = (args: { meatInspection: number | { id: number } } | [meatInspection: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: noteInspection.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\SuperAdminController::noteInspection
 * @see app/Http/Controllers/SuperAdminController.php:100
 * @route '/super-admin/inspections/{meatInspection}/note'
 */
    const noteInspectionForm = (args: { meatInspection: number | { id: number } } | [meatInspection: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: noteInspection.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SuperAdminController::noteInspection
 * @see app/Http/Controllers/SuperAdminController.php:100
 * @route '/super-admin/inspections/{meatInspection}/note'
 */
        noteInspectionForm.patch = (args: { meatInspection: number | { id: number } } | [meatInspection: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: noteInspection.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    noteInspection.form = noteInspectionForm
/**
* @see \App\Http\Controllers\SuperAdminController::updatePrices
 * @see app/Http/Controllers/SuperAdminController.php:109
 * @route '/super-admin/prices'
 */
export const updatePrices = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: updatePrices.url(options),
    method: 'post',
})

updatePrices.definition = {
    methods: ["post"],
    url: '/super-admin/prices',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SuperAdminController::updatePrices
 * @see app/Http/Controllers/SuperAdminController.php:109
 * @route '/super-admin/prices'
 */
updatePrices.url = (options?: RouteQueryOptions) => {
    return updatePrices.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SuperAdminController::updatePrices
 * @see app/Http/Controllers/SuperAdminController.php:109
 * @route '/super-admin/prices'
 */
updatePrices.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: updatePrices.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SuperAdminController::updatePrices
 * @see app/Http/Controllers/SuperAdminController.php:109
 * @route '/super-admin/prices'
 */
    const updatePricesForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updatePrices.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SuperAdminController::updatePrices
 * @see app/Http/Controllers/SuperAdminController.php:109
 * @route '/super-admin/prices'
 */
        updatePricesForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updatePrices.url(options),
            method: 'post',
        })
    
    updatePrices.form = updatePricesForm
/**
* @see \App\Http\Controllers\SuperAdminController::noteBatch
 * @see app/Http/Controllers/SuperAdminController.php:131
 * @route '/super-admin/batches/{slaughterBatch}/note'
 */
export const noteBatch = (args: { slaughterBatch: number | { id: number } } | [slaughterBatch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: noteBatch.url(args, options),
    method: 'patch',
})

noteBatch.definition = {
    methods: ["patch"],
    url: '/super-admin/batches/{slaughterBatch}/note',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\SuperAdminController::noteBatch
 * @see app/Http/Controllers/SuperAdminController.php:131
 * @route '/super-admin/batches/{slaughterBatch}/note'
 */
noteBatch.url = (args: { slaughterBatch: number | { id: number } } | [slaughterBatch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return noteBatch.definition.url
            .replace('{slaughterBatch}', parsedArgs.slaughterBatch.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SuperAdminController::noteBatch
 * @see app/Http/Controllers/SuperAdminController.php:131
 * @route '/super-admin/batches/{slaughterBatch}/note'
 */
noteBatch.patch = (args: { slaughterBatch: number | { id: number } } | [slaughterBatch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: noteBatch.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\SuperAdminController::noteBatch
 * @see app/Http/Controllers/SuperAdminController.php:131
 * @route '/super-admin/batches/{slaughterBatch}/note'
 */
    const noteBatchForm = (args: { slaughterBatch: number | { id: number } } | [slaughterBatch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: noteBatch.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SuperAdminController::noteBatch
 * @see app/Http/Controllers/SuperAdminController.php:131
 * @route '/super-admin/batches/{slaughterBatch}/note'
 */
        noteBatchForm.patch = (args: { slaughterBatch: number | { id: number } } | [slaughterBatch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: noteBatch.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    noteBatch.form = noteBatchForm
/**
* @see \App\Http\Controllers\SuperAdminController::updateFormApproval
 * @see app/Http/Controllers/SuperAdminController.php:140
 * @route '/super-admin/forms/{requiredForm}/approval'
 */
export const updateFormApproval = (args: { requiredForm: number | { id: number } } | [requiredForm: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateFormApproval.url(args, options),
    method: 'patch',
})

updateFormApproval.definition = {
    methods: ["patch"],
    url: '/super-admin/forms/{requiredForm}/approval',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\SuperAdminController::updateFormApproval
 * @see app/Http/Controllers/SuperAdminController.php:140
 * @route '/super-admin/forms/{requiredForm}/approval'
 */
updateFormApproval.url = (args: { requiredForm: number | { id: number } } | [requiredForm: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return updateFormApproval.definition.url
            .replace('{requiredForm}', parsedArgs.requiredForm.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SuperAdminController::updateFormApproval
 * @see app/Http/Controllers/SuperAdminController.php:140
 * @route '/super-admin/forms/{requiredForm}/approval'
 */
updateFormApproval.patch = (args: { requiredForm: number | { id: number } } | [requiredForm: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateFormApproval.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\SuperAdminController::updateFormApproval
 * @see app/Http/Controllers/SuperAdminController.php:140
 * @route '/super-admin/forms/{requiredForm}/approval'
 */
    const updateFormApprovalForm = (args: { requiredForm: number | { id: number } } | [requiredForm: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateFormApproval.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SuperAdminController::updateFormApproval
 * @see app/Http/Controllers/SuperAdminController.php:140
 * @route '/super-admin/forms/{requiredForm}/approval'
 */
        updateFormApprovalForm.patch = (args: { requiredForm: number | { id: number } } | [requiredForm: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateFormApproval.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updateFormApproval.form = updateFormApprovalForm
/**
* @see \App\Http\Controllers\SuperAdminController::saveTrainingEvaluation
 * @see app/Http/Controllers/SuperAdminController.php:164
 * @route '/super-admin/training'
 */
export const saveTrainingEvaluation = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: saveTrainingEvaluation.url(options),
    method: 'post',
})

saveTrainingEvaluation.definition = {
    methods: ["post"],
    url: '/super-admin/training',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SuperAdminController::saveTrainingEvaluation
 * @see app/Http/Controllers/SuperAdminController.php:164
 * @route '/super-admin/training'
 */
saveTrainingEvaluation.url = (options?: RouteQueryOptions) => {
    return saveTrainingEvaluation.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SuperAdminController::saveTrainingEvaluation
 * @see app/Http/Controllers/SuperAdminController.php:164
 * @route '/super-admin/training'
 */
saveTrainingEvaluation.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: saveTrainingEvaluation.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SuperAdminController::saveTrainingEvaluation
 * @see app/Http/Controllers/SuperAdminController.php:164
 * @route '/super-admin/training'
 */
    const saveTrainingEvaluationForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: saveTrainingEvaluation.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SuperAdminController::saveTrainingEvaluation
 * @see app/Http/Controllers/SuperAdminController.php:164
 * @route '/super-admin/training'
 */
        saveTrainingEvaluationForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: saveTrainingEvaluation.url(options),
            method: 'post',
        })
    
    saveTrainingEvaluation.form = saveTrainingEvaluationForm
/**
* @see \App\Http\Controllers\SuperAdminController::promoteTrainee
 * @see app/Http/Controllers/SuperAdminController.php:245
 * @route '/super-admin/training/promote'
 */
export const promoteTrainee = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: promoteTrainee.url(options),
    method: 'post',
})

promoteTrainee.definition = {
    methods: ["post"],
    url: '/super-admin/training/promote',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SuperAdminController::promoteTrainee
 * @see app/Http/Controllers/SuperAdminController.php:245
 * @route '/super-admin/training/promote'
 */
promoteTrainee.url = (options?: RouteQueryOptions) => {
    return promoteTrainee.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SuperAdminController::promoteTrainee
 * @see app/Http/Controllers/SuperAdminController.php:245
 * @route '/super-admin/training/promote'
 */
promoteTrainee.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: promoteTrainee.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SuperAdminController::promoteTrainee
 * @see app/Http/Controllers/SuperAdminController.php:245
 * @route '/super-admin/training/promote'
 */
    const promoteTraineeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: promoteTrainee.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SuperAdminController::promoteTrainee
 * @see app/Http/Controllers/SuperAdminController.php:245
 * @route '/super-admin/training/promote'
 */
        promoteTraineeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: promoteTrainee.url(options),
            method: 'post',
        })
    
    promoteTrainee.form = promoteTraineeForm
/**
* @see \App\Http\Controllers\SuperAdminController::uploadDocument
 * @see app/Http/Controllers/SuperAdminController.php:401
 * @route '/super-admin/documents'
 */
export const uploadDocument = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: uploadDocument.url(options),
    method: 'post',
})

uploadDocument.definition = {
    methods: ["post"],
    url: '/super-admin/documents',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SuperAdminController::uploadDocument
 * @see app/Http/Controllers/SuperAdminController.php:401
 * @route '/super-admin/documents'
 */
uploadDocument.url = (options?: RouteQueryOptions) => {
    return uploadDocument.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SuperAdminController::uploadDocument
 * @see app/Http/Controllers/SuperAdminController.php:401
 * @route '/super-admin/documents'
 */
uploadDocument.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: uploadDocument.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SuperAdminController::uploadDocument
 * @see app/Http/Controllers/SuperAdminController.php:401
 * @route '/super-admin/documents'
 */
    const uploadDocumentForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: uploadDocument.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SuperAdminController::uploadDocument
 * @see app/Http/Controllers/SuperAdminController.php:401
 * @route '/super-admin/documents'
 */
        uploadDocumentForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: uploadDocument.url(options),
            method: 'post',
        })
    
    uploadDocument.form = uploadDocumentForm
/**
* @see \App\Http\Controllers\SuperAdminController::createUser
 * @see app/Http/Controllers/SuperAdminController.php:435
 * @route '/super-admin/users'
 */
export const createUser = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: createUser.url(options),
    method: 'post',
})

createUser.definition = {
    methods: ["post"],
    url: '/super-admin/users',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SuperAdminController::createUser
 * @see app/Http/Controllers/SuperAdminController.php:435
 * @route '/super-admin/users'
 */
createUser.url = (options?: RouteQueryOptions) => {
    return createUser.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SuperAdminController::createUser
 * @see app/Http/Controllers/SuperAdminController.php:435
 * @route '/super-admin/users'
 */
createUser.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: createUser.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SuperAdminController::createUser
 * @see app/Http/Controllers/SuperAdminController.php:435
 * @route '/super-admin/users'
 */
    const createUserForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: createUser.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SuperAdminController::createUser
 * @see app/Http/Controllers/SuperAdminController.php:435
 * @route '/super-admin/users'
 */
        createUserForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: createUser.url(options),
            method: 'post',
        })
    
    createUser.form = createUserForm
/**
* @see \App\Http\Controllers\SuperAdminController::updateUserRole
 * @see app/Http/Controllers/SuperAdminController.php:473
 * @route '/super-admin/users/{user}/role'
 */
export const updateUserRole = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateUserRole.url(args, options),
    method: 'patch',
})

updateUserRole.definition = {
    methods: ["patch"],
    url: '/super-admin/users/{user}/role',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\SuperAdminController::updateUserRole
 * @see app/Http/Controllers/SuperAdminController.php:473
 * @route '/super-admin/users/{user}/role'
 */
updateUserRole.url = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { user: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { user: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    user: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        user: typeof args.user === 'object'
                ? args.user.id
                : args.user,
                }

    return updateUserRole.definition.url
            .replace('{user}', parsedArgs.user.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SuperAdminController::updateUserRole
 * @see app/Http/Controllers/SuperAdminController.php:473
 * @route '/super-admin/users/{user}/role'
 */
updateUserRole.patch = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateUserRole.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\SuperAdminController::updateUserRole
 * @see app/Http/Controllers/SuperAdminController.php:473
 * @route '/super-admin/users/{user}/role'
 */
    const updateUserRoleForm = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateUserRole.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SuperAdminController::updateUserRole
 * @see app/Http/Controllers/SuperAdminController.php:473
 * @route '/super-admin/users/{user}/role'
 */
        updateUserRoleForm.patch = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateUserRole.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updateUserRole.form = updateUserRoleForm
/**
* @see \App\Http\Controllers\SuperAdminController::updateUserPermissions
 * @see app/Http/Controllers/SuperAdminController.php:487
 * @route '/super-admin/users/{user}/permissions'
 */
export const updateUserPermissions = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateUserPermissions.url(args, options),
    method: 'patch',
})

updateUserPermissions.definition = {
    methods: ["patch"],
    url: '/super-admin/users/{user}/permissions',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\SuperAdminController::updateUserPermissions
 * @see app/Http/Controllers/SuperAdminController.php:487
 * @route '/super-admin/users/{user}/permissions'
 */
updateUserPermissions.url = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { user: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { user: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    user: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        user: typeof args.user === 'object'
                ? args.user.id
                : args.user,
                }

    return updateUserPermissions.definition.url
            .replace('{user}', parsedArgs.user.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SuperAdminController::updateUserPermissions
 * @see app/Http/Controllers/SuperAdminController.php:487
 * @route '/super-admin/users/{user}/permissions'
 */
updateUserPermissions.patch = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateUserPermissions.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\SuperAdminController::updateUserPermissions
 * @see app/Http/Controllers/SuperAdminController.php:487
 * @route '/super-admin/users/{user}/permissions'
 */
    const updateUserPermissionsForm = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateUserPermissions.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SuperAdminController::updateUserPermissions
 * @see app/Http/Controllers/SuperAdminController.php:487
 * @route '/super-admin/users/{user}/permissions'
 */
        updateUserPermissionsForm.patch = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateUserPermissions.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updateUserPermissions.form = updateUserPermissionsForm
/**
* @see \App\Http\Controllers\SuperAdminController::updateUserApproval
 * @see app/Http/Controllers/SuperAdminController.php:506
 * @route '/super-admin/users/{user}/approval'
 */
export const updateUserApproval = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateUserApproval.url(args, options),
    method: 'patch',
})

updateUserApproval.definition = {
    methods: ["patch"],
    url: '/super-admin/users/{user}/approval',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\SuperAdminController::updateUserApproval
 * @see app/Http/Controllers/SuperAdminController.php:506
 * @route '/super-admin/users/{user}/approval'
 */
updateUserApproval.url = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { user: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { user: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    user: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        user: typeof args.user === 'object'
                ? args.user.id
                : args.user,
                }

    return updateUserApproval.definition.url
            .replace('{user}', parsedArgs.user.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SuperAdminController::updateUserApproval
 * @see app/Http/Controllers/SuperAdminController.php:506
 * @route '/super-admin/users/{user}/approval'
 */
updateUserApproval.patch = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateUserApproval.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\SuperAdminController::updateUserApproval
 * @see app/Http/Controllers/SuperAdminController.php:506
 * @route '/super-admin/users/{user}/approval'
 */
    const updateUserApprovalForm = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateUserApproval.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SuperAdminController::updateUserApproval
 * @see app/Http/Controllers/SuperAdminController.php:506
 * @route '/super-admin/users/{user}/approval'
 */
        updateUserApprovalForm.patch = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateUserApproval.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updateUserApproval.form = updateUserApprovalForm
/**
* @see \App\Http\Controllers\SuperAdminController::resetUserPassword
 * @see app/Http/Controllers/SuperAdminController.php:519
 * @route '/super-admin/users/{user}/password'
 */
export const resetUserPassword = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: resetUserPassword.url(args, options),
    method: 'patch',
})

resetUserPassword.definition = {
    methods: ["patch"],
    url: '/super-admin/users/{user}/password',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\SuperAdminController::resetUserPassword
 * @see app/Http/Controllers/SuperAdminController.php:519
 * @route '/super-admin/users/{user}/password'
 */
resetUserPassword.url = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { user: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { user: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    user: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        user: typeof args.user === 'object'
                ? args.user.id
                : args.user,
                }

    return resetUserPassword.definition.url
            .replace('{user}', parsedArgs.user.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SuperAdminController::resetUserPassword
 * @see app/Http/Controllers/SuperAdminController.php:519
 * @route '/super-admin/users/{user}/password'
 */
resetUserPassword.patch = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: resetUserPassword.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\SuperAdminController::resetUserPassword
 * @see app/Http/Controllers/SuperAdminController.php:519
 * @route '/super-admin/users/{user}/password'
 */
    const resetUserPasswordForm = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: resetUserPassword.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SuperAdminController::resetUserPassword
 * @see app/Http/Controllers/SuperAdminController.php:519
 * @route '/super-admin/users/{user}/password'
 */
        resetUserPasswordForm.patch = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: resetUserPassword.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    resetUserPassword.form = resetUserPasswordForm
const SuperAdminController = { index, noteInspection, updatePrices, noteBatch, updateFormApproval, saveTrainingEvaluation, promoteTrainee, uploadDocument, createUser, updateUserRole, updateUserPermissions, updateUserApproval, resetUserPassword }

export default SuperAdminController