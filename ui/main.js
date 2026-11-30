const { invoke } = window.__TAURI__.core;
const get = id => document.getElementById(id);
const [setup, username, password, cancel, signIn, login, changeLogin, status] =
  ["setup", "username", "password", "cancel", "sign-in", "login", "change-login", "status"].map(get);
let savedUsername;

function message(text, error = false) {
  status.textContent = text;
  status.classList.toggle("error", error);
}

function showSetup() {
  username.value = savedUsername ?? "";
  password.value = "";
  cancel.hidden = !savedUsername;
  signIn.hidden = true;
  setup.hidden = false;
}

function showSignIn() {
  password.value = "";
  get("saved-username").textContent = savedUsername;
  setup.hidden = true;
  signIn.hidden = false;
}

async function run(action) {
  const controls = document.querySelectorAll("input, button");
  for (const control of controls) control.disabled = true;
  message("");
  try {
    await action();
  } catch (error) {
    message(String(error), true);
  } finally {
    for (const control of controls) control.disabled = false;
  }
}

setup.addEventListener("submit", event => {
  event.preventDefault();
  run(async () => {
    savedUsername = await invoke("save_login", { username: username.value, password: password.value });
    showSignIn();
    login.focus();
    message("Login saved.");
  });
});

login.addEventListener("click", () => run(async () => {
  login.textContent = "Signing in…";
  try {
    message(await invoke("login"));
  } finally {
    login.textContent = "Log in";
  }
}));

changeLogin.addEventListener("click", () => {
  message("");
  showSetup();
  username.focus();
});

cancel.addEventListener("click", () => {
  message("");
  showSignIn();
  changeLogin.focus();
});

try {
  savedUsername = await invoke("saved_username");
  if (savedUsername) showSignIn();
  else showSetup();
} catch (error) {
  showSetup();
  message(String(error), true);
}
