// Shared by the sequences started by the FullSync listeners (number_documents, share_documents).
// They read documents, then write them: two of them together would read the same last number, or
// write the same document at the same time and one of the two changes would be refused.

var LOCK_KEY = new java.lang.String('CrmHub.received_documents.running');

// Waits for its turn (80 seconds at most). Answers the lock, or null when it could not get it.
// A lock older than 60 seconds is ignored: the server stopped before it was freed.
function takeLock() {
  var held = java.lang.System.getProperties();
  for (var tries = 0; tries < 400; tries++) {
    var now = java.lang.System.currentTimeMillis();
    var mine = new java.lang.String(String(now) + '-' + String(java.lang.Thread.currentThread().getId()));
    var previous = held.putIfAbsent(LOCK_KEY, mine);
    if (previous == null) { return mine; }
    if (now - Number(String(previous).split('-')[0]) > 60000 && held.replace(LOCK_KEY, previous, mine)) { return mine; }
    java.lang.Thread.sleep(200);
  }
  return null;
}

// Frees the lock, only if this call still holds it.
function freeLock(lock) {
  if (lock) { java.lang.System.getProperties().remove(LOCK_KEY, lock); }
}

// Ids of the documents given by the listener in the variable doc (one item element per document).
function receivedIds(doc) {
  var ids = [];
  for (var i = 0; doc && i < doc.getLength(); i++) {
    ids.push(String(doc.item(i).getElementsByTagName('_id').item(0).getTextContent()));
  }
  return ids;
}
