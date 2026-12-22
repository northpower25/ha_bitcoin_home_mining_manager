/*! Bitcoin Home Mining Manager Frontend v0.1.0 */
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const F = globalThis, oe = F.ShadowRoot && (F.ShadyCSS === void 0 || F.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, ae = Symbol(), de = /* @__PURE__ */ new WeakMap();
let Se = class {
  constructor(e, t, s) {
    if (this._$cssResult$ = !0, s !== ae) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (oe && e === void 0) {
      const s = t !== void 0 && t.length === 1;
      s && (e = de.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), s && de.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const je = (r) => new Se(typeof r == "string" ? r : r + "", void 0, ae), ce = (r, ...e) => {
  const t = r.length === 1 ? r[0] : e.reduce((s, i, n) => s + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(i) + r[n + 1], r[0]);
  return new Se(t, r, ae);
}, De = (r, e) => {
  if (oe) r.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const s = document.createElement("style"), i = F.litNonce;
    i !== void 0 && s.setAttribute("nonce", i), s.textContent = t.cssText, r.appendChild(s);
  }
}, pe = oe ? (r) => r : (r) => r instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const s of e.cssRules) t += s.cssText;
  return je(t);
})(r) : r;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: ze, defineProperty: Re, getOwnPropertyDescriptor: Le, getOwnPropertyNames: Ve, getOwnPropertySymbols: Ie, getPrototypeOf: Be } = Object, _ = globalThis, ue = _.trustedTypes, We = ue ? ue.emptyScript : "", te = _.reactiveElementPolyfillSupport, z = (r, e) => r, ne = { toAttribute(r, e) {
  switch (e) {
    case Boolean:
      r = r ? We : null;
      break;
    case Object:
    case Array:
      r = r == null ? r : JSON.stringify(r);
  }
  return r;
}, fromAttribute(r, e) {
  let t = r;
  switch (e) {
    case Boolean:
      t = r !== null;
      break;
    case Number:
      t = r === null ? null : Number(r);
      break;
    case Object:
    case Array:
      try {
        t = JSON.parse(r);
      } catch {
        t = null;
      }
  }
  return t;
} }, ke = (r, e) => !ze(r, e), fe = { attribute: !0, type: String, converter: ne, reflect: !1, useDefault: !1, hasChanged: ke };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), _.litPropertyMetadata ?? (_.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let N = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = fe) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const s = Symbol(), i = this.getPropertyDescriptor(e, s, t);
      i !== void 0 && Re(this.prototype, e, i);
    }
  }
  static getPropertyDescriptor(e, t, s) {
    const { get: i, set: n } = Le(this.prototype, e) ?? { get() {
      return this[t];
    }, set(o) {
      this[t] = o;
    } };
    return { get: i, set(o) {
      const c = i == null ? void 0 : i.call(this);
      n == null || n.call(this, o), this.requestUpdate(e, c, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? fe;
  }
  static _$Ei() {
    if (this.hasOwnProperty(z("elementProperties"))) return;
    const e = Be(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(z("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(z("properties"))) {
      const t = this.properties, s = [...Ve(t), ...Ie(t)];
      for (const i of s) this.createProperty(i, t[i]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [s, i] of t) this.elementProperties.set(s, i);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, s] of this.elementProperties) {
      const i = this._$Eu(t, s);
      i !== void 0 && this._$Eh.set(i, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const s = new Set(e.flat(1 / 0).reverse());
      for (const i of s) t.unshift(pe(i));
    } else e !== void 0 && t.push(pe(e));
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
    return De(e, this.constructor.elementStyles), e;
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
    const s = this.constructor.elementProperties.get(e), i = this.constructor._$Eu(e, s);
    if (i !== void 0 && s.reflect === !0) {
      const o = (((n = s.converter) == null ? void 0 : n.toAttribute) !== void 0 ? s.converter : ne).toAttribute(t, s.type);
      this._$Em = e, o == null ? this.removeAttribute(i) : this.setAttribute(i, o), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var n, o;
    const s = this.constructor, i = s._$Eh.get(e);
    if (i !== void 0 && this._$Em !== i) {
      const c = s.getPropertyOptions(i), a = typeof c.converter == "function" ? { fromAttribute: c.converter } : ((n = c.converter) == null ? void 0 : n.fromAttribute) !== void 0 ? c.converter : ne;
      this._$Em = i;
      const h = a.fromAttribute(t, c.type);
      this[i] = h ?? ((o = this._$Ej) == null ? void 0 : o.get(i)) ?? h, this._$Em = null;
    }
  }
  requestUpdate(e, t, s, i = !1, n) {
    var o;
    if (e !== void 0) {
      const c = this.constructor;
      if (i === !1 && (n = this[e]), s ?? (s = c.getPropertyOptions(e)), !((s.hasChanged ?? ke)(n, t) || s.useDefault && s.reflect && n === ((o = this._$Ej) == null ? void 0 : o.get(e)) && !this.hasAttribute(c._$Eu(e, s)))) return;
      this.C(e, t, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: s, reflect: i, wrapped: n }, o) {
    s && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, o ?? t ?? this[e]), n !== !0 || o !== void 0) || (this._$AL.has(e) || (this.hasUpdated || s || (t = void 0), this._$AL.set(e, t)), i === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [n, o] of i) {
        const { wrapped: c } = o, a = this[n];
        c !== !0 || this._$AL.has(n) || a === void 0 || this.C(n, void 0, o, a);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (s = this._$EO) == null || s.forEach((i) => {
        var n;
        return (n = i.hostUpdate) == null ? void 0 : n.call(i);
      }), this.update(t)) : this._$EM();
    } catch (i) {
      throw e = !1, this._$EM(), i;
    }
    e && this._$AE(t);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    var t;
    (t = this._$EO) == null || t.forEach((s) => {
      var i;
      return (i = s.hostUpdated) == null ? void 0 : i.call(s);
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
N.elementStyles = [], N.shadowRootOptions = { mode: "open" }, N[z("elementProperties")] = /* @__PURE__ */ new Map(), N[z("finalized")] = /* @__PURE__ */ new Map(), te == null || te({ ReactiveElement: N }), (_.reactiveElementVersions ?? (_.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const R = globalThis, me = (r) => r, q = R.trustedTypes, $e = q ? q.createPolicy("lit-html", { createHTML: (r) => r }) : void 0, xe = "$lit$", y = `lit$${Math.random().toFixed(9).slice(2)}$`, Ce = "?" + y, Fe = `<${Ce}>`, M = document, L = () => M.createComment(""), V = (r) => r === null || typeof r != "object" && typeof r != "function", le = Array.isArray, qe = (r) => le(r) || typeof (r == null ? void 0 : r[Symbol.iterator]) == "function", ie = `[ 	
\f\r]`, D = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, be = /-->/g, ve = />/g, S = RegExp(`>|${ie}(?:([^\\s"'>=/]+)(${ie}*=${ie}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), ye = /'/g, _e = /"/g, Pe = /^(?:script|style|textarea|title)$/i, Ge = (r) => (e, ...t) => ({ _$litType$: r, strings: e, values: t }), l = Ge(1), H = Symbol.for("lit-noChange"), d = Symbol.for("lit-nothing"), we = /* @__PURE__ */ new WeakMap(), C = M.createTreeWalker(M, 129);
function Me(r, e) {
  if (!le(r) || !r.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return $e !== void 0 ? $e.createHTML(e) : e;
}
const Ke = (r, e) => {
  const t = r.length - 1, s = [];
  let i, n = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = D;
  for (let c = 0; c < t; c++) {
    const a = r[c];
    let h, f, p = -1, m = 0;
    for (; m < a.length && (o.lastIndex = m, f = o.exec(a), f !== null); ) m = o.lastIndex, o === D ? f[1] === "!--" ? o = be : f[1] !== void 0 ? o = ve : f[2] !== void 0 ? (Pe.test(f[2]) && (i = RegExp("</" + f[2], "g")), o = S) : f[3] !== void 0 && (o = S) : o === S ? f[0] === ">" ? (o = i ?? D, p = -1) : f[1] === void 0 ? p = -2 : (p = o.lastIndex - f[2].length, h = f[1], o = f[3] === void 0 ? S : f[3] === '"' ? _e : ye) : o === _e || o === ye ? o = S : o === be || o === ve ? o = D : (o = S, i = void 0);
    const b = o === S && r[c + 1].startsWith("/>") ? " " : "";
    n += o === D ? a + Fe : p >= 0 ? (s.push(h), a.slice(0, p) + xe + a.slice(p) + y + b) : a + y + (p === -2 ? c : b);
  }
  return [Me(r, n + (r[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), s];
};
class I {
  constructor({ strings: e, _$litType$: t }, s) {
    let i;
    this.parts = [];
    let n = 0, o = 0;
    const c = e.length - 1, a = this.parts, [h, f] = Ke(e, t);
    if (this.el = I.createElement(h, s), C.currentNode = this.el.content, t === 2 || t === 3) {
      const p = this.el.content.firstChild;
      p.replaceWith(...p.childNodes);
    }
    for (; (i = C.nextNode()) !== null && a.length < c; ) {
      if (i.nodeType === 1) {
        if (i.hasAttributes()) for (const p of i.getAttributeNames()) if (p.endsWith(xe)) {
          const m = f[o++], b = i.getAttribute(p).split(y), E = /([.?@])?(.*)/.exec(m);
          a.push({ type: 1, index: n, name: E[2], strings: b, ctor: E[1] === "." ? Je : E[1] === "?" ? Ye : E[1] === "@" ? Qe : Q }), i.removeAttribute(p);
        } else p.startsWith(y) && (a.push({ type: 6, index: n }), i.removeAttribute(p));
        if (Pe.test(i.tagName)) {
          const p = i.textContent.split(y), m = p.length - 1;
          if (m > 0) {
            i.textContent = q ? q.emptyScript : "";
            for (let b = 0; b < m; b++) i.append(p[b], L()), C.nextNode(), a.push({ type: 2, index: ++n });
            i.append(p[m], L());
          }
        }
      } else if (i.nodeType === 8) if (i.data === Ce) a.push({ type: 2, index: n });
      else {
        let p = -1;
        for (; (p = i.data.indexOf(y, p + 1)) !== -1; ) a.push({ type: 7, index: n }), p += y.length - 1;
      }
      n++;
    }
  }
  static createElement(e, t) {
    const s = M.createElement("template");
    return s.innerHTML = e, s;
  }
}
function T(r, e, t = r, s) {
  var o, c;
  if (e === H) return e;
  let i = s !== void 0 ? (o = t._$Co) == null ? void 0 : o[s] : t._$Cl;
  const n = V(e) ? void 0 : e._$litDirective$;
  return (i == null ? void 0 : i.constructor) !== n && ((c = i == null ? void 0 : i._$AO) == null || c.call(i, !1), n === void 0 ? i = void 0 : (i = new n(r), i._$AT(r, t, s)), s !== void 0 ? (t._$Co ?? (t._$Co = []))[s] = i : t._$Cl = i), i !== void 0 && (e = T(r, i._$AS(r, e.values), i, s)), e;
}
class Ze {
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
    const { el: { content: t }, parts: s } = this._$AD, i = ((e == null ? void 0 : e.creationScope) ?? M).importNode(t, !0);
    C.currentNode = i;
    let n = C.nextNode(), o = 0, c = 0, a = s[0];
    for (; a !== void 0; ) {
      if (o === a.index) {
        let h;
        a.type === 2 ? h = new B(n, n.nextSibling, this, e) : a.type === 1 ? h = new a.ctor(n, a.name, a.strings, this, e) : a.type === 6 && (h = new Xe(n, this, e)), this._$AV.push(h), a = s[++c];
      }
      o !== (a == null ? void 0 : a.index) && (n = C.nextNode(), o++);
    }
    return C.currentNode = M, i;
  }
  p(e) {
    let t = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(e, s, t), t += s.strings.length - 2) : s._$AI(e[t])), t++;
  }
}
class B {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, s, i) {
    this.type = 2, this._$AH = d, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = s, this.options = i, this._$Cv = (i == null ? void 0 : i.isConnected) ?? !0;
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
    e = T(this, e, t), V(e) ? e === d || e == null || e === "" ? (this._$AH !== d && this._$AR(), this._$AH = d) : e !== this._$AH && e !== H && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : qe(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== d && V(this._$AH) ? this._$AA.nextSibling.data = e : this.T(M.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var n;
    const { values: t, _$litType$: s } = e, i = typeof s == "number" ? this._$AC(e) : (s.el === void 0 && (s.el = I.createElement(Me(s.h, s.h[0]), this.options)), s);
    if (((n = this._$AH) == null ? void 0 : n._$AD) === i) this._$AH.p(t);
    else {
      const o = new Ze(i, this), c = o.u(this.options);
      o.p(t), this.T(c), this._$AH = o;
    }
  }
  _$AC(e) {
    let t = we.get(e.strings);
    return t === void 0 && we.set(e.strings, t = new I(e)), t;
  }
  k(e) {
    le(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let s, i = 0;
    for (const n of e) i === t.length ? t.push(s = new B(this.O(L()), this.O(L()), this, this.options)) : s = t[i], s._$AI(n), i++;
    i < t.length && (this._$AR(s && s._$AB.nextSibling, i), t.length = i);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, t); e !== this._$AB; ) {
      const i = me(e).nextSibling;
      me(e).remove(), e = i;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class Q {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, s, i, n) {
    this.type = 1, this._$AH = d, this._$AN = void 0, this.element = e, this.name = t, this._$AM = i, this.options = n, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = d;
  }
  _$AI(e, t = this, s, i) {
    const n = this.strings;
    let o = !1;
    if (n === void 0) e = T(this, e, t, 0), o = !V(e) || e !== this._$AH && e !== H, o && (this._$AH = e);
    else {
      const c = e;
      let a, h;
      for (e = n[0], a = 0; a < n.length - 1; a++) h = T(this, c[s + a], t, a), h === H && (h = this._$AH[a]), o || (o = !V(h) || h !== this._$AH[a]), h === d ? e = d : e !== d && (e += (h ?? "") + n[a + 1]), this._$AH[a] = h;
    }
    o && !i && this.j(e);
  }
  j(e) {
    e === d ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Je extends Q {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === d ? void 0 : e;
  }
}
class Ye extends Q {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== d);
  }
}
class Qe extends Q {
  constructor(e, t, s, i, n) {
    super(e, t, s, i, n), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = T(this, e, t, 0) ?? d) === H) return;
    const s = this._$AH, i = e === d && s !== d || e.capture !== s.capture || e.once !== s.once || e.passive !== s.passive, n = e !== d && (s === d || i);
    i && this.element.removeEventListener(this.name, this, s), n && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Xe {
  constructor(e, t, s) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    T(this, e);
  }
}
const se = R.litHtmlPolyfillSupport;
se == null || se(I, B), (R.litHtmlVersions ?? (R.litHtmlVersions = [])).push("3.3.3");
const et = (r, e, t) => {
  const s = (t == null ? void 0 : t.renderBefore) ?? e;
  let i = s._$litPart$;
  if (i === void 0) {
    const n = (t == null ? void 0 : t.renderBefore) ?? null;
    s._$litPart$ = i = new B(e.insertBefore(L(), n), n, void 0, t ?? {});
  }
  return i._$AI(r), i;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const P = globalThis;
class U extends N {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = et(t, this.renderRoot, this.renderOptions);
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
    return H;
  }
}
var Ee;
U._$litElement$ = !0, U.finalized = !0, (Ee = P.litElementHydrateSupport) == null || Ee.call(P, { LitElement: U });
const re = P.litElementPolyfillSupport;
re == null || re({ LitElement: U });
(P.litElementVersions ?? (P.litElementVersions = [])).push("4.2.2");
const Oe = [
  "overview",
  "miner",
  "pool",
  "network",
  "energy"
], tt = (r) => {
  var s, i;
  if (typeof r != "object" || r === null || !("type" in r) || ![
    "custom:bitcoin-mining-card",
    "custom:mining-manager-card"
  ].includes(r.type))
    throw new Error("Invalid mining manager card config");
  const e = r;
  if (!Oe.includes(e.view ?? "overview"))
    throw new Error("Invalid mining manager card view");
  const t = e.view ?? "overview";
  if (t === "miner" && !((s = e.miner_id) != null && s.trim()))
    throw new Error("miner_id is required for the miner view");
  if (t === "pool" && !((i = e.pool_id) != null && i.trim()))
    throw new Error("pool_id is required for the pool view");
  if (e.time_window !== void 0 && !["1h", "6h", "24h", "7d"].includes(e.time_window))
    throw new Error("Invalid mining history time window");
  if (e.compact !== void 0 && typeof e.compact != "boolean")
    throw new Error("compact must be a boolean");
  if (e.charts !== void 0 && typeof e.charts != "boolean")
    throw new Error("charts must be a boolean");
  return {
    ...e,
    type: "custom:bitcoin-mining-card",
    view: t,
    compact: e.compact ?? !1
  };
};
class it {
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
const st = (r) => {
  const e = r.last_updated ?? r.lu ?? r.last_changed ?? r.lc;
  if (typeof e == "number" && Number.isFinite(e))
    return e * 1e3;
  if (typeof e == "string") {
    const t = Date.parse(e);
    return Number.isFinite(t) ? t : null;
  }
  return null;
}, rt = (r) => {
  const e = {};
  for (const [t, s] of Object.entries(r))
    e[t] = s.map((i) => {
      const n = st(i), o = i.state ?? i.s, c = typeof o == "number" ? o : Number(o);
      return {
        timestamp: n ?? 0,
        value: Number.isFinite(c) ? c : null
      };
    }).filter((i) => i.timestamp > 0).slice(-500);
  return e;
}, nt = (r) => {
  const e = {}, t = (s) => {
    if (typeof s == "object" && s !== null && "history_entities" in s) {
      const i = s.history_entities;
      if (typeof i != "object" || i === null) return;
      for (const [n, o] of Object.entries(i))
        typeof o == "string" && (e[`${n}:${o}`] = o);
    }
  };
  return r.miners.forEach(t), r.pools.forEach(t), (Array.isArray(r.network) ? r.network : [r.network]).forEach(
    t
  ), (Array.isArray(r.energy) ? r.energy : [r.energy]).forEach(
    t
  ), e;
}, ot = ce`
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
`, at = {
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
}, ct = {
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
}, lt = (r) => r != null && r.toLowerCase().startsWith("de") ? "de" : "en", g = (r) => r === "de" ? at : ct, k = (r) => typeof r == "object" && r !== null && !Array.isArray(r), ge = (r) => k(r) ? r.schema_version === 1 && (typeof r.generated_at == "string" || r.generated_at === null) && k(r.capabilities) && k(r.fleet) && Array.isArray(r.miners) && Array.isArray(r.pools) && (k(r.network) || Array.isArray(r.network) && r.network.every((e) => k(e))) && (k(r.energy) || Array.isArray(r.energy) && r.energy.every((e) => k(e))) : !1, x = "bitcoin_home_mining_manager/dashboard";
class Ne {
  constructor(e) {
    this.connection = e;
  }
  async getSnapshot() {
    const e = await this.connection.sendMessagePromise({
      type: `${x}/get`
    });
    if (!ge(e))
      throw new Error("Invalid mining dashboard response");
    return e;
  }
  getMiners() {
    return this.connection.sendMessagePromise({ type: `${x}/miners` }).then((e) => e.miners);
  }
  getMiner(e) {
    return this.connection.sendMessagePromise({
      type: `${x}/miner`,
      miner_id: e
    }).then((t) => t.miner);
  }
  getPools() {
    return this.connection.sendMessagePromise({ type: `${x}/pools` }).then((e) => e.pools);
  }
  getNetwork() {
    return this.connection.sendMessagePromise({
      type: `${x}/network`
    }).then((e) => e.network);
  }
  getEnergy() {
    return this.connection.sendMessagePromise({
      type: `${x}/energy`
    }).then((e) => e.energy);
  }
  async subscribe(e) {
    return await this.connection.subscribeMessage(
      (s) => {
        const i = typeof s == "object" && s !== null && "event" in s ? s.event : s;
        ge(i) && e(i);
      },
      { type: `${x}/subscribe` }
    );
  }
  async getHistory(e, t = "24h") {
    if (e.length === 0) return {};
    const s = { "1h": 1, "6h": 6, "24h": 24, "7d": 168 }[t], i = new Date(Date.now() - s * 60 * 60 * 1e3).toISOString(), n = [...new Set(e)].slice(0, 48), o = {};
    for (let c = 0; c < n.length; c += 12) {
      const a = await this.connection.sendMessagePromise({
        type: "history/history_during_period",
        start_time: i,
        entity_ids: n.slice(c, c + 12),
        minimal_response: !1,
        no_attributes: !0,
        significant_changes_only: !0
      });
      Object.assign(o, rt(a));
    }
    return o;
  }
}
const w = (r) => r === "de" ? "Unbekannt" : "Unknown", ht = (r) => typeof r == "object" && r !== null && "value" in r ? r.value : r, A = (r, e, t, s = 2) => {
  const i = ht(r);
  if (typeof i != "number" || !Number.isFinite(i))
    return w(e);
  const n = new Intl.NumberFormat(e, {
    maximumFractionDigits: s
  }).format(i), o = typeof r == "object" && r !== null && "unit" in r ? r.unit : t;
  return o ? `${n} ${o}` : n;
}, Ue = (r, e) => {
  if (!r) return w(e);
  const t = new Date(r);
  return Number.isNaN(t.valueOf()) ? w(e) : new Intl.DateTimeFormat(e, {
    dateStyle: "short",
    timeStyle: "medium"
  }).format(t);
}, X = (r, e) => r == null || r === "" ? w(e) : typeof r == "string" || typeof r == "number" ? String(r) : w(e), u = (r, e, t) => {
  if (e == null) return w(t);
  if (typeof e == "object" && "value" in e && ("unit" in e || "quality" in e))
    return A(e, t);
  if (typeof e == "number")
    return A(e, t, dt(r));
  if (typeof e == "boolean") return e ? t === "de" ? "Ja" : "Yes" : t === "de" ? "Nein" : "No";
  if (Array.isArray(e))
    return e.length === 0 ? w(t) : e.map((s) => u("", s, t)).join(" • ");
  if (typeof e == "object") {
    const s = Object.entries(e);
    return s.length === 0 ? w(t) : s.map(([i, n]) => `${i.replaceAll("_", " ")}: ${u(i, n, t)}`).join(", ");
  }
  return X(e, t);
}, dt = (r) => {
  if (r.includes("power")) return "W";
  if (r.includes("temperature")) return "°C";
  if (r.includes("hashrate")) return "H/s";
}, W = (r, e) => {
  const s = typeof r == "string" ? {
    available: ["Verfügbar", "Available"],
    valid: ["Verfügbar", "Available"],
    online: ["Online", "Online"],
    offline: ["Offline", "Offline"],
    unknown: ["Unbekannt", "Unknown"],
    unavailable: ["Nicht verfügbar", "Unavailable"],
    stale: ["Veraltet", "Stale"]
  }[r] : void 0;
  return (s == null ? void 0 : s[e === "de" ? 0 : 1]) ?? (e === "de" ? "Unbekannt" : "Unknown");
}, ee = (r) => r === "available" || r === "valid" || r === "online" ? "available" : r === "offline" ? "unavailable" : r === "unavailable" || r === "stale" ? r : "unknown", $ = (r, e, t, s) => {
  const i = typeof e == "object" && e !== null && "quality" in e ? e.quality : void 0;
  return l`<section class="surface metric">
    <div class="label">${r}</div>
    <div class="value">${A(e, t, s)}</div>
    ${i ? l`<span class="badge ${ee(i)}">
          ${W(i, t)}
        </span>` : d}
  </section>`;
}, v = (r, e = !1) => l`<p class="muted">
    ${e ? r === "de" ? "Das gewählte Element ist nicht verfügbar." : "The selected item is unavailable." : g(r).noData}
  </p>`, j = (r, e, t, s) => {
  const i = r.history_entities && typeof r.history_entities == "object" && !Array.isArray(r.history_entities) ? r.history_entities : {}, n = Object.entries(i).map(([o, c]) => ({
    metric: o,
    points: typeof c == "string" ? (e == null ? void 0 : e[c]) ?? [] : []
  })).filter((o) => o.points.some((c) => c.value !== null));
  return n.length === 0 ? l`<section class="surface history">
      <h2>${g(t).chartLabel} (${s ?? "24h"})</h2>
      <p class="muted">
        ${t === "de" ? "Verlauf nicht verfügbar: Keine Recorder-Daten für freigegebene Entitäten." : "History unavailable: no recorder data for allow-listed entities."}
      </p>
    </section>` : l`<section class="surface history">
    <h2>
      ${g(t).chartLabel} (${s ?? "24h"})
    </h2>
    ${n.map(({ metric: o, points: c }) => {
    var E, he;
    const a = c.flatMap(
      (O) => O.value === null ? [] : [O.value]
    ), h = Math.min(...a), f = Math.max(...a), p = f - h || 1, m = ((E = c[0]) == null ? void 0 : E.timestamp) ?? 0, b = (((he = c.at(-1)) == null ? void 0 : he.timestamp) ?? m) - m || 1;
    return l`<figure>
        <figcaption>${o.replaceAll("_", " ")}</figcaption>
        <svg
          viewBox="0 0 600 140"
          role="img"
          aria-label=${`${o}, ${c.length} ${t === "de" ? "Messpunkte" : "samples"}`}
        >
          ${c.map(
      (O) => O.value === null ? d : l`<circle
                  cx=${(O.timestamp - m) / b * 580 + 10}
                  cy=${125 - (O.value - h) / p * 105}
                  r="2.5"
                ></circle>`
    )}
        </svg>
        <p class="muted">
          ${A(h, t)} – ${A(f, t)}
        </p>
      </figure>`;
  })}
  </section>`;
}, pt = (r, e, t) => {
  const s = g(e), i = r.fleet;
  return l`
    <div class="grid">
      ${$(s.miners, i.total ?? i.miner_count ?? null, e)}
      ${$(s.online, i.online ?? i.online_count ?? null, e)}
      ${$(s.hashrate, i.hashrate_hs ?? i.hashrate, e, "H/s")}
      ${$(s.power, i.power_w ?? i.power, e, "W")}
      ${$(
    s.efficiency,
    i.efficiency_j_per_th ?? i.efficiency,
    e,
    "J/TH"
  )}
    </div>
    ${t.charts ? j(
    r.miners[0] ?? {},
    t.history,
    e,
    t.timeWindow
  ) : d}
  `;
}, He = (r, e) => X(
  r.name ?? ([r.manufacturer, r.model].filter(Boolean).join(" ") || r.miner_id),
  e
), ut = (r, e) => {
  const t = g(e);
  return r.length === 0 ? v(e) : l`<div class="table-wrap surface">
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
        ${r.map(
    (s) => {
      var i, n;
      return l`<tr>
            <td>${He(s, e)}</td>
            <td>
              <span
                class="badge ${ee(s.connection_state ?? s.status)}"
              >${W(s.connection_state ?? s.status, e)}</span>
            </td>
            <td>${A(
        ((i = s.measurements) == null ? void 0 : i.hashrate) ?? s.hashrate,
        e
      )}</td>
            <td>${A(
        ((n = s.measurements) == null ? void 0 : n.power) ?? s.power,
        e
      )}</td>
          </tr>`;
    }
  )}
      </tbody>
    </table>
  </div>`;
}, ft = (r, e, t, s = {}) => {
  if (!t) return ut(r, e);
  const i = r.find((a) => a.miner_id === t);
  if (!i) return v(e, !0);
  const n = [
    ["Manufacturer / Hersteller", i.manufacturer],
    ["Model / Modell", i.model],
    ["Firmware", i.firmware_version],
    ["Connection / Verbindung", i.connection_state],
    ["Observed / Beobachtet", i.observed_at]
  ], o = Object.entries(i.measurements ?? {}), c = Object.entries(i.counters ?? {});
  return l`
    <section class="surface">
      <h2>${He(i, e)}</h2>
      <span class="badge ${i.available ? "available" : "unavailable"}">
        ${W(i.available ? "available" : "unavailable", e)}
      </span>
    </section>
    <div class="grid">
      ${n.filter(([, a]) => a != null).map(
    ([a, h]) => l`<section class="surface">
            <div class="label">${a}</div>
            <div class="value">
              ${typeof h == "string" && h.includes("T") ? Ue(h, e) : u("", h, e)}
            </div>
          </section>`
  )}
      ${o.map(
    ([a, h]) => l`<section class="surface">
            <div class="label">${a.replaceAll("_", " ")}</div>
            <div class="value">${A(h, e)}</div>
          </section>`
  )}
      ${c.map(
    ([a, h]) => l`<section class="surface">
            <div class="label">${a.replaceAll("_", " ")}</div>
            <div class="value">${u(a, h, e)}</div>
          </section>`
  )}
    </div>
    ${s.charts ? j(
    i,
    s.history,
    e,
    s.timeWindow
  ) : d}
  `;
}, Ae = (r, e) => l`
  <section class="surface">
    <h2>${X(r.name ?? r.pool_id, e)}</h2>
    <span class="badge ${ee(r.available ? "available" : "unavailable")}">
      ${W(r.available ? "available" : "unavailable", e)}
    </span>
    <dl>
      <dt class="label">${g(e).hashrate}</dt>
      <dd>${u("hashrate", r.hashrate, e)}</dd>
      <dt class="label">${e === "de" ? "Netzwerkanteil" : "Network share"}</dt>
      <dd>${u("network_share", r.network_share, e)}</dd>
      <dt class="label">${e === "de" ? "Blöcke (24h)" : "Blocks (24h)"}</dt>
      <dd>${u("blocks_24h", r.blocks_24h, e)}</dd>
      <dt class="label">${e === "de" ? "Blöcke (7d)" : "Blocks (7d)"}</dt>
      <dd>${u("blocks_7d", r.blocks_7d, e)}</dd>
    </dl>
    ${r.account ? l`<section class="account">
          <h3>${"Account"}</h3>
          <div>${u("account", r.account, e)}</div>
        </section>` : d}
  </section>
`, mt = (r, e, t, s = {}) => {
  if (r.length === 0) return v(e);
  if (t) {
    const i = r.find((n) => n.pool_id === t);
    return i ? l`${Ae(i, e)}
          ${s.charts ? j(
      i,
      s.history,
      e,
      s.timeWindow
    ) : d}` : v(e, !0);
  }
  return l`<div class="grid">${r.map((i) => Ae(i, e))}</div>
    ${s.charts ? j(
    r[0] ?? {},
    s.history,
    e,
    s.timeWindow
  ) : d}`;
}, Te = (r) => Array.isArray(r) ? r : [r], $t = (r, e, t = {}) => {
  const s = Te(r);
  return s.length === 0 ? v(e) : l`<div class="grid">
    ${s.flatMap((i) => [
    $(
      e === "de" ? "Blockhöhe" : "Block height",
      i.block_height,
      e
    ),
    $("Hashrate", i.hashrate_hs, e, "H/s"),
    $("Difficulty", i.difficulty, e),
    $(
      e === "de" ? "Mempool-Größe" : "Mempool size",
      i.mempool_size,
      e
    ),
    $(
      e === "de" ? "Transaktionen" : "Transactions",
      i.transaction_count,
      e
    ),
    l`<section class="surface">
        <h2>${e === "de" ? "Preise" : "Prices"}</h2>
        <div>${u("prices", i.prices, e)}</div>
      </section>`,
    l`<section class="surface">
        <h2>${e === "de" ? "Gebühren" : "Fees"}</h2>
        <div>${u("fees", i.fees, e)}</div>
      </section>`,
    l`<section class="surface">
        <h2>${e === "de" ? "Anpassung" : "Retarget"}</h2>
        <div>${u(
      "difficulty_adjustment",
      i.difficulty_adjustment,
      e
    )}</div>
        <div>${u("remaining_blocks", i.remaining_blocks, e)}</div>
        <div>${u("retarget_progress", i.retarget_progress, e)}</div>
        <div>${u("estimated_retarget", i.estimated_retarget, e)}</div>
      </section>`
  ])}
    ${t.charts ? j(
    s[0] ?? {},
    t.history,
    e,
    t.timeWindow
  ) : d}
  </div>`;
}, bt = (r, e, t = {}) => {
  const s = Te(r);
  return s.length === 0 ? v(e) : l`<div class="grid">
    ${s.map(
    (i) => l`<section class="surface">
        <h2>${X(i.name, e)}</h2>
        <span class="badge ${ee(i.quality ?? i.available)}">
          ${W(i.quality ?? i.available, e)}
        </span>
        <dl>
          <dt class="label">${e === "de" ? "Tarif" : "Tariff"}</dt>
          <dd>${u("tariff_type", i.tariff_type, e)}</dd>
          <dt class="label">${e === "de" ? "Preis pro kWh" : "Price per kWh"}</dt>
          <dd>${u(
      "price_per_kwh",
      i.price_per_kwh,
      e
    )}</dd>
          <dt class="label">${e === "de" ? "Währung" : "Currency"}</dt>
          <dd>${u("currency", i.currency, e)}</dd>
          <dt class="label">${e === "de" ? "Gültig von" : "Valid from"}</dt>
          <dd>${u("price_valid_from", i.price_valid_from, e)}</dd>
          <dt class="label">${e === "de" ? "Gültig bis" : "Valid to"}</dt>
          <dd>${u("price_valid_to", i.price_valid_to, e)}</dd>
          <dt class="label">${e === "de" ? "Zugewiesene Miner" : "Assigned miners"}</dt>
          <dd>${u(
      "assigned_miner_count",
      i.assigned_miner_count,
      e
    )}</dd>
        </dl>
      </section>`
  )}
    ${t.charts ? j(
    s[0] ?? {},
    t.history,
    e,
    t.timeWindow
  ) : d}
  </div>`;
}, vt = (r, e) => l`<div class="grid">
  ${$(
  "Schema",
  r.schema_version,
  e
)}
  <section class="surface">
    <div class="label">${e === "de" ? "Generiert" : "Generated"}</div>
    <div class="value">${Ue(r.generated_at, e)}</div>
  </section>
  <section class="surface">
    <div class="label">${e === "de" ? "Fähigkeiten" : "Capabilities"}</div>
    <div>${u("capabilities", r.capabilities, e)}</div>
  </section>
  <section class="surface">
    <div class="label">${e === "de" ? "Modus" : "Mode"}</div>
    <div class="value">
      ${g(e).readOnly}
    </div>
  </section>
</div>`, yt = (r, e, t, s = {}) => {
  switch (r) {
    case "miner":
      return e.capabilities.miners !== !0 ? v(t) : ft(e.miners, t, s.minerId, s);
    case "pool":
      return e.capabilities.pools !== !0 ? v(t) : mt(e.pools, t, s.poolId, s);
    case "network":
      return e.capabilities.network !== !0 ? v(t) : $t(e.network, t, s);
    case "energy":
      return e.capabilities.energy !== !0 ? v(t) : bt(e.energy, t, s);
    case "diagnostics":
      return vt(e, t);
    default:
      return pt(e, t, s);
  }
}, J = class J extends U {
  constructor() {
    super(...arguments), this.config = { type: "custom:bitcoin-mining-card" }, this.store = new it(), this.connectionGeneration = 0, this.history = {}, this.historyKey = "";
  }
  static async getConfigElement() {
    return await Promise.resolve().then(() => wt), document.createElement("bitcoin-mining-card-editor");
  }
  static getStubConfig() {
    return {
      type: "custom:bitcoin-mining-card",
      view: "overview",
      compact: !1,
      charts: !1,
      time_window: "24h"
    };
  }
  setConfig(e) {
    this.config = tt(e);
  }
  getCardSize() {
    return 3;
  }
  connectedCallback() {
    super.connectedCallback(), this.unsubscribeStore = this.store.subscribe(() => this.requestUpdate());
  }
  disconnectedCallback() {
    var e, t;
    super.disconnectedCallback(), this.connectionGeneration += 1, (e = this.unsubscribeStore) == null || e.call(this), (t = this.unsubscribeSocket) == null || t.call(this), this.unsubscribeStore = void 0, this.unsubscribeSocket = void 0, this.client = void 0;
  }
  updated(e) {
    var t;
    !e.has("hass") || !this.hass || this.connection === this.hass.connection || (this.connection = this.hass.connection, (t = this.unsubscribeSocket) == null || t.call(this), this.store.begin(), this.connect());
  }
  async connect() {
    if (!this.hass) return;
    const e = ++this.connectionGeneration, t = this.hass.connection;
    try {
      const s = new Ne(t);
      this.client = s;
      const i = await s.getSnapshot();
      if (e !== this.connectionGeneration)
        return;
      this.accept(i);
      const n = await s.subscribe((o) => this.accept(o));
      if (e !== this.connectionGeneration) {
        n();
        return;
      }
      this.unsubscribeSocket = n;
    } catch (s) {
      e === this.connectionGeneration && this.store.fail(s);
    }
  }
  accept(e) {
    this.store.replace(e), this.loadHistory(e);
  }
  async loadHistory(e) {
    const t = nt(e), s = this.config.time_window ?? "24h", i = `${s}:${Object.values(t).join("|")}`;
    if (!(!this.client || i === this.historyKey)) {
      this.historyKey = i;
      try {
        this.history = await this.client.getHistory(
          Object.values(t),
          s
        ), this.requestUpdate();
      } catch {
        this.history = {}, this.requestUpdate();
      }
    }
  }
  render() {
    var n;
    const e = lt((n = this.hass) == null ? void 0 : n.language), t = g(e), s = this.store.get(), i = this.config.view ?? "overview";
    return l`<ha-card>
      <header>
        <h2>${this.config.title ?? t.title}</h2>
        <span class="readonly">${t.readOnly}</span>
      </header>
      ${s.error ? l`<p class="error" role="alert">${t.noConnection}: ${s.error}</p>` : s.loading || !s.snapshot ? l`<p class="muted" role="status">${t.loading}</p>` : l`<div class=${this.config.compact ? "compact" : ""}>
              ${yt(i, s.snapshot, e, {
      minerId: this.config.miner_id,
      poolId: this.config.pool_id,
      compact: this.config.compact,
      charts: this.config.charts,
      timeWindow: this.config.time_window,
      history: this.history
    })}
            </div>`}
    </ha-card>`;
  }
};
J.properties = { hass: { attribute: !1 } }, J.styles = [
  ot,
  ce`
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
let G = J;
const K = "bitcoin-mining-card";
customElements.get(K) || customElements.define(K, G);
customElements.get("mining-manager-card") || customElements.define("mining-manager-card", G);
window.customCards = window.customCards ?? [];
window.customCards.push({
  type: K,
  name: "Bitcoin Home Mining Manager",
  description: "Read-only mining fleet overview / Schreibgeschützte Mining-Übersicht",
  preview: !0
});
const Et = (r) => {
  const e = document.createElement(K);
  return e.setConfig(r), e;
}, _t = (r) => {
  const e = [r.manufacturer, r.model].filter(Boolean).join(" ");
  return r.name ?? (e.length > 0 ? e : r.miner_id);
}, Y = class Y extends U {
  constructor() {
    super(...arguments), this.config = { type: "custom:bitcoin-mining-card" }, this.loadError = !1;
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
        this.snapshot = await new Ne(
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
    var s, i, n, o;
    if (!Oe.includes(e)) return;
    const t = {
      view: e
    };
    e === "miner" ? (t.miner_id = (i = (s = this.snapshot) == null ? void 0 : s.miners[0]) == null ? void 0 : i.miner_id, t.pool_id = void 0) : e === "pool" ? (t.pool_id = (o = (n = this.snapshot) == null ? void 0 : n.pools[0]) == null ? void 0 : o.pool_id, t.miner_id = void 0) : (t.miner_id = void 0, t.pool_id = void 0), this.updateConfig(t);
  }
  render() {
    var t, s;
    const e = this.config.view ?? "overview";
    return l`<div class="fields">
      <label
        >${"Title / Titel"}<input
          .value=${this.config.title ?? ""}
          @change=${(i) => this.updateConfig({
      title: i.target.value || void 0
    })}
      /></label>
      <label
        >${"View / Ansicht"}<select
          .value=${e}
          @change=${(i) => this.changeView(i.target.value)}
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
              @change=${(i) => this.updateConfig({
      miner_id: i.target.value
    })}
            >
              <option value="">${"Select a miner / Miner wählen"}</option>
              ${(((t = this.snapshot) == null ? void 0 : t.miners) ?? []).map(
      (i) => l`<option value=${i.miner_id}>
                    ${_t(i)}
                  </option>`
    )}
            </select>
          </label>` : e === "pool" ? l`<label>
              ${"Pool selection / Pool-Auswahl"}
              <select
                .value=${this.config.pool_id ?? ""}
                @change=${(i) => this.updateConfig({
      pool_id: i.target.value
    })}
              >
                <option value="">${"Select a pool / Pool wählen"}</option>
                ${(((s = this.snapshot) == null ? void 0 : s.pools) ?? []).map(
      (i) => l`<option value=${i.pool_id}>
                      ${i.name ?? i.pool_id}
                    </option>`
    )}
              </select>
            </label>` : d}
      <label class="toggle">
        <input
          type="checkbox"
          .checked=${this.config.compact ?? !1}
          @change=${(i) => this.updateConfig({
      compact: i.target.checked
    })}
        />
        ${"Compact layout / Kompakte Ansicht"}
      </label>
      <label class="toggle">
        <input
          type="checkbox"
          .checked=${this.config.charts ?? !1}
          @change=${(i) => this.updateConfig({
      charts: i.target.checked
    })}
        />
        ${"Show charts / Diagramme anzeigen"}
      </label>
      <label>
        ${"History time window / Zeitfenster"}
        <select
          .value=${this.config.time_window ?? "24h"}
          @change=${(i) => this.updateConfig({
      time_window: i.target.value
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
          </p>` : d}
    </div>`;
  }
};
Y.properties = {
  config: { attribute: !1 },
  hass: { attribute: !1 },
  snapshot: { state: !0 },
  loadError: { state: !0 }
}, Y.styles = ce`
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
let Z = Y;
customElements.get("bitcoin-mining-card-editor") || customElements.define("bitcoin-mining-card-editor", Z);
const wt = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  MiningCardEditor: Z
}, Symbol.toStringTag, { value: "Module" }));
export {
  G as MiningManagerCard,
  Et as createCardElement
};
