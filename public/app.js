const list = document.getElementById("channel-list");
const video = document.getElementById("video");
const message = document.getElementById("player-message");
const shell = document.querySelector(".player-shell");
let hlsInstance = null;
document.getElementById("year").textContent = new Date().getFullYear();

function stopPlayer() {
  if (hlsInstance) { hlsInstance.destroy(); hlsInstance = null; }
  video.pause(); video.removeAttribute("src"); video.load();
  shell.classList.remove("playing");
}
function playChannel(channel) {
  stopPlayer();
  document.getElementById("player-title").textContent = channel.name;
  document.getElementById("player-description").textContent = channel.description || channel.category;
  document.getElementById("player-status").textContent = channel.status === "live" ? "● LIVE" : "OFFLINE";
  document.getElementById("player-hint").textContent = "Tayangan disediakan oleh sumber berizin. Ketersediaan mengikuti penyedia.";
  if (channel.status !== "live") {
    message.textContent = "Saluran sedang offline.";
    document.getElementById("watch").scrollIntoView({behavior:"smooth"});
    return;
  }
  message.textContent = "Menghubungkan ke sumber siaran…";
  const url = channel.streamUrl;
  if (video.canPlayType("application/vnd.apple.mpegurl")) {
    video.src = url;
  } else if (window.Hls && Hls.isSupported()) {
    hlsInstance = new Hls({ enableWorker: true });
    hlsInstance.loadSource(url);
    hlsInstance.attachMedia(video);
    hlsInstance.on(Hls.Events.ERROR, (_event, data) => {
      if (data.fatal) message.textContent = "Siaran tidak dapat dimuat. Periksa akses dan URL dari penyedia.";
    });
  } else {
    message.textContent = "Browser ini belum mendukung pemutaran HLS.";
    return;
  }
  shell.classList.add("playing");
  video.play().catch(() => { message.textContent = "Tekan tombol play untuk memulai. Pastikan browser mengizinkan pemutaran."; });
  document.getElementById("watch").scrollIntoView({behavior:"smooth"});
}
video.addEventListener("playing", () => { shell.classList.add("playing"); });
video.addEventListener("error", () => { message.textContent = "Video gagal diputar. Periksa URL, izin akses, dan dukungan penyedia."; });
async function loadChannels() {
  list.innerHTML = '<div class="card muted">Memuat saluran…</div>';
  try {
    const response = await fetch("/api/channels", {cache:"no-store"});
    if (!response.ok) throw new Error("Gagal mengambil daftar saluran.");
    const data = await response.json();
    list.replaceChildren();
    document.getElementById("empty").hidden = data.channels.length > 0;
    for (const channel of data.channels) {
      const card = document.createElement("article");
      card.className = "card";
      const tag = document.createElement("span"); tag.className = "tag"; tag.textContent = channel.status === "live" ? "● LIVE" : "OFFLINE";
      const title = document.createElement("h3"); title.textContent = channel.name;
      const category = document.createElement("p"); category.textContent = channel.category;
      const desc = document.createElement("p"); desc.textContent = channel.description || "Siaran tersedia dari sumber berizin.";
      const button = document.createElement("button"); button.className = "btn"; button.textContent = channel.status === "live" ? "Tonton sekarang" : "Lihat saluran";
      button.addEventListener("click", () => playChannel(channel));
      card.append(tag, title, category, desc, button); list.append(card);
    }
  } catch (error) {
    list.innerHTML = '<div class="card muted">Tidak dapat memuat saluran. Pastikan server aktif.</div>';
  }
}
document.getElementById("refresh").addEventListener("click", loadChannels);
loadChannels();
