import { readPosts } from './posts';

const preview = process.argv.includes('--preview');
const root = preview ? 'dist' : 'public';
const files = Object.fromEntries(
  Array.from(new Bun.Glob('**/*').scanSync(root), (path) => ['/' + path, () => new Response(Bun.file(root + '/' + path))]),
);

const server = Bun.serve({
  hostname: 'localhost',
  port: process.env.PORT ?? (preview ? 4173 : 5173),
  development: !preview,
  routes: {
    ...files,
    '/posts.json': preview ? files['/posts.json'] : async () => Response.json(await readPosts()),
    '/*': preview ? files['/index.html'] : (await import('../index.html')).default,
  },
});
console.log(server.url.href);
