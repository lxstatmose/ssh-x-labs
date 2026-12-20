const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

function setup() {
  let saved = '';
  let config;
  const errors = [];
  const fakeFs = {
    existsSync: () => saved !== '',
    readFileSync: () => saved,
    writeFileSync: (_path, value) => { saved = value; }
  };
  class Client {
    on() { return this; }
    connect(value) { config = value; }
    end() {}
  }
  const context = {
    module: { exports: {} }, Buffer, console,
    require(name) {
      if (name === 'ssh2') return { Client, utils: { parseKey: raw => ({
        type: 'ssh-ed25519', getPublicSSH: () => raw
      }) } };
      if (name === 'electron') return { app: { getPath: () => '/test-only' } };
      if (name === 'fs') return fakeFs;
      return require(name);
    }
  };
  const filename = path.resolve(__dirname, '../src/main/sshManager.js');
  vm.runInNewContext(fs.readFileSync(filename, 'utf8'), context, { filename });
  context.module.exports.connectSSH('panel', {
    host: '192.0.2.15', port: 22, username: 'labuser', password: 'test-only'
  }, () => {}, () => {}, (_id, error) => errors.push(error));
  return { get config() { return config; }, get saved() { return saved; }, errors };
}

test('FR-7: first key is saved and the same key is accepted again', () => {
  const state = setup();
  assert.equal(typeof state.config.hostVerifier, 'function');
  assert.equal(state.config.hostVerifier(Buffer.from('key-A')), true);
  assert.match(state.saved, /\[192\.0\.2\.15\]:22,ssh-ed25519,/);
  assert.equal(state.config.hostVerifier(Buffer.from('key-A')), true);
  assert.equal(state.errors.length, 0);
});

test('FR-7: changed key is rejected without replacing the trusted key', () => {
  const state = setup();
  assert.equal(typeof state.config.hostVerifier, 'function');
  state.config.hostVerifier(Buffer.from('key-A'));
  const before = state.saved;
  assert.equal(state.config.hostVerifier(Buffer.from('key-B')), false);
  assert.equal(state.saved, before);
  assert.match(state.errors[0], /Host key.*has changed/);
});
