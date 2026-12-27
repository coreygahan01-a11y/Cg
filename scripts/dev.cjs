const { spawn } = require('node:child_process')
const os = require('node:os')
const path = require('node:path')

const webDirectory = path.resolve(__dirname, '../sud-funnel/web')
process.env.DATA_DIR ||= path.join(os.tmpdir(), 'cg-dev', Buffer.from(webDirectory).toString('base64url'))
const app = require('../sud-funnel/server/app.js')

const server = app.listen(0, '127.0.0.1', () => {
  const vite = spawn(process.execPath, [
    path.join(webDirectory, 'node_modules/vite/bin/vite.js'),
    '--port', process.env.PORT || '3000',
    ...process.argv.slice(2),
  ], {
    cwd: webDirectory,
    env: { ...process.env, VITE_API_TARGET: `http://127.0.0.1:${server.address().port}` },
    stdio: 'inherit',
  })

  function stop(signal) {
    vite.kill(signal)
    server.close()
  }

  process.once('SIGINT', () => stop('SIGINT'))
  process.once('SIGTERM', () => stop('SIGTERM'))
  vite.once('error', (error) => {
    console.error(error.message)
    process.exitCode = 1
    server.close()
  })
  vite.once('exit', (code) => {
    process.exitCode = code ?? 0
    server.close()
  })
})
