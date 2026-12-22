/*! Bitcoin Home Mining Manager Frontend v0.1.0 */
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const I = globalThis, ie = I.ShadowRoot && (I.ShadyCSS === void 0 || I.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, re = Symbol(), ce = /* @__PURE__ */ new WeakMap();
let we = class {
  constructor(e, t, s) {
    if (this._$cssResult$ = !0, s !== re) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (ie && e === void 0) {
      const s = t !== void 0 && t.length === 1;
      s && (e = ce.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), s && ce.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Oe = (i) => new we(typeof i == "string" ? i : i + "", void 0, re), ne = (i, ...e) => {
  const t = i.length === 1 ? i[0] : e.reduce((s, r, n) => s + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(r) + i[n + 1], i[0]);
  return new we(t, i, re);
}, Ue = (i, e) => {
  if (ie) i.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const s = document.createElement("style"), r = I.litNonce;
    r !== void 0 && s.setAttribute("nonce", r), s.textContent = t.cssText, i.appendChild(s);
  }
}, le = ie ? (i) => i : (i) => i instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const s of e.cssRules) t += s.cssText;
  return Oe(t);
})(i) : i;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Ne, defineProperty: He, getOwnPropertyDescriptor: Te, getOwnPropertyNames: Re, getOwnPropertySymbols: De, getPrototypeOf: je } = Object, y = globalThis, de = y.trustedTypes, ze = de ? de.emptyScript : "", K = y.reactiveElementPolyfillSupport, T = (i, e) => i, ee = { toAttribute(i, e) {
  switch (e) {
    case Boolean:
      i = i ? ze : null;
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
} }, ge = (i, e) => !Ne(i, e), he = { attribute: !0, type: String, converter: ee, reflect: !1, useDefault: !1, hasChanged: ge };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), y.litPropertyMetadata ?? (y.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let P = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = he) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const s = Symbol(), r = this.getPropertyDescriptor(e, s, t);
      r !== void 0 && He(this.prototype, e, r);
    }
  }
  static getPropertyDescriptor(e, t, s) {
    const { get: r, set: n } = Te(this.prototype, e) ?? { get() {
      return this[t];
    }, set(o) {
      this[t] = o;
    } };
    return { get: r, set(o) {
      const c = r == null ? void 0 : r.call(this);
      n == null || n.call(this, o), this.requestUpdate(e, c, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? he;
  }
  static _$Ei() {
    if (this.hasOwnProperty(T("elementProperties"))) return;
    const e = je(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(T("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(T("properties"))) {
      const t = this.properties, s = [...Re(t), ...De(t)];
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
      for (const r of s) t.unshift(le(r));
    } else e !== void 0 && t.push(le(e));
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
    return Ue(e, this.constructor.elementStyles), e;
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
      const o = (((n = s.converter) == null ? void 0 : n.toAttribute) !== void 0 ? s.converter : ee).toAttribute(t, s.type);
      this._$Em = e, o == null ? this.removeAttribute(r) : this.setAttribute(r, o), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var n, o;
    const s = this.constructor, r = s._$Eh.get(e);
    if (r !== void 0 && this._$Em !== r) {
      const c = s.getPropertyOptions(r), a = typeof c.converter == "function" ? { fromAttribute: c.converter } : ((n = c.converter) == null ? void 0 : n.fromAttribute) !== void 0 ? c.converter : ee;
      this._$Em = r;
      const u = a.fromAttribute(t, c.type);
      this[r] = u ?? ((o = this._$Ej) == null ? void 0 : o.get(r)) ?? u, this._$Em = null;
    }
  }
  requestUpdate(e, t, s, r = !1, n) {
    var o;
    if (e !== void 0) {
      const c = this.constructor;
      if (r === !1 && (n = this[e]), s ?? (s = c.getPropertyOptions(e)), !((s.hasChanged ?? ge)(n, t) || s.useDefault && s.reflect && n === ((o = this._$Ej) == null ? void 0 : o.get(e)) && !this.hasAttribute(c._$Eu(e, s)))) return;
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
        const { wrapped: c } = o, a = this[n];
        c !== !0 || this._$AL.has(n) || a === void 0 || this.C(n, void 0, o, a);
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
P.elementStyles = [], P.shadowRootOptions = { mode: "open" }, P[T("elementProperties")] = /* @__PURE__ */ new Map(), P[T("finalized")] = /* @__PURE__ */ new Map(), K == null || K({ ReactiveElement: P }), (y.reactiveElementVersions ?? (y.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const R = globalThis, pe = (i) => i, W = R.trustedTypes, ue = W ? W.createPolicy("lit-html", { createHTML: (i) => i }) : void 0, xe = "$lit$", _ = `lit$${Math.random().toFixed(9).slice(2)}$`, Ee = "?" + _, Le = `<${Ee}>`, S = document, D = () => S.createComment(""), j = (i) => i === null || typeof i != "object" && typeof i != "function", oe = Array.isArray, Ve = (i) => oe(i) || typeof (i == null ? void 0 : i[Symbol.iterator]) == "function", Y = `[ 	
\f\r]`, H = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, fe = /-->/g, $e = />/g, w = RegExp(`>|${Y}(?:([^\\s"'>=/]+)(${Y}*=${Y}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), be = /'/g, me = /"/g, ke = /^(?:script|style|textarea|title)$/i, Be = (i) => (e, ...t) => ({ _$litType$: i, strings: e, values: t }), l = Be(1), O = Symbol.for("lit-noChange"), h = Symbol.for("lit-nothing"), ve = /* @__PURE__ */ new WeakMap(), E = S.createTreeWalker(S, 129);
function Se(i, e) {
  if (!oe(i) || !i.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ue !== void 0 ? ue.createHTML(e) : e;
}
const Ie = (i, e) => {
  const t = i.length - 1, s = [];
  let r, n = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = H;
  for (let c = 0; c < t; c++) {
    const a = i[c];
    let u, f, d = -1, m = 0;
    for (; m < a.length && (o.lastIndex = m, f = o.exec(a), f !== null); ) m = o.lastIndex, o === H ? f[1] === "!--" ? o = fe : f[1] !== void 0 ? o = $e : f[2] !== void 0 ? (ke.test(f[2]) && (r = RegExp("</" + f[2], "g")), o = w) : f[3] !== void 0 && (o = w) : o === w ? f[0] === ">" ? (o = r ?? H, d = -1) : f[1] === void 0 ? d = -2 : (d = o.lastIndex - f[2].length, u = f[1], o = f[3] === void 0 ? w : f[3] === '"' ? me : be) : o === me || o === be ? o = w : o === fe || o === $e ? o = H : (o = w, r = void 0);
    const v = o === w && i[c + 1].startsWith("/>") ? " " : "";
    n += o === H ? a + Le : d >= 0 ? (s.push(u), a.slice(0, d) + xe + a.slice(d) + _ + v) : a + _ + (d === -2 ? c : v);
  }
  return [Se(i, n + (i[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), s];
};
class z {
  constructor({ strings: e, _$litType$: t }, s) {
    let r;
    this.parts = [];
    let n = 0, o = 0;
    const c = e.length - 1, a = this.parts, [u, f] = Ie(e, t);
    if (this.el = z.createElement(u, s), E.currentNode = this.el.content, t === 2 || t === 3) {
      const d = this.el.content.firstChild;
      d.replaceWith(...d.childNodes);
    }
    for (; (r = E.nextNode()) !== null && a.length < c; ) {
      if (r.nodeType === 1) {
        if (r.hasAttributes()) for (const d of r.getAttributeNames()) if (d.endsWith(xe)) {
          const m = f[o++], v = r.getAttribute(d).split(_), B = /([.?@])?(.*)/.exec(m);
          a.push({ type: 1, index: n, name: B[2], strings: v, ctor: B[1] === "." ? Fe : B[1] === "?" ? qe : B[1] === "@" ? Ge : G }), r.removeAttribute(d);
        } else d.startsWith(_) && (a.push({ type: 6, index: n }), r.removeAttribute(d));
        if (ke.test(r.tagName)) {
          const d = r.textContent.split(_), m = d.length - 1;
          if (m > 0) {
            r.textContent = W ? W.emptyScript : "";
            for (let v = 0; v < m; v++) r.append(d[v], D()), E.nextNode(), a.push({ type: 2, index: ++n });
            r.append(d[m], D());
          }
        }
      } else if (r.nodeType === 8) if (r.data === Ee) a.push({ type: 2, index: n });
      else {
        let d = -1;
        for (; (d = r.data.indexOf(_, d + 1)) !== -1; ) a.push({ type: 7, index: n }), d += _.length - 1;
      }
      n++;
    }
  }
  static createElement(e, t) {
    const s = S.createElement("template");
    return s.innerHTML = e, s;
  }
}
function U(i, e, t = i, s) {
  var o, c;
  if (e === O) return e;
  let r = s !== void 0 ? (o = t._$Co) == null ? void 0 : o[s] : t._$Cl;
  const n = j(e) ? void 0 : e._$litDirective$;
  return (r == null ? void 0 : r.constructor) !== n && ((c = r == null ? void 0 : r._$AO) == null || c.call(r, !1), n === void 0 ? r = void 0 : (r = new n(i), r._$AT(i, t, s)), s !== void 0 ? (t._$Co ?? (t._$Co = []))[s] = r : t._$Cl = r), r !== void 0 && (e = U(i, r._$AS(i, e.values), r, s)), e;
}
class We {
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
    const { el: { content: t }, parts: s } = this._$AD, r = ((e == null ? void 0 : e.creationScope) ?? S).importNode(t, !0);
    E.currentNode = r;
    let n = E.nextNode(), o = 0, c = 0, a = s[0];
    for (; a !== void 0; ) {
      if (o === a.index) {
        let u;
        a.type === 2 ? u = new L(n, n.nextSibling, this, e) : a.type === 1 ? u = new a.ctor(n, a.name, a.strings, this, e) : a.type === 6 && (u = new Ze(n, this, e)), this._$AV.push(u), a = s[++c];
      }
      o !== (a == null ? void 0 : a.index) && (n = E.nextNode(), o++);
    }
    return E.currentNode = S, r;
  }
  p(e) {
    let t = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(e, s, t), t += s.strings.length - 2) : s._$AI(e[t])), t++;
  }
}
class L {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, s, r) {
    this.type = 2, this._$AH = h, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = s, this.options = r, this._$Cv = (r == null ? void 0 : r.isConnected) ?? !0;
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
    e = U(this, e, t), j(e) ? e === h || e == null || e === "" ? (this._$AH !== h && this._$AR(), this._$AH = h) : e !== this._$AH && e !== O && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Ve(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== h && j(this._$AH) ? this._$AA.nextSibling.data = e : this.T(S.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var n;
    const { values: t, _$litType$: s } = e, r = typeof s == "number" ? this._$AC(e) : (s.el === void 0 && (s.el = z.createElement(Se(s.h, s.h[0]), this.options)), s);
    if (((n = this._$AH) == null ? void 0 : n._$AD) === r) this._$AH.p(t);
    else {
      const o = new We(r, this), c = o.u(this.options);
      o.p(t), this.T(c), this._$AH = o;
    }
  }
  _$AC(e) {
    let t = ve.get(e.strings);
    return t === void 0 && ve.set(e.strings, t = new z(e)), t;
  }
  k(e) {
    oe(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let s, r = 0;
    for (const n of e) r === t.length ? t.push(s = new L(this.O(D()), this.O(D()), this, this.options)) : s = t[r], s._$AI(n), r++;
    r < t.length && (this._$AR(s && s._$AB.nextSibling, r), t.length = r);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, t); e !== this._$AB; ) {
      const r = pe(e).nextSibling;
      pe(e).remove(), e = r;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class G {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, s, r, n) {
    this.type = 1, this._$AH = h, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = n, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = h;
  }
  _$AI(e, t = this, s, r) {
    const n = this.strings;
    let o = !1;
    if (n === void 0) e = U(this, e, t, 0), o = !j(e) || e !== this._$AH && e !== O, o && (this._$AH = e);
    else {
      const c = e;
      let a, u;
      for (e = n[0], a = 0; a < n.length - 1; a++) u = U(this, c[s + a], t, a), u === O && (u = this._$AH[a]), o || (o = !j(u) || u !== this._$AH[a]), u === h ? e = h : e !== h && (e += (u ?? "") + n[a + 1]), this._$AH[a] = u;
    }
    o && !r && this.j(e);
  }
  j(e) {
    e === h ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Fe extends G {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === h ? void 0 : e;
  }
}
class qe extends G {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== h);
  }
}
class Ge extends G {
  constructor(e, t, s, r, n) {
    super(e, t, s, r, n), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = U(this, e, t, 0) ?? h) === O) return;
    const s = this._$AH, r = e === h && s !== h || e.capture !== s.capture || e.once !== s.once || e.passive !== s.passive, n = e !== h && (s === h || r);
    r && this.element.removeEventListener(this.name, this, s), n && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Ze {
  constructor(e, t, s) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    U(this, e);
  }
}
const Q = R.litHtmlPolyfillSupport;
Q == null || Q(z, L), (R.litHtmlVersions ?? (R.litHtmlVersions = [])).push("3.3.3");
const Je = (i, e, t) => {
  const s = (t == null ? void 0 : t.renderBefore) ?? e;
  let r = s._$litPart$;
  if (r === void 0) {
    const n = (t == null ? void 0 : t.renderBefore) ?? null;
    s._$litPart$ = r = new L(e.insertBefore(D(), n), n, void 0, t ?? {});
  }
  return r._$AI(i), r;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const k = globalThis;
class M extends P {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Je(t, this.renderRoot, this.renderOptions);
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
    return O;
  }
}
var Ae;
M._$litElement$ = !0, M.finalized = !0, (Ae = k.litElementHydrateSupport) == null || Ae.call(k, { LitElement: M });
const X = k.litElementPolyfillSupport;
X == null || X({ LitElement: M });
(k.litElementVersions ?? (k.litElementVersions = [])).push("4.2.2");
class Ke {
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
const Ye = {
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
}, Qe = {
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
}, Xe = (i) => i != null && i.toLowerCase().startsWith("de") ? "de" : "en", C = (i) => i === "de" ? Ye : Qe, Ce = (i, e) => C(e)[i], g = (i) => typeof i == "object" && i !== null && !Array.isArray(i), _e = (i) => g(i) ? typeof i.schema_version == "number" && (typeof i.generated_at == "string" || i.generated_at === null) && g(i.capabilities) && g(i.fleet) && Array.isArray(i.miners) && Array.isArray(i.pools) && (g(i.network) || Array.isArray(i.network) && i.network.every((e) => g(e))) && (g(i.energy) || Array.isArray(i.energy) && i.energy.every((e) => g(e))) : !1, x = "bitcoin_home_mining_manager/dashboard";
class et {
  constructor(e) {
    this.connection = e;
  }
  async getSnapshot() {
    const e = await this.connection.sendMessagePromise({
      type: `${x}/get`
    });
    if (!_e(e))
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
        const r = typeof s == "object" && s !== null && "event" in s ? s.event : s;
        _e(r) && e(r);
      },
      { type: `${x}/subscribe` }
    );
  }
}
const tt = ne`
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
`, A = (i) => i === "de" ? "Unbekannt" : "Unknown", st = (i) => typeof i == "object" && i !== null && "value" in i ? i.value : i, N = (i, e, t, s = 2) => {
  const r = st(i);
  if (typeof r != "number" || !Number.isFinite(r))
    return A(e);
  const n = new Intl.NumberFormat(e, {
    maximumFractionDigits: s
  }).format(r), o = typeof i == "object" && i !== null && "unit" in i ? i.unit : t;
  return o ? `${n} ${o}` : n;
}, ae = (i, e) => {
  if (!i) return A(e);
  const t = new Date(i);
  return Number.isNaN(t.valueOf()) ? A(e) : new Intl.DateTimeFormat(e, {
    dateStyle: "short",
    timeStyle: "medium"
  }).format(t);
}, Z = (i, e) => i == null || i === "" ? A(e) : typeof i == "string" || typeof i == "number" ? String(i) : A(e), p = (i, e, t) => {
  if (e == null) return A(t);
  if (typeof e == "object" && "value" in e && ("unit" in e || "quality" in e))
    return N(e, t);
  if (typeof e == "number")
    return N(e, t, it(i));
  if (typeof e == "boolean") return e ? t === "de" ? "Ja" : "Yes" : t === "de" ? "Nein" : "No";
  if (Array.isArray(e))
    return e.length === 0 ? A(t) : e.map((s) => p("", s, t)).join(" • ");
  if (typeof e == "object") {
    const s = Object.entries(e);
    return s.length === 0 ? A(t) : s.map(([r, n]) => `${r.replaceAll("_", " ")}: ${p(r, n, t)}`).join(", ");
  }
  return Z(e, t);
}, it = (i) => {
  if (i.includes("power")) return "W";
  if (i.includes("temperature")) return "°C";
  if (i.includes("hashrate")) return "H/s";
}, V = (i, e) => {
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
}, J = (i) => i === "available" || i === "valid" || i === "online" ? "available" : i === "offline" ? "unavailable" : i === "unavailable" || i === "stale" ? i : "unknown", $ = (i, e, t, s) => {
  const r = typeof e == "object" && e !== null && "quality" in e ? e.quality : void 0;
  return l`<section class="surface metric">
    <div class="label">${i}</div>
    <div class="value">${N(e, t, s)}</div>
    ${r ? l`<span class="badge ${J(r)}">
          ${V(r, t)}
        </span>` : h}
  </section>`;
}, b = (i, e = !1) => l`<p class="muted">
    ${e ? i === "de" ? "Das gewählte Element ist nicht verfügbar." : "The selected item is unavailable." : C(i).noData}
  </p>`, rt = (i, e, t) => {
  const s = C(e), r = i.fleet;
  return l`
    <div class="grid">
      ${$(s.miners, r.total ?? r.miner_count ?? null, e)}
      ${$(s.online, r.online ?? r.online_count ?? null, e)}
      ${$(s.hashrate, r.hashrate_hs ?? r.hashrate, e, "H/s")}
      ${$(s.power, r.power_w ?? r.power, e, "W")}
      ${$(
    s.efficiency,
    r.efficiency_j_per_th ?? r.efficiency,
    e,
    "J/TH"
  )}
    </div>
    ${t.charts ? l`<section class="surface">
          <h2>${s.chartLabel} (${t.timeWindow ?? "24h"})</h2>
          <p class="muted">
            ${e === "de" ? "Verlauf nicht verfügbar: Der Snapshot enthält keine Recorder-Entity-Zulassung. Es werden keine künstlichen Verlaufssamples erzeugt." : "History unavailable: the snapshot exposes no recorder entity allow-list. No synthetic history samples are generated."}
          </p>
        </section>` : h}
  `;
}, Pe = (i, e) => Z(
  i.name ?? ([i.manufacturer, i.model].filter(Boolean).join(" ") || i.miner_id),
  e
), nt = (i, e) => {
  const t = C(e);
  return i.length === 0 ? b(e) : l`<div class="table-wrap surface">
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
      return l`<tr>
            <td>${Pe(s, e)}</td>
            <td>
              <span
                class="badge ${J(s.connection_state ?? s.status)}"
              >${V(s.connection_state ?? s.status, e)}</span>
            </td>
            <td>${N(
        ((r = s.measurements) == null ? void 0 : r.hashrate) ?? s.hashrate,
        e
      )}</td>
            <td>${N(
        ((n = s.measurements) == null ? void 0 : n.power) ?? s.power,
        e
      )}</td>
          </tr>`;
    }
  )}
      </tbody>
    </table>
  </div>`;
}, ot = (i, e, t) => {
  if (!t) return nt(i, e);
  const s = i.find((c) => c.miner_id === t);
  if (!s) return b(e, !0);
  const r = [
    ["Manufacturer / Hersteller", s.manufacturer],
    ["Model / Modell", s.model],
    ["Firmware", s.firmware_version],
    ["Connection / Verbindung", s.connection_state],
    ["Observed / Beobachtet", s.observed_at]
  ], n = Object.entries(s.measurements ?? {}), o = Object.entries(s.counters ?? {});
  return l`
    <section class="surface">
      <h2>${Pe(s, e)}</h2>
      <span class="badge ${s.available ? "available" : "unavailable"}">
        ${V(s.available ? "available" : "unavailable", e)}
      </span>
    </section>
    <div class="grid">
      ${r.filter(([, c]) => c != null).map(
    ([c, a]) => l`<section class="surface">
            <div class="label">${c}</div>
            <div class="value">
              ${typeof a == "string" && a.includes("T") ? ae(a, e) : p("", a, e)}
            </div>
          </section>`
  )}
      ${n.map(
    ([c, a]) => l`<section class="surface">
            <div class="label">${c.replaceAll("_", " ")}</div>
            <div class="value">${N(a, e)}</div>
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
}, ye = (i, e) => l`
  <section class="surface">
    <h2>${Z(i.name ?? i.pool_id, e)}</h2>
    <span class="badge ${J(i.available ? "available" : "unavailable")}">
      ${V(i.available ? "available" : "unavailable", e)}
    </span>
    <dl>
      <dt class="label">${C(e).hashrate}</dt>
      <dd>${p("hashrate", i.hashrate, e)}</dd>
      <dt class="label">${e === "de" ? "Netzwerkanteil" : "Network share"}</dt>
      <dd>${p("network_share", i.network_share, e)}</dd>
      <dt class="label">${e === "de" ? "Blöcke (24h)" : "Blocks (24h)"}</dt>
      <dd>${p("blocks_24h", i.blocks_24h, e)}</dd>
      <dt class="label">${e === "de" ? "Blöcke (7d)" : "Blocks (7d)"}</dt>
      <dd>${p("blocks_7d", i.blocks_7d, e)}</dd>
    </dl>
    ${i.account ? l`<section class="account">
          <h3>${"Account"}</h3>
          <div>${p("account", i.account, e)}</div>
        </section>` : h}
  </section>
`, at = (i, e, t) => {
  if (i.length === 0) return b(e);
  if (t) {
    const s = i.find((r) => r.pool_id === t);
    return s ? ye(s, e) : b(e, !0);
  }
  return l`<div class="grid">${i.map((s) => ye(s, e))}</div>`;
}, Me = (i) => Array.isArray(i) ? i : [i], ct = (i, e) => {
  const t = Me(i);
  return t.length === 0 ? b(e) : l`<div class="grid">
    ${t.flatMap((s) => [
    $(
      e === "de" ? "Blockhöhe" : "Block height",
      s.block_height,
      e
    ),
    $("Hashrate", s.hashrate_hs, e, "H/s"),
    $("Difficulty", s.difficulty, e),
    $(
      e === "de" ? "Mempool-Größe" : "Mempool size",
      s.mempool_size,
      e
    ),
    $(
      e === "de" ? "Transaktionen" : "Transactions",
      s.transaction_count,
      e
    ),
    l`<section class="surface">
        <h2>${e === "de" ? "Preise" : "Prices"}</h2>
        <div>${p("prices", s.prices, e)}</div>
      </section>`,
    l`<section class="surface">
        <h2>${e === "de" ? "Gebühren" : "Fees"}</h2>
        <div>${p("fees", s.fees, e)}</div>
      </section>`,
    l`<section class="surface">
        <h2>${e === "de" ? "Anpassung" : "Retarget"}</h2>
        <div>${p(
      "difficulty_adjustment",
      s.difficulty_adjustment,
      e
    )}</div>
        <div>${p("remaining_blocks", s.remaining_blocks, e)}</div>
        <div>${p("retarget_progress", s.retarget_progress, e)}</div>
        <div>${p("estimated_retarget", s.estimated_retarget, e)}</div>
      </section>`
  ])}
  </div>`;
}, lt = (i, e) => {
  const t = Me(i);
  return t.length === 0 ? b(e) : l`<div class="grid">
    ${t.map(
    (s) => l`<section class="surface">
        <h2>${Z(s.name, e)}</h2>
        <span class="badge ${J(s.quality ?? s.available)}">
          ${V(s.quality ?? s.available, e)}
        </span>
        <dl>
          <dt class="label">${e === "de" ? "Tarif" : "Tariff"}</dt>
          <dd>${p("tariff_type", s.tariff_type, e)}</dd>
          <dt class="label">${e === "de" ? "Preis pro kWh" : "Price per kWh"}</dt>
          <dd>${p(
      "price_per_kwh",
      s.price_per_kwh,
      e
    )}</dd>
          <dt class="label">${e === "de" ? "Währung" : "Currency"}</dt>
          <dd>${p("currency", s.currency, e)}</dd>
          <dt class="label">${e === "de" ? "Gültig von" : "Valid from"}</dt>
          <dd>${p("price_valid_from", s.price_valid_from, e)}</dd>
          <dt class="label">${e === "de" ? "Gültig bis" : "Valid to"}</dt>
          <dd>${p("price_valid_to", s.price_valid_to, e)}</dd>
          <dt class="label">${e === "de" ? "Zugewiesene Miner" : "Assigned miners"}</dt>
          <dd>${p(
      "assigned_miner_count",
      s.assigned_miner_count,
      e
    )}</dd>
        </dl>
      </section>`
  )}
  </div>`;
}, dt = (i, e) => l`<div class="grid">
  ${$(
  "Schema",
  i.schema_version,
  e
)}
  <section class="surface">
    <div class="label">${e === "de" ? "Generiert" : "Generated"}</div>
    <div class="value">${ae(i.generated_at, e)}</div>
  </section>
  <section class="surface">
    <div class="label">${e === "de" ? "Fähigkeiten" : "Capabilities"}</div>
    <div>${p("capabilities", i.capabilities, e)}</div>
  </section>
  <section class="surface">
    <div class="label">${e === "de" ? "Modus" : "Mode"}</div>
    <div class="value">
      ${C(e).readOnly}
    </div>
  </section>
</div>`, ht = (i, e, t, s = {}) => {
  switch (i) {
    case "miner":
      return e.capabilities.miners !== !0 ? b(t) : ot(e.miners, t, s.minerId);
    case "pool":
      return e.capabilities.pools !== !0 ? b(t) : at(e.pools, t, s.poolId);
    case "network":
      return e.capabilities.network !== !0 ? b(t) : ct(e.network, t);
    case "energy":
      return e.capabilities.energy !== !0 ? b(t) : lt(e.energy, t);
    case "diagnostics":
      return dt(e, t);
    default:
      return rt(e, t, s);
  }
}, pt = (i, e) => ae(i.generated_at, e), ut = [
  "overview",
  "miner",
  "pool",
  "network",
  "energy",
  "diagnostics"
], F = class F extends M {
  constructor() {
    super(...arguments), this.section = "overview", this.language = "en";
  }
  render() {
    return l`<nav aria-label=${this.language === "de" ? "Bereiche" : "Sections"}>
      ${ut.map(
      (e) => l`<button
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
            ${Ce(e, this.language)}
          </button>`
    )}
    </nav>`;
  }
};
F.properties = {
  section: { type: String },
  language: { type: String }
}, F.styles = ne`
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
let te = F;
customElements.get("mining-sidebar") || customElements.define("mining-sidebar", te);
const q = class q extends M {
  constructor() {
    super(...arguments), this.section = "overview", this.store = new Ke();
  }
  connectedCallback() {
    super.connectedCallback(), this.unsubscribeStore = this.store.subscribe(() => this.requestUpdate());
  }
  disconnectedCallback() {
    var e, t;
    super.disconnectedCallback(), (e = this.unsubscribeStore) == null || e.call(this), (t = this.unsubscribeSocket) == null || t.call(this), this.unsubscribeStore = void 0, this.unsubscribeSocket = void 0;
  }
  updated(e) {
    e.has("hass") && this.hass && this.connect();
  }
  async connect() {
    var e;
    if (!(!this.hass || this.hass.connection === this.currentConnection)) {
      this.currentConnection = this.hass.connection, (e = this.unsubscribeSocket) == null || e.call(this), this.store.begin();
      try {
        const t = new et(this.hass.connection), s = await t.getSnapshot();
        this.accept(s), this.unsubscribeSocket = await t.subscribe((r) => this.accept(r));
      } catch (t) {
        this.store.fail(t);
      }
    }
  }
  accept(e) {
    this.store.replace(e);
  }
  render() {
    var r;
    const e = Xe((r = this.hass) == null ? void 0 : r.language), t = C(e), s = this.store.get();
    return l`<div class="shell">
      <aside>
        <mining-sidebar
          .section=${this.section}
          .language=${e}
          @section-change=${(n) => this.section = n.detail}
        ></mining-sidebar>
      </aside>
      <main>
        <header>
          <div>
            <h1>${t.title}</h1>
            ${s.snapshot ? l`<p class="muted">
                  ${t.updated}: ${pt(s.snapshot, e)}
                </p>` : h}
          </div>
          <span class="readonly">${t.readOnly}</span>
        </header>
        <h2>${Ce(this.section, e)}</h2>
        ${this.content(s.loading, s.error, s.snapshot, e, t)}
      </main>
    </div>`;
  }
  content(e, t, s, r, n) {
    return t ? l`<p class="error" role="alert">${n.noConnection}: ${t}</p>` : e || !s ? l`<p class="muted" role="status">${n.loading}</p>` : ht(this.section, s, r);
  }
};
q.properties = {
  hass: { attribute: !1 },
  section: { state: !0 }
}, q.styles = [
  tt,
  ne`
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
      .readonly {
        border: 1px solid var(--divider-color);
        border-radius: 999px;
        color: var(--secondary-text-color);
        font-size: 0.75rem;
        padding: 4px 10px;
      }
      @media (max-width: 700px) {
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
let se = q;
customElements.get("mining-dashboard") || customElements.define("mining-dashboard", se);
export {
  se as MiningDashboard
};
