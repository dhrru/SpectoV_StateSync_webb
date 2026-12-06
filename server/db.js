const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path = require('path');

const adapter = new FileSync(path.join(__dirname, 'db.json'));
const db = low(adapter);

db.defaults({ sessions: {} }).write();

module.exports = {
  createSession(id) {
    if (!db.get('sessions').has(id).value()) {
      db.get('sessions').set(id, { state: null, createdAt: Date.now() }).write();
    }
  },
  getState(sessionId) {
    const session = db.get('sessions').get(sessionId).value();
    return session ? session.state : null;
  },
  saveState(sessionId, state) {
    if (!db.get('sessions').has(sessionId).value()) {
      db.get('sessions').set(sessionId, { state: null, createdAt: Date.now() }).write();
    }
    db.get('sessions').get(sessionId).assign({ state, updatedAt: Date.now() }).write();
  }
};
