var VenueMap = (function () {
  'use strict';

  var maxLength = 2048;
  var mapsHosts = new Set(['google.com', 'www.google.com', 'maps.google.com', 'google.hu', 'www.google.hu', 'maps.google.hu']);

  function parse(value) {
    if (typeof value !== 'string' || value.length > maxLength) return null;
    var url;
    try { url = new URL(value); } catch { return null; }
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
    if (shortLink(url)) return url;
    if (!mapsHosts.has(url.hostname)) return null;
    if (/^\/maps(?:\/|$)/.test(url.pathname) || (url.hostname.startsWith('maps.') && url.pathname === '/')) return url;
    return null;
  }

  function shortLink(url) {
    if (!url) return null;
    var pattern = url.hostname === 'maps.app.goo.gl' ? /^\/[\w-]{4,80}\/?$/ :
      url.hostname === 'goo.gl' ? /^\/maps\/[\w-]{4,80}\/?$/ : null;
    return pattern?.test(url.pathname) ? url.origin + url.pathname.replace(/\/$/, '') : null;
  }

  function coordinates(lat, lng) {
    if (Math.abs(Number(lat)) > 90 || Math.abs(Number(lng)) > 180) return '';
    return lat + ',' + lng;
  }

  function mapQuery(url) {
    if (!url || shortLink(url)) return '';
    var path;
    try { path = decodeURIComponent(url.pathname); } catch { return ''; }
    var pin = /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/.exec(path);
    if (pin && coordinates(pin[1], pin[2])) return coordinates(pin[1], pin[2]);
    var query = ['query', 'q', 'destination', 'daddr'].map(function (key) { return url.searchParams.get(key); }).find(Boolean);
    if (query) return query.trim();
    var place = /^\/maps\/place\/([^/]+)/.exec(path);
    if (place) return place[1].replace(/\+/g, ' ').trim();
    var center = /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(path);
    return center ? coordinates(center[1], center[2]) : (url.searchParams.get('ll') || '');
  }

  function embed(query) {
    if (typeof query !== 'string' || !query.trim() || query.length > 500) return '';
    var url = new URL('https://www.google.com/maps');
    url.searchParams.set('q', query);
    url.searchParams.set('output', 'embed');
    return url.href;
  }

  return { maxLength: maxLength, parse: parse, shortLink: shortLink, mapQuery: mapQuery, embed: embed };
})();

if (typeof module !== 'undefined') module.exports = VenueMap;
