
async function loadMods() {
  const box = document.getElementById("mods");

  try {
    const response = await fetch(
      "https://api.github.com/repos/sa-ar-t/MC/releases?per_page=100"
    );

    if (!response.ok) throw new Error("Failed to load releases");

    const releases = await response.json();
    box.replaceChildren();

    const available = releases.filter(
      release => !release.draft && release.assets.length > 0
    );

    if (!available.length) {
      box.textContent = "لا توجد مودات حتى الآن.";
      return;
    }

    available.forEach(release => {
      const card = document.createElement("article");
      card.className = "card";

      const title = document.createElement("h3");
      title.textContent = release.name || release.tag_name;

      const description = document.createElement("p");
      description.textContent = release.body || "Minecraft Mod";

      card.append(title, description);

      release.assets.forEach(asset => {
        const link = document.createElement("a");
        link.href = asset.browser_download_url;
        link.textContent = "تحميل " + asset.name;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        card.appendChild(link);
      });

      box.appendChild(card);
    });

  } catch (error) {
    box.textContent = "تعذر تحميل المودات.";
  }
}

function searchMods() {
  const query = document.getElementById("search").value.toLowerCase();

  document.querySelectorAll(".card").forEach(card => {
    card.hidden = !card.textContent.toLowerCase().includes(query);
  });
}

loadMods();
