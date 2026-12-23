/*! Bitcoin Home Mining Manager Frontend v0.4.0 */
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const G = globalThis, de = G.ShadowRoot && (G.ShadyCSS === void 0 || G.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, ue = Symbol(), me = /* @__PURE__ */ new WeakMap();
let Pe = class {
  constructor(e, t, s) {
    if (this._$cssResult$ = !0, s !== ue) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (de && e === void 0) {
      const s = t !== void 0 && t.length === 1;
      s && (e = me.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), s && me.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Ve = (i) => new Pe(typeof i == "string" ? i : i + "", void 0, ue), ie = (i, ...e) => {
  const t = i.length === 1 ? i[0] : e.reduce((s, r, n) => s + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(r) + i[n + 1], i[0]);
  return new Pe(t, i, ue);
}, We = (i, e) => {
  if (de) i.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const s = document.createElement("style"), r = G.litNonce;
    r !== void 0 && s.setAttribute("nonce", r), s.textContent = t.cssText, i.appendChild(s);
  }
}, $e = de ? (i) => i : (i) => i instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const s of e.cssRules) t += s.cssText;
  return Ve(t);
})(i) : i;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Be, defineProperty: Fe, getOwnPropertyDescriptor: qe, getOwnPropertyNames: Ge, getOwnPropertySymbols: Ke, getPrototypeOf: Ze } = Object, A = globalThis, ve = A.trustedTypes, Je = ve ? ve.emptyScript : "", ne = A.reactiveElementPolyfillSupport, I = (i, e) => i, le = { toAttribute(i, e) {
  switch (e) {
    case Boolean:
      i = i ? Je : null;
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
} }, He = (i, e) => !Be(i, e), be = { attribute: !0, type: String, converter: le, reflect: !1, useDefault: !1, hasChanged: He };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), A.litPropertyMetadata ?? (A.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let N = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = be) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const s = Symbol(), r = this.getPropertyDescriptor(e, s, t);
      r !== void 0 && Fe(this.prototype, e, r);
    }
  }
  static getPropertyDescriptor(e, t, s) {
    const { get: r, set: n } = qe(this.prototype, e) ?? { get() {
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
    return this.elementProperties.get(e) ?? be;
  }
  static _$Ei() {
    if (this.hasOwnProperty(I("elementProperties"))) return;
    const e = Ze(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(I("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(I("properties"))) {
      const t = this.properties, s = [...Ge(t), ...Ke(t)];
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
      for (const r of s) t.unshift($e(r));
    } else e !== void 0 && t.push($e(e));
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
    return We(e, this.constructor.elementStyles), e;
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
      const o = (((n = s.converter) == null ? void 0 : n.toAttribute) !== void 0 ? s.converter : le).toAttribute(t, s.type);
      this._$Em = e, o == null ? this.removeAttribute(r) : this.setAttribute(r, o), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var n, o;
    const s = this.constructor, r = s._$Eh.get(e);
    if (r !== void 0 && this._$Em !== r) {
      const a = s.getPropertyOptions(r), c = typeof a.converter == "function" ? { fromAttribute: a.converter } : ((n = a.converter) == null ? void 0 : n.fromAttribute) !== void 0 ? a.converter : le;
      this._$Em = r;
      const d = c.fromAttribute(t, a.type);
      this[r] = d ?? ((o = this._$Ej) == null ? void 0 : o.get(r)) ?? d, this._$Em = null;
    }
  }
  requestUpdate(e, t, s, r = !1, n) {
    var o;
    if (e !== void 0) {
      const a = this.constructor;
      if (r === !1 && (n = this[e]), s ?? (s = a.getPropertyOptions(e)), !((s.hasChanged ?? He)(n, t) || s.useDefault && s.reflect && n === ((o = this._$Ej) == null ? void 0 : o.get(e)) && !this.hasAttribute(a._$Eu(e, s)))) return;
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
        const { wrapped: a } = o, c = this[n];
        a !== !0 || this._$AL.has(n) || c === void 0 || this.C(n, void 0, o, c);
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
N.elementStyles = [], N.shadowRootOptions = { mode: "open" }, N[I("elementProperties")] = /* @__PURE__ */ new Map(), N[I("finalized")] = /* @__PURE__ */ new Map(), ne == null || ne({ ReactiveElement: N }), (A.reactiveElementVersions ?? (A.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const L = globalThis, ye = (i) => i, K = L.trustedTypes, _e = K ? K.createPolicy("lit-html", { createHTML: (i) => i }) : void 0, Oe = "$lit$", g = `lit$${Math.random().toFixed(9).slice(2)}$`, Ne = "?" + g, Qe = `<${Ne}>`, O = document, V = () => O.createComment(""), W = (i) => i === null || typeof i != "object" && typeof i != "function", pe = Array.isArray, Ye = (i) => pe(i) || typeof (i == null ? void 0 : i[Symbol.iterator]) == "function", oe = `[ 	
\f\r]`, R = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, we = /-->/g, ge = />/g, S = RegExp(`>|${oe}(?:([^\\s"'>=/]+)(${oe}*=${oe}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Ae = /'/g, Ee = /"/g, Te = /^(?:script|style|textarea|title)$/i, Xe = (i) => (e, ...t) => ({ _$litType$: i, strings: e, values: t }), l = Xe(1), z = Symbol.for("lit-noChange"), p = Symbol.for("lit-nothing"), ke = /* @__PURE__ */ new WeakMap(), C = O.createTreeWalker(O, 129);
function Ue(i, e) {
  if (!pe(i) || !i.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return _e !== void 0 ? _e.createHTML(e) : e;
}
const et = (i, e) => {
  const t = i.length - 1, s = [];
  let r, n = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = R;
  for (let a = 0; a < t; a++) {
    const c = i[a];
    let d, u, h = -1, f = 0;
    for (; f < c.length && (o.lastIndex = f, u = o.exec(c), u !== null); ) f = o.lastIndex, o === R ? u[1] === "!--" ? o = we : u[1] !== void 0 ? o = ge : u[2] !== void 0 ? (Te.test(u[2]) && (r = RegExp("</" + u[2], "g")), o = S) : u[3] !== void 0 && (o = S) : o === S ? u[0] === ">" ? (o = r ?? R, h = -1) : u[1] === void 0 ? h = -2 : (h = o.lastIndex - u[2].length, d = u[1], o = u[3] === void 0 ? S : u[3] === '"' ? Ee : Ae) : o === Ee || o === Ae ? o = S : o === we || o === ge ? o = R : (o = S, r = void 0);
    const v = o === S && i[a + 1].startsWith("/>") ? " " : "";
    n += o === R ? c + Qe : h >= 0 ? (s.push(d), c.slice(0, h) + Oe + c.slice(h) + g + v) : c + g + (h === -2 ? a : v);
  }
  return [Ue(i, n + (i[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), s];
};
class B {
  constructor({ strings: e, _$litType$: t }, s) {
    let r;
    this.parts = [];
    let n = 0, o = 0;
    const a = e.length - 1, c = this.parts, [d, u] = et(e, t);
    if (this.el = B.createElement(d, s), C.currentNode = this.el.content, t === 2 || t === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (r = C.nextNode()) !== null && c.length < a; ) {
      if (r.nodeType === 1) {
        if (r.hasAttributes()) for (const h of r.getAttributeNames()) if (h.endsWith(Oe)) {
          const f = u[o++], v = r.getAttribute(h).split(g), k = /([.?@])?(.*)/.exec(f);
          c.push({ type: 1, index: n, name: k[2], strings: v, ctor: k[1] === "." ? it : k[1] === "?" ? st : k[1] === "@" ? rt : se }), r.removeAttribute(h);
        } else h.startsWith(g) && (c.push({ type: 6, index: n }), r.removeAttribute(h));
        if (Te.test(r.tagName)) {
          const h = r.textContent.split(g), f = h.length - 1;
          if (f > 0) {
            r.textContent = K ? K.emptyScript : "";
            for (let v = 0; v < f; v++) r.append(h[v], V()), C.nextNode(), c.push({ type: 2, index: ++n });
            r.append(h[f], V());
          }
        }
      } else if (r.nodeType === 8) if (r.data === Ne) c.push({ type: 2, index: n });
      else {
        let h = -1;
        for (; (h = r.data.indexOf(g, h + 1)) !== -1; ) c.push({ type: 7, index: n }), h += g.length - 1;
      }
      n++;
    }
  }
  static createElement(e, t) {
    const s = O.createElement("template");
    return s.innerHTML = e, s;
  }
}
function D(i, e, t = i, s) {
  var o, a;
  if (e === z) return e;
  let r = s !== void 0 ? (o = t._$Co) == null ? void 0 : o[s] : t._$Cl;
  const n = W(e) ? void 0 : e._$litDirective$;
  return (r == null ? void 0 : r.constructor) !== n && ((a = r == null ? void 0 : r._$AO) == null || a.call(r, !1), n === void 0 ? r = void 0 : (r = new n(i), r._$AT(i, t, s)), s !== void 0 ? (t._$Co ?? (t._$Co = []))[s] = r : t._$Cl = r), r !== void 0 && (e = D(i, r._$AS(i, e.values), r, s)), e;
}
class tt {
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
    const { el: { content: t }, parts: s } = this._$AD, r = ((e == null ? void 0 : e.creationScope) ?? O).importNode(t, !0);
    C.currentNode = r;
    let n = C.nextNode(), o = 0, a = 0, c = s[0];
    for (; c !== void 0; ) {
      if (o === c.index) {
        let d;
        c.type === 2 ? d = new F(n, n.nextSibling, this, e) : c.type === 1 ? d = new c.ctor(n, c.name, c.strings, this, e) : c.type === 6 && (d = new nt(n, this, e)), this._$AV.push(d), c = s[++a];
      }
      o !== (c == null ? void 0 : c.index) && (n = C.nextNode(), o++);
    }
    return C.currentNode = O, r;
  }
  p(e) {
    let t = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(e, s, t), t += s.strings.length - 2) : s._$AI(e[t])), t++;
  }
}
class F {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, s, r) {
    this.type = 2, this._$AH = p, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = s, this.options = r, this._$Cv = (r == null ? void 0 : r.isConnected) ?? !0;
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
    e = D(this, e, t), W(e) ? e === p || e == null || e === "" ? (this._$AH !== p && this._$AR(), this._$AH = p) : e !== this._$AH && e !== z && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Ye(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== p && W(this._$AH) ? this._$AA.nextSibling.data = e : this.T(O.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var n;
    const { values: t, _$litType$: s } = e, r = typeof s == "number" ? this._$AC(e) : (s.el === void 0 && (s.el = B.createElement(Ue(s.h, s.h[0]), this.options)), s);
    if (((n = this._$AH) == null ? void 0 : n._$AD) === r) this._$AH.p(t);
    else {
      const o = new tt(r, this), a = o.u(this.options);
      o.p(t), this.T(a), this._$AH = o;
    }
  }
  _$AC(e) {
    let t = ke.get(e.strings);
    return t === void 0 && ke.set(e.strings, t = new B(e)), t;
  }
  k(e) {
    pe(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let s, r = 0;
    for (const n of e) r === t.length ? t.push(s = new F(this.O(V()), this.O(V()), this, this.options)) : s = t[r], s._$AI(n), r++;
    r < t.length && (this._$AR(s && s._$AB.nextSibling, r), t.length = r);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, t); e !== this._$AB; ) {
      const r = ye(e).nextSibling;
      ye(e).remove(), e = r;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class se {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, s, r, n) {
    this.type = 1, this._$AH = p, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = n, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = p;
  }
  _$AI(e, t = this, s, r) {
    const n = this.strings;
    let o = !1;
    if (n === void 0) e = D(this, e, t, 0), o = !W(e) || e !== this._$AH && e !== z, o && (this._$AH = e);
    else {
      const a = e;
      let c, d;
      for (e = n[0], c = 0; c < n.length - 1; c++) d = D(this, a[s + c], t, c), d === z && (d = this._$AH[c]), o || (o = !W(d) || d !== this._$AH[c]), d === p ? e = p : e !== p && (e += (d ?? "") + n[c + 1]), this._$AH[c] = d;
    }
    o && !r && this.j(e);
  }
  j(e) {
    e === p ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class it extends se {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === p ? void 0 : e;
  }
}
class st extends se {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== p);
  }
}
class rt extends se {
  constructor(e, t, s, r, n) {
    super(e, t, s, r, n), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = D(this, e, t, 0) ?? p) === z) return;
    const s = this._$AH, r = e === p && s !== p || e.capture !== s.capture || e.once !== s.once || e.passive !== s.passive, n = e !== p && (s === p || r);
    r && this.element.removeEventListener(this.name, this, s), n && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class nt {
  constructor(e, t, s) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    D(this, e);
  }
}
const ae = L.litHtmlPolyfillSupport;
ae == null || ae(B, F), (L.litHtmlVersions ?? (L.litHtmlVersions = [])).push("3.3.3");
const ot = (i, e, t) => {
  const s = (t == null ? void 0 : t.renderBefore) ?? e;
  let r = s._$litPart$;
  if (r === void 0) {
    const n = (t == null ? void 0 : t.renderBefore) ?? null;
    s._$litPart$ = r = new F(e.insertBefore(V(), n), n, void 0, t ?? {});
  }
  return r._$AI(i), r;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const M = globalThis;
class P extends N {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = ot(t, this.renderRoot, this.renderOptions);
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
    return z;
  }
}
var Me;
P._$litElement$ = !0, P.finalized = !0, (Me = M.litElementHydrateSupport) == null || Me.call(M, { LitElement: P });
const ce = M.litElementPolyfillSupport;
ce == null || ce({ LitElement: P });
(M.litElementVersions ?? (M.litElementVersions = [])).push("4.2.2");
const ze = [
  "overview",
  "miner",
  "pool",
  "network",
  "energy"
], at = (i) => {
  var s, r;
  if (typeof i != "object" || i === null || !("type" in i) || ![
    "custom:bitcoin-mining-card",
    "custom:mining-manager-card"
  ].includes(i.type))
    throw new Error("Invalid mining manager card config");
  const e = i;
  if (!ze.includes(e.view ?? "overview"))
    throw new Error("Invalid mining manager card view");
  const t = e.view ?? "overview";
  if (t === "miner" && !((s = e.miner_id) != null && s.trim()))
    throw new Error("miner_id is required for the miner view");
  if (t === "pool" && !((r = e.pool_id) != null && r.trim()))
    throw new Error("pool_id is required for the pool view");
  if (e.time_window !== void 0 && !["1h", "4h", "6h", "24h", "7d", "all"].includes(e.time_window))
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
class ct {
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
const lt = ie`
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
  .history-grid {
    display: grid;
    gap: 16px;
    grid-column: 1 / -1;
    grid-template-columns: repeat(auto-fit, minmax(min(420px, 100%), 1fr));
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
    display: grid;
    font: inherit;
    gap: 8px;
    text-align: left;
  }
  .miner-select {
    background: transparent;
    border: 0;
    color: inherit;
    cursor: pointer;
    padding: 0;
    text-align: inherit;
  }
  .miner-card:hover,
  .miner-card:focus-within {
    border-color: var(--primary-color);
    outline: 2px solid color-mix(in srgb, var(--primary-color) 30%, transparent);
  }
`, ht = {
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
}, dt = {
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
}, ut = (i) => i != null && i.toLowerCase().startsWith("de") ? "de" : "en", E = (i) => i === "de" ? ht : dt, w = (i) => typeof i == "object" && i !== null && !Array.isArray(i), Se = (i) => w(i) ? i.schema_version === 1 && (typeof i.generated_at == "string" || i.generated_at === null) && w(i.capabilities) && w(i.fleet) && Array.isArray(i.miners) && Array.isArray(i.pools) && (i.alerts === void 0 || Array.isArray(i.alerts) && i.alerts.every(
  (e) => w(e) && typeof e.code == "string" && typeof e.section == "string" && typeof e.severity == "string" && typeof e.message == "string"
)) && (w(i.network) || Array.isArray(i.network) && i.network.every((e) => w(e))) && (w(i.energy) || Array.isArray(i.energy) && i.energy.every((e) => w(e))) : !1, pt = (i) => {
  const e = i.last_updated ?? i.lu ?? i.last_changed ?? i.lc;
  if (typeof e == "number" && Number.isFinite(e))
    return e * 1e3;
  if (typeof e == "string") {
    const t = Date.parse(e);
    return Number.isFinite(t) ? t : null;
  }
  return null;
}, ft = (i) => {
  const e = {};
  for (const [t, s] of Object.entries(i)) {
    const r = s.map((n) => {
      const o = pt(n), a = n.state ?? n.s, c = typeof a == "number" ? a : Number(a);
      return {
        timestamp: o ?? 0,
        value: Number.isFinite(c) ? c : null
      };
    }).filter((n) => n.timestamp > 0).sort((n, o) => n.timestamp - o.timestamp);
    e[t] = mt(r);
  }
  return e;
}, mt = (i, e = 500) => {
  if (i.length <= e) return i;
  const t = Math.max(1, Math.floor(e / 5)), s = Math.ceil(i.length / t), r = [];
  for (let n = 0; n < i.length; n += s) {
    const o = i.slice(n, n + s), a = o.filter(
      (u) => u.value !== null
    ), c = o.find((u) => u.value === null), d = /* @__PURE__ */ new Map();
    for (const u of [
      o[0],
      o.at(-1),
      c,
      a.reduce(
        (h, f) => !h || f.value < h.value ? f : h,
        void 0
      ),
      a.reduce(
        (h, f) => !h || f.value > h.value ? f : h,
        void 0
      )
    ])
      u && d.set(u.timestamp, u);
    r.push(...d.values());
  }
  return r.sort((n, o) => n.timestamp - o.timestamp);
}, x = "bitcoin_home_mining_manager/dashboard";
class De {
  constructor(e) {
    this.connection = e;
  }
  async getSnapshot() {
    const e = await this.connection.sendMessagePromise({
      type: `${x}/get`
    });
    if (!Se(e))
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
        Se(r) && e(r);
      },
      { type: `${x}/subscribe` }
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
      const c = await this.connection.sendMessagePromise({
        type: "history/history_during_period",
        start_time: r,
        entity_ids: n.slice(a, a + 12),
        minimal_response: !1,
        no_attributes: !0,
        significant_changes_only: !0
      });
      Object.assign(o, ft(c));
    }
    return o;
  }
}
const _ = (i) => i === "de" ? "Unbekannt" : "Unknown", $t = (i) => typeof i == "object" && i !== null && "value" in i ? i.value : i, H = (i, e, t, s = 2) => {
  const r = $t(i);
  if (typeof r != "number" || !Number.isFinite(r))
    return _(e);
  const n = typeof i == "object" && i !== null && "unit" in i ? i.unit : t, o = n === "H/s" ? yt(r) : { value: r, unit: n }, a = new Intl.NumberFormat(e, {
    maximumFractionDigits: s
  }).format(o.value);
  return o.unit ? `${a} ${o.unit}` : a;
}, xe = (i, e) => {
  var s;
  if (!e) return;
  const t = (s = i == null ? void 0 : i.states[e]) == null ? void 0 : s.attributes.unit_of_measurement;
  return typeof t == "string" ? t : void 0;
}, vt = (i, e, t, s, r = 2, n = !0) => {
  const o = e ? i == null ? void 0 : i.states[e] : void 0;
  if (!n)
    return H(
      t,
      s,
      xe(i, e),
      r
    );
  if (o) {
    if (i != null && i.formatEntityState)
      try {
        return i.formatEntityState(o);
      } catch {
      }
    if (o.state === "unknown" || o.state === "unavailable")
      return _(s);
    const a = Number(o.state);
    if (Number.isFinite(a)) {
      const c = o.attributes.display_precision;
      return H(
        a,
        s,
        xe(i, e),
        typeof c == "number" ? c : r
      );
    }
  }
  return H(t, s, void 0, r);
}, je = (i, e) => {
  if (!i) return _(e);
  const t = new Date(i);
  return Number.isNaN(t.valueOf()) ? _(e) : new Intl.DateTimeFormat(e, {
    dateStyle: "short",
    timeStyle: "medium"
  }).format(t);
}, U = (i, e) => i == null || i === "" ? _(e) : typeof i == "string" || typeof i == "number" ? String(i) : _(e), m = (i, e, t) => {
  if (e == null) return _(t);
  if (typeof e == "object" && "value" in e && ("unit" in e || "quality" in e))
    return H(e, t);
  if (typeof e == "number")
    return H(e, t, bt(i));
  if (typeof e == "boolean") return e ? t === "de" ? "Ja" : "Yes" : t === "de" ? "Nein" : "No";
  if (Array.isArray(e))
    return e.length === 0 ? _(t) : e.map((s) => m("", s, t)).join(" • ");
  if (typeof e == "object") {
    const s = Object.entries(e);
    return s.length === 0 ? _(t) : s.map(([r, n]) => `${r.replaceAll("_", " ")}: ${m(r, n, t)}`).join(", ");
  }
  return U(e, t);
}, bt = (i) => {
  if (i.includes("power")) return "W";
  if (i.includes("temperature")) return "°C";
  if (i.includes("hashrate")) return "H/s";
}, yt = (i) => {
  const e = ["H/s", "kH/s", "MH/s", "GH/s", "TH/s", "PH/s", "EH/s"], t = Math.min(
    Math.floor(Math.log10(Math.abs(i) || 1) / 3),
    e.length - 1
  ), s = Math.max(0, t);
  return { value: i / 1e3 ** s, unit: e[s] ?? "H/s" };
}, j = (i, e) => {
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
}, q = (i) => i === "available" || i === "valid" || i === "online" ? "available" : i === "offline" ? "unavailable" : i === "unavailable" || i === "stale" ? i : "unknown", X = class X extends P {
  constructor() {
    super(...arguments), this.entityIds = [], this.hours = 24, this.title = "", this.generation = 0;
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.generation += 1;
  }
  updated(e) {
    e.has("entityIds") || e.has("hours") || e.has("title") ? this.configure() : e.has("hass") && this.card && (this.card.hass = this.hass);
  }
  render() {
    return l`<div class="container"></div>`;
  }
  async configure() {
    var r, n, o;
    if (this.entityIds.length === 0 || !this.hass) return;
    const e = ++this.generation, t = (r = this.shadowRoot) == null ? void 0 : r.querySelector(".container");
    if (!t) return;
    let s;
    try {
      const a = await ((n = window.loadCardHelpers) == null ? void 0 : n.call(window));
      s = a == null ? void 0 : a.createCardElement({
        type: "history-graph",
        entities: this.entityIds,
        hours_to_show: this.hours,
        title: this.title
      });
    } catch {
    }
    s ?? (s = document.createElement("hui-history-graph-card")), (o = s.setConfig) == null || o.call(s, {
      type: "history-graph",
      entities: this.entityIds,
      hours_to_show: this.hours,
      title: this.title
    }), !(e !== this.generation || !this.isConnected) && (s.hass = this.hass, t.replaceChildren(s), this.card = s);
  }
};
X.properties = {
  entityIds: { attribute: !1 },
  hass: { attribute: !1 },
  hours: { type: Number },
  title: { type: String }
}, X.styles = ie`
    :host {
      display: block;
      min-width: 0;
    }
    .container {
      min-width: 0;
    }
  `;
let he = X;
customElements.get("history-graph") || customElements.define("history-graph", he);
const Re = (i) => ({
  "1h": 1,
  "4h": 4,
  "6h": 6,
  "24h": 24,
  "7d": 168,
  all: 8760
})[i], Ie = (i, e, t, s) => {
  const r = (i == null ? void 0 : i.history_entities) ?? {}, n = [
    {
      title: "Hashrate",
      keys: [
        "hashrate",
        "hashrate_1m",
        "hashrate_10m",
        "hashrate_1h",
        "hashrate_1d"
      ]
    },
    {
      title: e === "de" ? "Temperatur und Hardware" : "Temperature and hardware",
      keys: [
        "chip_temperature",
        "vr_temperature",
        "power",
        "fan_speed",
        "fan_speed_percent",
        "fan_rpm",
        "fan_speed_2_percent",
        "fan_rpm_2",
        "frequency",
        "voltage",
        "current",
        "core_voltage",
        "core_voltage_actual"
      ]
    }
  ].map((o) => ({
    ...o,
    entityIds: o.keys.flatMap(
      (a) => r[a] ? [r[a]] : []
    )
  })).filter((o) => o.entityIds.length > 0);
  return n.length === 0 ? l`<section class="surface history">
      <h2>${E(e).chartLabel} (${t})</h2>
      <p class="muted">
        ${e === "de" ? "Verlauf nicht verfügbar: Keine Recorder-Daten für freigegebene Entitäten." : "History unavailable: no recorder data for allow-listed entities."}
      </p>
    </section>` : l`<div class="history-grid">
    ${n.map(
    (o) => l`<history-graph
        .entityIds=${o.entityIds}
        .hours=${Re(t)}
        .title=${o.title}
        .hass=${s}
      ></history-graph>`
  )}
  </div>`;
}, b = (i, e, t, s, r, n) => {
  const o = typeof e == "object" && e !== null && "quality" in e ? e.quality : void 0;
  return l`<section class="surface metric">
    <div class="label">${i}</div>
    <div class="value">
      ${$(
    e,
    t,
    s,
    r,
    n
  )}
    </div>
    ${o ? l`<span class="badge ${q(o)}">
          ${j(o, t)}
        </span>` : p}
  </section>`;
}, $ = (i, e, t, s, r) => s ? l`<button
    type="button"
    class="entity-value"
    @click=${(n) => _t(n, s)}
  >
    ${vt(r, s, i, e)}
  </button>` : H(i, e, t), _t = (i, e) => {
  i.stopPropagation(), i.currentTarget.dispatchEvent(
    new CustomEvent("hass-more-info", {
      detail: { entityId: e },
      bubbles: !0,
      composed: !0
    })
  );
}, y = (i, e = !1) => l`<p class="muted">
    ${e ? i === "de" ? "Das gewählte Element ist nicht verfügbar." : "The selected item is unavailable." : E(i).noData}
  </p>`, Z = (i, e, t, s) => {
  const r = i.history_entities && typeof i.history_entities == "object" && !Array.isArray(i.history_entities) ? i.history_entities : {}, n = Object.entries(r).filter(
    (o) => typeof o[1] == "string"
  );
  return n.length === 0 ? l`<section class="surface history">
      <h2>${E(e).chartLabel} (${t ?? "24h"})</h2>
      <p class="muted">
        ${e === "de" ? "Verlauf nicht verfügbar: Keine Recorder-Daten für freigegebene Entitäten." : "History unavailable: no recorder data for allow-listed entities."}
      </p>
    </section>` : l`<div class="history-grid">
    ${n.map(
    ([o, a]) => l`<history-graph
        .entityIds=${[a]}
        .hours=${Re(t ?? "24h")}
        .title=${o.replaceAll("_", " ")}
        .hass=${s}
      ></history-graph>`
  )}
  </div>`;
}, wt = (i, e, t) => {
  var o;
  const s = E(e), r = i.fleet, n = i.miners.find((a) => a.miner_id === t.minerId) ?? i.miners[0];
  return l`
    <div class="grid">
      ${b(s.miners, r.total ?? r.miner_count ?? null, e)}
      ${b(s.online, r.online ?? r.online_count ?? null, e)}
      ${b(s.hashrate, r.hashrate_hs ?? r.hashrate, e, "H/s")}
      ${b(s.power, r.power_w ?? r.power, e, "W")}
      ${b(
    s.efficiency,
    r.efficiency_j_per_th ?? r.efficiency,
    e,
    "J/TH"
  )}
    </div>
    ${(o = i.alerts) != null && o.length ? l`<section class="surface">
          <h2>${e === "de" ? "Aktuelle Hinweise" : "Current warnings"}</h2>
          <ul>
            ${i.alerts.map(
    (a) => l`<li>
                <strong>${a.severity}</strong>: ${a.message}
              </li>`
  )}
          </ul>
        </section>` : p}
    ${i.miners.length ? l`<div class="grid">
          ${i.miners.map(
    (a) => {
      var c, d;
      return l`<section class="surface miner-card">
              <button
                type="button"
                class="miner-select value"
                @click=${(u) => u.currentTarget.dispatchEvent(
        new CustomEvent("miner-change", {
          detail: a.miner_id,
          bubbles: !0,
          composed: !0
        })
      )}
              >
                ${fe(a, e)}
              </button>
              <span
                class="badge ${q(
        a.connection_state ?? a.quality
      )}"
              >
                ${j(
        a.connection_state ?? a.quality,
        e
      )}
              </span>
              <span>
                ${$(
        ((c = a.measurements) == null ? void 0 : c.hashrate) ?? a.hashrate,
        e,
        "H/s",
        (d = a.history_entities) == null ? void 0 : d.hashrate,
        t.hass
      )}
              </span>
            </section>`;
    }
  )}
        </div>` : p}
    ${t.charts ? Ie(
    n,
    e,
    t.timeWindow ?? "24h",
    t.hass
  ) : p}
  `;
}, fe = (i, e) => U(
  i.name ?? ([i.manufacturer, i.model].filter(Boolean).join(" ") || i.miner_id),
  e
), gt = (i, e, t) => {
  const s = E(e);
  return i.length === 0 ? y(e) : l`<div class="table-wrap surface">
    <table>
      <thead>
        <tr>
          <th>${s.miners}</th>
          <th>${s.status}</th>
          <th>${s.hashrate}</th>
          <th>${s.power}</th>
        </tr>
      </thead>
      <tbody>
        ${i.map(
    (r) => {
      var n, o, a, c;
      return l`<tr>
            <td>${fe(r, e)}</td>
            <td>
              <span
                class="badge ${q(r.connection_state ?? r.status)}"
              >${j(r.connection_state ?? r.status, e)}</span>
            </td>
            <td>
              ${$(
        ((n = r.measurements) == null ? void 0 : n.hashrate) ?? r.hashrate,
        e,
        void 0,
        (o = r.history_entities) == null ? void 0 : o.hashrate,
        t
      )}
            </td>
            <td>
              ${$(
        ((a = r.measurements) == null ? void 0 : a.power) ?? r.power,
        e,
        void 0,
        (c = r.history_entities) == null ? void 0 : c.power,
        t
      )}
            </td>
          </tr>`;
    }
  )}
      </tbody>
    </table>
  </div>`;
}, At = (i, e, t, s = {}) => {
  const r = i.miners;
  if (!t) return gt(r, e, s.hass);
  const n = r.find((d) => d.miner_id === t);
  if (!n) return y(e, !0);
  const o = [
    ["Manufacturer / Hersteller", n.manufacturer],
    ["Model / Modell", n.model],
    ["Firmware", n.firmware_version],
    ["Connection / Verbindung", n.connection_state],
    ["Observed / Beobachtet", n.observed_at]
  ], a = Object.entries(n.measurements ?? {}), c = Object.entries(n.counters ?? {});
  return l`
    <section class="surface">
      <h2>${fe(n, e)}</h2>
      <span class="badge ${n.available ? "available" : "unavailable"}">
        ${j(n.available ? "available" : "unavailable", e)}
      </span>
    </section>
    ${s.charts ? Ie(
    n,
    e,
    s.timeWindow ?? "24h",
    s.hass
  ) : p}
    <div class="grid">
      ${o.filter(([, d]) => d != null).map(
    ([d, u]) => l`<section class="surface">
            <div class="label">${d}</div>
            <div class="value">
              ${typeof u == "string" && u.includes("T") ? je(u, e) : m("", u, e)}
            </div>
          </section>`
  )}
      ${a.map(
    ([d, u]) => {
      var h;
      return l`<section class="surface">
            <div class="label">${d.replaceAll("_", " ")}</div>
            <div class="value">
              ${$(
        u,
        e,
        void 0,
        (h = n.history_entities) == null ? void 0 : h[d],
        s.hass
      )}
            </div>
          </section>`;
    }
  )}
      ${c.map(
    ([d, u]) => {
      var h;
      return l`<section class="surface">
            <div class="label">${d.replaceAll("_", " ")}</div>
            <div class="value">
              ${$(
        u,
        e,
        void 0,
        (h = n.history_entities) == null ? void 0 : h[d],
        s.hass
      )}
            </div>
          </section>`;
    }
  )}
    </div>
  `;
}, Ce = (i, e, t, s) => {
  var n, o, a, c, d;
  const r = i.account;
  return l`
  <section class="surface">
    <h2>${U(i.name ?? i.pool_id, e)}</h2>
    <span class="badge ${q(i.available ? "available" : "unavailable")}">
      ${j(i.available ? "available" : "unavailable", e)}
    </span>
    <dl>
      <dt class="label">${E(e).hashrate}</dt>
      <dd>
        ${$(
    i.hashrate,
    e,
    void 0,
    (n = i.history_entities) == null ? void 0 : n.hashrate,
    s
  )}
      </dd>
      <dt class="label">${e === "de" ? "Netzwerkanteil" : "Network share"}</dt>
      <dd>
        ${$(
    i.network_share,
    e,
    void 0,
    (o = i.history_entities) == null ? void 0 : o.network_share,
    s
  )}
      </dd>
      <dt class="label">${e === "de" ? "Blöcke (24h)" : "Blocks (24h)"}</dt>
      <dd>
        ${$(
    i.blocks_24h,
    e,
    void 0,
    (a = i.history_entities) == null ? void 0 : a.blocks_24h,
    s
  )}
      </dd>
      <dt class="label">${e === "de" ? "Blöcke (7d)" : "Blocks (7d)"}</dt>
      <dd>
        ${$(
    i.blocks_7d,
    e,
    void 0,
    (c = i.history_entities) == null ? void 0 : c.blocks_7d,
    s
  )}
      </dd>
    </dl>
    ${r ? l`<section class="account">
          <h3>${e === "de" ? "Worker-Vergleich" : "Worker comparison"}</h3>
          <p class="muted">
            ${e === "de" ? "Pool- und lokale Werte können unterschiedliche Mittelungsfenster haben." : "Pool and local values may use different averaging windows."}
          </p>
          ${(d = r.workers) != null && d.length ? l`<ul>
                ${r.workers.map((u) => {
    var v, k;
    const h = t.find(
      (re) => re.miner_id === u.miner_id
    ), f = u.hashrates;
    return l`<li>
                    <strong>${U(
      u.worker_id ?? u.miner_id,
      e
    )}</strong>
                    ·
                    ${e === "de" ? "Zuordnung:" : "Mapping:"}
                    ${U(u.mapping_status, e)}
                    <br />
                    ${e === "de" ? "Lokal:" : "Local:"}
                    ${$(
      (v = h == null ? void 0 : h.measurements) == null ? void 0 : v.hashrate,
      e,
      void 0,
      (k = h == null ? void 0 : h.history_entities) == null ? void 0 : k.hashrate,
      s
    )}
                    · ${e === "de" ? "Pool-Fenster:" : "Pool windows:"}
                    ${f == null ? void 0 : f.map(
      (re) => H(re, e)
    ).join(", ")}
                    <br />
                    ${e === "de" ? "Letzter Share:" : "Last share:"}
                    ${m(
      "last_share_at",
      u.last_share_at,
      e
    )}
                  </li>`;
  })}
              </ul>` : l`<p class="muted">
                ${e === "de" ? "Keine verifizierten Worker-Daten verfügbar." : "No verified worker data is available."}
              </p>`}
        </section>` : p}
  </section>
`;
}, Et = (i, e, t, s = {}) => {
  const r = i.pools;
  if (r.length === 0) return y(e);
  if (t) {
    const n = r.find((o) => o.pool_id === t);
    return n ? l`${Ce(n, e, i.miners, s.hass)}
          ${s.charts ? Z(
      n,
      e,
      s.timeWindow,
      s.hass
    ) : p}` : y(e, !0);
  }
  return l`<div class="grid">${r.map(
    (n) => Ce(n, e, i.miners, s.hass)
  )}</div>
    ${s.charts ? Z(
    r[0] ?? {},
    e,
    s.timeWindow,
    s.hass
  ) : p}`;
}, Le = (i) => Array.isArray(i) ? i : [i], T = (i, e) => {
  const t = i.history_entities;
  if (typeof t != "object" || t === null || Array.isArray(t))
    return;
  const s = t[e];
  return typeof s == "string" ? s : void 0;
}, kt = (i, e, t = {}) => {
  const s = Le(i);
  return s.length === 0 ? y(e) : l`<div class="grid">
    ${s.flatMap((r) => [
    b(
      e === "de" ? "Blockhöhe" : "Block height",
      r.block_height,
      e,
      void 0,
      T(r, "block_height"),
      t.hass
    ),
    b(
      "Hashrate",
      r.hashrate_hs,
      e,
      "H/s",
      T(r, "network_hashrate"),
      t.hass
    ),
    b(
      "Difficulty",
      r.difficulty,
      e,
      void 0,
      T(r, "network_difficulty"),
      t.hass
    ),
    b(
      e === "de" ? "Mempool-Größe" : "Mempool size",
      r.mempool_size,
      e,
      void 0,
      T(r, "mempool_size"),
      t.hass
    ),
    b(
      e === "de" ? "Transaktionen" : "Transactions",
      r.transaction_count,
      e,
      void 0,
      T(r, "mempool_tx_count"),
      t.hass
    ),
    l`<section class="surface">
        <h2>${e === "de" ? "Preise" : "Prices"}</h2>
        <div>${m("prices", r.prices, e)}</div>
      </section>`,
    l`<section class="surface">
        <h2>${e === "de" ? "Gebühren" : "Fees"}</h2>
        <div>${m("fees", r.fees, e)}</div>
      </section>`,
    l`<section class="surface">
        <h2>${e === "de" ? "Anpassung" : "Retarget"}</h2>
        <div>${m(
      "difficulty_adjustment",
      r.difficulty_adjustment,
      e
    )}</div>
        <div>${m("remaining_blocks", r.remaining_blocks, e)}</div>
        <div>${m("retarget_progress", r.retarget_progress, e)}</div>
        <div>${m("estimated_retarget", r.estimated_retarget, e)}</div>
      </section>`
  ])}
    ${t.charts ? Z(
    s[0] ?? {},
    e,
    t.timeWindow,
    t.hass
  ) : p}
  </div>`;
}, St = (i, e, t = {}) => {
  const s = Le(i);
  return s.length === 0 ? y(e) : l`<div class="grid">
    ${s.map(
    (r) => l`<section class="surface">
        <h2>${U(r.name, e)}</h2>
        <span class="badge ${q(r.quality ?? r.available)}">
          ${j(r.quality ?? r.available, e)}
        </span>
        <dl>
          <dt class="label">${e === "de" ? "Tarif" : "Tariff"}</dt>
          <dd>${m("tariff_type", r.tariff_type, e)}</dd>
          <dt class="label">${e === "de" ? "Preis pro kWh" : "Price per kWh"}</dt>
          <dd>
            ${$(
      r.price_per_kwh,
      e,
      void 0,
      T(r, "price_per_kwh"),
      t.hass
    )}
          </dd>
          <dt class="label">${e === "de" ? "Währung" : "Currency"}</dt>
          <dd>${m("currency", r.currency, e)}</dd>
          <dt class="label">${e === "de" ? "Gültig von" : "Valid from"}</dt>
          <dd>${m("price_valid_from", r.price_valid_from, e)}</dd>
          <dt class="label">${e === "de" ? "Gültig bis" : "Valid to"}</dt>
          <dd>${m("price_valid_to", r.price_valid_to, e)}</dd>
          <dt class="label">${e === "de" ? "Zugewiesene Miner" : "Assigned miners"}</dt>
          <dd>${m(
      "assigned_miner_count",
      r.assigned_miner_count,
      e
    )}</dd>
          <dt class="label">${e === "de" ? "Intervallenergie" : "Interval energy"}</dt>
          <dd>${m(
      "interval_energy_kwh",
      r.interval_energy_kwh,
      e
    )}</dd>
          <dt class="label">${e === "de" ? "Intervallkosten" : "Interval cost"}</dt>
          <dd>${m(
      "interval_cost",
      r.interval_cost,
      e
    )}</dd>
          <dt class="label">${e === "de" ? "Kumulierte Kosten" : "Cumulative cost"}</dt>
          <dd>${m(
      "cumulative_cost",
      r.cumulative_cost,
      e
    )}</dd>
        </dl>
        ${r.is_forecast === !0 ? l`<span class="badge unknown">
              ${e === "de" ? "Prognose" : "Forecast"}
            </span>` : p}
        <p class="muted">
          ${e === "de" ? "Fehlende Kosten werden nicht im Frontend berechnet; M04 bleibt die fachliche Quelle." : "Missing costs are not calculated in the frontend; M04 remains the authoritative source."}
        </p>
      </section>`
  )}
    ${t.charts ? Z(
    s[0] ?? {},
    e,
    t.timeWindow,
    t.hass
  ) : p}
  </div>`;
}, xt = (i, e) => l`<div class="grid">
  ${b(
  "Schema",
  i.schema_version,
  e
)}
  <section class="surface">
    <div class="label">${e === "de" ? "Generiert" : "Generated"}</div>
    <div class="value">${je(i.generated_at, e)}</div>
  </section>
  <section class="surface">
    <div class="label">${e === "de" ? "Fähigkeiten" : "Capabilities"}</div>
    <div>${m("capabilities", i.capabilities, e)}</div>
  </section>
  <section class="surface">
    <div class="label">${e === "de" ? "Modus" : "Mode"}</div>
    <div class="value">
      ${E(e).readOnly}
    </div>
  </section>
</div>`, Ct = (i, e) => {
  var t;
  return l`<section class="surface">
  <h2>${e === "de" ? "Ereignis-Timeline" : "Event timeline"}</h2>
  <p class="muted">
    ${e === "de" ? "Historische Ereignisse sind noch von keiner verifizierten Datenquelle verfügbar. Aktuelle Zustandswarnungen bleiben davon getrennt." : "No verified data source currently provides historical events. Current state warnings remain separate."}
  </p>
  ${(t = i.alerts) != null && t.length ? l`<h3>${e === "de" ? "Aktuelle Warnungen" : "Current warnings"}</h3>
        <ul>
          ${i.alerts.map(
    (s) => l`<li>${s.message} (${s.section})</li>`
  )}
        </ul>` : p}
</section>`;
}, Mt = (i) => l`<section class="surface">
  <h2>${i === "de" ? "Zukünftige Steuerung" : "Future control"}</h2>
  <p class="muted">
    ${i === "de" ? "M03 ist ausschließlich lesend. Es sind keine Steueraktionen verfügbar." : "M03 is read-only. No control actions are available."}
  </p>
</section>`, Pt = (i, e, t, s = {}) => {
  switch (i) {
    case "miner":
      return e.capabilities.miners !== !0 ? y(t) : At(e, t, s.minerId, s);
    case "pool":
      return e.capabilities.pools !== !0 ? y(t) : Et(e, t, s.poolId, s);
    case "network":
      return e.capabilities.network !== !0 ? y(t) : kt(e.network, t, s);
    case "energy":
      return e.capabilities.energy !== !0 ? y(t) : St(e.energy, t, s);
    case "events":
      return Ct(e, t);
    case "control":
      return Mt(t);
    case "diagnostics":
      return xt(e, t);
    default:
      return wt(e, t, s);
  }
}, ee = class ee extends P {
  constructor() {
    super(...arguments), this.config = { type: "custom:bitcoin-mining-card" }, this.store = new ct(), this.connectionGeneration = 0;
  }
  static async getConfigElement() {
    return await Promise.resolve().then(() => Ot), document.createElement("bitcoin-mining-card-editor");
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
    this.config = at(e);
  }
  getCardSize() {
    return 3;
  }
  connectedCallback() {
    super.connectedCallback(), this.unsubscribeStore = this.store.subscribe(() => this.requestUpdate());
  }
  disconnectedCallback() {
    var e, t;
    super.disconnectedCallback(), this.connectionGeneration += 1, (e = this.unsubscribeStore) == null || e.call(this), (t = this.unsubscribeSocket) == null || t.call(this), this.unsubscribeStore = void 0, this.unsubscribeSocket = void 0;
  }
  updated(e) {
    var t;
    !e.has("hass") || !this.hass || this.connection === this.hass.connection || (this.connection = this.hass.connection, (t = this.unsubscribeSocket) == null || t.call(this), this.store.begin(), this.connect());
  }
  async connect() {
    if (!this.hass) return;
    const e = ++this.connectionGeneration, t = this.hass.connection;
    try {
      const s = new De(t), r = await s.getSnapshot();
      if (e !== this.connectionGeneration)
        return;
      this.accept(r);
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
    this.store.replace(e);
  }
  render() {
    var n;
    const e = ut((n = this.hass) == null ? void 0 : n.language), t = E(e), s = this.store.get(), r = this.config.view ?? "overview";
    return l`<ha-card>
      <header>
        <h2>${this.config.title ?? t.title}</h2>
        <span class="readonly">${t.readOnly}</span>
      </header>
      ${s.error ? l`<p class="error" role="alert">${t.noConnection}: ${s.error}</p>` : s.loading || !s.snapshot ? l`<p class="muted" role="status">${t.loading}</p>` : l`<div class=${this.config.compact ? "compact" : ""}>
              ${Pt(r, s.snapshot, e, {
      minerId: this.config.miner_id,
      poolId: this.config.pool_id,
      compact: this.config.compact,
      charts: this.config.charts,
      timeWindow: this.config.time_window,
      hass: this.hass
    })}
            </div>`}
    </ha-card>`;
  }
};
ee.properties = { hass: { attribute: !1 } }, ee.styles = [
  lt,
  ie`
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
let J = ee;
const Q = "bitcoin-mining-card";
customElements.get(Q) || customElements.define(Q, J);
customElements.get("mining-manager-card") || customElements.define("mining-manager-card", J);
window.customCards = window.customCards ?? [];
window.customCards.push({
  type: Q,
  name: "Bitcoin Home Mining Manager",
  description: "Read-only mining fleet overview / Schreibgeschützte Mining-Übersicht",
  preview: !0
});
const Ut = (i) => {
  const e = document.createElement(Q);
  return e.setConfig(i), e;
}, Ht = (i) => {
  const e = [i.manufacturer, i.model].filter(Boolean).join(" ");
  return i.name ?? (e.length > 0 ? e : i.miner_id);
}, te = class te extends P {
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
        this.snapshot = await new De(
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
    var s, r, n, o;
    if (!ze.includes(e)) return;
    const t = {
      view: e
    };
    e === "miner" ? (t.miner_id = (r = (s = this.snapshot) == null ? void 0 : s.miners[0]) == null ? void 0 : r.miner_id, t.pool_id = void 0) : e === "pool" ? (t.pool_id = (o = (n = this.snapshot) == null ? void 0 : n.pools[0]) == null ? void 0 : o.pool_id, t.miner_id = void 0) : (t.miner_id = void 0, t.pool_id = void 0), this.updateConfig(t);
  }
  render() {
    var t, s;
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
                    ${Ht(r)}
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
                ${(((s = this.snapshot) == null ? void 0 : s.pools) ?? []).map(
      (r) => l`<option value=${r.pool_id}>
                      ${r.name ?? r.pool_id}
                    </option>`
    )}
              </select>
            </label>` : p}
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
          <option value="4h">4 hours / 4 Stunden</option>
          <option value="24h">24 hours / 24 Stunden</option>
          <option value="7d">7 days / 7 Tage</option>
          <option value="all">All available / Alle verfügbaren</option>
        </select>
      </label>
      ${this.loadError ? l`<p class="hint">
            ${"Selections unavailable; enter a snapshot-backed setup / Auswahl vorübergehend nicht verfügbar"}
          </p>` : p}
    </div>`;
  }
};
te.properties = {
  config: { attribute: !1 },
  hass: { attribute: !1 },
  snapshot: { state: !0 },
  loadError: { state: !0 }
}, te.styles = ie`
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
let Y = te;
customElements.get("bitcoin-mining-card-editor") || customElements.define("bitcoin-mining-card-editor", Y);
const Ot = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  MiningCardEditor: Y
}, Symbol.toStringTag, { value: "Module" }));
export {
  J as MiningManagerCard,
  Ut as createCardElement
};
