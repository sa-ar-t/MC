
const ACCESS_CODE = "assavasalah123";

// غيّر هذا إلى اسم حسابك على GitHub
const GITHUB_USER = "YOUR_USERNAME";
const REPOSITORY = "MinecraftMods";

function login() {
 const entered = document.getElementById("password").value;
 const message = document.getElementById("message");

 if (entered === ACCESS_CODE) {
  document.getElementById("login").classList.add("hidden");
  document.getElementById("dashboard").classList.remove("hidden");
  document.getElementById("uploadLink").href =
   `https://github.com/${GITHUB_USER}/${REPOSITORY}/upload/main/mods`;

  document.getElementById("manageLink").href =
   `https://github.com/${GITHUB_USER}/${REPOSITORY}/tree/main/mods`;
 } else {
  message.textContent = "كود الدخول غير صحيح!";
 }
}
