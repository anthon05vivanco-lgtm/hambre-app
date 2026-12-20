// Uso: npm run hash -- "TuClaveSegura"
const bcrypt = require('bcryptjs')
const clave = process.argv[2]
if (!clave) {
  console.log('Uso: npm run hash -- "TuClaveSegura"')
  process.exit(1)
}
bcrypt.hash(clave, 10).then((hash) => {
  console.log('\nCopia esta línea en tu archivo .env:\n')
  console.log(`ADMIN_PASSWORD_HASH='${hash}'\n`)
})
