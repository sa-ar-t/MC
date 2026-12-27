
async function loadMods() {
 const box = document.getElementById("mods");

 try {
  const response = await fetch("./mods.json");
  if (!response.ok) throw new Error("Load failed");

  const mods = await response.json();
  box.replaceChildren();

  if (!mods.length) {
   box.textContent = "لا توجد مودات حتى الآن.";
   return;
  }

  mods.forEach(mod => {
   const card = document.createElement("article");
   card.className = "card";

   const title = document.createElement("h3");
   title.textContent = mod.name;

   const description = document.createElement("p");
   description.textContent = mod.description || "Minecraft Mod";

   const version = document.createElement("p");
   version.textContent = mod.version || "";

   const link = document.createElement("a");
   link.href = "./mods/" + encodeURIComponent(mod.file);
   link.textContent = "تحميل المود";
   link.download = mod.file;

   card.append(title, description, version, link);
   box.appendChild(card);
  });

 } catch (error) {
  box.textContent = "تعذر تحميل قائمة المودات.";
 }
}

function searchMods() {
 const query = document.getElementById("search").value.toLowerCase();

 document.querySelectorAll(".card").forEach(card => {
  card.hidden = !card.textContent.toLowerCase().includes(query);
 });
}

loadMods();
