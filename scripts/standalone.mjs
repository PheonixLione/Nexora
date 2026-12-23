// Inline the local assets so this draft can be opened from disk without a server.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const read = path => readFileSync(path, 'utf8')
const types = { svg: 'image/svg+xml', webp: 'image/webp', woff2: 'font/woff2' }
function inline(path) {
  const mime = types[path.split('.').pop()]
  if (!mime) throw new Error('Unsupported file ' + path)
  return 'data:' + mime + ';base64,' + readFileSync(path).toString('base64')
}
const html = read('index.html')
  .replace(/ *<link rel="preload".*\n/g, '')
  .replace('<link rel="stylesheet" href="./styles.css">', () => '<style>\n' + read('styles.css') + '\n</style>')
  .replace(/\.\/assets\/[\w./-]+/g, inline)
  .replace('<script type="module" src="./main.js"></script>', () => '<script type="module">\n' + read('main.js') + '\n</script>')

const licences = ['space-grotesk-LICENSE.txt', 'inter-LICENSE.txt', 'simple-icons-LICENSE.md']
  .map(file => read('public/licences/' + file)).join('\n')

mkdirSync('dist', { recursive: true })
writeFileSync('dist/NEXORA.html', html + '\n<!--\n' + licences + '\n-->\n')
