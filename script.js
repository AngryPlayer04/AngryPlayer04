const LB_USER = "angru04";
const LB_API = "https://api.listenbrainz.org/1/user/" + LB_USER;
const LB_REFRESH_MS = 30000;

const box = document.getElementById("lb-now");

async function getJSON(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(r.status);
  return r.json();
}

function coverUrl(meta) {
  const m = meta.mbid_mapping;
  if (m && m.caa_id && m.caa_release_mbid) {
    return `https://coverartarchive.org/release/${m.caa_release_mbid}/${m.caa_id}-250.jpg`;
  }
  return null;
}

function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text) e.textContent = text;
  return e;
}

function render(listen, label) {
  const meta = listen.track_metadata;
  box.replaceChildren();

  const cover = coverUrl(meta);
  if (cover) {
    const img = el("img", "lb-cover");
    img.src = cover;
    img.alt = "Capa do álbum";
    box.append(img);
  }

  const info = el("div", "lb-info");
  info.append(
    el("span", "lb-label", label),
    el("span", "lb-track", meta.track_name),
    el("span", "lb-artist", meta.artist_name)
  );
  box.append(info);
}

function renderStatus(text) {
  box.replaceChildren(el("span", "lb-status", text));
}

async function update() {
  try {
    const now = await getJSON(`${LB_API}/playing-now`);
    if (now.payload.count > 0) {
      render(now.payload.listens[0], "Ouvindo agora");
      box.hidden = false;
    } else {
      box.hidden = true;
    }
  } catch (e) {
    box.hidden = true;
  }
}


update();
setInterval(update, LB_REFRESH_MS); 