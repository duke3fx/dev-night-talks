import { basename } from 'node:path';
import { cp, rm } from 'node:fs/promises';
import tailwind from 'bun-plugin-tailwind';
import { readPosts } from './posts';

await rm('dist', { recursive: true, force: true });
let latinFont = '';
const build = await Bun.build({
  entrypoints: ['./index.html'],
  outdir: './dist',
  publicPath: '/',
  target: 'browser',
  minify: true,
  splitting: true,
  plugins: [
    tailwind,
    {
      name: 'jetbrains-mono',
      setup(builder) {
        builder.onResolve({ filter: /jetbrains-mono-latin(-ext)?-wght-normal\.woff2$/ }, async ({ path }) => {
          const font = Bun.file(Bun.resolveSync(path, import.meta.dir));
          const hash = Bun.hash(await font.bytes()).toString(16);
          const url = '/fonts/' + basename(path, '.woff2') + '-' + hash + '.woff2';
          await Bun.write('dist' + url, font);
          if (path.endsWith('mono-latin-wght-normal.woff2')) latinFont = url;
          return { path: url, external: true };
        });
      },
    },
  ],
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
});
console.log(build.outputs.length, 'archivos generados');
await cp('public', 'dist', { recursive: true });
await Bun.write('dist/posts.json', JSON.stringify(await readPosts()));
if (latinFont) {
  const html = await Bun.file('dist/index.html').text();
  const preload = `<link rel="preload" as="font" type="font/woff2" href="${latinFont}" crossorigin>`;
  await Bun.write('dist/index.html', html.replace('</head>', preload + '</head>'));
}
