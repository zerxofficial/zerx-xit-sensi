'use strict';

function channelRevision(channels) {
  return JSON.stringify((Array.isArray(channels) ? channels : []).map(ch => ({
    id: String(ch && ch.id || ''),
    platform: String(ch && ch.platform || ''),
    label: String(ch && ch.label || ''),
    url: String(ch && ch.url || '')
  })));
}

function syncChannelProgress(session, channels) {
  const revision = channelRevision(channels);
  if (session.channelRevision === revision) return false;

  session.channelRevision = revision;
  session.o = {};
  session.sh = 0;
  session.last = 0;
  session.pend = 0;
  session.ok = false;
  session.gens = 0;
  return true;
}

function resetChannelOpens(session) {
  session.o = {};
  return session;
}

module.exports = { channelRevision, syncChannelProgress, resetChannelOpens };
