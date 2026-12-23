/*! Bitcoin Home Mining Manager Frontend v0.1.0 */
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ee = globalThis, be = ee.ShadowRoot && (ee.ShadyCSS === void 0 || ee.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, ve = Symbol(), we = /* @__PURE__ */ new WeakMap();
let De = class {
  constructor(e, t, s) {
    if (this._$cssResult$ = !0, s !== ve) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (be && e === void 0) {
      const s = t !== void 0 && t.length === 1;
      s && (e = we.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), s && we.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Ze = (i) => new De(typeof i == "string" ? i : i + "", void 0, ve), oe = (i, ...e) => {
  const t = i.length === 1 ? i[0] : e.reduce((s, r, n) => s + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(r) + i[n + 1], i[0]);
  return new De(t, i, ve);
}, Xe = (i, e) => {
  if (be) i.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const s = document.createElement("style"), r = ee.litNonce;
    r !== void 0 && s.setAttribute("nonce", r), s.textContent = t.cssText, i.appendChild(s);
  }
}, xe = be ? (i) => i : (i) => i instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const s of e.cssRules) t += s.cssText;
  return Ze(t);
})(i) : i;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Je, defineProperty: Ye, getOwnPropertyDescriptor: Qe, getOwnPropertyNames: et, getOwnPropertySymbols: tt, getPrototypeOf: st } = Object, E = globalThis, Ae = E.trustedTypes, it = Ae ? Ae.emptyScript : "", ce = E.reactiveElementPolyfillSupport, I = (i, e) => i, ue = { toAttribute(i, e) {
  switch (e) {
    case Boolean:
      i = i ? it : null;
      break;
    case Object:
    case Array:
      i = i == null ? i : JSON.stringify(i);
  }
  return i;
}, fromAttribute(i, e) {
  let t = i;
  switch (e) {
    case Boolean:
      t = i !== null;
      break;
    case Number:
      t = i === null ? null : Number(i);
      break;
    case Object:
    case Array:
      try {
        t = JSON.parse(i);
      } catch {
        t = null;
      }
  }
  return t;
} }, je = (i, e) => !Je(i, e), ke = { attribute: !0, type: String, converter: ue, reflect: !1, useDefault: !1, hasChanged: je };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), E.litPropertyMetadata ?? (E.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let D = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = ke) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const s = Symbol(), r = this.getPropertyDescriptor(e, s, t);
      r !== void 0 && Ye(this.prototype, e, r);
    }
  }
  static getPropertyDescriptor(e, t, s) {
    const { get: r, set: n } = Qe(this.prototype, e) ?? { get() {
      return this[t];
    }, set(o) {
      this[t] = o;
    } };
    return { get: r, set(o) {
      const a = r == null ? void 0 : r.call(this);
      n == null || n.call(this, o), this.requestUpdate(e, a, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? ke;
  }
  static _$Ei() {
    if (this.hasOwnProperty(I("elementProperties"))) return;
    const e = st(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(I("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(I("properties"))) {
      const t = this.properties, s = [...et(t), ...tt(t)];
      for (const r of s) this.createProperty(r, t[r]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [s, r] of t) this.elementProperties.set(s, r);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, s] of this.elementProperties) {
      const r = this._$Eu(t, s);
      r !== void 0 && this._$Eh.set(r, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const s = new Set(e.flat(1 / 0).reverse());
      for (const r of s) t.unshift(xe(r));
    } else e !== void 0 && t.push(xe(e));
    return t;
  }
  static _$Eu(e, t) {
    const s = t.attribute;
    return s === !1 ? void 0 : typeof s == "string" ? s : typeof e == "string" ? e.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    var e;
    this._$ES = new Promise((t) => this.enableUpdating = t), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (e = this.constructor.l) == null || e.forEach((t) => t(this));
  }
  addController(e) {
    var t;
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(e), this.renderRoot !== void 0 && this.isConnected && ((t = e.hostConnected) == null || t.call(e));
  }
  removeController(e) {
    var t;
    (t = this._$EO) == null || t.delete(e);
  }
  _$E_() {
    const e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
    for (const s of t.keys()) this.hasOwnProperty(s) && (e.set(s, this[s]), delete this[s]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Xe(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    var e;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (e = this._$EO) == null || e.forEach((t) => {
      var s;
      return (s = t.hostConnected) == null ? void 0 : s.call(t);
    });
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    var e;
    (e = this._$EO) == null || e.forEach((t) => {
      var s;
      return (s = t.hostDisconnected) == null ? void 0 : s.call(t);
    });
  }
  attributeChangedCallback(e, t, s) {
    this._$AK(e, s);
  }
  _$ET(e, t) {
    var n;
    const s = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, s);
    if (r !== void 0 && s.reflect === !0) {
      const o = (((n = s.converter) == null ? void 0 : n.toAttribute) !== void 0 ? s.converter : ue).toAttribute(t, s.type);
      this._$Em = e, o == null ? this.removeAttribute(r) : this.setAttribute(r, o), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var n, o;
    const s = this.constructor, r = s._$Eh.get(e);
    if (r !== void 0 && this._$Em !== r) {
      const a = s.getPropertyOptions(r), l = typeof a.converter == "function" ? { fromAttribute: a.converter } : ((n = a.converter) == null ? void 0 : n.fromAttribute) !== void 0 ? a.converter : ue;
      this._$Em = r;
      const d = l.fromAttribute(t, a.type);
      this[r] = d ?? ((o = this._$Ej) == null ? void 0 : o.get(r)) ?? d, this._$Em = null;
    }
  }
  requestUpdate(e, t, s, r = !1, n) {
    var o;
    if (e !== void 0) {
      const a = this.constructor;
      if (r === !1 && (n = this[e]), s ?? (s = a.getPropertyOptions(e)), !((s.hasChanged ?? je)(n, t) || s.useDefault && s.reflect && n === ((o = this._$Ej) == null ? void 0 : o.get(e)) && !this.hasAttribute(a._$Eu(e, s)))) return;
      this.C(e, t, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: s, reflect: r, wrapped: n }, o) {
    s && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, o ?? t ?? this[e]), n !== !0 || o !== void 0) || (this._$AL.has(e) || (this.hasUpdated || s || (t = void 0), this._$AL.set(e, t)), r === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (t) {
      Promise.reject(t);
    }
    const e = this.scheduleUpdate();
    return e != null && await e, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    var s;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [n, o] of this._$Ep) this[n] = o;
        this._$Ep = void 0;
      }
      const r = this.constructor.elementProperties;
      if (r.size > 0) for (const [n, o] of r) {
        const { wrapped: a } = o, l = this[n];
        a !== !0 || this._$AL.has(n) || l === void 0 || this.C(n, void 0, o, l);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (s = this._$EO) == null || s.forEach((r) => {
        var n;
        return (n = r.hostUpdate) == null ? void 0 : n.call(r);
      }), this.update(t)) : this._$EM();
    } catch (r) {
      throw e = !1, this._$EM(), r;
    }
    e && this._$AE(t);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    var t;
    (t = this._$EO) == null || t.forEach((s) => {
      var r;
      return (r = s.hostUpdated) == null ? void 0 : r.call(s);
    }), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(e) {
    return !0;
  }
  update(e) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t) => this._$ET(t, this[t]))), this._$EM();
  }
  updated(e) {
  }
  firstUpdated(e) {
  }
};
D.elementStyles = [], D.shadowRootOptions = { mode: "open" }, D[I("elementProperties")] = /* @__PURE__ */ new Map(), D[I("finalized")] = /* @__PURE__ */ new Map(), ce == null || ce({ ReactiveElement: D }), (E.reactiveElementVersions ?? (E.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const B = globalThis, Ee = (i) => i, te = B.trustedTypes, Me = te ? te.createPolicy("lit-html", { createHTML: (i) => i }) : void 0, Re = "$lit$", k = `lit$${Math.random().toFixed(9).slice(2)}$`, Ve = "?" + k, rt = `<${Ve}>`, U = document, q = () => U.createComment(""), G = (i) => i === null || typeof i != "object" && typeof i != "function", ye = Array.isArray, nt = (i) => ye(i) || typeof (i == null ? void 0 : i[Symbol.iterator]) == "function", le = `[ 	
\f\r]`, L = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Se = /-->/g, Ce = />/g, M = RegExp(`>|${le}(?:([^\\s"'>=/]+)(${le}*=${le}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), He = /'/g, Pe = /"/g, We = /^(?:script|style|textarea|title)$/i, ot = (i) => (e, ...t) => ({ _$litType$: i, strings: e, values: t }), u = ot(1), R = Symbol.for("lit-noChange"), f = Symbol.for("lit-nothing"), Te = /* @__PURE__ */ new WeakMap(), H = U.createTreeWalker(U, 129);
function Le(i, e) {
  if (!ye(i) || !i.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Me !== void 0 ? Me.createHTML(e) : e;
}
const at = (i, e) => {
  const t = i.length - 1, s = [];
  let r, n = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = L;
  for (let a = 0; a < t; a++) {
    const l = i[a];
    let d, c, h = -1, p = 0;
    for (; p < l.length && (o.lastIndex = p, c = o.exec(l), c !== null); ) p = o.lastIndex, o === L ? c[1] === "!--" ? o = Se : c[1] !== void 0 ? o = Ce : c[2] !== void 0 ? (We.test(c[2]) && (r = RegExp("</" + c[2], "g")), o = M) : c[3] !== void 0 && (o = M) : o === M ? c[0] === ">" ? (o = r ?? L, h = -1) : c[1] === void 0 ? h = -2 : (h = o.lastIndex - c[2].length, d = c[1], o = c[3] === void 0 ? M : c[3] === '"' ? Pe : He) : o === Pe || o === He ? o = M : o === Se || o === Ce ? o = L : (o = M, r = void 0);
    const m = o === M && i[a + 1].startsWith("/>") ? " " : "";
    n += o === L ? l + rt : h >= 0 ? (s.push(d), l.slice(0, h) + Re + l.slice(h) + k + m) : l + k + (h === -2 ? a : m);
  }
  return [Le(i, n + (i[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), s];
};
class K {
  constructor({ strings: e, _$litType$: t }, s) {
    let r;
    this.parts = [];
    let n = 0, o = 0;
    const a = e.length - 1, l = this.parts, [d, c] = at(e, t);
    if (this.el = K.createElement(d, s), H.currentNode = this.el.content, t === 2 || t === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (r = H.nextNode()) !== null && l.length < a; ) {
      if (r.nodeType === 1) {
        if (r.hasAttributes()) for (const h of r.getAttributeNames()) if (h.endsWith(Re)) {
          const p = c[o++], m = r.getAttribute(h).split(k), b = /([.?@])?(.*)/.exec(p);
          l.push({ type: 1, index: n, name: b[2], strings: m, ctor: b[1] === "." ? lt : b[1] === "?" ? ht : b[1] === "@" ? dt : ae }), r.removeAttribute(h);
        } else h.startsWith(k) && (l.push({ type: 6, index: n }), r.removeAttribute(h));
        if (We.test(r.tagName)) {
          const h = r.textContent.split(k), p = h.length - 1;
          if (p > 0) {
            r.textContent = te ? te.emptyScript : "";
            for (let m = 0; m < p; m++) r.append(h[m], q()), H.nextNode(), l.push({ type: 2, index: ++n });
            r.append(h[p], q());
          }
        }
      } else if (r.nodeType === 8) if (r.data === Ve) l.push({ type: 2, index: n });
      else {
        let h = -1;
        for (; (h = r.data.indexOf(k, h + 1)) !== -1; ) l.push({ type: 7, index: n }), h += k.length - 1;
      }
      n++;
    }
  }
  static createElement(e, t) {
    const s = U.createElement("template");
    return s.innerHTML = e, s;
  }
}
function V(i, e, t = i, s) {
  var o, a;
  if (e === R) return e;
  let r = s !== void 0 ? (o = t._$Co) == null ? void 0 : o[s] : t._$Cl;
  const n = G(e) ? void 0 : e._$litDirective$;
  return (r == null ? void 0 : r.constructor) !== n && ((a = r == null ? void 0 : r._$AO) == null || a.call(r, !1), n === void 0 ? r = void 0 : (r = new n(i), r._$AT(i, t, s)), s !== void 0 ? (t._$Co ?? (t._$Co = []))[s] = r : t._$Cl = r), r !== void 0 && (e = V(i, r._$AS(i, e.values), r, s)), e;
}
class ct {
  constructor(e, t) {
    this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(e) {
    const { el: { content: t }, parts: s } = this._$AD, r = ((e == null ? void 0 : e.creationScope) ?? U).importNode(t, !0);
    H.currentNode = r;
    let n = H.nextNode(), o = 0, a = 0, l = s[0];
    for (; l !== void 0; ) {
      if (o === l.index) {
        let d;
        l.type === 2 ? d = new X(n, n.nextSibling, this, e) : l.type === 1 ? d = new l.ctor(n, l.name, l.strings, this, e) : l.type === 6 && (d = new ut(n, this, e)), this._$AV.push(d), l = s[++a];
      }
      o !== (l == null ? void 0 : l.index) && (n = H.nextNode(), o++);
    }
    return H.currentNode = U, r;
  }
  p(e) {
    let t = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(e, s, t), t += s.strings.length - 2) : s._$AI(e[t])), t++;
  }
}
class X {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, s, r) {
    this.type = 2, this._$AH = f, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = s, this.options = r, this._$Cv = (r == null ? void 0 : r.isConnected) ?? !0;
  }
  get parentNode() {
    let e = this._$AA.parentNode;
    const t = this._$AM;
    return t !== void 0 && (e == null ? void 0 : e.nodeType) === 11 && (e = t.parentNode), e;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(e, t = this) {
    e = V(this, e, t), G(e) ? e === f || e == null || e === "" ? (this._$AH !== f && this._$AR(), this._$AH = f) : e !== this._$AH && e !== R && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : nt(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== f && G(this._$AH) ? this._$AA.nextSibling.data = e : this.T(U.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var n;
    const { values: t, _$litType$: s } = e, r = typeof s == "number" ? this._$AC(e) : (s.el === void 0 && (s.el = K.createElement(Le(s.h, s.h[0]), this.options)), s);
    if (((n = this._$AH) == null ? void 0 : n._$AD) === r) this._$AH.p(t);
    else {
      const o = new ct(r, this), a = o.u(this.options);
      o.p(t), this.T(a), this._$AH = o;
    }
  }
  _$AC(e) {
    let t = Te.get(e.strings);
    return t === void 0 && Te.set(e.strings, t = new K(e)), t;
  }
  k(e) {
    ye(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let s, r = 0;
    for (const n of e) r === t.length ? t.push(s = new X(this.O(q()), this.O(q()), this, this.options)) : s = t[r], s._$AI(n), r++;
    r < t.length && (this._$AR(s && s._$AB.nextSibling, r), t.length = r);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, t); e !== this._$AB; ) {
      const r = Ee(e).nextSibling;
      Ee(e).remove(), e = r;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class ae {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, s, r, n) {
    this.type = 1, this._$AH = f, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = n, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = f;
  }
  _$AI(e, t = this, s, r) {
    const n = this.strings;
    let o = !1;
    if (n === void 0) e = V(this, e, t, 0), o = !G(e) || e !== this._$AH && e !== R, o && (this._$AH = e);
    else {
      const a = e;
      let l, d;
      for (e = n[0], l = 0; l < n.length - 1; l++) d = V(this, a[s + l], t, l), d === R && (d = this._$AH[l]), o || (o = !G(d) || d !== this._$AH[l]), d === f ? e = f : e !== f && (e += (d ?? "") + n[l + 1]), this._$AH[l] = d;
    }
    o && !r && this.j(e);
  }
  j(e) {
    e === f ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class lt extends ae {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === f ? void 0 : e;
  }
}
class ht extends ae {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== f);
  }
}
class dt extends ae {
  constructor(e, t, s, r, n) {
    super(e, t, s, r, n), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = V(this, e, t, 0) ?? f) === R) return;
    const s = this._$AH, r = e === f && s !== f || e.capture !== s.capture || e.once !== s.once || e.passive !== s.passive, n = e !== f && (s === f || r);
    r && this.element.removeEventListener(this.name, this, s), n && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class ut {
  constructor(e, t, s) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    V(this, e);
  }
}
const he = B.litHtmlPolyfillSupport;
he == null || he(K, X), (B.litHtmlVersions ?? (B.litHtmlVersions = [])).push("3.3.3");
const pt = (i, e, t) => {
  const s = (t == null ? void 0 : t.renderBefore) ?? e;
  let r = s._$litPart$;
  if (r === void 0) {
    const n = (t == null ? void 0 : t.renderBefore) ?? null;
    s._$litPart$ = r = new X(e.insertBefore(q(), n), n, void 0, t ?? {});
  }
  return r._$AI(i), r;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const P = globalThis;
class T extends D {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var t;
    const e = super.createRenderRoot();
    return (t = this.renderOptions).renderBefore ?? (t.renderBefore = e.firstChild), e;
  }
  update(e) {
    const t = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = pt(t, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    var e;
    super.connectedCallback(), (e = this._$Do) == null || e.setConnected(!0);
  }
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), (e = this._$Do) == null || e.setConnected(!1);
  }
  render() {
    return R;
  }
}
var ze;
T._$litElement$ = !0, T.finalized = !0, (ze = P.litElementHydrateSupport) == null || ze.call(P, { LitElement: T });
const de = P.litElementPolyfillSupport;
de == null || de({ LitElement: T });
(P.litElementVersions ?? (P.litElementVersions = [])).push("4.2.2");
class ft {
  constructor() {
    this.state = {
      snapshot: null,
      loading: !0,
      error: null
    }, this.listeners = /* @__PURE__ */ new Set();
  }
  get() {
    return this.state;
  }
  subscribe(e) {
    return this.listeners.add(e), e(this.state), () => this.listeners.delete(e);
  }
  replace(e) {
    this.set({ snapshot: e, loading: !1, error: null });
  }
  begin() {
    this.set({ ...this.state, loading: !0, error: null });
  }
  fail(e) {
    this.set({
      ...this.state,
      loading: !1,
      error: e instanceof Error ? e.message : "Mining dashboard unavailable"
    });
  }
  set(e) {
    this.state = e;
    for (const t of this.listeners) t(e);
  }
}
const mt = (i) => {
  const e = i.last_updated ?? i.lu ?? i.last_changed ?? i.lc;
  if (typeof e == "number" && Number.isFinite(e))
    return e * 1e3;
  if (typeof e == "string") {
    const t = Date.parse(e);
    return Number.isFinite(t) ? t : null;
  }
  return null;
}, $t = (i) => {
  const e = {};
  for (const [t, s] of Object.entries(i)) {
    const r = s.map((n) => {
      const o = mt(n), a = n.state ?? n.s, l = typeof a == "number" ? a : Number(a);
      return {
        timestamp: o ?? 0,
        value: Number.isFinite(l) ? l : null
      };
    }).filter((n) => n.timestamp > 0).sort((n, o) => n.timestamp - o.timestamp);
    e[t] = bt(r);
  }
  return e;
}, bt = (i, e = 500) => {
  if (i.length <= e) return i;
  const t = Math.max(1, Math.floor(e / 5)), s = Math.ceil(i.length / t), r = [];
  for (let n = 0; n < i.length; n += s) {
    const o = i.slice(n, n + s), a = o.filter(
      (c) => c.value !== null
    ), l = o.find((c) => c.value === null), d = /* @__PURE__ */ new Map();
    for (const c of [
      o[0],
      o.at(-1),
      l,
      a.reduce(
        (h, p) => !h || p.value < h.value ? p : h,
        void 0
      ),
      a.reduce(
        (h, p) => !h || p.value > h.value ? p : h,
        void 0
      )
    ])
      c && d.set(c.timestamp, c);
    r.push(...d.values());
  }
  return r.sort((n, o) => n.timestamp - o.timestamp);
}, vt = (i) => {
  const e = {}, t = (s) => {
    if (typeof s == "object" && s !== null && "history_entities" in s) {
      const r = s.history_entities;
      if (typeof r != "object" || r === null) return;
      for (const [n, o] of Object.entries(r))
        typeof o == "string" && (e[`${n}:${o}`] = o);
    }
  };
  return i.miners.forEach(t), i.pools.forEach(t), (Array.isArray(i.network) ? i.network : [i.network]).forEach(
    t
  ), (Array.isArray(i.energy) ? i.energy : [i.energy]).forEach(
    t
  ), e;
}, yt = {
  title: "Mining-Übersicht",
  readOnly: "Schreibgeschützt",
  noConnection: "Verbindung zum Dashboard nicht verfügbar",
  loading: "Lade Mining-Daten…",
  updated: "Aktualisiert",
  noData: "Keine Daten",
  miners: "Miner",
  pools: "Pools",
  network: "Netzwerk",
  energy: "Energie",
  events: "Ereignisse",
  control: "Steuerung",
  miner: "Miner",
  pool: "Pool",
  diagnostics: "Diagnose",
  overview: "Übersicht",
  fleet: "Flotte",
  online: "Online",
  hashrate: "Hashrate",
  power: "Leistung",
  efficiency: "Effizienz",
  status: "Status",
  chartLabel: "Hashrate-Verlauf"
}, _t = {
  title: "Mining overview",
  readOnly: "Read-only",
  noConnection: "Dashboard connection unavailable",
  loading: "Loading mining data…",
  updated: "Updated",
  noData: "No data",
  miners: "Miners",
  pools: "Pools",
  network: "Network",
  energy: "Energy",
  events: "Events",
  control: "Control",
  miner: "Miner",
  pool: "Pool",
  diagnostics: "Diagnostics",
  overview: "Overview",
  fleet: "Fleet",
  online: "Online",
  hashrate: "Hashrate",
  power: "Power",
  efficiency: "Efficiency",
  status: "Status",
  chartLabel: "Hashrate history"
}, gt = (i) => i != null && i.toLowerCase().startsWith("de") ? "de" : "en", g = (i) => i === "de" ? yt : _t, Fe = (i, e) => g(e)[i], x = (i) => typeof i == "object" && i !== null && !Array.isArray(i), Ue = (i) => x(i) ? i.schema_version === 1 && (typeof i.generated_at == "string" || i.generated_at === null) && x(i.capabilities) && x(i.fleet) && Array.isArray(i.miners) && Array.isArray(i.pools) && (i.alerts === void 0 || Array.isArray(i.alerts) && i.alerts.every(
  (e) => x(e) && typeof e.code == "string" && typeof e.section == "string" && typeof e.severity == "string" && typeof e.message == "string"
)) && (x(i.network) || Array.isArray(i.network) && i.network.every((e) => x(e))) && (x(i.energy) || Array.isArray(i.energy) && i.energy.every((e) => x(e))) : !1, S = "bitcoin_home_mining_manager/dashboard";
class wt {
  constructor(e) {
    this.connection = e;
  }
  async getSnapshot() {
    const e = await this.connection.sendMessagePromise({
      type: `${S}/get`
    });
    if (!Ue(e))
      throw new Error("Invalid mining dashboard response");
    return e;
  }
  getMiners() {
    return this.connection.sendMessagePromise({ type: `${S}/miners` }).then((e) => e.miners);
  }
  getMiner(e) {
    return this.connection.sendMessagePromise({
      type: `${S}/miner`,
      miner_id: e
    }).then((t) => t.miner);
  }
  getPools() {
    return this.connection.sendMessagePromise({ type: `${S}/pools` }).then((e) => e.pools);
  }
  getNetwork() {
    return this.connection.sendMessagePromise({
      type: `${S}/network`
    }).then((e) => e.network);
  }
  getEnergy() {
    return this.connection.sendMessagePromise({
      type: `${S}/energy`
    }).then((e) => e.energy);
  }
  async subscribe(e) {
    return await this.connection.subscribeMessage(
      (s) => {
        const r = typeof s == "object" && s !== null && "event" in s ? s.event : s;
        Ue(r) && e(r);
      },
      { type: `${S}/subscribe` }
    );
  }
  async getHistory(e, t = "24h") {
    if (e.length === 0) return {};
    const s = {
      "1h": 1,
      "4h": 4,
      "6h": 6,
      "24h": 24,
      "7d": 168,
      all: null
    }[t], r = new Date(
      s === null ? 0 : Date.now() - s * 60 * 60 * 1e3
    ).toISOString(), n = [...new Set(e)].slice(0, 48), o = {};
    for (let a = 0; a < n.length; a += 12) {
      const l = await this.connection.sendMessagePromise({
        type: "history/history_during_period",
        start_time: r,
        entity_ids: n.slice(a, a + 12),
        minimal_response: !1,
        no_attributes: !0,
        significant_changes_only: !0
      });
      Object.assign(o, $t(l));
    }
    return o;
  }
}
const Ie = oe`
  :host {
    color: var(--primary-text-color);
    font-family: var(--ha-font-family, var(--paper-font-body1_-_font-family));
    display: block;
  }
  * {
    box-sizing: border-box;
  }
  .grid {
    display: grid;
    gap: 16px;
    grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr));
  }
  .surface,
  ha-card {
    background: var(--ha-card-background, var(--card-background-color));
    border: 1px solid var(--divider-color);
    border-radius: var(--ha-card-border-radius, 12px);
    padding: 16px;
  }
  h1,
  h2,
  h3,
  p {
    margin: 0;
  }
  h1 {
    font-size: 1.5rem;
  }
  h2 {
    font-size: 1.05rem;
    margin-bottom: 12px;
  }
  .muted {
    color: var(--secondary-text-color);
  }
  .label {
    color: var(--secondary-text-color);
    font-size: 0.8rem;
    margin-bottom: 4px;
  }
  .value {
    font-size: 1.45rem;
    font-weight: 500;
    overflow-wrap: anywhere;
  }
  .entity-value {
    background: transparent;
    border: 0;
    color: inherit;
    cursor: pointer;
    font: inherit;
    padding: 0;
    text-align: inherit;
  }
  .entity-value:hover {
    color: var(--primary-color);
  }
  dl {
    margin: 12px 0 0;
  }
  dd {
    margin: 0 0 8px;
  }
  .badge {
    border-radius: 999px;
    display: inline-block;
    font-size: 0.75rem;
    padding: 2px 8px;
  }
  .available {
    background: color-mix(in srgb, var(--success-color) 18%, transparent);
    color: var(--success-color);
  }
  .unavailable {
    background: color-mix(in srgb, var(--error-color) 18%, transparent);
    color: var(--error-color);
  }
  .stale,
  .unknown {
    background: color-mix(in srgb, var(--warning-color) 18%, transparent);
    color: var(--warning-color);
  }
  .error {
    color: var(--error-color);
    padding: 16px;
  }
  table {
    border-collapse: collapse;
    width: 100%;
  }
  th,
  td {
    border-bottom: 1px solid var(--divider-color);
    padding: 10px 8px;
    text-align: left;
  }
  th {
    color: var(--secondary-text-color);
    font-size: 0.8rem;
    font-weight: 500;
  }
  .table-wrap {
    overflow-x: auto;
  }
  .chart {
    display: block;
    height: 140px;
    overflow: visible;
    width: 100%;
  }
  .chart path {
    fill: none;
    stroke: var(--primary-color);
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-width: 2.5;
    vector-effect: non-scaling-stroke;
  }
  .chart-grid {
    stroke: var(--divider-color);
    stroke-width: 1;
    vector-effect: non-scaling-stroke;
  }
  .history {
    grid-column: 1 / -1;
  }
  .history figure {
    margin: 0 0 16px;
  }
  .history svg {
    display: block;
    height: 140px;
    width: 100%;
  }
  .history circle {
    fill: var(--primary-color);
  }
  .miner-card {
    color: var(--primary-text-color);
    cursor: pointer;
    display: grid;
    font: inherit;
    gap: 8px;
    text-align: left;
  }
  .miner-card:hover,
  .miner-card:focus-visible {
    border-color: var(--primary-color);
    outline: 2px solid color-mix(in srgb, var(--primary-color) 30%, transparent);
  }
`, w = (i) => i === "de" ? "Unbekannt" : "Unknown", xt = (i) => typeof i == "object" && i !== null && "value" in i ? i.value : i, v = (i, e, t, s = 2) => {
  const r = xt(i);
  if (typeof r != "number" || !Number.isFinite(r))
    return w(e);
  const n = typeof i == "object" && i !== null && "unit" in i ? i.unit : t, o = n === "H/s" ? kt(r) : { value: r, unit: n }, a = new Intl.NumberFormat(e, {
    maximumFractionDigits: s
  }).format(o.value);
  return o.unit ? `${a} ${o.unit}` : a;
}, pe = (i, e) => {
  var s;
  if (!e) return;
  const t = (s = i == null ? void 0 : i.states[e]) == null ? void 0 : s.attributes.unit_of_measurement;
  return typeof t == "string" ? t : void 0;
}, Be = (i, e, t, s, r = 2, n = !0) => {
  const o = e ? i == null ? void 0 : i.states[e] : void 0;
  if (o) {
    if (n && (i != null && i.formatEntityState))
      try {
        return i.formatEntityState(o);
      } catch {
      }
    if (o.state === "unknown" || o.state === "unavailable")
      return w(s);
    const a = Number(o.state);
    if (Number.isFinite(a)) {
      const l = o.attributes.display_precision;
      return v(
        a,
        s,
        pe(i, e),
        typeof l == "number" ? l : r
      );
    }
  }
  return v(t, s, void 0, r);
}, _e = (i, e) => {
  if (!i) return w(e);
  const t = new Date(i);
  return Number.isNaN(t.valueOf()) ? w(e) : new Intl.DateTimeFormat(e, {
    dateStyle: "short",
    timeStyle: "medium"
  }).format(t);
}, j = (i, e) => i == null || i === "" ? w(e) : typeof i == "string" || typeof i == "number" ? String(i) : w(e), $ = (i, e, t) => {
  if (e == null) return w(t);
  if (typeof e == "object" && "value" in e && ("unit" in e || "quality" in e))
    return v(e, t);
  if (typeof e == "number")
    return v(e, t, At(i));
  if (typeof e == "boolean") return e ? t === "de" ? "Ja" : "Yes" : t === "de" ? "Nein" : "No";
  if (Array.isArray(e))
    return e.length === 0 ? w(t) : e.map((s) => $("", s, t)).join(" • ");
  if (typeof e == "object") {
    const s = Object.entries(e);
    return s.length === 0 ? w(t) : s.map(([r, n]) => `${r.replaceAll("_", " ")}: ${$(r, n, t)}`).join(", ");
  }
  return j(e, t);
}, At = (i) => {
  if (i.includes("power")) return "W";
  if (i.includes("temperature")) return "°C";
  if (i.includes("hashrate")) return "H/s";
}, kt = (i) => {
  const e = ["H/s", "kH/s", "MH/s", "GH/s", "TH/s", "PH/s", "EH/s"], t = Math.min(
    Math.floor(Math.log10(Math.abs(i) || 1) / 3),
    e.length - 1
  ), s = Math.max(0, t);
  return { value: i / 1e3 ** s, unit: e[s] ?? "H/s" };
}, W = (i, e) => {
  const s = typeof i == "string" ? {
    available: ["Verfügbar", "Available"],
    valid: ["Verfügbar", "Available"],
    online: ["Online", "Online"],
    offline: ["Offline", "Offline"],
    unknown: ["Unbekannt", "Unknown"],
    unavailable: ["Nicht verfügbar", "Unavailable"],
    stale: ["Veraltet", "Stale"]
  }[i] : void 0;
  return (s == null ? void 0 : s[e === "de" ? 0 : 1]) ?? (e === "de" ? "Unbekannt" : "Unknown");
}, J = (i) => i === "available" || i === "valid" || i === "online" ? "available" : i === "offline" ? "unavailable" : i === "unavailable" || i === "stale" ? i : "unknown";
class Oe {
  constructor() {
    this.extent = null, this.viewport = null, this.cursor = null;
  }
  setExtent(e, t) {
    if (!Number.isFinite(e) || !Number.isFinite(t) || t <= e) {
      this.extent = null, this.viewport = null, this.cursor = null;
      return;
    }
    if (this.extent === null || this.viewport === null) {
      this.extent = [e, t], this.viewport = [e, t], this.cursor = null;
      return;
    }
    this.extent = [e, t];
    const s = Math.min(this.viewport[1] - this.viewport[0], t - e), r = Math.min(
      t,
      Math.max(e + s, this.viewport[1])
    ), n = Math.max(e, Math.min(r - s, this.viewport[0]));
    this.viewport = [n, r], this.cursor !== null && (this.cursor = Math.max(e, Math.min(t, this.cursor)));
  }
  getViewport() {
    return this.viewport;
  }
  zoom(e, t) {
    const s = this.viewport;
    if (!s || !this.extent) return;
    const r = Math.min(e, t), n = Math.max(e, t);
    n - r < 5e-3 || (this.viewport = [
      s[0] + r * (s[1] - s[0]),
      s[0] + n * (s[1] - s[0])
    ]);
  }
  pan(e, t) {
    const s = this.viewport, r = this.extent;
    if (!s || !r) return;
    const n = s[1] - s[0];
    let o = s[0] + (e - t) * n;
    o = Math.max(r[0], Math.min(r[1] - n, o)), this.viewport = [o, o + n];
  }
  reset() {
    this.viewport = this.extent, this.cursor = null;
  }
}
const N = 760, C = 230, z = 48, Q = 44, A = 12, F = 30, ie = class ie extends T {
  constructor() {
    super(...arguments), this.history = {}, this.language = "en", this.timeWindow = "24h", this.markers = [], this.sync = new Oe(), this.hiddenSeries = /* @__PURE__ */ new Set();
  }
  willUpdate(e) {
    e.has("timeWindow") && (this.sync = new Oe());
  }
  render() {
    const e = this.language, t = this.series(), s = t.flatMap((d) => d.points).map((d) => d.timestamp).filter(Number.isFinite);
    if (s.length === 0)
      return u`<section class="surface">
        <h2>${e === "de" ? "Synchronisierte Verläufe" : "Synchronized history"}</h2>
        <p class="muted" role="status">
          ${e === "de" ? "Keine Recorder-Daten für die freigegebenen Entitäten im gewählten Zeitraum." : "No recorder data for the allow-listed entities in the selected period."}
        </p>
      </section>`;
    const r = Math.min(...s), n = Math.max(...s), o = r === n ? 1800 * 1e3 : 0;
    this.sync.setExtent(r - o, n + o);
    const a = this.sync.getViewport();
    if (!a) return f;
    const l = [
      {
        title: "Hashrate",
        series: t.filter(
          (d) => ["hashrate", "pool_hashrate"].includes(d.key)
        )
      },
      {
        title: e === "de" ? "Temperatur und Hardware" : "Temperature and hardware",
        series: t.filter(
          (d) => ["chip_temperature", "vr_temperature", "power"].includes(d.key)
        )
      },
      {
        title: e === "de" ? "Effizienz" : "Efficiency",
        series: t.filter((d) => d.key === "efficiency")
      }
    ].filter((d) => d.series.length > 0);
    return u`<section class="group">
      <div class="actions">
        <button type="button" @click=${() => this.reset()}>
          ${e === "de" ? "Zoom zurücksetzen" : "Reset zoom"}
        </button>
        <span class="muted">
          ${e === "de" ? "Ziehen: Zoom · Alt+Ziehen: Verschieben · Pfeiltasten: Cursor" : "Drag: zoom · Alt+drag: pan · Arrow keys: cursor"}
        </span>
      </div>
      <div class="chart-grid">
        ${l.map((d) => this.chart(d.title, d.series, a))}
      </div>
    </section>`;
  }
  series() {
    var o, a, l;
    const e = ((o = this.miner) == null ? void 0 : o.history_entities) ?? {}, t = [], s = (d, c, h, p, m = "left") => {
      const b = e[d];
      b && t.push({
        key: d,
        label: c,
        unit: h,
        color: p,
        axis: m,
        points: this.history[b] ?? []
      });
    };
    s(
      "hashrate",
      this.language === "de" ? "Lokale Hashrate" : "Local hashrate",
      pe(this.hass, (l = (a = this.miner) == null ? void 0 : a.history_entities) == null ? void 0 : l.hashrate) ?? "H/s",
      "var(--purple-color, #b18aff)"
    ), s(
      "power",
      this.language === "de" ? "Leistung" : "Power",
      "W",
      "var(--orange-color, #ffb35b)",
      "right"
    ), s(
      "chip_temperature",
      this.language === "de" ? "ASIC-Temperatur" : "ASIC temperature",
      "°C",
      "var(--cyan-color, #4bd6dd)"
    ), s(
      "vr_temperature",
      this.language === "de" ? "VR-Temperatur" : "VR temperature",
      "°C",
      "var(--warning-color, #ffb35b)"
    ), s(
      "efficiency",
      this.language === "de" ? "Effizienz" : "Efficiency",
      "J/TH",
      "var(--success-color, #6be3aa)"
    );
    const r = e.hashrate, n = e.power;
    if (r && n) {
      const d = pe(this.hass, r) ?? "H/s", c = {
        "H/s": 1,
        "kH/s": 1e3,
        "MH/s": 1e6,
        "GH/s": 1e9,
        "TH/s": 1e12,
        "PH/s": 1e15,
        "EH/s": 1e18
      }[d] ?? 1, h = new Map(
        (this.history[n] ?? []).map((m) => [
          m.timestamp,
          m.value
        ])
      ), p = (this.history[r] ?? []).map((m) => {
        const b = h.get(m.timestamp), Y = m.value !== null && m.value > 0 && b !== void 0 && b !== null ? b * 1e12 / (m.value * c) : null;
        return { timestamp: m.timestamp, value: Y };
      }).filter((m) => m.value !== null);
      p.length > 0 && !t.some((m) => m.key === "efficiency") && t.push({
        key: "efficiency",
        label: this.language === "de" ? "Effizienz (berechnet)" : "Efficiency (calculated)",
        unit: "J/TH",
        color: "var(--success-color, #6be3aa)",
        axis: "left",
        points: p
      });
    }
    return t;
  }
  chart(e, t, s) {
    const r = t.map((c) => ({
      ...c,
      points: c.points.filter(
        (h) => h.timestamp >= s[0] && h.timestamp <= s[1]
      )
    })), n = (c) => r.filter((h) => !this.hiddenSeries.has(h.key) && h.axis === c).flatMap(
      (h) => h.points.flatMap(
        (p) => p.value !== null && Number.isFinite(p.value) ? [p.value] : []
      )
    ), o = (c) => {
      const h = n(c);
      if (h.length === 0) return [0, 1];
      let p = Math.min(...h), m = Math.max(...h);
      p === m && (p -= Math.abs(p || 1) * 0.1, m += Math.abs(m || 1) * 0.1);
      const b = (m - p) * 0.1;
      return [p - b, m + b];
    }, a = { left: o("left"), right: o("right") }, l = (c) => z + (c - s[0]) / (s[1] - s[0]) * (N - z - Q), d = (c, h) => A + (a[h][1] - c) / (a[h][1] - a[h][0]) * (C - A - F);
    return u`<section class="surface chart-card">
      <h2>${e}</h2>
      <div class="series" role="group" aria-label=${e}>
        ${t.map(
      (c) => u`<label>
            <input
              type="checkbox"
              .checked=${!this.hiddenSeries.has(c.key)}
              @change=${() => {
        this.hiddenSeries.has(c.key) ? this.hiddenSeries.delete(c.key) : this.hiddenSeries.add(c.key), this.requestUpdate();
      }}
            />
            <span class="swatch" style=${`background:${c.color}`}></span>
            ${c.label} (${c.unit})
          </label>`
    )}
      </div>
      <svg
        viewBox=${`0 0 ${N} ${C}`}
        role="img"
        tabindex="0"
        aria-label=${`${e}, ${this.timeWindow}`}
        @pointerdown=${(c) => this.pointerDown(c, c.currentTarget)}
        @pointermove=${(c) => this.pointerMove(c)}
        @pointerup=${(c) => this.pointerUp(c)}
        @dblclick=${() => this.reset()}
        @keydown=${(c) => this.keyDown(c)}
      >
        ${Array.from({ length: 5 }, (c, h) => {
      const p = A + h * (C - A - F) / 4, m = a.left[1] - h * (a.left[1] - a.left[0]) / 4;
      return u`<line
              class="grid-line"
              x1=${z}
              x2=${N - Q}
              y1=${p}
              y2=${p}
            ></line>
            <text class="axis-label" x=${z - 5} y=${p + 3} text-anchor="end">
              ${m.toFixed(1)}
            </text>`;
    })}
        ${Array.from({ length: 4 }, (c, h) => {
      const p = s[0] + h * (s[1] - s[0]) / 3;
      return u`<text
            class="axis-label"
            x=${l(p)}
            y=${C - 8}
            text-anchor="middle"
          >
            ${this.formatTime(p)}
          </text>`;
    })}
        ${r.filter((c) => !this.hiddenSeries.has(c.key)).map(
      (c) => u`<path
              class="series-path"
              style=${`stroke:${c.color}`}
              d=${this.path(c.points, l, (h) => d(h, c.axis))}
            ></path>
            ${c.points.map(
        (h) => h.value === null ? f : u`<circle
                    class="series-point"
                    cx=${l(h.timestamp)}
                    cy=${d(h.value, c.axis)}
                    r="1.75"
                    style=${`fill:${c.color}`}
                  ></circle>`
      )}`
    )}
        ${t.some((c) => c.axis === "right") ? Array.from({ length: 5 }, (c, h) => {
      const p = A + h * (C - A - F) / 4, m = a.right[1] - h * (a.right[1] - a.right[0]) / 4;
      return u`<text
                class="axis-label"
                x=${N - Q + 5}
                y=${p + 3}
              >
                ${m.toFixed(1)}
              </text>`;
    }) : f}
        ${this.markers.filter(
      (c) => c.timestamp >= s[0] && c.timestamp <= s[1]
    ).map(
      (c) => u`<line
                class="marker"
                x1=${l(c.timestamp)}
                x2=${l(c.timestamp)}
                y1=${A}
                y2=${C - F}
              ><title>${c.title}</title></line>`
    )}
        ${this.sync.cursor !== null ? u`<line
              class="cursor"
              x1=${l(this.sync.cursor)}
              x2=${l(this.sync.cursor)}
              y1=${A}
              y2=${C - F}
            ></line>` : f}
      </svg>
      <p class="muted detail" aria-live="polite">
        ${this.describe(t)}
      </p>
    </section>`;
  }
  path(e, t, s) {
    let r = "", n = !1;
    for (const o of e) {
      if (o.value === null) {
        n = !1;
        continue;
      }
      const a = t(o.timestamp), l = s(o.value);
      if (!Number.isFinite(a) || !Number.isFinite(l)) {
        n = !1;
        continue;
      }
      r += `${n ? "L" : "M"}${a.toFixed(2)},${l.toFixed(2)} `, n = !0;
    }
    return r;
  }
  describe(e) {
    const t = this.sync.cursor;
    if (t === null)
      return this.language === "de" ? "Cursor im Diagramm bewegen oder antippen." : "Move or tap within the chart to inspect the shared cursor.";
    const s = e.filter((r) => !this.hiddenSeries.has(r.key)).map((r) => {
      var o, a;
      const n = r.points.reduce(
        (l, d) => !l || Math.abs(d.timestamp - t) < Math.abs(l.timestamp - t) ? d : l,
        void 0
      );
      return (n == null ? void 0 : n.value) === null || n === void 0 ? `${r.label}: —` : `${r.label}: ${Be(
        this.hass,
        (a = (o = this.miner) == null ? void 0 : o.history_entities) == null ? void 0 : a[r.key],
        { value: n.value, unit: r.unit },
        this.language,
        2,
        !1
      )}`;
    });
    return `${new Date(t).toISOString()} · ${s.join(" | ")}`;
  }
  pointerDown(e, t) {
    t.setPointerCapture(e.pointerId), this.drag = { clientX: e.clientX, pan: e.altKey, svg: t };
  }
  pointerMove(e) {
    const t = e.currentTarget;
    this.sync.cursor = this.timestampAt(t, e.clientX), this.requestUpdate();
  }
  pointerUp(e) {
    const t = this.drag;
    if (this.drag = void 0, !t) return;
    const s = this.ratioAt(t.svg, t.clientX), r = this.ratioAt(t.svg, e.clientX);
    Math.abs(r - s) < 0.015 ? this.sync.cursor = this.timestampAt(t.svg, e.clientX) : t.pan ? this.sync.pan(s, r) : this.sync.zoom(s, r), this.requestUpdate();
  }
  keyDown(e) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const t = this.sync.getViewport();
    if (!t) return;
    const s = (t[1] - t[0]) / 100, r = this.sync.cursor ?? t[1];
    this.sync.cursor = Math.max(
      t[0],
      Math.min(
        t[1],
        r + (e.key === "ArrowRight" ? s : -s)
      )
    ), e.preventDefault(), this.requestUpdate();
  }
  reset() {
    this.sync.reset(), this.requestUpdate();
  }
  ratioAt(e, t) {
    const s = e.getBoundingClientRect(), r = (t - s.left) / s.width * N;
    return Math.max(
      0,
      Math.min(1, (r - z) / (N - z - Q))
    );
  }
  timestampAt(e, t) {
    const s = this.sync.getViewport();
    return s ? s[0] + this.ratioAt(e, t) * (s[1] - s[0]) : null;
  }
  formatTime(e) {
    return new Intl.DateTimeFormat(
      this.language === "de" ? "de-DE" : "en-US",
      {
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: !1,
        timeZone: "UTC"
      }
    ).format(e);
  }
};
ie.properties = {
  miner: { attribute: !1 },
  snapshot: { attribute: !1 },
  history: { attribute: !1 },
  language: { attribute: !1 },
  timeWindow: { attribute: !1 },
  markers: { attribute: !1 },
  hass: { attribute: !1 }
}, ie.styles = [
  Ie,
  oe`
      .group {
        display: grid;
        gap: 16px;
      }
      .chart-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
      }
      .chart-card {
        min-width: 0;
      }
      .series {
        display: flex;
        flex-wrap: wrap;
        gap: 8px 14px;
        margin-bottom: 8px;
      }
      .series label,
      .actions {
        align-items: center;
        display: flex;
        gap: 5px;
      }
      .series label {
        font-size: 0.78rem;
      }
      .swatch {
        border-radius: 2px;
        display: inline-block;
        height: 3px;
        width: 13px;
      }
      svg {
        cursor: crosshair;
        display: block;
        height: 230px;
        touch-action: pan-y;
        width: 100%;
      }
      .grid-line {
        stroke: var(--divider-color);
        stroke-width: 1;
        vector-effect: non-scaling-stroke;
      }
      .axis-label {
        fill: var(--secondary-text-color);
        font-size: 10px;
      }
      .series-path {
        fill: none;
        stroke-linecap: round;
        stroke-linejoin: round;
        stroke-width: 2.25;
        vector-effect: non-scaling-stroke;
      }
      .cursor,
      .marker {
        stroke-width: 1.25;
        vector-effect: non-scaling-stroke;
      }
      .cursor {
        stroke: var(--primary-text-color);
        stroke-dasharray: 3 4;
      }
      .marker {
        stroke: var(--warning-color);
        stroke-dasharray: 4 4;
      }
      .detail {
        min-height: 1.2em;
      }
      button {
        background: var(--secondary-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 8px;
        color: var(--primary-text-color);
        cursor: pointer;
        font: inherit;
        padding: 7px 10px;
      }
      button:focus-visible,
      svg:focus-visible,
      input:focus-visible {
        outline: 2px solid var(--accent-color, var(--primary-color));
        outline-offset: 2px;
      }
      @media (max-width: 1000px) {
        .chart-grid {
          grid-template-columns: 1fr;
        }
      }
    `
];
let fe = ie;
customElements.get("synchronized-chart-group") || customElements.define("synchronized-chart-group", fe);
const qe = (i, e, t, s, r, n) => Object.values((i == null ? void 0 : i.history_entities) ?? {}).some(
  (a) => ((t == null ? void 0 : t[a]) ?? []).length > 0
) ? u`<synchronized-chart-group
    .miner=${i}
    .snapshot=${e}
    .history=${t ?? {}}
    .language=${s}
    .timeWindow=${r}
    .hass=${n}
  ></synchronized-chart-group>` : u`<section class="surface history">
      <h2>${g(s).chartLabel} (${r})</h2>
      <p class="muted">
        ${s === "de" ? "Verlauf nicht verfügbar: Keine Recorder-Daten für freigegebene Entitäten." : "History unavailable: no recorder data for allow-listed entities."}
      </p>
    </section>`, y = (i, e, t, s, r, n) => {
  const o = typeof e == "object" && e !== null && "quality" in e ? e.quality : void 0;
  return u`<section class="surface metric">
    <div class="label">${i}</div>
    <div class="value">
      ${Z(
    e,
    t,
    s,
    r,
    n
  )}
    </div>
    ${o ? u`<span class="badge ${J(o)}">
          ${W(o, t)}
        </span>` : f}
  </section>`;
}, Z = (i, e, t, s, r) => s ? u`<button
    type="button"
    class="entity-value"
    @click=${(n) => Et(n, s)}
  >
    ${Be(r, s, i, e)}
  </button>` : v(i, e, t), Et = (i, e) => {
  i.stopPropagation(), i.currentTarget.dispatchEvent(
    new CustomEvent("hass-more-info", {
      detail: { entityId: e },
      bubbles: !0,
      composed: !0
    })
  );
}, _ = (i, e = !1) => u`<p class="muted">
    ${e ? i === "de" ? "Das gewählte Element ist nicht verfügbar." : "The selected item is unavailable." : g(i).noData}
  </p>`, se = (i, e, t, s) => {
  const r = i.history_entities && typeof i.history_entities == "object" && !Array.isArray(i.history_entities) ? i.history_entities : {}, n = Object.entries(r).map(([o, a]) => ({
    metric: o,
    points: typeof a == "string" ? (e == null ? void 0 : e[a]) ?? [] : []
  })).filter((o) => o.points.some((a) => a.value !== null));
  return n.length === 0 ? u`<section class="surface history">
      <h2>${g(t).chartLabel} (${s ?? "24h"})</h2>
      <p class="muted">
        ${t === "de" ? "Verlauf nicht verfügbar: Keine Recorder-Daten für freigegebene Entitäten." : "History unavailable: no recorder data for allow-listed entities."}
      </p>
    </section>` : u`<section class="surface history">
    <h2>
      ${g(t).chartLabel} (${s ?? "24h"})
    </h2>
    ${n.map(({ metric: o, points: a }) => {
    var b, Y;
    const l = a.flatMap(
      (O) => O.value === null ? [] : [O.value]
    ), d = Math.min(...l), c = Math.max(...l), h = c - d || 1, p = ((b = a[0]) == null ? void 0 : b.timestamp) ?? 0, m = (((Y = a.at(-1)) == null ? void 0 : Y.timestamp) ?? p) - p || 1;
    return u`<figure>
        <figcaption>${o.replaceAll("_", " ")}</figcaption>
        <svg
          viewBox="0 0 600 140"
          role="img"
          aria-label=${`${o}, ${a.length} ${t === "de" ? "Messpunkte" : "samples"}`}
        >
          ${a.map(
      (O) => O.value === null ? f : u`<circle
                  cx=${(O.timestamp - p) / m * 580 + 10}
                  cy=${125 - (O.value - d) / h * 105}
                  r="2.5"
                ></circle>`
    )}
        </svg>
        <p class="muted">
          ${v(d, t)} – ${v(c, t)}
        </p>
      </figure>`;
  })}
  </section>`;
}, Mt = (i, e, t) => {
  var o;
  const s = g(e), r = i.fleet, n = i.miners.find((a) => a.miner_id === t.minerId) ?? i.miners[0];
  return u`
    <div class="grid">
      ${y(s.miners, r.total ?? r.miner_count ?? null, e)}
      ${y(s.online, r.online ?? r.online_count ?? null, e)}
      ${y(s.hashrate, r.hashrate_hs ?? r.hashrate, e, "H/s")}
      ${y(s.power, r.power_w ?? r.power, e, "W")}
      ${y(
    s.efficiency,
    r.efficiency_j_per_th ?? r.efficiency,
    e,
    "J/TH"
  )}
    </div>
    ${(o = i.alerts) != null && o.length ? u`<section class="surface">
          <h2>${e === "de" ? "Aktuelle Hinweise" : "Current warnings"}</h2>
          <ul>
            ${i.alerts.map(
    (a) => u`<li>
                <strong>${a.severity}</strong>: ${a.message}
              </li>`
  )}
          </ul>
        </section>` : f}
    ${i.miners.length ? u`<div class="grid">
          ${i.miners.map(
    (a) => {
      var l;
      return u`<button
              type="button"
              class="surface miner-card"
              @click=${(d) => d.currentTarget.dispatchEvent(
        new CustomEvent("miner-change", {
          detail: a.miner_id,
          bubbles: !0,
          composed: !0
        })
      )}
            >
              <span class="value">${ge(a, e)}</span>
              <span
                class="badge ${J(
        a.connection_state ?? a.quality
      )}"
              >
                ${W(
        a.connection_state ?? a.quality,
        e
      )}
              </span>
              <span>${v(
        ((l = a.measurements) == null ? void 0 : l.hashrate) ?? a.hashrate,
        e,
        "H/s"
      )}</span>
            </button>`;
    }
  )}
        </div>` : f}
    ${t.charts ? qe(
    n,
    i,
    t.history,
    e,
    t.timeWindow ?? "24h",
    t.hass
  ) : f}
  `;
}, ge = (i, e) => j(
  i.name ?? ([i.manufacturer, i.model].filter(Boolean).join(" ") || i.miner_id),
  e
), St = (i, e) => {
  const t = g(e);
  return i.length === 0 ? _(e) : u`<div class="table-wrap surface">
    <table>
      <thead>
        <tr>
          <th>${t.miners}</th>
          <th>${t.status}</th>
          <th>${t.hashrate}</th>
          <th>${t.power}</th>
        </tr>
      </thead>
      <tbody>
        ${i.map(
    (s) => {
      var r, n;
      return u`<tr>
            <td>${ge(s, e)}</td>
            <td>
              <span
                class="badge ${J(s.connection_state ?? s.status)}"
              >${W(s.connection_state ?? s.status, e)}</span>
            </td>
            <td>${v(
        ((r = s.measurements) == null ? void 0 : r.hashrate) ?? s.hashrate,
        e
      )}</td>
            <td>${v(
        ((n = s.measurements) == null ? void 0 : n.power) ?? s.power,
        e
      )}</td>
          </tr>`;
    }
  )}
      </tbody>
    </table>
  </div>`;
}, Ct = (i, e, t, s = {}) => {
  const r = i.miners;
  if (!t) return St(r, e);
  const n = r.find((d) => d.miner_id === t);
  if (!n) return _(e, !0);
  const o = [
    ["Manufacturer / Hersteller", n.manufacturer],
    ["Model / Modell", n.model],
    ["Firmware", n.firmware_version],
    ["Connection / Verbindung", n.connection_state],
    ["Observed / Beobachtet", n.observed_at]
  ], a = Object.entries(n.measurements ?? {}), l = Object.entries(n.counters ?? {});
  return u`
    <section class="surface">
      <h2>${ge(n, e)}</h2>
      <span class="badge ${n.available ? "available" : "unavailable"}">
        ${W(n.available ? "available" : "unavailable", e)}
      </span>
    </section>
    ${s.charts ? qe(
    n,
    i,
    s.history,
    e,
    s.timeWindow ?? "24h",
    s.hass
  ) : f}
    <div class="grid">
      ${o.filter(([, d]) => d != null).map(
    ([d, c]) => u`<section class="surface">
            <div class="label">${d}</div>
            <div class="value">
              ${typeof c == "string" && c.includes("T") ? _e(c, e) : $("", c, e)}
            </div>
          </section>`
  )}
      ${a.map(
    ([d, c]) => {
      var h;
      return u`<section class="surface">
            <div class="label">${d.replaceAll("_", " ")}</div>
            <div class="value">
              ${Z(
        c,
        e,
        void 0,
        (h = n.history_entities) == null ? void 0 : h[d],
        s.hass
      )}
            </div>
          </section>`;
    }
  )}
      ${l.map(
    ([d, c]) => u`<section class="surface">
            <div class="label">${d.replaceAll("_", " ")}</div>
            <div class="value">${$(d, c, e)}</div>
          </section>`
  )}
    </div>
  `;
}, Ne = (i, e, t, s) => {
  var n, o, a;
  const r = i.account;
  return u`
  <section class="surface">
    <h2>${j(i.name ?? i.pool_id, e)}</h2>
    <span class="badge ${J(i.available ? "available" : "unavailable")}">
      ${W(i.available ? "available" : "unavailable", e)}
    </span>
    <dl>
      <dt class="label">${g(e).hashrate}</dt>
      <dd>
        ${Z(
    i.hashrate,
    e,
    void 0,
    (n = i.history_entities) == null ? void 0 : n.hashrate,
    s
  )}
      </dd>
      <dt class="label">${e === "de" ? "Netzwerkanteil" : "Network share"}</dt>
      <dd>
        ${Z(
    i.network_share,
    e,
    void 0,
    (o = i.history_entities) == null ? void 0 : o.network_share,
    s
  )}
      </dd>
      <dt class="label">${e === "de" ? "Blöcke (24h)" : "Blocks (24h)"}</dt>
      <dd>${$("blocks_24h", i.blocks_24h, e)}</dd>
      <dt class="label">${e === "de" ? "Blöcke (7d)" : "Blocks (7d)"}</dt>
      <dd>${$("blocks_7d", i.blocks_7d, e)}</dd>
    </dl>
    ${r ? u`<section class="account">
          <h3>${e === "de" ? "Worker-Vergleich" : "Worker comparison"}</h3>
          <p class="muted">
            ${e === "de" ? "Pool- und lokale Werte können unterschiedliche Mittelungsfenster haben." : "Pool and local values may use different averaging windows."}
          </p>
          ${(a = r.workers) != null && a.length ? u`<ul>
                ${r.workers.map((l) => {
    var h;
    const d = t.find(
      (p) => p.miner_id === l.miner_id
    ), c = l.hashrates;
    return u`<li>
                    <strong>${j(
      l.worker_id ?? l.miner_id,
      e
    )}</strong>
                    ·
                    ${e === "de" ? "Zuordnung:" : "Mapping:"}
                    ${j(l.mapping_status, e)}
                    <br />
                    ${e === "de" ? "Lokal:" : "Local:"}
                    ${v(
      (h = d == null ? void 0 : d.measurements) == null ? void 0 : h.hashrate,
      e
    )}
                    · ${e === "de" ? "Pool-Fenster:" : "Pool windows:"}
                    ${c == null ? void 0 : c.map(
      (p) => v(p, e)
    ).join(", ")}
                    <br />
                    ${e === "de" ? "Letzter Share:" : "Last share:"}
                    ${$(
      "last_share_at",
      l.last_share_at,
      e
    )}
                  </li>`;
  })}
              </ul>` : u`<p class="muted">
                ${e === "de" ? "Keine verifizierten Worker-Daten verfügbar." : "No verified worker data is available."}
              </p>`}
        </section>` : f}
  </section>
