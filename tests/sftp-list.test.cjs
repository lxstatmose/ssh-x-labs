const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Each test loads a fresh real manager. Only Electron and the SSH transport
// are replaced, so no remote server or graphical session is needed.
function loadManager(entries) {
  const calls = [];
  class Client {
    on() { return this; }
    connect() {}
    end() {}
    sftp(callback) {
      callback(null, {
        readdir(remotePath, done) {
          calls.push(remotePath);
          done(null, entries);
        }
      });
      return this;
    }
  }
  const filename = path.resolve(__dirname, '../src/main/sshManager.js');
  const context = {
    module: { exports: {} },
    console,
    Buffer,
    require(name) {
      if (name === 'ssh2') return { Client };
      if (name === 'electron') return { app: { getPath: () => '/unused-test-user-data' } };
      return require(name);
    }
  };
  vm.runInNewContext(fs.readFileSync(filename, 'utf8'), context, { filename });
  return { manager: context.module.exports, calls };
}

test('US-5 / FR-5: empty remote directory returns an empty list', async () => {
  const { manager, calls } = loadManager([]);
  manager.connectSSH('lab-panel-1', {
    host: '192.0.2.15', port: 22, username: 'labuser', password: 'test-only'
  }, () => {}, () => {}, () => {});
  const result = await manager.sftpList('lab-panel-1', '/home/labuser/empty');
  assert.equal(result.length, 0);
  assert.deepEqual(calls, ['/home/labuser/empty']);
});

test('US-5 / FR-5: unknown connection rejects with the documented message', async () => {
  const { manager, calls } = loadManager([]);
  await assert.rejects(
    manager.sftpList('missing-panel-99', '/home/labuser'),
    { message: 'No active SSH connection for this tab' }
  );
  assert.deepEqual(calls, []);
});
