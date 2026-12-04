const { test } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');

test('la limitation accepte 100 requêtes et laisse /health accessible', async () => {
  const server = app.listen(0, '127.0.0.1');
  try {
    await new Promise((resolve) => server.once('listening', resolve));
    const url = `http://127.0.0.1:${server.address().port}`;
    for (let i = 0; i < 100; i++) {
      const res = await fetch(`${url}/tasks`);
      await res.text();
      assert.equal(res.status, 200);
    }
    const limited = await fetch(`${url}/tasks`);
    await limited.text();
    assert.equal(limited.status, 429);
    const health = await fetch(`${url}/health`);
    assert.equal(health.status, 200);
    assert.deepEqual(await health.json(), { status: 'ok' });
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});
