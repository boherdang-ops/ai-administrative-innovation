(() => {
  const SUPABASE_URL = 'https://pkthcglmmsjoofocuarp.supabase.co';
  const ANON_KEY = 'sb_publishable_xDXYwAMNZg84Xy7NERjMRw_YzuaCZhR';

  function mapRemoteTrack(t) {
    return {
      num: t.track_code,
      name: t.name,
      desc: t.description || '',
      count: 0,
      sortOrder: t.sort_order ?? (parseInt(t.track_code, 10) || 0),
      remote: true
    };
  }

  function mapRemoteContent(c, trackName) {
    return {
      id: c.content_code,
      track: c.track_code,
      trackName: trackName || c.track_code,
      title: c.title,
      summary: c.summary || '',
      type: 'LEARNING',
      time: c.expected_time || '',
      level: c.level || '기본',
      status: 'open',
      published: true,
      learning: c.learning || {},
      assets: c.assets || {},
      links: c.external_links || [],
      flow: c.flow || {},
      sortOrder: c.sort_order ?? 0,
      publishedAt: c.published_at || null
    };
  }

  async function rest(path, signal) {
    const res = await fetch(SUPABASE_URL + '/rest/v1/' + path, {
      headers: {
        apikey: ANON_KEY,
        Authorization: 'Bearer ' + ANON_KEY,
        Accept: 'application/json'
      },
      signal, cache: 'no-store'
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Public data load failed (${res.status}): ${text}`);
    }
    return res.json();
  }

  window.HUB_READY = (async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const [remoteTracks, remoteContents] = await Promise.all([
        rest('learning_tracks?select=track_code,name,description,sort_order,is_active&is_active=eq.true&order=sort_order.asc', controller.signal),
        rest('learning_contents?select=content_code,track_code,title,summary,level,expected_time,status,learning,assets,external_links,flow,sort_order,published_at&status=eq.public&order=track_code.asc,sort_order.asc,content_code.asc', controller.signal)
      ]);

      // Only the current active tracks and public lessons are visitor content.
      const tracks = remoteTracks.map(mapRemoteTrack);
      const trackMap = new Map(tracks.map(t => [t.num, t]));
      const contents = remoteContents.filter(c => trackMap.has(c.track_code)).map(c => {
        const track = trackMap.get(c.track_code);
        track.count++;
        return mapRemoteContent(c, track.name);
      });
      contents.sort((a,b) => trackMap.get(a.track).sortOrder - trackMap.get(b.track).sortOrder ||
        a.sortOrder - b.sortOrder || String(a.id).localeCompare(String(b.id)));
      window.HUB_DATA = {tracks, contents, source: 'supabase'};
    } catch (e) {
      console.warn('[Learning Hub] Public lessons unavailable.', e);
      window.HUB_DATA = {tracks: [], contents: [], unavailable: true};
    } finally {
      clearTimeout(timeout);
    }
    return window.HUB_DATA;
  })();
})();
