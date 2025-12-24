const pgp = require('pg-promise')(/* options */)
const db = pgp('postgres://postgres:1995@localhost:5432/postgres')

module.exports = db