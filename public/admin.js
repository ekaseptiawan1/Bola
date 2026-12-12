const $ = id => document.getElementById(id);
const notice = $("notice");
let token = "";
let channels = [];
function say(text, error=false) { notice.textContent=text; notice.className=error?"notice error":"notice"; }
async function api(path, options={}) {
  const response = await fetch(path, {...options, headers: {"Content-Type":"application/json","x-admin-token":token,...(options.headers||{})}});
  if (response.status === 204) return null;
  const body = await response.json().catch(()=>({}));
  if (!response.ok) throw new Error(body.error || "Permintaan gagal.");
  return body;
}
async function connect() {
  token = $("token").value.trim();
  if (!token) return say("Masukkan token admin.", true);
  try { await load(); say("Berhasil terhubung ke panel admin."); }
  catch (e) { token=""; say(e.message,true); }
}
async function load() {
  const result = await api("/api/channels");
  channels = result.channels;
  render();
}
function render() {
  const root = $("admin-list"); root.replaceChildren();
  if (!channels.length) { const p=document.createElement("p");p.className="muted";p.textContent="Belum ada saluran.";root.append(p);return; }
  channels.forEach(channel => {
    const card=document.createElement("article");card.className="card";
    const title=document.createElement("h3");title.textContent=channel.name;
    const desc=document.createElement("p");desc.textContent=channel.category+" · "+channel.status.toUpperCase();
    const edit=document.createElement("button");edit.className="btn secondary";edit.textContent="Edit";
    edit.addEventListener("click",()=>fill(channel));
    const del=document.createElement("button");del.className="btn secondary";del.textContent="Hapus";
    del.addEventListener("click",async()=>{if(!confirm("Hapus saluran "+channel.name+"?"))return;try{await api("/api/admin/channels/"+encodeURIComponent(channel.id),{method:"DELETE"});await load();say("Saluran dihapus.");}catch(e){say(e.message,true);}});
    const actions=document.createElement("div");actions.className="channel-actions";actions.append(edit,del);
    card.append(title,desc,actions);root.append(card);
  });
}
function fill(c) {
  $("channel-id").value=c.id;$("name").value=c.name;$("category").value=c.category;$("description").value=c.description;$("streamUrl").value=c.streamUrl;$("status").value=c.status;$("form-title").textContent="Edit saluran";
  $("channel-form").scrollIntoView({behavior:"smooth"});
}
function resetForm() { $("channel-form").reset();$("channel-id").value="";$("category").value="Sepak Bola Indonesia";$("form-title").textContent="Tambah saluran"; }
$("connect").addEventListener("click",connect);
$("forget").addEventListener("click",()=>{token="";$("token").value="";say("Token sesi dihapus.");});
$("reload").addEventListener("click",()=>load().then(()=>say("Daftar diperbarui.")).catch(e=>say(e.message,true)));
$("cancel").addEventListener("click",resetForm);
$("channel-form").addEventListener("submit",async event=>{
  event.preventDefault();
  if(!token)return say("Hubungkan admin terlebih dahulu.",true);
  const id=$("channel-id").value;
  const payload={name:$("name").value,category:$("category").value,description:$("description").value,streamUrl:$("streamUrl").value,status:$("status").value};
  try {
    await api(id?"/api/admin/channels/"+encodeURIComponent(id):"/api/admin/channels",{method:id?"PUT":"POST",body:JSON.stringify(payload)});
    resetForm();await load();say("Saluran berhasil disimpan.");
  } catch(e) { say(e.message,true); }
});
