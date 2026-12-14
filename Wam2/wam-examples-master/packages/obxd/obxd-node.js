import WamNode from "../sdk/src/WamNode.js";
import getWamParameterInfo from "../sdk/src/WamParameterInfo.js";
import addFunctionModule from "../sdk/src/addFunctionModule.js";
import getWasmProcessor from "./WasmProcessor.js";
import initObxdProcessor from "./obxd-proc.js";
import initObxdWasm from "./wasm/obxd.wasm.js";
import initObxdEmsc from "./wasm/obxd.emsc.js";

const WamParameterInfo = getWamParameterInfo();
// OBXD WAM AudioNode
// Jari Kleimola 2017-2020 (jari@webaudiomodules.org)

export class OBXDNode extends WamNode
{
  // -- scripts need to be loaded first, and in order
  //
  static async addModules(actx, moduleId) {
    const baseUrl = import.meta.url;
    await super.addModules(actx, moduleId);
    await addFunctionModule(actx.audioWorklet, initObxdWasm, moduleId);
    await addFunctionModule(actx.audioWorklet, initObxdEmsc, moduleId);
    await addFunctionModule(actx.audioWorklet, getWasmProcessor, moduleId);
    await addFunctionModule(actx.audioWorklet, initObxdProcessor, moduleId);
    const resp = await fetch(new URL("./obxd-gui.html", baseUrl).href);
    const html = await resp.text();
    const template = document.createElement("template");
    template.innerHTML = html;
    return template;
  }

	/**
   * @param {import('../sdk').WebAudioModule} plug
   * @param {HTMLTemplateElement} template
   * @param {AudioWorkletNodeOptions} [options={}]
   */
  constructor(plug, template, options = {}) {
    options.numberOfInputs  = 0;
    options.numberOfOutputs = 1;
    options.outputChannelCount = [2];

		super(plug, options);

    /**
     * obxd params are values in a float array,
     * just map control ids to indices here
     * @type {string[]}
     */
    this.paramsMap = ["?","MIDILEARN","VOLUME","VOICE_COUNT","TUNE","OCTAVE",
      "BENDRANGE","BENDOSC2","LEGATOMODE","BENDLFORATE","VFLTENV","VAMPENV",
      "ASPLAYEDALLOCATION","PORTAMENTO","UNISON","UDET","OSC2_DET",
      "LFOFREQ","LFOSINWAVE","LFOSQUAREWAVE","LFOSHWAVE","LFO1AMT","LFO2AMT",
      "LFOOSC1","LFOOSC2","LFOFILTER","LFOPW1","LFOPW2",
      "OSC2HS","XMOD","OSC1P","OSC2P","OSCQuantize","OSC1Saw","OSC1Pul",
      "OSC2Saw","OSC2Pul","PW","BRIGHTNESS","ENVPITCH",
      "OSC1MIX","OSC2MIX","NOISEMIX",
      "FLT_KF","CUTOFF","RESONANCE","MULTIMODE","FILTER_WARM","BANDPASS","FOURPOLE","ENVELOPE_AMT",
      "LATK","LDEC","LSUS","LREL","FATK","FDEC","FSUS","FREL",
      "ENVDER","FILTERDER","PORTADER",
      "PAN1","PAN2","PAN3","PAN4","PAN5","PAN6","PAN7","PAN8",
      "UNLEARN",
      "ECONOMY_MODE_?","LFO_SYNC_?","PW_ENV_?","PW_ENV_BOTH_?","ENV_PITCH_BOTH_?",
      "FENV_INVERT_?","PW_OSC2_OFS_?","LEVEL_DIF_?","SELF_OSC_PUSH_?"
    ];
    this.wamParameterInfo = this.paramsMap.map((label, id) => new WamParameterInfo(id.toString(), {
      label,
      minValue: 0,
      maxValue: 1,
      defaultValue: label.indexOf("?") >= 0 ? 0 : +template.querySelector(`#${label}`)?.getAttribute('value') || 0
    }));
	}

  async getParameterInfo(...parameterIdQuery) {
    if (!parameterIdQuery.length) parameterIdQuery = Object.keys(this.paramsMap);
    return parameterIdQuery.reduce((acc, cur) => {
      acc[cur] = this.wamParameterInfo[cur];
      return acc;
    }, {});
  }



  // --------------------------------------------------------------------------
  // presets
  // un état = { values: [71 valeurs 0..1] }, indexées comme paramsMap
  // MIDILEARN (1) et UNLEARN (70) sont des commandes, pas des réglages : jamais mémorisées
  // --------------------------------------------------------------------------
  static get PATCH_SIZE () { return 71; }
  static _isSetting (i) { return i >= 2 && i <= 69; }

  // le processeur wasm ne sait pas relire ses paramètres : on les suit ici
  async setParameterValues (parameterValues) {
    if (!this._patch) this._patch = this.wamParameterInfo.slice(0, OBXDNode.PATCH_SIZE).map(p => p.defaultValue);
    for (const key of Object.keys(parameterValues)) {
      if (OBXDNode._isSetting(+key)) this._patch[+key] = +parameterValues[key].value;
    }
    return super.setParameterValues(parameterValues);
  }

  async getState () {
    if (!this._patch) return undefined;
    return { values: this._patch.map((v, i) => OBXDNode._isSetting(i) ? v : 0) };
  }

  /** @param {{ values: number[] }} state */
  async setState (state) {
    const values = state && state.values;
    if (!values || values.length !== OBXDNode.PATCH_SIZE) throw new Error("OBXD : preset invalide");
    const update = {};
    for (let i = 0; i < values.length; i++) {
      const value = Number(values[i]);
      if (!Number.isFinite(value)) throw new Error("OBXD : preset invalide");
      if (OBXDNode._isSetting(i)) update[i] = { id: i, value: Math.min(1, Math.max(0, value)), normalized: false };
    }
    await this.setParameterValues(update);
  }

  // banque .fxb : en-tête binaire puis xml (invalide, ses attributs sont des nombres) de la forme
  //   <programs> <program programName="..." 0="value" 1="value" ... /> ... </programs>
  /**
   * @param {ArrayBuffer} data
   * @param {boolean} [withEmpty] garder les emplacements vides (« Default »)
   * @returns {{ name: string, values: number[] }[]}
   */
  static parseBank (data, withEmpty = false) {
    const xml = new TextDecoder("utf-8").decode(data);
    const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
    const patches = [];
    for (const [, attributes] of xml.matchAll(/<program\s([^>]*)\/>/g)) {
      const name = (/programName="([^"]*)"/.exec(attributes) || [])[1];
      if (!name || (name === "Default" && !withEmpty)) continue;
      const values = new Array(OBXDNode.PATCH_SIZE).fill(0);
      let count = 0;
      for (const [, id, value] of attributes.matchAll(/(?:^|\s)(\d+)="([^"]*)"/g)) {
        if (+id < values.length && Number.isFinite(parseFloat(value))) { values[+id] = parseFloat(value); count++; }
      }
      if (count === values.length)
        patches.push({ name: name.replace(/&(amp|lt|gt|quot|apos);/g, (m, e) => entities[e]), values });
    }
    return patches;
  }
}