`;
}, Ht = (i, e, t, s = {}) => {
  const r = i.pools;
  if (r.length === 0) return _(e);
  if (t) {
    const n = r.find((o) => o.pool_id === t);
    return n ? u`${Ne(n, e, i.miners, s.hass)}
          ${s.charts ? se(
      n,
      s.history,
      e,
      s.timeWindow
    ) : f}` : _(e, !0);
  }
  return u`<div class="grid">${r.map(
    (n) => Ne(n, e, i.miners, s.hass)
  )}</div>
    ${s.charts ? se(
    r[0] ?? {},
    s.history,
    e,
    s.timeWindow
  ) : f}`;
}, Ge = (i) => Array.isArray(i) ? i : [i], Ke = (i, e) => {
  const t = i.history_entities;
  if (typeof t != "object" || t === null || Array.isArray(t))
    return;
  const s = t[e];
  return typeof s == "string" ? s : void 0;
}, Pt = (i, e, t = {}) => {
  const s = Ge(i);
  return s.length === 0 ? _(e) : u`<div class="grid">
    ${s.flatMap((r) => [
    y(
      e === "de" ? "Blockhöhe" : "Block height",
      r.block_height,
      e
    ),
    y(
      "Hashrate",
      r.hashrate_hs,
      e,
      "H/s",
      Ke(r, "network_hashrate"),
      t.hass
    ),
    y("Difficulty", r.difficulty, e),
    y(
      e === "de" ? "Mempool-Größe" : "Mempool size",
      r.mempool_size,
      e
    ),
    y(
      e === "de" ? "Transaktionen" : "Transactions",
      r.transaction_count,
      e
    ),
    u`<section class="surface">
        <h2>${e === "de" ? "Preise" : "Prices"}</h2>
        <div>${$("prices", r.prices, e)}</div>
      </section>`,
    u`<section class="surface">
        <h2>${e === "de" ? "Gebühren" : "Fees"}</h2>
        <div>${$("fees", r.fees, e)}</div>
      </section>`,
    u`<section class="surface">
        <h2>${e === "de" ? "Anpassung" : "Retarget"}</h2>
        <div>${$(
      "difficulty_adjustment",
      r.difficulty_adjustment,
      e
    )}</div>
        <div>${$("remaining_blocks", r.remaining_blocks, e)}</div>
        <div>${$("retarget_progress", r.retarget_progress, e)}</div>
        <div>${$("estimated_retarget", r.estimated_retarget, e)}</div>
      </section>`
  ])}
    ${t.charts ? se(
    s[0] ?? {},
    t.history,
    e,
    t.timeWindow
  ) : f}
  </div>`;
}, Tt = (i, e, t = {}) => {
  const s = Ge(i);
  return s.length === 0 ? _(e) : u`<div class="grid">
    ${s.map(
    (r) => u`<section class="surface">
        <h2>${j(r.name, e)}</h2>
        <span class="badge ${J(r.quality ?? r.available)}">
          ${W(r.quality ?? r.available, e)}
        </span>
        <dl>
          <dt class="label">${e === "de" ? "Tarif" : "Tariff"}</dt>
          <dd>${$("tariff_type", r.tariff_type, e)}</dd>
          <dt class="label">${e === "de" ? "Preis pro kWh" : "Price per kWh"}</dt>
          <dd>
            ${Z(
      r.price_per_kwh,
      e,
      void 0,
      Ke(r, "price_per_kwh"),
      t.hass
    )}
          </dd>
          <dt class="label">${e === "de" ? "Währung" : "Currency"}</dt>
          <dd>${$("currency", r.currency, e)}</dd>
          <dt class="label">${e === "de" ? "Gültig von" : "Valid from"}</dt>
          <dd>${$("price_valid_from", r.price_valid_from, e)}</dd>
          <dt class="label">${e === "de" ? "Gültig bis" : "Valid to"}</dt>
          <dd>${$("price_valid_to", r.price_valid_to, e)}</dd>
          <dt class="label">${e === "de" ? "Zugewiesene Miner" : "Assigned miners"}</dt>
          <dd>${$(
      "assigned_miner_count",
      r.assigned_miner_count,
      e
    )}</dd>
          <dt class="label">${e === "de" ? "Intervallenergie" : "Interval energy"}</dt>
          <dd>${$(
      "interval_energy_kwh",
      r.interval_energy_kwh,
      e
    )}</dd>
          <dt class="label">${e === "de" ? "Intervallkosten" : "Interval cost"}</dt>
          <dd>${$(
      "interval_cost",
      r.interval_cost,
      e
    )}</dd>
          <dt class="label">${e === "de" ? "Kumulierte Kosten" : "Cumulative cost"}</dt>
          <dd>${$(
      "cumulative_cost",
      r.cumulative_cost,
      e
    )}</dd>
        </dl>
        ${r.is_forecast === !0 ? u`<span class="badge unknown">
              ${e === "de" ? "Prognose" : "Forecast"}
            </span>` : f}
        <p class="muted">
          ${e === "de" ? "Fehlende Kosten werden nicht im Frontend berechnet; M04 bleibt die fachliche Quelle." : "Missing costs are not calculated in the frontend; M04 remains the authoritative source."}
        </p>
      </section>`
  )}
    ${t.charts ? se(
    s[0] ?? {},
    t.history,
    e,
    t.timeWindow
  ) : f}
  </div>`;
}, Ut = (i, e) => u`<div class="grid">
  ${y(
  "Schema",
  i.schema_version,
  e
)}
  <section class="surface">
    <div class="label">${e === "de" ? "Generiert" : "Generated"}</div>
    <div class="value">${_e(i.generated_at, e)}</div>
  </section>
  <section class="surface">
    <div class="label">${e === "de" ? "Fähigkeiten" : "Capabilities"}</div>
    <div>${$("capabilities", i.capabilities, e)}</div>
  </section>
  <section class="surface">
    <div class="label">${e === "de" ? "Modus" : "Mode"}</div>
    <div class="value">
      ${g(e).readOnly}
    </div>
  </section>
