/* ABOUT THIS FILE
   Online: anything that could not be sent waits here and is retried. Part of online.js: it shares that file's variables, so online.js lists it instead of app.html.
*/
  /* ---- outbox: anything that couldn't be sent waits here (chess games wait even before joining) ---- */
  const queue = () => ls.get(K_Q) || [];
  const ridOf = b => (b.rid = b.rid || rnd(16), b); // v178: every round has its own id, so one sent twice is saved once
  function enqueue(item) { ridOf(item.b); const q = queue(); q.push(item); if (q.length > 300) q.splice(0, q.length - 300); ls.set(K_Q, q); }
  // no answer, a server error or "too many requests": try again another time
  const later = e => !e.status || e.status >= 500 || e.status === 429 || e.status === 408;
  let flushing = false;
  async function flush() {
    if (flushing || !me()) return; flushing = true;
    try {
      let q = queue();
      while (q.length) {
        try { await signed(q[0].p, q[0].b); } catch (e) { if (later(e)) break; } // 4xx: drop that item
        q = queue(); q.shift(); ls.set(K_Q, q);
      }
    } finally { flushing = false; }
  }

