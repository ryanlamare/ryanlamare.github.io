/* The open set (28 Nov 2026): the eight modules with no client in them, for anyone Ryan
   sends the link to after a class. Every page in game-theory/ loads this file first, and
   nothing here ever reaches the poll server (gt-poll), so no visitor can read or touch a
   room a real session runs in, and there is nothing to reset.
   - On a deck (m1/ to m8/), every call fails as if the server were down, so each board
     shows its own DEMO DATA.
   - On a phone page (the games and go/), reads answer as an empty room and writes are
     accepted and dropped, so the participant's side can be clicked through and nothing
     is kept. The attendee list is empty, so a name is typed rather than picked. */
(function () {
  var API = 'https://gt-poll.rlamare.workers.dev';
  var real = window.fetch.bind(window);
  var deck = /^\/teaching\/exec\/game-theory\/m\d\/(index\.html)?$/.test(location.pathname);
  var EMPTY = {
    '/': { counts: [], total: 0 },
    '/answers': { answers: [], total: 0 },
    '/votes': { votes: {}, total: 0 },
    '/entries': { entries: [], total: 0 },
    '/draws': { draws: [], total: 0 },
    '/guesses': { guesses: [], total: 0 },
    '/target': { set: true, round: 1 },
    '/roster': { names: [], total: 0 }
  };
  function reply(o, status) {
    return new Response(JSON.stringify(o), { status: status || 200, headers: { 'content-type': 'application/json' } });
  }
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || String(input);
    if (url.indexOf(API) !== 0) return real(input, init);
    if (deck) return Promise.reject(new TypeError('the open set never calls the poll server'));
    var method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
    if (method !== 'GET') return Promise.resolve(reply({ ok: true }));
    var m = url.slice(API.length).split('?')[0].match(/^\/p\/[a-z0-9-]{1,64}(\/.*)?$/);
    var view = m ? (m[1] || '/') : null;
    return Promise.resolve(view && EMPTY[view] ? reply(EMPTY[view]) : reply({ error: 'not found' }, 404));
  };
})();
