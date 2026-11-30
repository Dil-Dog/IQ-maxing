/* ABOUT THIS FILE
   Outbox: anything that could not be sent waits here. This file continues the code from the file listed just before it in src/app.html.
*/
  /* ---- outbox: anything that couldn't be sent waits here (chess games wait even before joining) ---- */
  const queue = () => ls.get(K_Q) || [];
  function enqueue(item) { const q = queue(); q.push(item); if (q.length > 300) q.splice(0, q.length - 300); ls.set(K_Q, q); }
  let flushing = false;
  async function flush() {
    if (flushing || !me()) return; flushing = true;
    try {
      let q = queue();
      while (q.length) {
        try { await signed(q[0].p, q[0].b); } catch (e) { if (!e.status || e.status >= 500) break; } // 4xx: drop that item
        q = queue(); q.shift(); ls.set(K_Q, q);
      }
    } finally { flushing = false; }
  }

