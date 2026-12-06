import inertia from '@inertiajs/vite';
import { wayfinder } from '@laravel/vite-plugin-wayfinder';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { bunny } from 'laravel-vite-plugin/fonts';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            refresh: true,
            fonts: [
                bunny('Instrument Sans', {
                    weights: [400, 500, 600],
                }),
            ],
        }),
        inertia(),
        react(),
        tailwindcss(),
        wayfinder({
            formVariants: true,
        }),
        {
            name: 'laravel-rollup-input-bridge',
            enforce: 'post',
            config(config) {
                const buildCfg = config.build as
                    | (typeof config.build & {
                          rolldownOptions?: { input?: unknown };
                      })
                    | undefined;
                const input =
                    buildCfg?.rollupOptions?.input ??
                    buildCfg?.rolldownOptions?.input;
                if (input) {
                    return {
                        build: {
                            rollupOptions: {
                                input: input as string | string[],
                            },
                        },
                    };
                }
            },
        },
    ],
    server: {
        watch: {
            ignored: [
                '**/.agents/**',
                '**/.claude/**',
                '**/.cursor/**',
                '**/.junie/**',
                '**/vendor/**',
            ],
        },
    },
});
