
const GITHUB_USER = "sa-ar-t";
const REPOSITORY = "MinecraftMods";

async function login() {
  const passwordInput = document.getElementById("password");
  const message = document.getElementById("message");
  const loginButton = document.getElementById("loginButton");

  const entered = passwordInput.value.trim();

  message.textContent = "";

  if (!entered) {
    message.textContent = "يرجى إدخال كود الدخول!";
    return;
  }

  loginButton.disabled = true;
  message.textContent = "جارٍ التحقق من الكود...";

  try {
    const res = await fetch("/api/check", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ code: entered })
    });

    if (!res.ok) {
      throw new Error("Server error");
    }

    const data = await res.json();

    if (data.ok === true) {
      document.getElementById("login").classList.add("hidden");
      document.getElementById("dashboard").classList.remove("hidden");

      document.getElementById("uploadLink").href =
        `https://github.com/${GITHUB_USER}/${REPOSITORY}/upload/main/mods`;

      document.getElementById("manageLink").href =
        `https://github.com/${GITHUB_USER}/${REPOSITORY}/tree/main/mods`;

      message.textContent = "";
    } else {
      message.textContent = "كود الدخول غير صحيح!";
      passwordInput.value = "";
    }

  } catch (error) {
    message.textContent =
      "تعذر الاتصال بالسيرفر. حاول مرة أخرى.";
  } finally {
    loginButton.disabled = false;
  }
}
