const argon2 = require('argon2');

const hash = async (password) => argon2.hash(password);

const verify = async (hash, password) => argon2.verify(hash, password);

module.exports = { hash, verify };
