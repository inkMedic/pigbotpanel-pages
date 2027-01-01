// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(
      await _compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

let _isCompileStreamingSupported;
async function _compileStreaming(source, builtins) {
  _isCompileStreamingSupported ??= WebAssembly.compileStreaming(
    new Response(
      new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,2,23,1,14,119,97,115,109,58,106,115,45,115,116,114,105,110,103,4,99,97,115,116,0,0]),
      {headers: {'Content-Type': 'application/wasm'}},
    ),
    builtins,
  ).then(() => false, (e) => e instanceof WebAssembly.CompileError);
  if (await _isCompileStreamingSupported) {
    return WebAssembly.compileStreaming(source, builtins);
  }
  return WebAssembly.compile(await (await source).arrayBuffer(), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: b => !!b,
      AC: Function.prototype.call.bind(DataView.prototype.setInt16),
      AD: x0 => x0.height,
      AE: x0 => x0.documentElement,
      AF: x0 => x0.clientY,
      AG: (x0,x1) => x0.adoptText(x1),
      AH: (x0,x1) => x0.add(x1),
      AI: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      AJ: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      AK: x0 => x0.document,
      AL: x0 => x0.platform,
      AM: (o, a) => o === a,
      AN: (x0,x1,x2,x3) => ({crv: x0,d: x1,kty: x2,x: x3}),
      AO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      B: s => printToConsole(s),
      BB: () => globalThis.document,
      BC: Function.prototype.call.bind(DataView.prototype.setUint16),
      BD: x0 => x0.width,
      BE: x0 => x0.computedStyleMap(),
      BF: x0 => x0.clientX,
      BG: x0 => x0.first(),
      BH: x0 => x0.data,
      BI: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      BJ: x0 => new window.ImageDecoder(x0),
      BK: () => globalThis.window,
      BL: x0 => x0.navigator,
      BM: x0 => x0.source,
      BN: (x0,x1,x2) => ({crv: x0,kty: x1,x: x2}),
      BO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CC: Function.prototype.call.bind(DataView.prototype.setUint8),
      CD: x0 => x0.screen,
      CE: (x0,x1) => x0.get(x1),
      CF: x0 => x0.changedTouches,
      CG: x0 => x0.next(),
      CH: (x0,x1) => x0.removeAttribute(x1),
      CI: (a, i) => a.splice(i, 1)[0],
      CJ: x0 => x0.name,
      CK: (x0,x1) => x0.getRandomValues(x1),
      CL: () => globalThis.window.navigator.userAgent,
      CM: x0 => x0.origin,
      CN: (x0,x1) => ({name: x0,public: x1}),
      CO: x0 => x0.name,
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (x0,x1) => x0.focus(x1),
      DC: Function.prototype.call.bind(DataView.prototype.setInt8),
      DD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      DE: (o, p) => p in o,
      DF: x0 => x0.key,
      DG: x0 => x0.current(),
      DH: (x0,x1) => { x0.value = x1 },
      DI: (x0,x1,x2) => x0.insertBefore(x1,x2),
      DJ: x0 => x0.repetitionCount,
      DK: () => globalThis.crypto,
      DL: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      DM: x0 => x0.contentWindow,
      DN: (x0,x1,x2) => globalThis.crypto.subtle.deriveBits(x0,x1,x2),
      DO: x0 => x0.parentNode,
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: () => ({}),
      EC: Function.prototype.call.bind(DataView.prototype.getInt8),
      ED: x0 => x0.tabIndex,
      EE: (x0,x1) => { x0.textContent = x1 },
      EF: x0 => x0.identifier,
      EG: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      EH: (x0,x1) => { x0.value = x1 },
      EI: x0 => x0.id,
      EJ: x0 => x0.frameCount,
      EK: l => new DataView(new ArrayBuffer(l)),
      EL: x0 => x0.input,
      EM: (x0,x1) => { x0.allow = x1 },
      EN: x0 => ({name: x0}),
      EO: x0 => x0.length,
      F: () => new Error().stack,
      FB: (o, p, v) => o[p] = v,
      FC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      FD: (x0,x1) => x0.contains(x1),
      FE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      FF: x0 => x0.touches,
      FG: x0 => x0.v8BreakIterator,
      FH: x0 => x0.value,
      FI: x0 => x0.offsetHeight,
      FJ: x0 => x0.selectedTrack,
      FK: (a, l) => a.length = l,
      FL: (o, p) => p in o,
      FM: (x0,x1) => { x0.referrerPolicy = x1 },
      FN: x0 => x0.x,
      FO: x0 => x0.files,
      G: s => JSON.stringify(s),
      GB: () => [],
      GC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      GD: x0 => x0.activeElement,
      GE: x0 => x0.matches,
      GF: x0 => x0.pressure,
      GG: () => globalThis.Intl,
      GH: x0 => x0.selectionDirection,
      GI: x0 => x0.offsetWidth,
      GJ: x0 => x0.completed,
      GK: x0 => x0.close(),
      GL: x0 => x0.groups,
      GM: (x0,x1) => { x0.visibility = x1 },
      GN: x0 => x0.d,
      GO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (a, i) => a.push(i),
      HC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      HD: x0 => x0.parentNode,
      HE: (x0,x1) => x0.matchMedia(x1),
      HF: x0 => x0.tiltY,
      HG: (x0,x1) => x0.segment(x1),
      HH: x0 => x0.selectionStart,
      HI: x0 => x0.stopPropagation(),
      HJ: x0 => x0.ready,
      HK: x0 => x0.abort(),
      HL: (x0,x1) => x0.append(x1),
      HM: (x0,x1) => { x0.height = x1 },
      HN: (x0,x1) => globalThis.crypto.subtle.exportKey(x0,x1),
      HO: (x0,x1) => { x0.accept = x1 },
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => new Int8Array(x0),
      IC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      ID: x0 => x0.tagName,
      IE: x0 => x0.matches,
      IF: x0 => x0.tiltX,
      IG: x0 => x0.index,
      IH: x0 => x0.selectionEnd,
      II: x0 => x0.disabled,
      IJ: x0 => x0.tracks,
      IK: () => new AbortController(),
      IL: (x0,x1,x2) => x0.insertRule(x1,x2),
      IM: (x0,x1) => { x0.width = x1 },
      IN: x0 => x0.privateKey,
      IO: (x0,x1) => { x0.multiple = x1 },
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      JC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      JD: x0 => x0.target,
      JE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      JF: x0 => x0.pointerType,
      JG: x0 => x0.next(),
      JH: x0 => x0.value,
      JI: (x0,x1) => { x0.min = x1 },
      JJ: () => globalThis.window.ImageDecoder,
      JK: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      JL: (x0,x1) => x0.add(x1),
      JM: (x0,x1) => { x0.border = x1 },
      JN: (x0,x1,x2) => globalThis.crypto.subtle.generateKey(x0,x1,x2),
      JO: (x0,x1) => { x0.draggable = x1 },
      K: o => o,
      KB: x0 => new Uint8Array(x0),
      KC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      KD: x0 => x0.clientY,
      KE: f => f.dartFunction,
      KF: x0 => x0.pointerId,
      KG: x0 => x0.value,
      KH: x0 => x0.selectionDirection,
      KI: (x0,x1) => { x0.max = x1 },
      KJ: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      KK: (x0,x1) => globalThis.fetch(x0,x1),
      KL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      KM: (x0,x1) => { x0.title = x1 },
      KN: () => globalThis.PBXIdentity,
      KO: (x0,x1) => { x0.type = x1 },
      L: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      LB: x0 => new Uint8ClampedArray(x0),
      LC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      LD: x0 => x0.clientX,
      LE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      LF: x0 => x0.getCoalescedEvents(),
      LG: x0 => x0.done,
      LH: x0 => x0.selectionStart,
      LI: (x0,x1) => { x0.disabled = x1 },
      LJ: (a, s, e) => a.slice(s, e),
      LK: (x0,x1) => x0.get(x1),
      LL: x0 => x0.preventDefault(),
      LM: (x0,x1) => x0.assign(x1),
      LN: () => globalThis.window.crypto,
      LO: (x0,x1) => { x0.target = x1 },
      M: x0 => x0.index,
      MB: x0 => new Int16Array(x0),
      MC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      MD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      ME: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      MF: s => s.trimLeft(),
      MG: (o, m, a) => o[m].apply(o, a),
      MH: x0 => x0.selectionEnd,
      MI: (x0,x1) => { x0.scrollLeft = x1 },
      MJ: x0 => x0.decode(),
      MK: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      ML: x0 => x0.createRange(),
      MM: Function.prototype.call.bind(DataView.prototype.getBigUint64),
      MN: () => globalThis.window.isSecureContext,
      MO: x0 => x0.extraAssets,
      N: o => String(o),
      NB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      NC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      ND: (x0,x1,x2) => x0.setAttribute(x1,x2),
      NE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      NF: s => s.toUpperCase(),
      NG: x0 => x0.iterator,
      NH: (x0,x1) => { x0.name = x1 },
      NI: (x0,x1) => { x0.spellcheck = x1 },
      NJ: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      NK: (x0,x1) => x0.forEach(x1),
      NL: (x0,x1) => x0.selectNode(x1),
      NM: (x0,x1,x2,x3) => x0.slice(x1,x2,x3),
      NN: x0 => globalThis.PBXIdentityGate.clearLegacyIdentities(x0),
      NO: x0 => x0.fontManifest,
      O: o => o === undefined,
      OB: x0 => new Uint16Array(x0),
      OC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      OD: (x0,x1) => x0.closest(x1),
      OE: (o, i) => o[i],
      OF: x0 => x0.pop(),
      OG: () => globalThis.Symbol,
      OH: (x0,x1) => { x0.placeholder = x1 },
      OI: (x0,x1) => { x0.disabled = x1 },
      OJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      OK: x0 => x0.name,
      OL: x0 => x0.getSelection(),
      OM: x0 => x0.type,
      ON: x0 => globalThis.pbxStartupProgress(x0),
      OO: x0 => x0.assetManifest,
      P: (x0,x1) => x0.exec(x1),
      PB: x0 => new Int32Array(x0),
      PC: (x0,x1) => x0.querySelector(x1),
      PD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      PE: o => o.length,
      PF: x0 => x0.flags,
      PG: (x0,x1) => new Intl.Segmenter(x0,x1),
      PH: (x0,x1) => { x0.autocomplete = x1 },
      PI: (a, i) => a.splice(i, 1),
      PJ: (x0,x1,x2) => x0.addEventListener(x1,x2),
      PK: x0 => x0.statusText,
      PL: x0 => x0.removeAllRanges(),
      PM: x0 => x0.blob(),
      PN: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      PO: x0 => x0.buildConfig,
      Q: (x0,x1) => { x0.lastIndex = x1 },
      QB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      QC: (x0,x1) => x0.item(x1),
      QD: (handle) => clearTimeout(handle),
      QE: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      QF: (a, s) => a.join(s),
      QG: x0 => x0.Segmenter,
      QH: (x0,x1) => { x0.type = x1 },
      QI: a => a.pop(),
      QJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      QK: x0 => x0.url,
      QL: (x0,x1) => x0.addRange(x1),
      QM: (x0,x1,x2) => x0.slice(x1,x2),
      QN: x0 => x0.pause(),
      QO: x0 => x0.length,
      R: o => o,
      RB: x0 => new Uint32Array(x0),
      RC: x0 => x0.length,
      RD: x0 => x0.maxTouchPoints,
      RE: x0 => x0.language,
      RF: (x0,x1) => x0.error(x1),
      RG: x0 => x0.buffer,
      RH: (x0,x1) => { x0.name = x1 },
      RI: (x0,x1) => x0.getAttribute(x1),
      RJ: x0 => x0.send(),
      RK: x0 => x0.status,
      RL: () => globalThis.window,
      RM: x0 => x0.arrayBuffer(),
      RN: (x0,x1) => x0.removeAttribute(x1),
      RO: x0 => x0.getReader(),
      S: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      SB: x0 => new Float32Array(x0),
      SC: (x0,x1) => x0.querySelectorAll(x1),
      SD: x0 => x0.platform,
      SE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      SF: () => globalThis.console,
      SG: x0 => x0.wasmMemory,
      SH: (x0,x1) => { x0.placeholder = x1 },
      SI: x0 => x0.documentElement,
      SJ: x0 => x0.status,
      SK: x0 => x0.getReader(),
      SL: (x0,x1) => { x0.innerText = x1 },
      SM: () => globalThis.PBXPageErrors.show(),
      SN: x0 => x0.load(),
      SO: x0 => x0.value,
      T: o => o instanceof RegExp,
      TB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      TC: (x0,x1) => x0.getAttribute(x1),
      TD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      TE: () => globalThis.window.FinalizationRegistry,
      TF: s => s.trimRight(),
      TG: () => globalThis.window._flutter_skwasmInstance,
      TH: (x0,x1) => { x0.scrollTop = x1 },
      TI: () => globalThis.document,
      TJ: x0 => x0.response,
      TK: x0 => x0.read(),
      TL: x0 => x0.offsetY,
      TM: (x0,x1) => { x0.src = x1 },
      TN: x0 => x0.canvasKitMaximumSurfaces,
      TO: x0 => x0.done,
      U: (string, times) => string.repeat(times),
      UB: x0 => new Float64Array(x0),
      UC: x0 => x0.remove(),
      UD: Date.now,
      UE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      UF: x0 => x0.blur(),
      UG: () => new TextDecoder(),
      UH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      UI: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      UJ: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      UK: x0 => x0.value,
      UL: x0 => x0.offsetX,
      UM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      UN: x0 => x0.nextSibling,
      UO: x0 => x0.read(),
      V: o => o,
      VB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      VC: (x0,x1) => x0.appendChild(x1),
      VD: (x0,x1) => x0.contains(x1),
      VE: x0 => new window.FinalizationRegistry(x0),
      VF: x0 => x0.button,
      VG: (map, o, v) => map.set(o, v),
      VH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      VI: o => o.byteLength,
      VJ: (x0,x1) => { x0.responseType = x1 },
      VK: x0 => x0.done,
      VL: x0 => x0.button,
      VM: (x0,x1) => { x0.preload = x1 },
      VN: (x0,x1) => x0.debug(x1),
      VO: x0 => x0.body,
      W: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      WB: x0 => new ArrayBuffer(x0),
      WC: (x0,x1) => x0.append(x1),
      WD: (decoder, codeUnits) => decoder.decode(codeUnits),
      WE: (x0,x1) => x0.unregister(x1),
      WF: (x0,x1) => x0.prepend(x1),
      WG: (map, o) => map.get(o),
      WH: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      WI: x0 => x0.naturalHeight,
      WJ: () => new XMLHttpRequest(),
      WK: x0 => x0.cancel(),
      WL: x0 => x0.classList,
      WM: (x0,x1) => { x0.controls = x1 },
      WN: x0 => x0.hostElement,
      WO: x0 => x0.assetBase,
      X: x0 => x0.dotAll,
      XB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      XC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      XD: () => new TextDecoder("utf-8", {fatal: true}),
      XE: x0 => x0.preventDefault(),
      XF: x0 => x0.parentElement,
      XG: () => new WeakMap(),
      XH: x0 => x0.keyCode,
      XI: x0 => x0.naturalWidth,
      XJ: x0 => new WeakRef(x0),
      XK: x0 => x0.body,
      XL: x0 => x0.sheet,
      XM: (x0,x1) => { x0.borderRadius = x1 },
      XN: x0 => x0.location,
      XO: x0 => x0.loader,
      Y: x0 => x0.unicode,
      YB: (x0,x1,x2) => new DataView(x0,x1,x2),
      YC: x0 => x0.style,
      YD: () => new TextDecoder("utf-8", {fatal: false}),
      YE: x0 => x0.parent,
      YF: x0 => x0.innerHeight,
      YG: (d, digits) => d.toFixed(digits),
      YH: (x0,x1) => x0.scrollIntoView(x1),
      YI: (x0,x1) => x0.createElement(x1),
      YJ: x0 => x0.deref(),
      YK: x0 => x0.headers,
      YL: x0 => x0.head,
      YM: x0 => ({detail: x0}),
      YN: (x0,x1) => x0.getModifierState(x1),
      YO: () => globalThis._flutter,
      Z: x0 => x0.ignoreCase,
      ZB: (o, p) => o[p],
      ZC: x0 => x0.debugShowSemanticsNodes,
      ZD: (a, i, v) => a[i] = v,
      ZE: x0 => x0.timeStamp,
      ZF: x0 => x0.innerWidth,
      ZG: x0 => x0.maxHeight,
      ZH: x0 => x0.multiViewEnabled,
      ZI: (x0,x1) => { x0.pointerEvents = x1 },
      ZJ: () => globalThis.WeakRef,
      ZK: x0 => x0.signal,
      ZL: () => new FileReader(),
      ZM: (x0,x1) => new CustomEvent(x0,x1),
      ZN: x0 => x0.metaKey,
      a: x0 => x0.multiline,
      aB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      aC: (x0,x1) => x0.warn(x1),
      aD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      aE: (x0,x1) => x0.hasAttribute(x1),
      aF: x0 => x0.height,
      aG: x0 => x0.maxWidth,
      aH: (x0,x1) => x0.replaceWith(x1),
      aI: (x0,x1) => { x0.height = x1 },
      aJ: (x0,x1,x2,x3) => x0.putImageData(x1,x2,x3),
      aK: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      aL: (x0,x1) => x0.readAsArrayBuffer(x1),
      aM: (x0,x1) => x0.dispatchEvent(x1),
      aN: x0 => x0.altKey,
      b: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      bB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      bC: x0 => x0.console,
      bD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI16ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      bE: x0 => x0.type,
      bF: x0 => x0.width,
      bG: x0 => x0.minHeight,
      bH: (x0,x1) => { x0.className = x1 },
      bI: (x0,x1) => { x0.width = x1 },
      bJ: x0 => x0.arrayBuffer(),
      bK: x0 => x0.state,
      bL: x0 => x0.result,
      bM: x0 => globalThis.PBXPageErrors.positions(x0),
      bN: x0 => x0.ctrlKey,
      c: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      cB: o => o.byteOffset,
      cC: () => globalThis.window,
      cD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      cE: (x0,x1) => x0.getModifierState(x1),
      cF: x0 => x0.clientHeight,
      cG: x0 => x0.minWidth,
      cH: (x0,x1) => { x0.tabIndex = x1 },
      cI: x0 => x0.style,
      cJ: (x0,x1) => x0.transferFromImageBitmap(x1),
      cK: x0 => x0.history,
      cL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      cM: () => globalThis.PBXPageErrors.environment(),
      cN: x0 => x0.isComposing,
      d: (x0,x1) => x0.didCreateEngineInitializer(x1),
      dB: o => o.buffer,
      dC: (o, c) => o instanceof c,
      dD: (s) => +s,
      dE: x0 => x0.buttons,
      dF: x0 => x0.clientWidth,
      dG: x0 => x0.debugSkipFontRetryDelay,
      dH: (x0,x1) => { x0.action = x1 },
      dI: (x0,x1) => { x0.src = x1 },
      dJ: x0 => x0.rasterEndMilliseconds,
      dK: x0 => x0.href,
      dL: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      dM: () => globalThis.PBXPageErrors.buildId(),
      dN: x0 => x0.code,
      e: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eB: Function.prototype.call.bind(DataView.prototype.getUint8),
      eC: (x0,x1) => x0[x1],
      eD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      eE: x0 => x0.ctrlKey,
      eF: x0 => x0.isConnected,
      eG: x0 => x0.status,
      eH: (x0,x1) => { x0.method = x1 },
      eI: () => globalThis.document,
      eJ: x0 => x0.rasterStartMilliseconds,
      eK: x0 => x0.location,
      eL: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      eM: (x0,x1,x2,x3) => globalThis.pbxReportRuntimeError(x0,x1,x2,x3),
      eN: x0 => x0.repeat,
      f: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      fB: (b, o) => new DataView(b, o),
      fC: x0 => x0.length,
      fD: s => s.trim(),
      fE: x0 => x0.getBoundingClientRect(),
      fF: x0 => x0.head,
      fG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      fH: (x0,x1) => { x0.noValidate = x1 },
      fI: x0 => x0.firstElementChild,
      fJ: x0 => x0.imageBitmaps,
      fK: (x0,x1) => x0.replace(x1),
      fL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      fM: (x0,x1,x2,x3) => globalThis.PBXPageErrors.record(x0,x1,x2,x3),
      fN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      g: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      gB: (b, o, l) => new DataView(b, o, l),
      gC: (string, token) => string.split(token),
      gD: x0 => x0.classList,
      gE: x0 => x0.y,
      gF: (x0,x1) => { x0.content = x1 },
      gG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      gH: x0 => x0.click(),
      gI: x0 => x0.src,
      gJ: (x0,x1) => { x0.height = x1 },
      gK: x0 => x0.closed,
      gL: () => new XMLHttpRequest(),
      gM: x0 => x0.cookie,
      gN: (x0,x1) => { x0.cursor = x1 },
      h: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      hB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      hC: o => o instanceof Array,
      hD: x0 => x0.relatedTarget,
      hE: x0 => x0.x,
      hF: (x0,x1) => { x0.name = x1 },
      hG: (x0,x1,x2) => x0.set(x1,x2),
      hH: (x0,x1) => x0.getElementsByClassName(x1),
      hI: x0 => x0.close(),
      hJ: (x0,x1) => { x0.width = x1 },
      hK: (x0,x1,x2) => x0.open(x1,x2),
      hL: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      hM: x0 => x0.userAgent,
      hN: (x0,x1) => { x0.display = x1 },
      i: x0 => new Promise(x0),
      iB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      iC: (a, i) => a[i],
      iD: x0 => x0.hasFocus(),
      iE: x0 => x0.top,
      iF: (x0,x1) => x0.removeChild(x1),
      iG: x0 => x0.arrayBuffer(),
      iH: (x0,x1) => x0.dispatchEvent(x1),
      iI: (o, p, v) => o[p] = v,
      iJ: x0 => x0.convertToBlob(),
      iK: (x0,x1) => { x0.title = x1 },
      iL: x0 => x0.send(),
      iM: x0 => x0.onLine,
      iN: (x0,x1) => { x0.opacity = x1 },
      j: (x0,x1,x2) => x0.call(x1,x2),
      jB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      jC: a => a.length,
      jD: x0 => x0.shiftKey,
      jE: x0 => x0.left,
      jF: x0 => x0.firstChild,
      jG: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      jH: (x0,x1) => x0.createEvent(x1),
      jI: x0 => x0.height,
      jJ: (x0,x1,x2) => new ImageData(x0,x1,x2),
      jK: (x0,x1) => { x0.opener = x1 },
      jL: x0 => x0.type,
      jM: (x0,x1,x2) => globalThis.PBXIdentity.ensure(x0,x1,x2),
      jN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      k: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      kB: (t, s) => t.set(s),
      kC: (x0,x1) => x0.test(x1),
      kD: x0 => x0.body,
      kE: x0 => x0.scrollTop,
      kF: x0 => x0.viewConstraints,
      kG: (x0,x1) => x0.fetch(x1),
      kH: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      kI: x0 => x0.width,
      kJ: (x0,x1) => x0.getContext(x1),
      kK: (x0,x1) => x0.getItem(x1),
      kL: x0 => x0.response,
      kM: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      kN: x0 => x0.preventDefault(),
      l: x0 => new Array(x0),
      lB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      lC: x0 => x0.userAgent,
      lD: x0 => x0.visibilityState,
      lE: x0 => x0.offsetTop,
      lF: x0 => x0.hostElement,
      lG: x0 => x0.fontFallbackBaseUrl,
      lH: x0 => x0.readText(),
      lI: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      lJ: (x0,x1) => new OffscreenCanvas(x0,x1),
      lK: x0 => x0.localStorage,
      lL: (x0,x1) => { x0.responseType = x1 },
      lM: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      lN: x0 => x0.shiftKey,
      m: o => [o],
      mB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      mC: x0 => x0.navigator,
      mD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      mE: x0 => x0.scrollLeft,
      mF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      mG: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      mH: x0 => x0.clipboard,
      mI: (x0,x1,x2) => x0.createImageBitmap(x1,x2),
      mJ: x0 => x0.allocationSize(),
      mK: (x0,x1) => x0.key(x1),
      mL: x0 => x0.vendor,
      mM: (o,s,v) => o[s] = v,
      mN: x0 => x0.metaKey,
      n: (o0, o1) => [o0, o1],
      nB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      nC: Function.prototype.call.bind(String.prototype.toLowerCase),
      nD: (a, l) => a.length = l,
      nE: x0 => x0.offsetLeft,
      nF: x0 => ({runApp: x0}),
      nG: x0 => x0.history,
      nH: (x0,x1) => x0.writeText(x1),
      nI: (x0,x1) => x0.createImageBitmap(x1),
      nJ: (x0,x1) => x0.copyTo(x1),
      nK: x0 => x0.length,
      nL: x0 => new Blob(x0),
      nM: () => Symbol("jsBoxedDartObjectProperty"),
      nN: x0 => x0.altKey,
      o: (o0, o1, o2) => [o0, o1, o2],
      oB: Function.prototype.call.bind(DataView.prototype.getUint32),
      oC: Object.is,
      oD: x0 => x0.disconnect(),
      oE: x0 => x0.offsetParent,
      oF: (x0,x1) => globalThis.pbxReportRuntimeError(x0,x1),
      oG: x0 => x0.search,
      oH: x0 => x0.unlock(),
      oI: x0 => new Blob(x0),
      oJ: (x0,x1) => { x0.height = x1 },
      oK: (x0,x1,x2) => x0.setItem(x1,x2),
      oL: x0 => globalThis.fetch(x0),
      oM: (x0,x1,x2,x3) => globalThis.PBXIdentity.reset(x0,x1,x2,x3),
      oN: x0 => x0.ctrlKey,
      p: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      pB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      pC: x0 => x0.vendor,
      pD: x0 => new Intl.Locale(x0),
      pE: x0 => x0.offsetY,
      pF: () => globalThis.pbxAppReady(),
      pG: x0 => x0.location,
      pH: (x0,x1) => x0.lock(x1),
      pI: x0 => x0.close(),
      pJ: (x0,x1) => { x0.width = x1 },
      pK: x0 => ({type: x0}),
      pL: x0 => x0.arrayBuffer(),
      pM: (x0,x1) => globalThis.PBXIdentity.sign(x0,x1),
      pN: (x0,x1) => x0.closest(x1),
      q: (x0,x1,x2) => { x0[x1] = x2 },
      qB: Function.prototype.call.bind(DataView.prototype.getInt32),
      qC: (x0,x1) => x0.createTextNode(x1),
      qD: x0 => x0.region,
      qE: x0 => x0.offsetX,
      qF: () => typeof dartUseDateNowForTicks !== "undefined",
      qG: x0 => x0.pathname,
      qH: x0 => x0.orientation,
      qI: x0 => x0.naturalHeight,
      qJ: (x0,x1) => x0.toDataURL(x1),
      qK: (x0,x1) => new Blob(x0,x1),
      qL: x0 => x0.size,
      qM: (x0,x1,x2,x3) => ({name: x0,iv: x1,additionalData: x2,tagLength: x3}),
      qN: x0 => x0.tagName,
      r: (o, p) => o[p],
      rB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      rC: (x0,x1) => { x0.id = x1 },
      rD: x0 => x0.script,
      rE: (o, p, r) => o.replace(p, () => r),
      rF: () => Date.now(),
      rG: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      rH: (x0,x1) => x0.querySelector(x1),
      rI: x0 => x0.naturalWidth,
      rJ: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      rK: x0 => globalThis.URL.createObjectURL(x0),
      rL: (x0,x1) => x0.removeItem(x1),
      rM: (x0,x1,x2) => globalThis.crypto.subtle.encrypt(x0,x1,x2),
      rN: x0 => x0.target,
      s: () => globalThis,
      sB: o => o instanceof Uint16Array,
      sC: (x0,x1) => { x0.nonce = x1 },
      sD: x0 => x0.language,
      sE: (o, p, r) => o.replaceAll(p, () => r),
      sF: () => 1000 * performance.now(),
      sG: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      sH: (x0,x1) => { x0.title = x1 },
      sI: (x0,x1) => { x0.src = x1 },
      sJ: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      sK: (x0,x1) => x0.appendChild(x1),
      sL: x0 => x0.sessionStorage,
      sM: (x0,x1,x2,x3,x4) => globalThis.crypto.subtle.importKey(x0,x1,x2,x3,x4),
      sN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      t: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tB: Function.prototype.call.bind(DataView.prototype.getUint16),
      tC: x0 => x0.nonce,
      tD: x0 => x0.languages,
      tE: x0 => x0.deltaMode,
      tF: (x0,x1) => x0.requestAnimationFrame(x1),
      tG: o => Object.keys(o),
      tH: (x0,x1) => x0.vibrate(x1),
      tI: x0 => x0.displayHeight,
      tJ: (x0,x1) => x0.getContext(x1),
      tK: x0 => x0.click(),
      tL: (x0,x1,x2) => x0.setAttribute(x1,x2),
      tM: (x0,x1,x2) => globalThis.crypto.subtle.decrypt(x0,x1,x2),
      tN: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      u: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uB: o => o instanceof Int16Array,
      uC: () => globalThis.window.flutterConfiguration,
      uD: (x0,x1) => x0.observe(x1),
      uE: x0 => x0.deltaY,
      uF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uG: x0 => x0.state,
      uH: x0 => x0.content,
      uI: x0 => x0.displayWidth,
      uJ: x0 => x0.format,
      uK: x0 => x0.remove(),
      uL: (x0,x1,x2) => x0.addEventListener(x1,x2),
      uM: () => globalThis.window.isSecureContext,
      uN: (x0,x1) => x0.querySelector(x1),
      v: (x0,x1) => ({addView: x0,removeView: x1}),
      vB: Function.prototype.call.bind(DataView.prototype.getInt16),
      vC: (x0,x1) => x0.attachShadow(x1),
      vD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      vE: x0 => x0.deltaX,
      vF: x0 => x0.now(),
      vG: x0 => x0.hash,
      vH: x0 => x0.document,
      vI: x0 => x0.duration,
      vJ: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      vK: x0 => globalThis.URL.revokeObjectURL(x0),
      vL: (x0,x1) => { x0.src = x1 },
      vM: () => globalThis.crypto.subtle,
      vN: (x0,x1) => { x0.id = x1 },
      w: (l, r) => l === r,
      wB: o => o instanceof Uint8ClampedArray,
      wC: (x0,x1) => x0.createElement(x1),
      wD: x0 => new ResizeObserver(x0),
      wE: x0 => x0.wheelDeltaY,
      wF: x0 => x0.performance,
      wG: x0 => x0.state,
      wH: (handle) => clearInterval(handle),
      wI: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      wJ: x0 => x0.data,
      wK: (x0,x1) => { x0.download = x1 },
      wL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      wM: (x0,x1) => globalThis.crypto.subtle.digest(x0,x1),
      wN: (x0,x1) => x0.removeChild(x1),
      x: x0 => x0.random(),
      xB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      xC: x0 => x0.scale,
      xD: (x0,x1) => x0.getPropertyValue(x1),
      xE: x0 => x0.wheelDeltaX,
      xF: x0 => new Uint8Array(x0),
      xG: (x0,x1) => x0.go(x1),
      xH: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      xI: (x0,x1) => x0.decode(x1),
      xJ: (x0,x1) => { x0.overscrollBehaviorX = x1 },
      xK: (x0,x1) => { x0.href = x1 },
      xL: (o, t) => typeof o === t,
      xM: (x0,x1,x2) => globalThis.crypto.subtle.sign(x0,x1,x2),
      xN: x0 => x0.firstChild,
      y: () => globalThis.Math,
      yB: Function.prototype.call.bind(DataView.prototype.setInt32),
      yC: x0 => x0.visualViewport,
      yD: x0 => globalThis.parseFloat(x0),
      yE: x0 => x0.bottom,
      yF: (x0,x1,x2) => x0.slice(x1,x2),
      yG: (x0,x1) => x0.querySelectorAll(x1),
      yH: () => Date.now(),
      yI: x0 => x0.image,
      yJ: x0 => x0.style,
      yK: (x0,x1) => x0.createElement(x1),
      yL: (o) => {
        const typeofValue = typeof o;
        return (typeofValue === 'object') ||
            typeofValue === 'function';
      },
      yM: (x0,x1) => ({name: x0,hash: x1}),
      yN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      z: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      zB: Function.prototype.call.bind(DataView.prototype.setUint32),
      zC: x0 => x0.devicePixelRatio,
      zD: (x0,x1) => x0.getComputedStyle(x1),
      zE: x0 => x0.right,
      zF: (x0,x1) => x0.decode(x1),
      zG: (x0,x1) => x0.removeProperty(x1),
      zH: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      zI: x0 => x0.close(),
      zJ: x0 => x0.body,
      zK: x0 => x0.maxTouchPoints,
      zL: x0 => x0.data,
      zM: x0 => globalThis.window.crypto.getRandomValues(x0),
      zN: (x0,x1) => x0.item(x1),

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
