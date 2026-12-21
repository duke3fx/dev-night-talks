export async function readPosts() {
  const files = Array.from(new Bun.Glob('*.md').scanSync('content/blog')).sort();
  return Object.fromEntries(await Promise.all(files.map(async (file) => [file, await Bun.file('content/blog/' + file).text()])));
}