</div>`, Ot = (i, e) => {
  var t;
  return u`<section class="surface">
  <h2>${e === "de" ? "Ereignis-Timeline" : "Event timeline"}</h2>
  <p class="muted">
    ${e === "de" ? "Historische Ereignisse sind noch von keiner verifizierten Datenquelle verfügbar. Aktuelle Zustandswarnungen bleiben davon getrennt." : "No verified data source currently provides historical events. Current state warnings remain separate."}
  </p>
  ${(t = i.alerts) != null && t.length ? u`<h3>${e === "de" ? "Aktuelle Warnungen" : "Current warnings"}</h3>
        <ul>
          ${i.alerts.map(
    (s) => u`<li>${s.message} (${s.section})</li>`
  )}
        </ul>` : f}
</section>`;
}, Nt = (i) => u`<section class="surface">
  <h2>${i === "de" ? "Zukünftige Steuerung" : "Future control"}</h2>
  <p class="muted">
    ${i === "de" ? "M03 ist ausschließlich lesend. Es sind keine Steueraktionen verfügbar." : "M03 is read-only. No control actions are available."}
  </p>
</section>`, zt = (i, e, t, s = {}) => {
  switch (i) {
    case "miner":
      return e.capabilities.miners !== !0 ? _(t) : Ct(e, t, s.minerId, s);
    case "pool":
      return e.capabilities.pools !== !0 ? _(t) : Ht(e, t, s.poolId, s);
    case "network":
      return e.capabilities.network !== !0 ? _(t) : Pt(e.network, t, s);
    case "energy":
      return e.capabilities.energy !== !0 ? _(t) : Tt(e.energy, t, s);
    case "events":
      return Ot(e, t);
    case "control":
      return Nt(t);
    case "diagnostics":
      return Ut(e, t);
    default:
      return Mt(e, t, s);
  }
}, Dt = (i, e) => _e(i.generated_at, e), jt = [
  "overview",
  "miner",
  "pool",
  "network",
  "energy",
  "events",
  "control",
  "diagnostics"
], re = class re extends T {
  constructor() {
    super(...arguments), this.section = "overview", this.language = "en";
  }
  render() {
    return u`<nav aria-label=${this.language === "de" ? "Bereiche" : "Sections"}>
      ${jt.map(
      (e) => u`<button
            type="button"
            aria-current=${e === this.section ? "page" : "false"}
            @click=${() => this.dispatchEvent(
        new CustomEvent("section-change", {
          detail: e,
          bubbles: !0,
          composed: !0
        })
      )}
          >
            ${Fe(e, this.language)}
          </button>`
    )}
    </nav>`;
  }
};
re.properties = {
  section: { type: String },
  language: { type: String }
}, re.styles = oe`
    nav {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 8px;
    }
    button {
      background: transparent;
      border: 0;
      border-radius: 8px;
      color: var(--secondary-text-color);
      cursor: pointer;
      font: inherit;
      padding: 10px 12px;
      text-align: left;
    }
    button:hover {
      background: color-mix(in srgb, var(--primary-color) 8%, transparent);
      color: var(--primary-text-color);
    }
    button[aria-current="page"] {
      background: color-mix(in srgb, var(--primary-color) 16%, transparent);
      color: var(--primary-color);
      font-weight: 500;
    }
    @media (max-width: 700px) {
      nav {
        flex-direction: row;
        overflow-x: auto;
      }
      button {
        flex: 0 0 auto;
      }
    }
  `;
let me = re;
customElements.get("mining-sidebar") || customElements.define("mining-sidebar", me);
const ne = class ne extends T {
  constructor() {
    super(...arguments), this.section = "overview", this.store = new ft(), this.connectionGeneration = 0, this.history = {}, this.historyKey = "", this.historyError = !1, this.historyGeneration = 0, this.historyRefreshedAt = 0, this.selectedMiner = "", this.timeWindow = "24h";
  }
  connectedCallback() {
    super.connectedCallback(), this.unsubscribeStore = this.store.subscribe(() => this.requestUpdate());
  }
  disconnectedCallback() {
    var e, t;
    super.disconnectedCallback(), this.connectionGeneration += 1, (e = this.unsubscribeStore) == null || e.call(this), (t = this.unsubscribeSocket) == null || t.call(this), this.unsubscribeStore = void 0, this.unsubscribeSocket = void 0, this.client = void 0, this.currentConnection = void 0;
  }
  updated(e) {
    e.has("hass") && this.hass && this.connect();
  }
  async connect() {
    var s;
    if (!this.hass || this.hass.connection === this.currentConnection) return;
    const e = ++this.connectionGeneration, t = this.hass.connection;
    this.currentConnection = this.hass.connection, (s = this.unsubscribeSocket) == null || s.call(this), this.store.begin();
    try {
      const r = new wt(t);
      this.client = r;
      const n = await r.getSnapshot();
      if (e !== this.connectionGeneration)
        return;
      this.accept(n);
      const o = await r.subscribe((a) => this.accept(a));
      if (e !== this.connectionGeneration) {
        o();
        return;
      }
      this.unsubscribeSocket = o;
    } catch (r) {
      e === this.connectionGeneration && this.store.fail(r);
    }
  }
  accept(e) {
    var t;
    this.store.replace(e), (!this.selectedMiner || !e.miners.some((s) => s.miner_id === this.selectedMiner)) && (this.selectedMiner = ((t = e.miners[0]) == null ? void 0 : t.miner_id) ?? ""), this.loadHistory(e);
  }
  async loadHistory(e) {
    const t = vt(e), s = `${this.timeWindow}:${Object.values(t).join("|")}`;
    if (!this.client || s === this.historyKey && Date.now() - this.historyRefreshedAt < 6e4)
      return;
    const r = ++this.historyGeneration;
    this.historyKey = s, this.historyRefreshedAt = Date.now(), this.historyError = !1;
    try {
      if (this.history = await this.client.getHistory(
        Object.values(t),
        this.timeWindow
      ), r !== this.historyGeneration) return;
      this.requestUpdate();
    } catch {
      if (r !== this.historyGeneration) return;
      this.history = {}, this.historyError = !0, this.requestUpdate();
    }
  }
  render() {
    var r;
    const e = gt((r = this.hass) == null ? void 0 : r.language), t = g(e), s = this.store.get();
    return u`<div class="shell">
      <aside>
        <mining-sidebar
          .section=${this.section}
          .language=${e}
          @section-change=${(n) => this.section = n.detail}
        ></mining-sidebar>
      </aside>
      <main
        @miner-change=${(n) => this.changeMiner(n.detail)}
      >
        <header>
          <button
            type="button"
            class="menu-toggle"
            aria-label=${e === "de" ? "Home-Assistant-Menü öffnen" : "Open Home Assistant menu"}
            @click=${(n) => n.currentTarget.dispatchEvent(
      new CustomEvent("hass-toggle-menu", {
        bubbles: !0,
        composed: !0
      })
    )}
          >
            ☰
          </button>
          <div>
            <h1>${t.title}</h1>
            ${s.snapshot ? u`<p class="muted">
                  ${t.updated}: ${Dt(s.snapshot, e)}
                </p>` : f}
          </div>
          <span class="readonly">${t.readOnly}</span>
        </header>
        ${s.snapshot ? u`<div class="dashboard-tools" aria-label=${e === "de" ? "Dashboard-Auswahl" : "Dashboard selection"}>
              <label>
                ${"Miner"}
                <select
                  .value=${this.selectedMiner}
                  @change=${(n) => this.changeMiner(n.target.value)}
                >
                  ${s.snapshot.miners.map(
      (n) => u`<option value=${n.miner_id}>
                      ${n.manufacturer || n.model ? [n.manufacturer, n.model].filter(Boolean).join(" ") : n.miner_id}
                    </option>`
    )}
                </select>
              </label>
              <label>
                ${e === "de" ? "Zeitraum" : "Time range"}
                <select
                  .value=${this.timeWindow}
                  @change=${(n) => this.changeTimeWindow(
      n.target.value
    )}
                >
                  <option value="1h">1h</option>
                  <option value="4h">4h</option>
                  <option value="24h">24h</option>
                  <option value="7d">${e === "de" ? "7T" : "7d"}</option>
                  <option value="all">${e === "de" ? "Alle" : "All"}</option>
                </select>
              </label>
            </div>` : f}
        <h2>${Fe(this.section, e)}</h2>
        ${this.historyError ? u`<p class="error" role="alert">
              ${e === "de" ? "Home-Assistant-Verlauf ist momentan nicht verfügbar." : "Home Assistant history is currently unavailable."}
            </p>` : f}
        ${this.content(s.loading, s.error, s.snapshot, e, t)}
      </main>
    </div>`;
  }
  content(e, t, s, r, n) {
    return t ? u`<p class="error" role="alert">${n.noConnection}: ${t}</p>` : e || !s ? u`<p class="muted" role="status">${n.loading}</p>` : zt(this.section, s, r, {
      minerId: this.selectedMiner,
      charts: !0,
      history: this.history,
      timeWindow: this.timeWindow,
      hass: this.hass
    });
  }
  changeMiner(e) {
    this.selectedMiner = e, this.section = this.section === "overview" ? "miner" : this.section, this.requestUpdate();
  }
  changeTimeWindow(e) {
    this.timeWindow = e;
    const t = this.store.get().snapshot;
    t && this.loadHistory(t), this.requestUpdate();
  }
};
ne.properties = {
  hass: { attribute: !1 },
  section: { state: !0 }
}, ne.styles = [
  Ie,
  oe`
      .shell {
        display: grid;
        grid-template-columns: 180px minmax(0, 1fr);
        min-height: 100vh;
      }
      aside {
        border-right: 1px solid var(--divider-color);
        background: var(--sidebar-background, var(--primary-background-color));
      }
      main {
        display: grid;
        align-content: start;
        gap: 16px;
        padding: 24px;
      }
      header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        flex-wrap: wrap;
      }
      .menu-toggle {
        background: transparent;
        border: 0;
        color: var(--primary-text-color);
        cursor: pointer;
        display: none;
        font: inherit;
        font-size: 1.4rem;
        padding: 8px;
      }
      .dashboard-tools {
        align-items: end;
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
      }
      label {
        color: var(--secondary-text-color);
        display: grid;
        font-size: 0.8rem;
        gap: 4px;
      }
      select {
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 8px;
        color: var(--primary-text-color);
        font: inherit;
        min-height: 40px;
        padding: 7px 10px;
      }
      select:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 2px;
      }
      .readonly {
        border: 1px solid var(--divider-color);
        border-radius: 999px;
        color: var(--secondary-text-color);
        font-size: 0.75rem;
        padding: 4px 10px;
      }
      @media (max-width: 700px) {
        .menu-toggle {
          display: inline-block;
        }
        .shell {
          grid-template-columns: 1fr;
        }
        aside {
          border-bottom: 1px solid var(--divider-color);
          border-right: 0;
        }
        main {
          padding: 16px;
        }
        mining-sidebar::part(unused) {
          display: block;
        }
      }
    `
];
let $e = ne;
customElements.get("mining-dashboard") || customElements.define("mining-dashboard", $e);
export {
  $e as MiningDashboard
};
