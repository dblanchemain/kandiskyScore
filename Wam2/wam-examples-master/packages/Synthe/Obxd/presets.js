// Presets du synthétiseur Obxd : banque d'usine (factory.fxb) + presets de l'utilisateur,
// enregistrés dans obxd-presets.json (dossier userData de l'application).
import { OBXDNode } from "../../obxd/obxd-node.js";

const $ = id => document.getElementById(id);
const FACTORY_URL = new URL("../../obxd/presets/factory.fxb", import.meta.url);

let node, gui, userFile;
let factory = [];
let user = [];

const apply = async (values) => {
  await node.setState({ values });
  gui.set("patch", values);
};

function refresh (selected = "") {
  const select = $("presetSelect");
  select.replaceChildren(new Option("-- preset --", ""));
  for (const [label, prefix, list] of [["Mes presets", "u", user], ["Usine", "f", factory]]) {
    if (!list.length) continue;
    const group = document.createElement("optgroup");
    group.label = label;
    list.forEach((p, i) => group.appendChild(new Option(p.name, prefix + i)));
    select.appendChild(group);
  }
  select.value = selected;
  $("presetDelete").disabled = !selected.startsWith("u");
}

const selectedPreset = () => {
  const key = $("presetSelect").value;
  return key ? (key[0] === "u" ? user : factory)[+key.slice(1)] : null;
};

async function loadUser () {
  const { userData } = await window.api.getPaths();
  userFile = window.api.joinPath(userData, "obxd-presets.json");
  if (!(await window.api.fileExists(userFile))) return;
  const list = JSON.parse(new TextDecoder().decode(await window.api.readFile(userFile)));
  if (!Array.isArray(list)) throw new Error("format inattendu");
  user = list.filter(p => p && typeof p.name === "string" && Array.isArray(p.values) && p.values.length === OBXDNode.PATCH_SIZE);
}

// N'adopte la nouvelle liste que si elle est bien écrite sur le disque
async function storeUser (list) {
  if (!userFile) throw new Error("fichier de presets illisible, rien n'a été écrit");
  list.sort((a, b) => a.name.localeCompare(b.name));
  const res = await window.api.saveFile(userFile, new TextEncoder().encode(JSON.stringify(list, null, 1)));
  if (res && res.ok === false) throw new Error(res.error);
  user = list;
}

const report = (what, e) => { console.error("[obxd presets]", what, e); alert(what + " : " + (e.message || e)); };

function askName (initial) {
  const dialog = $("presetDialog"), input = $("presetName");
  const check = () => {
    const name = input.value.trim();
    $("presetOk").disabled = !name;
    $("presetWarning").textContent = user.some(p => p.name === name) ? "Ce preset existe déjà : il sera remplacé." : "";
  };
  input.value = initial;
  input.oninput = check;
  check();
  dialog.returnValue = "";
  dialog.showModal();
  input.select();
  return new Promise(resolve => {
    dialog.onclose = () => resolve(dialog.returnValue === "ok" ? input.value.trim() : "");
  });
}

async function save () {
  const current = selectedPreset();
  const name = await askName(current ? current.name : "");
  if (!name) return;
  const { values } = await node.getState();
  await storeUser([...user.filter(p => p.name !== name), { name, values }]);
  refresh("u" + user.findIndex(p => p.name === name));
}

async function remove () {
  const preset = selectedPreset();
  if (!preset || !user.includes(preset) || !confirm(`Supprimer le preset « ${preset.name} » ?`)) return;
  await storeUser(user.filter(p => p !== preset));
  refresh();
}

async function importBank (file) {
  const patches = OBXDNode.parseBank(await file.arrayBuffer());
  if (!patches.length) throw new Error("aucun son Obxd trouvé dans ce fichier");
  const list = [...user];
  for (const { name, values } of patches) {
    let unique = name, n = 2;
    while (list.some(p => p.name === unique)) unique = `${name} (${n++})`;  // ne remplace jamais un preset existant
    list.push({ name: unique, values });
  }
  await storeUser(list);
  refresh();
}

export async function initPresets (audioNode, synthGui) {
  node = audioNode;
  gui = synthGui;

  try {
    const bank = OBXDNode.parseBank(await (await fetch(FACTORY_URL)).arrayBuffer(), true);
    factory = bank.filter(p => p.name !== "Default");
    // Réglages de départ : programme vide d'Obxd, pour que les boutons affichés correspondent au son
    const init = bank.find(p => p.name === "Default");
    if (init) await apply(init.values);
  }
  catch (e) { console.error("[obxd presets] banque d'usine", e); }
  try { await loadUser(); }
  catch (e) { userFile = null; report("Lecture de vos presets impossible", e); }  // ne pas écraser un fichier abîmé
  refresh();

  $("presetSelect").onchange = () => {
    const preset = selectedPreset();
    $("presetDelete").disabled = !user.includes(preset);
    if (preset) apply(preset.values).catch(e => report("Chargement du preset impossible", e));
    $("presetSelect").blur();  // laisse le clavier de l'ordinateur au clavier MIDI
  };
  $("presetSave").onclick = () => save().catch(e => report("Enregistrement impossible", e));
  $("presetDelete").onclick = () => remove().catch(e => report("Suppression impossible", e));
  $("presetImport").onclick = () => $("presetFile").click();
  $("presetFile").onchange = e => {
    const file = e.target.files[0];
    e.target.value = "";
    if (file) importBank(file).catch(err => report("Import impossible", err));
  };
}
