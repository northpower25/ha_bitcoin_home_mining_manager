/*! Bitcoin Home Mining Manager Frontend v0.1.0 */
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const I = globalThis, re = I.ShadowRoot && (I.ShadyCSS === void 0 || I.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, ne = Symbol(), ce = /* @__PURE__ */ new WeakMap();
let ge = class {
  constructor(e, t, i) {
    if (this._$cssResult$ = !0, i !== ne) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (re && e === void 0) {
      const i = t !== void 0 && t.length === 1;
      i && (e = ce.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && ce.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Ne = (s) => new ge(typeof s == "string" ? s : s + "", void 0, ne), oe = (s, ...e) => {
  const t = s.length === 1 ? s[0] : e.reduce((i, r, n) => i + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(r) + s[n + 1], s[0]);
  return new ge(t, s, ne);
}, He = (s, e) => {
  if (re) s.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), r = I.litNonce;
    r !== void 0 && i.setAttribute("nonce", r), i.textContent = t.cssText, s.appendChild(i);
  }
}, le = re ? (s) => s : (s) => s instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return Ne(t);
})(s) : s;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Te, defineProperty: ze, getOwnPropertyDescriptor: De, getOwnPropertyNames: je, getOwnPropertySymbols: Re, getPrototypeOf: Le } = Object, y = globalThis, de = y.trustedTypes, Ve = de ? de.emptyScript : "", Q = y.reactiveElementPolyfillSupport, T = (s, e) => s, ie = { toAttribute(s, e) {
  switch (e) {
    case Boolean:
      s = s ? Ve : null;
      break;
    case Object:
    case Array:
      s = s == null ? s : JSON.stringify(s);
  }
  return s;
}, fromAttribute(s, e) {
  let t = s;
  switch (e) {
    case Boolean:
      t = s !== null;
      break;
    case Number:
      t = s === null ? null : Number(s);
      break;
    case Object:
    case Array:
      try {
        t = JSON.parse(s);
      } catch {
        t = null;
      }
  }
  return t;
} }, Ae = (s, e) => !Te(s, e), he = { attribute: !0, type: String, converter: ie, reflect: !1, useDefault: !1, hasChanged: Ae };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), y.litPropertyMetadata ?? (y.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let C = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = he) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = Symbol(), r = this.getPropertyDescriptor(e, i, t);
      r !== void 0 && ze(this.prototype, e, r);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: r, set: n } = De(this.prototype, e) ?? { get() {
      return this[t];
    }, set(o) {
      this[t] = o;
    } };
    return { get: r, set(o) {
      const c = r == null ? void 0 : r.call(this);
      n == null || n.call(this, o), this.requestUpdate(e, c, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? he;
  }
  static _$Ei() {
    if (this.hasOwnProperty(T("elementProperties"))) return;
    const e = Le(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(T("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(T("properties"))) {
      const t = this.properties, i = [...je(t), ...Re(t)];
      for (const r of i) this.createProperty(r, t[r]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [i, r] of t) this.elementProperties.set(i, r);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, i] of this.elementProperties) {
      const r = this._$Eu(t, i);
      r !== void 0 && this._$Eh.set(r, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const i = new Set(e.flat(1 / 0).reverse());
      for (const r of i) t.unshift(le(r));
    } else e !== void 0 && t.push(le(e));
    return t;
  }
  static _$Eu(e, t) {
    const i = t.attribute;
    return i === !1 ? void 0 : typeof i == "string" ? i : typeof e == "string" ? e.toLowerCase() : void 0;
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
    for (const i of t.keys()) this.hasOwnProperty(i) && (e.set(i, this[i]), delete this[i]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return He(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    var e;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (e = this._$EO) == null || e.forEach((t) => {
      var i;
      return (i = t.hostConnected) == null ? void 0 : i.call(t);
    });
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    var e;
    (e = this._$EO) == null || e.forEach((t) => {
      var i;
      return (i = t.hostDisconnected) == null ? void 0 : i.call(t);
    });
  }
  attributeChangedCallback(e, t, i) {
    this._$AK(e, i);
  }
  _$ET(e, t) {
    var n;
    const i = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, i);
    if (r !== void 0 && i.reflect === !0) {
      const o = (((n = i.converter) == null ? void 0 : n.toAttribute) !== void 0 ? i.converter : ie).toAttribute(t, i.type);
      this._$Em = e, o == null ? this.removeAttribute(r) : this.setAttribute(r, o), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var n, o;
    const i = this.constructor, r = i._$Eh.get(e);
    if (r !== void 0 && this._$Em !== r) {
      const c = i.getPropertyOptions(r), a = typeof c.converter == "function" ? { fromAttribute: c.converter } : ((n = c.converter) == null ? void 0 : n.fromAttribute) !== void 0 ? c.converter : ie;
      this._$Em = r;
      const u = a.fromAttribute(t, c.type);
      this[r] = u ?? ((o = this._$Ej) == null ? void 0 : o.get(r)) ?? u, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, r = !1, n) {
    var o;
    if (e !== void 0) {
      const c = this.constructor;
      if (r === !1 && (n = this[e]), i ?? (i = c.getPropertyOptions(e)), !((i.hasChanged ?? Ae)(n, t) || i.useDefault && i.reflect && n === ((o = this._$Ej) == null ? void 0 : o.get(e)) && !this.hasAttribute(c._$Eu(e, i)))) return;
      this.C(e, t, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: i, reflect: r, wrapped: n }, o) {
    i && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, o ?? t ?? this[e]), n !== !0 || o !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (t = void 0), this._$AL.set(e, t)), r === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
    var i;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [n, o] of this._$Ep) this[n] = o;
        this._$Ep = void 0;
      }
      const r = this.constructor.elementProperties;
      if (r.size > 0) for (const [n, o] of r) {
        const { wrapped: c } = o, a = this[n];
        c !== !0 || this._$AL.has(n) || a === void 0 || this.C(n, void 0, o, a);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (i = this._$EO) == null || i.forEach((r) => {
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
    (t = this._$EO) == null || t.forEach((i) => {
      var r;
      return (r = i.hostUpdated) == null ? void 0 : r.call(i);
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
C.elementStyles = [], C.shadowRootOptions = { mode: "open" }, C[T("elementProperties")] = /* @__PURE__ */ new Map(), C[T("finalized")] = /* @__PURE__ */ new Map(), Q == null || Q({ ReactiveElement: C }), (y.reactiveElementVersions ?? (y.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const z = globalThis, pe = (s) => s, W = z.trustedTypes, ue = W ? W.createPolicy("lit-html", { createHTML: (s) => s }) : void 0, Ee = "$lit$", _ = `lit$${Math.random().toFixed(9).slice(2)}$`, Se = "?" + _, Be = `<${Se}>`, x = document, D = () => x.createComment(""), j = (s) => s === null || typeof s != "object" && typeof s != "function", ae = Array.isArray, Ie = (s) => ae(s) || typeof (s == null ? void 0 : s[Symbol.iterator]) == "function", X = `[ 	
\f\r]`, H = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, fe = /-->/g, me = />/g, g = RegExp(`>|${X}(?:([^\\s"'>=/]+)(${X}*=${X}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), $e = /'/g, ve = /"/g, ke = /^(?:script|style|textarea|title)$/i, We = (s) => (e, ...t) => ({ _$litType$: s, strings: e, values: t }), l = We(1), M = Symbol.for("lit-noChange"), h = Symbol.for("lit-nothing"), be = /* @__PURE__ */ new WeakMap(), S = x.createTreeWalker(x, 129);
function xe(s, e) {
  if (!ae(s) || !s.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ue !== void 0 ? ue.createHTML(e) : e;
}
const qe = (s, e) => {
  const t = s.length - 1, i = [];
  let r, n = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = H;
  for (let c = 0; c < t; c++) {
    const a = s[c];
    let u, f, d = -1, v = 0;
    for (; v < a.length && (o.lastIndex = v, f = o.exec(a), f !== null); ) v = o.lastIndex, o === H ? f[1] === "!--" ? o = fe : f[1] !== void 0 ? o = me : f[2] !== void 0 ? (ke.test(f[2]) && (r = RegExp("</" + f[2], "g")), o = g) : f[3] !== void 0 && (o = g) : o === g ? f[0] === ">" ? (o = r ?? H, d = -1) : f[1] === void 0 ? d = -2 : (d = o.lastIndex - f[2].length, u = f[1], o = f[3] === void 0 ? g : f[3] === '"' ? ve : $e) : o === ve || o === $e ? o = g : o === fe || o === me ? o = H : (o = g, r = void 0);
    const b = o === g && s[c + 1].startsWith("/>") ? " " : "";
    n += o === H ? a + Be : d >= 0 ? (i.push(u), a.slice(0, d) + Ee + a.slice(d) + _ + b) : a + _ + (d === -2 ? c : b);
  }
  return [xe(s, n + (s[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class R {
  constructor({ strings: e, _$litType$: t }, i) {
    let r;
    this.parts = [];
    let n = 0, o = 0;
    const c = e.length - 1, a = this.parts, [u, f] = qe(e, t);
    if (this.el = R.createElement(u, i), S.currentNode = this.el.content, t === 2 || t === 3) {
      const d = this.el.content.firstChild;
      d.replaceWith(...d.childNodes);
    }
    for (; (r = S.nextNode()) !== null && a.length < c; ) {
      if (r.nodeType === 1) {
        if (r.hasAttributes()) for (const d of r.getAttributeNames()) if (d.endsWith(Ee)) {
          const v = f[o++], b = r.getAttribute(d).split(_), B = /([.?@])?(.*)/.exec(v);
          a.push({ type: 1, index: n, name: B[2], strings: b, ctor: B[1] === "." ? Ge : B[1] === "?" ? Ze : B[1] === "@" ? Je : J }), r.removeAttribute(d);
        } else d.startsWith(_) && (a.push({ type: 6, index: n }), r.removeAttribute(d));
        if (ke.test(r.tagName)) {
          const d = r.textContent.split(_), v = d.length - 1;
          if (v > 0) {
            r.textContent = W ? W.emptyScript : "";
            for (let b = 0; b < v; b++) r.append(d[b], D()), S.nextNode(), a.push({ type: 2, index: ++n });
            r.append(d[v], D());
          }
        }
      } else if (r.nodeType === 8) if (r.data === Se) a.push({ type: 2, index: n });
      else {
        let d = -1;
        for (; (d = r.data.indexOf(_, d + 1)) !== -1; ) a.push({ type: 7, index: n }), d += _.length - 1;
      }
      n++;
    }
  }
  static createElement(e, t) {
    const i = x.createElement("template");
    return i.innerHTML = e, i;
  }
}
function O(s, e, t = s, i) {
  var o, c;
  if (e === M) return e;
  let r = i !== void 0 ? (o = t._$Co) == null ? void 0 : o[i] : t._$Cl;
  const n = j(e) ? void 0 : e._$litDirective$;
  return (r == null ? void 0 : r.constructor) !== n && ((c = r == null ? void 0 : r._$AO) == null || c.call(r, !1), n === void 0 ? r = void 0 : (r = new n(s), r._$AT(s, t, i)), i !== void 0 ? (t._$Co ?? (t._$Co = []))[i] = r : t._$Cl = r), r !== void 0 && (e = O(s, r._$AS(s, e.values), r, i)), e;
}
class Fe {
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
    const { el: { content: t }, parts: i } = this._$AD, r = ((e == null ? void 0 : e.creationScope) ?? x).importNode(t, !0);
    S.currentNode = r;
    let n = S.nextNode(), o = 0, c = 0, a = i[0];
    for (; a !== void 0; ) {
      if (o === a.index) {
        let u;
        a.type === 2 ? u = new L(n, n.nextSibling, this, e) : a.type === 1 ? u = new a.ctor(n, a.name, a.strings, this, e) : a.type === 6 && (u = new Ke(n, this, e)), this._$AV.push(u), a = i[++c];
      }
      o !== (a == null ? void 0 : a.index) && (n = S.nextNode(), o++);
    }
    return S.currentNode = x, r;
  }
  p(e) {
    let t = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, t), t += i.strings.length - 2) : i._$AI(e[t])), t++;
  }
}
class L {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, i, r) {
    this.type = 2, this._$AH = h, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = i, this.options = r, this._$Cv = (r == null ? void 0 : r.isConnected) ?? !0;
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
    e = O(this, e, t), j(e) ? e === h || e == null || e === "" ? (this._$AH !== h && this._$AR(), this._$AH = h) : e !== this._$AH && e !== M && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Ie(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== h && j(this._$AH) ? this._$AA.nextSibling.data = e : this.T(x.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var n;
    const { values: t, _$litType$: i } = e, r = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = R.createElement(xe(i.h, i.h[0]), this.options)), i);
    if (((n = this._$AH) == null ? void 0 : n._$AD) === r) this._$AH.p(t);
    else {
      const o = new Fe(r, this), c = o.u(this.options);
      o.p(t), this.T(c), this._$AH = o;
    }
  }
  _$AC(e) {
    let t = be.get(e.strings);
    return t === void 0 && be.set(e.strings, t = new R(e)), t;
  }
  k(e) {
    ae(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, r = 0;
    for (const n of e) r === t.length ? t.push(i = new L(this.O(D()), this.O(D()), this, this.options)) : i = t[r], i._$AI(n), r++;
    r < t.length && (this._$AR(i && i._$AB.nextSibling, r), t.length = r);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, t); e !== this._$AB; ) {
      const r = pe(e).nextSibling;
      pe(e).remove(), e = r;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class J {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, i, r, n) {
    this.type = 1, this._$AH = h, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = n, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = h;
  }
  _$AI(e, t = this, i, r) {
    const n = this.strings;
    let o = !1;
    if (n === void 0) e = O(this, e, t, 0), o = !j(e) || e !== this._$AH && e !== M, o && (this._$AH = e);
    else {
      const c = e;
      let a, u;
      for (e = n[0], a = 0; a < n.length - 1; a++) u = O(this, c[i + a], t, a), u === M && (u = this._$AH[a]), o || (o = !j(u) || u !== this._$AH[a]), u === h ? e = h : e !== h && (e += (u ?? "") + n[a + 1]), this._$AH[a] = u;
    }
    o && !r && this.j(e);
  }
  j(e) {
    e === h ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Ge extends J {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === h ? void 0 : e;
  }
}
class Ze extends J {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== h);
  }
}
class Je extends J {
  constructor(e, t, i, r, n) {
    super(e, t, i, r, n), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = O(this, e, t, 0) ?? h) === M) return;
    const i = this._$AH, r = e === h && i !== h || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, n = e !== h && (i === h || r);
    r && this.element.removeEventListener(this.name, this, i), n && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Ke {
  constructor(e, t, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    O(this, e);
  }
}
const ee = z.litHtmlPolyfillSupport;
ee == null || ee(R, L), (z.litHtmlVersions ?? (z.litHtmlVersions = [])).push("3.3.3");
const Ye = (s, e, t) => {
  const i = (t == null ? void 0 : t.renderBefore) ?? e;
  let r = i._$litPart$;
  if (r === void 0) {
    const n = (t == null ? void 0 : t.renderBefore) ?? null;
    i._$litPart$ = r = new L(e.insertBefore(D(), n), n, void 0, t ?? {});
  }
  return r._$AI(s), r;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const k = globalThis;
class P extends C {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Ye(t, this.renderRoot, this.renderOptions);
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
    return M;
  }
}
var we;
P._$litElement$ = !0, P.finalized = !0, (we = k.litElementHydrateSupport) == null || we.call(k, { LitElement: P });
const te = k.litElementPolyfillSupport;
te == null || te({ LitElement: P });
(k.litElementVersions ?? (k.litElementVersions = [])).push("4.2.2");
const Ce = [
  "overview",
  "miner",
  "pool",
  "network",
  "energy"
], Qe = (s) => {
  var i, r;
  if (typeof s != "object" || s === null || !("type" in s) || s.type !== "custom:mining-manager-card")
    throw new Error("Invalid mining manager card config");
  const e = s;
  if (!Ce.includes(e.view ?? "overview"))
    throw new Error("Invalid mining manager card view");
  const t = e.view ?? "overview";
  if (t === "miner" && !((i = e.miner_id) != null && i.trim()))
    throw new Error("miner_id is required for the miner view");
  if (t === "pool" && !((r = e.pool_id) != null && r.trim()))
    throw new Error("pool_id is required for the pool view");
  if (e.time_window !== void 0 && !["1h", "6h", "24h", "7d"].includes(e.time_window))
    throw new Error("Invalid mining history time window");
  if (e.compact !== void 0 && typeof e.compact != "boolean")
    throw new Error("compact must be a boolean");
  if (e.charts !== void 0 && typeof e.charts != "boolean")
    throw new Error("charts must be a boolean");
  return { ...e, view: t, compact: e.compact ?? !1 };
};
class Xe {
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
const et = oe`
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
`, tt = {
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
}, it = {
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
}, st = (s) => s != null && s.toLowerCase().startsWith("de") ? "de" : "en", N = (s) => s === "de" ? tt : it, A = (s) => typeof s == "object" && s !== null && !Array.isArray(s), _e = (s) => A(s) ? typeof s.schema_version == "number" && (typeof s.generated_at == "string" || s.generated_at === null) && A(s.capabilities) && A(s.fleet) && Array.isArray(s.miners) && Array.isArray(s.pools) && (A(s.network) || Array.isArray(s.network) && s.network.every((e) => A(e))) && (A(s.energy) || Array.isArray(s.energy) && s.energy.every((e) => A(e))) : !1, E = "bitcoin_home_mining_manager/dashboard";
class Pe {
  constructor(e) {
    this.connection = e;
  }
  async getSnapshot() {
    const e = await this.connection.sendMessagePromise({
      type: `${E}/get`
    });
    if (!_e(e))
      throw new Error("Invalid mining dashboard response");
    return e;
  }
  getMiners() {
    return this.connection.sendMessagePromise({ type: `${E}/miners` }).then((e) => e.miners);
  }
  getMiner(e) {
    return this.connection.sendMessagePromise({
      type: `${E}/miner`,
      miner_id: e
    }).then((t) => t.miner);
  }
  getPools() {
    return this.connection.sendMessagePromise({ type: `${E}/pools` }).then((e) => e.pools);
  }
  getNetwork() {
    return this.connection.sendMessagePromise({
      type: `${E}/network`
    }).then((e) => e.network);
  }
  getEnergy() {
    return this.connection.sendMessagePromise({
      type: `${E}/energy`
    }).then((e) => e.energy);
  }
  async subscribe(e) {
    return await this.connection.subscribeMessage(
      (i) => {
        const r = typeof i == "object" && i !== null && "event" in i ? i.event : i;
        _e(r) && e(r);
      },
      { type: `${E}/subscribe` }
    );
  }
}
const w = (s) => s === "de" ? "Unbekannt" : "Unknown", rt = (s) => typeof s == "object" && s !== null && "value" in s ? s.value : s, U = (s, e, t, i = 2) => {
  const r = rt(s);
  if (typeof r != "number" || !Number.isFinite(r))
    return w(e);
  const n = new Intl.NumberFormat(e, {
    maximumFractionDigits: i
  }).format(r), o = typeof s == "object" && s !== null && "unit" in s ? s.unit : t;
  return o ? `${n} ${o}` : n;
}, Me = (s, e) => {
  if (!s) return w(e);
  const t = new Date(s);
  return Number.isNaN(t.valueOf()) ? w(e) : new Intl.DateTimeFormat(e, {
    dateStyle: "short",
    timeStyle: "medium"
  }).format(t);
}, K = (s, e) => s == null || s === "" ? w(e) : typeof s == "string" || typeof s == "number" ? String(s) : w(e), p = (s, e, t) => {
  if (e == null) return w(t);
  if (typeof e == "object" && "value" in e && ("unit" in e || "quality" in e))
    return U(e, t);
  if (typeof e == "number")
    return U(e, t, nt(s));
  if (typeof e == "boolean") return e ? t === "de" ? "Ja" : "Yes" : t === "de" ? "Nein" : "No";
  if (Array.isArray(e))
    return e.length === 0 ? w(t) : e.map((i) => p("", i, t)).join(" • ");
  if (typeof e == "object") {
    const i = Object.entries(e);
    return i.length === 0 ? w(t) : i.map(([r, n]) => `${r.replaceAll("_", " ")}: ${p(r, n, t)}`).join(", ");
  }
  return K(e, t);
}, nt = (s) => {
  if (s.includes("power")) return "W";
  if (s.includes("temperature")) return "°C";
  if (s.includes("hashrate")) return "H/s";
}, V = (s, e) => {
  const i = typeof s == "string" ? {
    available: ["Verfügbar", "Available"],
    valid: ["Verfügbar", "Available"],
    online: ["Online", "Online"],
    offline: ["Offline", "Offline"],
    unknown: ["Unbekannt", "Unknown"],
    unavailable: ["Nicht verfügbar", "Unavailable"],
    stale: ["Veraltet", "Stale"]
  }[s] : void 0;
  return (i == null ? void 0 : i[e === "de" ? 0 : 1]) ?? (e === "de" ? "Unbekannt" : "Unknown");
}, Y = (s) => s === "available" || s === "valid" || s === "online" ? "available" : s === "offline" ? "unavailable" : s === "unavailable" || s === "stale" ? s : "unknown", m = (s, e, t, i) => {
  const r = typeof e == "object" && e !== null && "quality" in e ? e.quality : void 0;
  return l`<section class="surface metric">
    <div class="label">${s}</div>
    <div class="value">${U(e, t, i)}</div>
    ${r ? l`<span class="badge ${Y(r)}">
          ${V(r, t)}
        </span>` : h}
  </section>`;
}, $ = (s, e = !1) => l`<p class="muted">
    ${e ? s === "de" ? "Das gewählte Element ist nicht verfügbar." : "The selected item is unavailable." : N(s).noData}
  </p>`, ot = (s, e, t) => {
  const i = N(e), r = s.fleet;
  return l`
    <div class="grid">
      ${m(i.miners, r.total ?? r.miner_count ?? null, e)}
      ${m(i.online, r.online ?? r.online_count ?? null, e)}
      ${m(i.hashrate, r.hashrate_hs ?? r.hashrate, e, "H/s")}
      ${m(i.power, r.power_w ?? r.power, e, "W")}
      ${m(
    i.efficiency,
    r.efficiency_j_per_th ?? r.efficiency,
    e,
    "J/TH"
  )}
    </div>
    ${t.charts ? l`<section class="surface">
          <h2>${i.chartLabel} (${t.timeWindow ?? "24h"})</h2>
          <p class="muted">
            ${e === "de" ? "Verlauf nicht verfügbar: Der Snapshot enthält keine Recorder-Entity-Zulassung. Es werden keine künstlichen Verlaufssamples erzeugt." : "History unavailable: the snapshot exposes no recorder entity allow-list. No synthetic history samples are generated."}
          </p>
        </section>` : h}
  `;
}, Oe = (s, e) => K(
  s.name ?? ([s.manufacturer, s.model].filter(Boolean).join(" ") || s.miner_id),
  e
), at = (s, e) => {
  const t = N(e);
  return s.length === 0 ? $(e) : l`<div class="table-wrap surface">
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
        ${s.map(
    (i) => {
      var r, n;
      return l`<tr>
            <td>${Oe(i, e)}</td>
            <td>
              <span
                class="badge ${Y(i.connection_state ?? i.status)}"
              >${V(i.connection_state ?? i.status, e)}</span>
            </td>
            <td>${U(
        ((r = i.measurements) == null ? void 0 : r.hashrate) ?? i.hashrate,
        e
      )}</td>
            <td>${U(
        ((n = i.measurements) == null ? void 0 : n.power) ?? i.power,
        e
      )}</td>
          </tr>`;
    }
  )}
      </tbody>
    </table>
  </div>`;
}, ct = (s, e, t) => {
  if (!t) return at(s, e);
  const i = s.find((c) => c.miner_id === t);
  if (!i) return $(e, !0);
  const r = [
    ["Manufacturer / Hersteller", i.manufacturer],
    ["Model / Modell", i.model],
    ["Firmware", i.firmware_version],
    ["Connection / Verbindung", i.connection_state],
    ["Observed / Beobachtet", i.observed_at]
  ], n = Object.entries(i.measurements ?? {}), o = Object.entries(i.counters ?? {});
  return l`
    <section class="surface">
      <h2>${Oe(i, e)}</h2>
      <span class="badge ${i.available ? "available" : "unavailable"}">
        ${V(i.available ? "available" : "unavailable", e)}
      </span>
    </section>
    <div class="grid">
      ${r.filter(([, c]) => c != null).map(
    ([c, a]) => l`<section class="surface">
            <div class="label">${c}</div>
            <div class="value">
              ${typeof a == "string" && a.includes("T") ? Me(a, e) : p("", a, e)}
            </div>
          </section>`
  )}
      ${n.map(
    ([c, a]) => l`<section class="surface">
            <div class="label">${c.replaceAll("_", " ")}</div>
            <div class="value">${U(a, e)}</div>
          </section>`
  )}
      ${o.map(
    ([c, a]) => l`<section class="surface">
            <div class="label">${c.replaceAll("_", " ")}</div>
            <div class="value">${p(c, a, e)}</div>
          </section>`
  )}
    </div>
  `;
}, ye = (s, e) => l`
  <section class="surface">
    <h2>${K(s.name ?? s.pool_id, e)}</h2>
    <span class="badge ${Y(s.available ? "available" : "unavailable")}">
      ${V(s.available ? "available" : "unavailable", e)}
    </span>
    <dl>
      <dt class="label">${N(e).hashrate}</dt>
      <dd>${p("hashrate", s.hashrate, e)}</dd>
      <dt class="label">${e === "de" ? "Netzwerkanteil" : "Network share"}</dt>
      <dd>${p("network_share", s.network_share, e)}</dd>
      <dt class="label">${e === "de" ? "Blöcke (24h)" : "Blocks (24h)"}</dt>
      <dd>${p("blocks_24h", s.blocks_24h, e)}</dd>
      <dt class="label">${e === "de" ? "Blöcke (7d)" : "Blocks (7d)"}</dt>
      <dd>${p("blocks_7d", s.blocks_7d, e)}</dd>
    </dl>
    ${s.account ? l`<section class="account">
          <h3>${"Account"}</h3>
          <div>${p("account", s.account, e)}</div>
        </section>` : h}
  </section>
`, lt = (s, e, t) => {
  if (s.length === 0) return $(e);
  if (t) {
    const i = s.find((r) => r.pool_id === t);
    return i ? ye(i, e) : $(e, !0);
  }
  return l`<div class="grid">${s.map((i) => ye(i, e))}</div>`;
}, Ue = (s) => Array.isArray(s) ? s : [s], dt = (s, e) => {
  const t = Ue(s);
  return t.length === 0 ? $(e) : l`<div class="grid">
    ${t.flatMap((i) => [
    m(
      e === "de" ? "Blockhöhe" : "Block height",
      i.block_height,
      e
    ),
    m("Hashrate", i.hashrate_hs, e, "H/s"),
    m("Difficulty", i.difficulty, e),
    m(
      e === "de" ? "Mempool-Größe" : "Mempool size",
      i.mempool_size,
      e
    ),
    m(
      e === "de" ? "Transaktionen" : "Transactions",
      i.transaction_count,
      e
    ),
    l`<section class="surface">
        <h2>${e === "de" ? "Preise" : "Prices"}</h2>
        <div>${p("prices", i.prices, e)}</div>
      </section>`,
    l`<section class="surface">
        <h2>${e === "de" ? "Gebühren" : "Fees"}</h2>
        <div>${p("fees", i.fees, e)}</div>
      </section>`,
    l`<section class="surface">
        <h2>${e === "de" ? "Anpassung" : "Retarget"}</h2>
        <div>${p(
      "difficulty_adjustment",
      i.difficulty_adjustment,
      e
    )}</div>
        <div>${p("remaining_blocks", i.remaining_blocks, e)}</div>
        <div>${p("retarget_progress", i.retarget_progress, e)}</div>
        <div>${p("estimated_retarget", i.estimated_retarget, e)}</div>
      </section>`
  ])}
  </div>`;
}, ht = (s, e) => {
  const t = Ue(s);
  return t.length === 0 ? $(e) : l`<div class="grid">
    ${t.map(
    (i) => l`<section class="surface">
        <h2>${K(i.name, e)}</h2>
        <span class="badge ${Y(i.quality ?? i.available)}">
          ${V(i.quality ?? i.available, e)}
        </span>
        <dl>
          <dt class="label">${e === "de" ? "Tarif" : "Tariff"}</dt>
          <dd>${p("tariff_type", i.tariff_type, e)}</dd>
          <dt class="label">${e === "de" ? "Preis pro kWh" : "Price per kWh"}</dt>
          <dd>${p(
      "price_per_kwh",
      i.price_per_kwh,
      e
    )}</dd>
          <dt class="label">${e === "de" ? "Währung" : "Currency"}</dt>
          <dd>${p("currency", i.currency, e)}</dd>
          <dt class="label">${e === "de" ? "Gültig von" : "Valid from"}</dt>
          <dd>${p("price_valid_from", i.price_valid_from, e)}</dd>
          <dt class="label">${e === "de" ? "Gültig bis" : "Valid to"}</dt>
          <dd>${p("price_valid_to", i.price_valid_to, e)}</dd>
          <dt class="label">${e === "de" ? "Zugewiesene Miner" : "Assigned miners"}</dt>
          <dd>${p(
      "assigned_miner_count",
      i.assigned_miner_count,
      e
    )}</dd>
        </dl>
      </section>`
  )}
  </div>`;
}, pt = (s, e) => l`<div class="grid">
  ${m(
  "Schema",
  s.schema_version,
  e
)}
  <section class="surface">
    <div class="label">${e === "de" ? "Generiert" : "Generated"}</div>
    <div class="value">${Me(s.generated_at, e)}</div>
  </section>
  <section class="surface">
    <div class="label">${e === "de" ? "Fähigkeiten" : "Capabilities"}</div>
    <div>${p("capabilities", s.capabilities, e)}</div>
  </section>
  <section class="surface">
    <div class="label">${e === "de" ? "Modus" : "Mode"}</div>
    <div class="value">
      ${N(e).readOnly}
    </div>
  </section>
</div>`, ut = (s, e, t, i = {}) => {
  switch (s) {
    case "miner":
      return e.capabilities.miners !== !0 ? $(t) : ct(e.miners, t, i.minerId);
    case "pool":
      return e.capabilities.pools !== !0 ? $(t) : lt(e.pools, t, i.poolId);
    case "network":
      return e.capabilities.network !== !0 ? $(t) : dt(e.network, t);
    case "energy":
      return e.capabilities.energy !== !0 ? $(t) : ht(e.energy, t);
    case "diagnostics":
      return pt(e, t);
    default:
      return ot(e, t, i);
  }
}, G = class G extends P {
  constructor() {
    super(...arguments), this.config = { type: "custom:mining-manager-card" }, this.store = new Xe();
  }
  static async getConfigElement() {
    return await Promise.resolve().then(() => mt), document.createElement("mining-manager-card-editor");
  }
  static getStubConfig() {
    return {
      type: "custom:mining-manager-card",
      view: "overview",
      compact: !1,
      charts: !1,
      time_window: "24h"
    };
  }
  setConfig(e) {
    this.config = Qe(e);
  }
  getCardSize() {
    return 3;
  }
  connectedCallback() {
    super.connectedCallback(), this.unsubscribeStore = this.store.subscribe(() => this.requestUpdate());
  }
  disconnectedCallback() {
    var e, t;
    super.disconnectedCallback(), (e = this.unsubscribeStore) == null || e.call(this), (t = this.unsubscribeSocket) == null || t.call(this), this.unsubscribeStore = void 0, this.unsubscribeSocket = void 0;
  }
  updated(e) {
    var t;
    !e.has("hass") || !this.hass || this.connection === this.hass.connection || (this.connection = this.hass.connection, (t = this.unsubscribeSocket) == null || t.call(this), this.store.begin(), this.connect());
  }
  async connect() {
    if (this.hass)
      try {
        const e = new Pe(this.hass.connection), t = await e.getSnapshot();
        this.accept(t), this.unsubscribeSocket = await e.subscribe((i) => this.accept(i));
      } catch (e) {
        this.store.fail(e);
      }
  }
  accept(e) {
    this.store.replace(e);
  }
  render() {
    var n;
    const e = st((n = this.hass) == null ? void 0 : n.language), t = N(e), i = this.store.get(), r = this.config.view ?? "overview";
    return l`<ha-card>
      <header>
        <h2>${this.config.title ?? t.title}</h2>
        <span class="readonly">${t.readOnly}</span>
      </header>
      ${i.error ? l`<p class="error" role="alert">${t.noConnection}: ${i.error}</p>` : i.loading || !i.snapshot ? l`<p class="muted" role="status">${t.loading}</p>` : l`<div class=${this.config.compact ? "compact" : ""}>
              ${ut(r, i.snapshot, e, {
      minerId: this.config.miner_id,
      poolId: this.config.pool_id,
      compact: this.config.compact,
      charts: this.config.charts,
      timeWindow: this.config.time_window
    })}
            </div>`}
    </ha-card>`;
  }
};
G.properties = { hass: { attribute: !1 } }, G.styles = [
  et,
  oe`
      ha-card {
        display: grid;
        gap: 16px;
        padding: 16px;
      }
      header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .readonly {
        color: var(--secondary-text-color);
        font-size: 0.75rem;
      }
      .compact .grid {
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      }
    `
];
let se = G;
const q = "mining-manager-card";
customElements.get(q) || customElements.define(q, se);
window.customCards = window.customCards ?? [];
window.customCards.push({
  type: q,
  name: "Bitcoin Home Mining Manager",
  description: "Read-only mining fleet overview / Schreibgeschützte Mining-Übersicht",
  preview: !0
});
const bt = (s) => {
  const e = document.createElement(q);
  return e.setConfig(s), e;
}, ft = (s) => {
  const e = [s.manufacturer, s.model].filter(Boolean).join(" ");
  return s.name ?? (e.length > 0 ? e : s.miner_id);
}, Z = class Z extends P {
  constructor() {
    super(...arguments), this.config = { type: "custom:mining-manager-card" }, this.loadError = !1;
  }
  setConfig(e) {
    this.config = { ...e, view: e.view ?? "overview" };
  }
  updated(e) {
    e.has("hass") && this.hass && this.connection !== this.hass.connection && (this.connection = this.hass.connection, this.loadSnapshot());
  }
  async loadSnapshot() {
    if (this.hass) {
      this.loadError = !1;
      try {
        this.snapshot = await new Pe(
          this.hass.connection
        ).getSnapshot();
      } catch {
        this.loadError = !0;
      }
    }
  }
  updateConfig(e) {
    this.config = { ...this.config, ...e }, this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: this.config },
        bubbles: !0,
        composed: !0
      })
    );
  }
  changeView(e) {
    var i, r, n, o;
    if (!Ce.includes(e)) return;
    const t = {
      view: e
    };
    e === "miner" ? (t.miner_id = (r = (i = this.snapshot) == null ? void 0 : i.miners[0]) == null ? void 0 : r.miner_id, t.pool_id = void 0) : e === "pool" ? (t.pool_id = (o = (n = this.snapshot) == null ? void 0 : n.pools[0]) == null ? void 0 : o.pool_id, t.miner_id = void 0) : (t.miner_id = void 0, t.pool_id = void 0), this.updateConfig(t);
  }
  render() {
    var t, i;
    const e = this.config.view ?? "overview";
    return l`<div class="fields">
      <label
        >${"Title / Titel"}<input
          .value=${this.config.title ?? ""}
          @change=${(r) => this.updateConfig({
      title: r.target.value || void 0
    })}
      /></label>
      <label
        >${"View / Ansicht"}<select
          .value=${e}
          @change=${(r) => this.changeView(r.target.value)}
        >
          <option value="overview">Overview / Übersicht</option>
          <option value="miner">Miner detail / Miner-Detail</option>
          <option value="pool">Pool detail / Pool-Detail</option>
          <option value="network">Network / Netzwerk</option>
          <option value="energy">Energy / Energie</option>
        </select></label
      >
      ${e === "miner" ? l`<label>
            ${"Miner selection / Miner-Auswahl"}
            <select
              .value=${this.config.miner_id ?? ""}
              @change=${(r) => this.updateConfig({
      miner_id: r.target.value
    })}
            >
              <option value="">${"Select a miner / Miner wählen"}</option>
              ${(((t = this.snapshot) == null ? void 0 : t.miners) ?? []).map(
      (r) => l`<option value=${r.miner_id}>
                    ${ft(r)}
                  </option>`
    )}
            </select>
          </label>` : e === "pool" ? l`<label>
              ${"Pool selection / Pool-Auswahl"}
              <select
                .value=${this.config.pool_id ?? ""}
                @change=${(r) => this.updateConfig({
      pool_id: r.target.value
    })}
              >
                <option value="">${"Select a pool / Pool wählen"}</option>
                ${(((i = this.snapshot) == null ? void 0 : i.pools) ?? []).map(
      (r) => l`<option value=${r.pool_id}>
                      ${r.name ?? r.pool_id}
                    </option>`
    )}
              </select>
            </label>` : h}
      <label class="toggle">
        <input
          type="checkbox"
          .checked=${this.config.compact ?? !1}
          @change=${(r) => this.updateConfig({
      compact: r.target.checked
    })}
        />
        ${"Compact layout / Kompakte Ansicht"}
      </label>
      <label class="toggle">
        <input
          type="checkbox"
          .checked=${this.config.charts ?? !1}
          @change=${(r) => this.updateConfig({
      charts: r.target.checked
    })}
        />
        ${"Show charts / Diagramme anzeigen"}
      </label>
      <label>
        ${"History time window / Zeitfenster"}
        <select
          .value=${this.config.time_window ?? "24h"}
          @change=${(r) => this.updateConfig({
      time_window: r.target.value
    })}
        >
          <option value="1h">1 hour / 1 Stunde</option>
          <option value="6h">6 hours / 6 Stunden</option>
          <option value="24h">24 hours / 24 Stunden</option>
          <option value="7d">7 days / 7 Tage</option>
        </select>
      </label>
      ${this.loadError ? l`<p class="hint">
            ${"Selections unavailable; enter a snapshot-backed setup / Auswahl vorübergehend nicht verfügbar"}
          </p>` : h}
    </div>`;
  }
};
Z.properties = {
  config: { attribute: !1 },
  hass: { attribute: !1 },
  snapshot: { state: !0 },
  loadError: { state: !0 }
}, Z.styles = oe`
    .fields {
      display: grid;
      gap: 12px;
      padding: 8px 0;
    }
    label {
      color: var(--secondary-text-color);
      display: grid;
      font-size: 0.85rem;
      gap: 4px;
    }
    label.toggle {
      align-items: center;
      display: flex;
      flex-direction: row;
      gap: 8px;
    }
    input,
    select {
      background: var(--card-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 4px;
      color: var(--primary-text-color);
      font: inherit;
      padding: 8px;
    }
    .hint {
      color: var(--secondary-text-color);
      font-size: 0.8rem;
      margin: 0;
    }
  `;
let F = Z;
customElements.get("mining-manager-card-editor") || customElements.define("mining-manager-card-editor", F);
const mt = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  MiningCardEditor: F
}, Symbol.toStringTag, { value: "Module" }));
export {
  se as MiningManagerCard,
  bt as createCardElement
};
