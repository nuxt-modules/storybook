import type { Plugin } from 'vite'

// #1049 alias vue to absolute esm-bundler path
export function vueBundlerAliasPlugin(vueBundlerPath: string): Plugin {
  return {
    name: 'nuxt-storybook:vue-bundler-alias',
    // Nuxt set it in vite config
    enforce: 'post',
    config: () => ({ resolve: { alias: { vue: vueBundlerPath } } }),
  }
}
