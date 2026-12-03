const { existsSync } = require('node:fs')
const { loadEnvFile } = require('node:process')
if (existsSync('.env.test.local')) loadEnvFile('.env.test.local')

const base = require('./jest-e2e.cjs')

module.exports = {
  ...base,
  testTimeout: 30000,
  testMatch: ['<rootDir>/test/database/**/*.db-spec.ts'],
}
