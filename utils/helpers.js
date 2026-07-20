/** @returns {string} */
function generateRid() {
  return `${Date.now()}${Math.floor(Math.random() * 1e6)}`.padEnd(29, '0').slice(0, 29);
}

/** @returns {string} */
function generatePhone() {
  return `09${Math.floor(10000000 + Math.random() * 89999999)}`;
}

/** @returns {string} */
function uniqueSuffix() {
  return Date.now().toString().slice(-8);
}

module.exports = { generateRid, generatePhone, uniqueSuffix };
