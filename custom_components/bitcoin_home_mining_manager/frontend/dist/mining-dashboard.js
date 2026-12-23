/*! Bitcoin Home Mining Manager Frontend v0.4.0 */
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const K = globalThis, he = K.ShadowRoot && (K.ShadyCSS === void 0 || K.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, pe = Symbol(), me = /* @__PURE__ */ new WeakMap();
let Pe = class {
  constructor(e, t, i) {
    if (this._$cssResult$ = !0, i !== pe) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (he && e === void 0) {
      const i = t !== void 0 && t.length === 1;
      i && (e = me.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && me.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Re = (s) => new Pe(typeof s == "string" ? s : s + "", void 0, pe), X = (s, ...e) => {
  const t = s.length === 1 ? s[0] : e.reduce((i, r, n) => i + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(r) + s[n + 1], s[0]);
  return new Pe(t, s, pe);
}, Ie = (s, e) => {
  if (he) s.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), r = K.litNonce;
    r !== void 0 && i.setAttribute("nonce", r), i.textContent = t.cssText, s.appendChild(i);
  }
}, be = he ? (s) => s : (s) => s instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return Re(t);
})(s) : s;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: We, defineProperty: Ve, getOwnPropertyDescriptor: Be, getOwnPropertyNames: Fe, getOwnPropertySymbols: qe, getPrototypeOf: Ke } = Object, k = globalThis, $e = k.trustedTypes, Ge = $e ? $e.emptyScript : "", ie = k.reactiveElementPolyfillSupport, I = (s, e) => s, ae = { toAttribute(s, e) {
  switch (e) {
    case Boolean:
      s = s ? Ge : null;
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
} }, He = (s, e) => !We(s, e), ve = { attribute: !0, type: String, converter: ae, reflect: !1, useDefault: !1, hasChanged: He };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), k.litPropertyMetadata ?? (k.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let T = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = ve) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = Symbol(), r = this.getPropertyDescriptor(e, i, t);
      r !== void 0 && Ve(this.prototype, e, r);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: r, set: n } = Be(this.prototype, e) ?? { get() {
      return this[t];
    }, set(o) {
      this[t] = o;
    } };
    return { get: r, set(o) {
      const a = r == null ? void 0 : r.call(this);
      n == null || n.call(this, o), this.requestUpdate(e, a, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? ve;
  }
  static _$Ei() {
    if (this.hasOwnProperty(I("elementProperties"))) return;
    const e = Ke(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(I("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(I("properties"))) {
      const t = this.properties, i = [...Fe(t), ...qe(t)];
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
      for (const r of i) t.unshift(be(r));
    } else e !== void 0 && t.push(be(e));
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
    return Ie(e, this.constructor.elementStyles), e;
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
      const o = (((n = i.converter) == null ? void 0 : n.toAttribute) !== void 0 ? i.converter : ae).toAttribute(t, i.type);
      this._$Em = e, o == null ? this.removeAttribute(r) : this.setAttribute(r, o), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var n, o;
    const i = this.constructor, r = i._$Eh.get(e);
    if (r !== void 0 && this._$Em !== r) {
      const a = i.getPropertyOptions(r), c = typeof a.converter == "function" ? { fromAttribute: a.converter } : ((n = a.converter) == null ? void 0 : n.fromAttribute) !== void 0 ? a.converter : ae;
      this._$Em = r;
      const d = c.fromAttribute(t, a.type);
      this[r] = d ?? ((o = this._$Ej) == null ? void 0 : o.get(r)) ?? d, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, r = !1, n) {
    var o;
    if (e !== void 0) {
      const a = this.constructor;
      if (r === !1 && (n = this[e]), i ?? (i = a.getPropertyOptions(e)), !((i.hasChanged ?? He)(n, t) || i.useDefault && i.reflect && n === ((o = this._$Ej) == null ? void 0 : o.get(e)) && !this.hasAttribute(a._$Eu(e, i)))) return;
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
        const { wrapped: a } = o, c = this[n];
        a !== !0 || this._$AL.has(n) || c === void 0 || this.C(n, void 0, o, c);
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
T.elementStyles = [], T.shadowRootOptions = { mode: "open" }, T[I("elementProperties")] = /* @__PURE__ */ new Map(), T[I("finalized")] = /* @__PURE__ */ new Map(), ie == null || ie({ ReactiveElement: T }), (k.reactiveElementVersions ?? (k.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const W = globalThis, ye = (s) => s, G = W.trustedTypes, _e = G ? G.createPolicy("lit-html", { createHTML: (s) => s }) : void 0, Oe = "$lit$", x = `lit$${Math.random().toFixed(9).slice(2)}$`, Ne = "?" + x, Ze = `<${Ne}>`, O = document, V = () => O.createComment(""), B = (s) => s === null || typeof s != "object" && typeof s != "function", ue = Array.isArray, Je = (s) => ue(s) || typeof (s == null ? void 0 : s[Symbol.iterator]) == "function", re = `[ 	
\f\r]`, R = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ge = /-->/g, we = />/g, E = RegExp(`>|${re}(?:([^\\s"'>=/]+)(${re}*=${re}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Ae = /'/g, xe = /"/g, Te = /^(?:script|style|textarea|title)$/i, Qe = (s) => (e, ...t) => ({ _$litType$: s, strings: e, values: t }), l = Qe(1), L = Symbol.for("lit-noChange"), u = Symbol.for("lit-nothing"), ke = /* @__PURE__ */ new WeakMap(), C = O.createTreeWalker(O, 129);
function Ue(s, e) {
  if (!ue(s) || !s.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return _e !== void 0 ? _e.createHTML(e) : e;
}
const Ye = (s, e) => {
  const t = s.length - 1, i = [];
  let r, n = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = R;
  for (let a = 0; a < t; a++) {
    const c = s[a];
    let d, p, h = -1, f = 0;
    for (; f < c.length && (o.lastIndex = f, p = o.exec(c), p !== null); ) f = o.lastIndex, o === R ? p[1] === "!--" ? o = ge : p[1] !== void 0 ? o = we : p[2] !== void 0 ? (Te.test(p[2]) && (r = RegExp("</" + p[2], "g")), o = E) : p[3] !== void 0 && (o = E) : o === E ? p[0] === ">" ? (o = r ?? R, h = -1) : p[1] === void 0 ? h = -2 : (h = o.lastIndex - p[2].length, d = p[1], o = p[3] === void 0 ? E : p[3] === '"' ? xe : Ae) : o === xe || o === Ae ? o = E : o === ge || o === we ? o = R : (o = E, r = void 0);
    const b = o === E && s[a + 1].startsWith("/>") ? " " : "";
    n += o === R ? c + Ze : h >= 0 ? (i.push(d), c.slice(0, h) + Oe + c.slice(h) + x + b) : c + x + (h === -2 ? a : b);
  }
  return [Ue(s, n + (s[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class F {
  constructor({ strings: e, _$litType$: t }, i) {
    let r;
    this.parts = [];
    let n = 0, o = 0;
    const a = e.length - 1, c = this.parts, [d, p] = Ye(e, t);
    if (this.el = F.createElement(d, i), C.currentNode = this.el.content, t === 2 || t === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (r = C.nextNode()) !== null && c.length < a; ) {
      if (r.nodeType === 1) {
        if (r.hasAttributes()) for (const h of r.getAttributeNames()) if (h.endsWith(Oe)) {
          const f = p[o++], b = r.getAttribute(h).split(x), y = /([.?@])?(.*)/.exec(f);
          c.push({ type: 1, index: n, name: y[2], strings: b, ctor: y[1] === "." ? et : y[1] === "?" ? tt : y[1] === "@" ? st : ee }), r.removeAttribute(h);
        } else h.startsWith(x) && (c.push({ type: 6, index: n }), r.removeAttribute(h));
        if (Te.test(r.tagName)) {
          const h = r.textContent.split(x), f = h.length - 1;
          if (f > 0) {
            r.textContent = G ? G.emptyScript : "";
            for (let b = 0; b < f; b++) r.append(h[b], V()), C.nextNode(), c.push({ type: 2, index: ++n });
            r.append(h[f], V());
          }
        }
      } else if (r.nodeType === 8) if (r.data === Ne) c.push({ type: 2, index: n });
      else {
        let h = -1;
        for (; (h = r.data.indexOf(x, h + 1)) !== -1; ) c.push({ type: 7, index: n }), h += x.length - 1;
      }
      n++;
    }
  }
  static createElement(e, t) {
    const i = O.createElement("template");
    return i.innerHTML = e, i;
  }
}
function j(s, e, t = s, i) {
  var o, a;
  if (e === L) return e;
  let r = i !== void 0 ? (o = t._$Co) == null ? void 0 : o[i] : t._$Cl;
  const n = B(e) ? void 0 : e._$litDirective$;
  return (r == null ? void 0 : r.constructor) !== n && ((a = r == null ? void 0 : r._$AO) == null || a.call(r, !1), n === void 0 ? r = void 0 : (r = new n(s), r._$AT(s, t, i)), i !== void 0 ? (t._$Co ?? (t._$Co = []))[i] = r : t._$Cl = r), r !== void 0 && (e = j(s, r._$AS(s, e.values), r, i)), e;
}
class Xe {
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
    const { el: { content: t }, parts: i } = this._$AD, r = ((e == null ? void 0 : e.creationScope) ?? O).importNode(t, !0);
    C.currentNode = r;
    let n = C.nextNode(), o = 0, a = 0, c = i[0];
    for (; c !== void 0; ) {
      if (o === c.index) {
        let d;
        c.type === 2 ? d = new q(n, n.nextSibling, this, e) : c.type === 1 ? d = new c.ctor(n, c.name, c.strings, this, e) : c.type === 6 && (d = new it(n, this, e)), this._$AV.push(d), c = i[++a];
      }
      o !== (c == null ? void 0 : c.index) && (n = C.nextNode(), o++);
    }
    return C.currentNode = O, r;
  }
  p(e) {
    let t = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, t), t += i.strings.length - 2) : i._$AI(e[t])), t++;
  }
}
class q {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, i, r) {
    this.type = 2, this._$AH = u, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = i, this.options = r, this._$Cv = (r == null ? void 0 : r.isConnected) ?? !0;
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
    e = j(this, e, t), B(e) ? e === u || e == null || e === "" ? (this._$AH !== u && this._$AR(), this._$AH = u) : e !== this._$AH && e !== L && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Je(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== u && B(this._$AH) ? this._$AA.nextSibling.data = e : this.T(O.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var n;
    const { values: t, _$litType$: i } = e, r = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = F.createElement(Ue(i.h, i.h[0]), this.options)), i);
    if (((n = this._$AH) == null ? void 0 : n._$AD) === r) this._$AH.p(t);
    else {
      const o = new Xe(r, this), a = o.u(this.options);
      o.p(t), this.T(a), this._$AH = o;
    }
  }
  _$AC(e) {
    let t = ke.get(e.strings);
    return t === void 0 && ke.set(e.strings, t = new F(e)), t;
  }
  k(e) {
    ue(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, r = 0;
    for (const n of e) r === t.length ? t.push(i = new q(this.O(V()), this.O(V()), this, this.options)) : i = t[r], i._$AI(n), r++;
    r < t.length && (this._$AR(i && i._$AB.nextSibling, r), t.length = r);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, t); e !== this._$AB; ) {
      const r = ye(e).nextSibling;
      ye(e).remove(), e = r;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class ee {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, i, r, n) {
    this.type = 1, this._$AH = u, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = n, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = u;
  }
  _$AI(e, t = this, i, r) {
    const n = this.strings;
    let o = !1;
    if (n === void 0) e = j(this, e, t, 0), o = !B(e) || e !== this._$AH && e !== L, o && (this._$AH = e);
    else {
      const a = e;
      let c, d;
      for (e = n[0], c = 0; c < n.length - 1; c++) d = j(this, a[i + c], t, c), d === L && (d = this._$AH[c]), o || (o = !B(d) || d !== this._$AH[c]), d === u ? e = u : e !== u && (e += (d ?? "") + n[c + 1]), this._$AH[c] = d;
    }
    o && !r && this.j(e);
  }
  j(e) {
    e === u ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class et extends ee {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === u ? void 0 : e;
  }
}
class tt extends ee {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== u);
  }
}
class st extends ee {
  constructor(e, t, i, r, n) {
    super(e, t, i, r, n), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = j(this, e, t, 0) ?? u) === L) return;
    const i = this._$AH, r = e === u && i !== u || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, n = e !== u && (i === u || r);
    r && this.element.removeEventListener(this.name, this, i), n && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class it {
  constructor(e, t, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    j(this, e);
  }
}
const ne = W.litHtmlPolyfillSupport;
ne == null || ne(F, q), (W.litHtmlVersions ?? (W.litHtmlVersions = [])).push("3.3.3");
const rt = (s, e, t) => {
  const i = (t == null ? void 0 : t.renderBefore) ?? e;
  let r = i._$litPart$;
  if (r === void 0) {
    const n = (t == null ? void 0 : t.renderBefore) ?? null;
    i._$litPart$ = r = new q(e.insertBefore(V(), n), n, void 0, t ?? {});
  }
  return r._$AI(s), r;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const M = globalThis;
class P extends T {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = rt(t, this.renderRoot, this.renderOptions);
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
    return L;
  }
}
var Me;
P._$litElement$ = !0, P.finalized = !0, (Me = M.litElementHydrateSupport) == null || Me.call(M, { LitElement: P });
const oe = M.litElementPolyfillSupport;
oe == null || oe({ LitElement: P });
(M.litElementVersions ?? (M.litElementVersions = [])).push("4.2.2");
class nt {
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
const ot = {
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
}, at = {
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
}, ct = (s) => s != null && s.toLowerCase().startsWith("de") ? "de" : "en", w = (s) => s === "de" ? ot : at, ze = (s, e) => w(e)[s], A = (s) => typeof s == "object" && s !== null && !Array.isArray(s), Ee = (s) => A(s) ? s.schema_version === 1 && (typeof s.generated_at == "string" || s.generated_at === null) && A(s.capabilities) && A(s.fleet) && Array.isArray(s.miners) && Array.isArray(s.pools) && (s.alerts === void 0 || Array.isArray(s.alerts) && s.alerts.every(
  (e) => A(e) && typeof e.code == "string" && typeof e.section == "string" && typeof e.severity == "string" && typeof e.message == "string"
)) && (A(s.network) || Array.isArray(s.network) && s.network.every((e) => A(e))) && (A(s.energy) || Array.isArray(s.energy) && s.energy.every((e) => A(e))) : !1, lt = (s) => {
  const e = s.last_updated ?? s.lu ?? s.last_changed ?? s.lc;
  if (typeof e == "number" && Number.isFinite(e))
    return e * 1e3;
  if (typeof e == "string") {
    const t = Date.parse(e);
    return Number.isFinite(t) ? t : null;
  }
  return null;
}, dt = (s) => {
  const e = {};
  for (const [t, i] of Object.entries(s)) {
    const r = i.map((n) => {
      const o = lt(n), a = n.state ?? n.s, c = typeof a == "number" ? a : Number(a);
      return {
        timestamp: o ?? 0,
        value: Number.isFinite(c) ? c : null
      };
    }).filter((n) => n.timestamp > 0).sort((n, o) => n.timestamp - o.timestamp);
    e[t] = ht(r);
  }
  return e;
}, ht = (s, e = 500) => {
  if (s.length <= e) return s;
  const t = Math.max(1, Math.floor(e / 5)), i = Math.ceil(s.length / t), r = [];
  for (let n = 0; n < s.length; n += i) {
    const o = s.slice(n, n + i), a = o.filter(
      (p) => p.value !== null
    ), c = o.find((p) => p.value === null), d = /* @__PURE__ */ new Map();
    for (const p of [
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
      p && d.set(p.timestamp, p);
    r.push(...d.values());
  }
  return r.sort((n, o) => n.timestamp - o.timestamp);
}, S = "bitcoin_home_mining_manager/dashboard";
class pt {
  constructor(e) {
    this.connection = e;
  }
  async getSnapshot() {
    const e = await this.connection.sendMessagePromise({
      type: `${S}/get`
    });
    if (!Ee(e))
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
      (i) => {
        const r = typeof i == "object" && i !== null && "event" in i ? i.event : i;
        Ee(r) && e(r);
      },
      { type: `${S}/subscribe` }
    );
  }
  async getHistory(e, t = "24h") {
    if (e.length === 0) return {};
    const i = {
      "1h": 1,
      "4h": 4,
      "6h": 6,
      "24h": 24,
      "7d": 168,
      all: null
    }[t], r = new Date(
      i === null ? 0 : Date.now() - i * 60 * 60 * 1e3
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
      Object.assign(o, dt(c));
    }
    return o;
  }
}
const ut = X`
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
  .miner-workspace {
    display: grid;
    gap: 16px;
    grid-template-columns: minmax(190px, 260px) minmax(0, 1fr);
  }
  .miner-tiles,
  .miner-content {
    display: grid;
    align-content: start;
    gap: 12px;
    min-width: 0;
  }
  .miner-tile {
    padding: 12px;
  }
  .miner-tile.selected {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 1px var(--primary-color);
  }
  .miner-tile-select {
    align-items: center;
    background: transparent;
    border: 0;
    color: inherit;
    cursor: pointer;
    display: flex;
    font: inherit;
    gap: 8px;
    justify-content: space-between;
    padding: 0;
    text-align: left;
    width: 100%;
  }
  .miner-tile-values {
    display: grid;
    gap: 4px;
    margin-top: 10px;
  }
  .miner-tile-values > span {
    align-items: center;
    display: flex;
    font-size: 0.85rem;
    justify-content: space-between;
    gap: 8px;
  }
  .miner-tile-values .label {
    margin: 0;
  }
  .miner-warning {
    color: var(--warning-color);
    margin-left: auto;
  }
  .miner-heading {
    align-items: center;
    display: flex;
    justify-content: space-between;
  }
  .miner-heading h2 {
    margin: 0;
  }
  @media (max-width: 900px) {
    .miner-workspace {
      grid-template-columns: 1fr;
    }
    .miner-tiles {
      grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr));
    }
  }
`, g = (s) => s === "de" ? "Unbekannt" : "Unknown", ft = (s) => typeof s == "object" && s !== null && "value" in s ? s.value : s, H = (s, e, t, i = 2) => {
  const r = ft(s);
  if (typeof r != "number" || !Number.isFinite(r))
    return g(e);
  const n = typeof s == "object" && s !== null && "unit" in s ? s.unit : t, o = n === "H/s" ? $t(r) : { value: r, unit: n }, a = new Intl.NumberFormat(e, {
    maximumFractionDigits: i
  }).format(o.value);
  return o.unit ? `${a} ${o.unit}` : a;
}, Se = (s, e) => {
  var i;
  if (!e) return;
  const t = (i = s == null ? void 0 : s.states[e]) == null ? void 0 : i.attributes.unit_of_measurement;
  return typeof t == "string" ? t : void 0;
}, mt = (s, e, t, i, r = 2, n = !0) => {
  const o = e ? s == null ? void 0 : s.states[e] : void 0;
  if (!n)
    return H(
      t,
      i,
      Se(s, e),
      r
    );
  if (o) {
    if (s != null && s.formatEntityState)
      try {
        return s.formatEntityState(o);
      } catch {
      }
    if (o.state === "unknown" || o.state === "unavailable")
      return g(i);
    const a = Number(o.state);
    if (Number.isFinite(a)) {
      const c = o.attributes.display_precision;
      return H(
        a,
        i,
        Se(s, e),
        typeof c == "number" ? c : r
      );
    }
  }
  return H(t, i, void 0, r);
}, fe = (s, e) => {
  if (!s) return g(e);
  const t = new Date(s);
  return Number.isNaN(t.valueOf()) ? g(e) : new Intl.DateTimeFormat(e, {
    dateStyle: "short",
    timeStyle: "medium"
  }).format(t);
}, z = (s, e) => s == null || s === "" ? g(e) : typeof s == "string" || typeof s == "number" ? String(s) : g(e), m = (s, e, t) => {
  if (e == null) return g(t);
  if (typeof e == "object" && "value" in e && ("unit" in e || "quality" in e))
    return H(e, t);
  if (typeof e == "number")
    return H(e, t, bt(s));
  if (typeof e == "boolean") return e ? t === "de" ? "Ja" : "Yes" : t === "de" ? "Nein" : "No";
  if (Array.isArray(e))
    return e.length === 0 ? g(t) : e.map((i) => m("", i, t)).join(" • ");
  if (typeof e == "object") {
    const i = Object.entries(e);
    return i.length === 0 ? g(t) : i.map(([r, n]) => `${r.replaceAll("_", " ")}: ${m(r, n, t)}`).join(", ");
  }
  return z(e, t);
}, bt = (s) => {
  if (s.includes("power")) return "W";
  if (s.includes("temperature")) return "°C";
  if (s.includes("hashrate")) return "H/s";
}, $t = (s) => {
  const e = ["H/s", "kH/s", "MH/s", "GH/s", "TH/s", "PH/s", "EH/s"], t = Math.min(
    Math.floor(Math.log10(Math.abs(s) || 1) / 3),
    e.length - 1
  ), i = Math.max(0, t);
  return { value: s / 1e3 ** i, unit: e[i] ?? "H/s" };
}, N = (s, e) => {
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
}, D = (s) => s === "available" || s === "valid" || s === "online" ? "available" : s === "offline" ? "unavailable" : s === "unavailable" || s === "stale" ? s : "unknown", J = class J extends P {
  constructor() {
    super(...arguments), this.entityIds = [], this.entityLabels = {}, this.hours = 24, this.title = "", this.generation = 0, this.configuredKey = "";
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.generation += 1;
  }
  updated(e) {
    const t = JSON.stringify([
      this.entityIds,
      this.entityLabels,
      this.hours,
      this.title
    ]);
    (e.has("entityIds") || e.has("entityLabels") || e.has("hours") || e.has("title")) && t !== this.configuredKey || e.has("hass") && !this.card ? this.configure() : e.has("hass") && this.card && (this.card.hass = this.hass);
  }
  render() {
    return l`<div class="container"></div>`;
  }
  async configure() {
    var r, n, o;
    if (this.entityIds.length === 0 || !this.hass) return;
    this.configuredKey = JSON.stringify([
      this.entityIds,
      this.entityLabels,
      this.hours,
      this.title
    ]);
    const e = ++this.generation, t = (r = this.shadowRoot) == null ? void 0 : r.querySelector(".container");
    if (!t) return;
    let i;
    try {
      const a = await ((n = window.loadCardHelpers) == null ? void 0 : n.call(window));
      i = a == null ? void 0 : a.createCardElement({
        type: "history-graph",
        entities: this.graphEntities(),
        hours_to_show: this.hours,
        title: this.title
      });
    } catch {
    }
    i ?? (i = document.createElement("hui-history-graph-card")), (o = i.setConfig) == null || o.call(i, {
      type: "history-graph",
      entities: this.graphEntities(),
      hours_to_show: this.hours,
      title: this.title
    }), !(e !== this.generation || !this.isConnected) && (i.hass = this.hass, t.replaceChildren(i), this.card = i);
  }
  graphEntities() {
    return Object.keys(this.entityLabels).length === 0 ? this.entityIds : this.entityIds.map((e) => ({
      entity: e,
      name: this.entityLabels[e]
    }));
  }
};
J.properties = {
  entityIds: { attribute: !1 },
  entityLabels: { attribute: !1 },
  hass: { attribute: !1 },
  hours: { type: Number },
  title: { type: String }
}, J.styles = X`
    :host {
      display: block;
      min-width: 0;
    }
    .container {
      min-width: 0;
    }
  `;
let ce = J;
customElements.get("mining-history-graph") || customElements.define("mining-history-graph", ce);
const Le = (s) => ({
  "1h": 1,
  "4h": 4,
  "6h": 6,
  "24h": 24,
  "7d": 168,
  all: 8760
})[s], je = (s, e, t, i) => {
  const r = (s == null ? void 0 : s.history_entities) ?? {}, n = [
    {
      title: "Hashrate",
      keys: ["hashrate"],
      labels: {
        hashrate: "Hashrate"
      }
    },
    {
      title: e === "de" ? "Leistung" : "Power",
      keys: ["power"],
      labels: {
        power: e === "de" ? "Leistung" : "Power"
      }
    },
    {
      title: e === "de" ? "Temperatur" : "Temperature",
      keys: ["chip_temperature", "vr_temperature"],
      labels: {
        chip_temperature: "ASIC",
        vr_temperature: "VR"
      }
    }
  ].map((o) => ({
    ...o,
    entityIds: o.keys.flatMap(
      (a) => r[a] ? [r[a]] : []
    ),
    entityLabels: Object.fromEntries(
      o.keys.flatMap(
        (a) => r[a] ? [[
          r[a],
          o.labels[a]
        ]] : []
      )
    )
  })).filter((o) => o.entityIds.length > 0);
  return n.length === 0 ? l`<section class="surface history">
      <h2>${w(e).chartLabel} (${t})</h2>
      <p class="muted">
        ${e === "de" ? "Verlauf nicht verfügbar: Keine Recorder-Daten für freigegebene Entitäten." : "History unavailable: no recorder data for allow-listed entities."}
      </p>
    </section>` : l`<div class="history-grid">
    ${n.map(
    (o) => l`<mining-history-graph
        .entityIds=${o.entityIds}
        .entityLabels=${o.entityLabels}
        .hours=${Le(t)}
        .title=${o.title}
        .hass=${i}
      ></mining-history-graph>`
  )}
  </div>`;
}, v = (s, e, t, i, r, n) => {
  const o = typeof e == "object" && e !== null && "quality" in e ? e.quality : void 0;
  return l`<section class="surface metric">
    <div class="label">${s}</div>
    <div class="value">
      ${$(
    e,
    t,
    i,
    r,
    n
  )}
    </div>
    ${o ? l`<span class="badge ${D(o)}">
          ${N(o, t)}
        </span>` : u}
  </section>`;
}, $ = (s, e, t, i, r) => i ? l`<button
    type="button"
    class="entity-value"
    @click=${(n) => vt(n, i)}
  >
    ${mt(r, i, s, e)}
  </button>` : H(s, e, t), vt = (s, e) => {
  s.stopPropagation(), s.currentTarget.dispatchEvent(
    new CustomEvent("hass-more-info", {
      detail: { entityId: e },
      bubbles: !0,
      composed: !0
    })
  );
}, _ = (s, e = !1) => l`<p class="muted">
    ${e ? s === "de" ? "Das gewählte Element ist nicht verfügbar." : "The selected item is unavailable." : w(s).noData}
  </p>`, Z = (s, e, t, i) => {
  const r = s.history_entities && typeof s.history_entities == "object" && !Array.isArray(s.history_entities) ? s.history_entities : {}, n = Object.entries(r).filter(
    (o) => typeof o[1] == "string"
  );
  return n.length === 0 ? l`<section class="surface history">
      <h2>${w(e).chartLabel} (${t ?? "24h"})</h2>
      <p class="muted">
        ${e === "de" ? "Verlauf nicht verfügbar: Keine Recorder-Daten für freigegebene Entitäten." : "History unavailable: no recorder data for allow-listed entities."}
      </p>
    </section>` : l`<div class="history-grid">
    ${n.map(
    ([o, a]) => l`<mining-history-graph
        .entityIds=${[a]}
        .entityLabels=${{
      [a]: o.replaceAll("_", " ")
    }}
        .hours=${Le(t ?? "24h")}
        .title=${o.replaceAll("_", " ")}
        .hass=${i}
      ></mining-history-graph>`
  )}
  </div>`;
}, yt = (s, e, t) => {
  var o;
  const i = w(e), r = s.fleet, n = s.miners.find((a) => a.miner_id === t.minerId) ?? s.miners[0];
  return l`
    <div class="grid">
      ${v(i.miners, r.total ?? r.miner_count ?? null, e)}
      ${v(i.online, r.online ?? r.online_count ?? null, e)}
      ${v(i.hashrate, r.hashrate_hs ?? r.hashrate, e, "H/s")}
      ${v(i.power, r.power_w ?? r.power, e, "W")}
      ${v(
    i.efficiency,
    r.efficiency_j_per_th ?? r.efficiency,
    e,
    "J/TH"
  )}
    </div>
    ${(o = s.alerts) != null && o.length ? l`<section class="surface">
          <h2>${e === "de" ? "Aktuelle Hinweise" : "Current warnings"}</h2>
          <ul>
            ${s.alerts.map(
    (a) => l`<li>
                <strong>${a.severity}</strong>: ${a.message}
              </li>`
  )}
          </ul>
        </section>` : u}
    ${s.miners.length ? l`<div class="grid">
          ${s.miners.map(
    (a) => {
      var c, d;
      return l`<section class="surface miner-card">
              <button
                type="button"
                class="miner-select value"
                @click=${(p) => p.currentTarget.dispatchEvent(
        new CustomEvent("miner-change", {
          detail: a.miner_id,
          bubbles: !0,
          composed: !0
        })
      )}
              >
                ${te(a, e)}
              </button>
              <span
                class="badge ${D(
        a.connection_state ?? a.quality
      )}"
              >
                ${N(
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
        </div>` : u}
    ${t.charts ? je(
    n,
    e,
    t.timeWindow ?? "24h",
    t.hass
  ) : u}
  `;
}, te = (s, e) => z(
  s.name ?? ([s.manufacturer, s.model].filter(Boolean).join(" ") || s.miner_id),
  e
), _t = (s, e, t) => {
  const i = w(e);
  return s.length === 0 ? _(e) : l`<div class="table-wrap surface">
    <table>
      <thead>
        <tr>
          <th>${i.miners}</th>
          <th>${i.status}</th>
          <th>${i.hashrate}</th>
          <th>${i.power}</th>
        </tr>
      </thead>
      <tbody>
        ${s.map(
    (r) => {
      var n, o, a, c;
      return l`<tr>
            <td>${te(r, e)}</td>
            <td>
              <span
                class="badge ${D(r.connection_state ?? r.status)}"
              >${N(r.connection_state ?? r.status, e)}</span>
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
}, gt = (s, e, t, i = {}) => {
  const r = s.miners;
  if (!t) return _t(r, e, i.hass);
  const n = r.find((d) => d.miner_id === t);
  if (!n) return _(e, !0);
  const o = [
    ["Manufacturer / Hersteller", n.manufacturer],
    ["Model / Modell", n.model],
    ["Firmware", n.firmware_version],
    ["Connection / Verbindung", n.connection_state],
    ["Observed / Beobachtet", n.observed_at]
  ], a = Object.entries(n.measurements ?? {}), c = Object.entries(n.counters ?? {});
  return l`<div class="miner-workspace">
    <div class="miner-tiles" role="list" aria-label=${e === "de" ? "Miner auswählen" : "Select miner"}>
      ${r.map(
    (d) => wt(d, d.miner_id === t, e, i.hass)
  )}
    </div>
    <div class="miner-content">
      <section class="surface miner-heading">
        <h2>${te(n, e)}</h2>
        <span class="badge ${n.available ? "available" : "unavailable"}">
          ${N(n.available ? "available" : "unavailable", e)}
        </span>
      </section>
      ${i.charts ? je(
    n,
    e,
    i.timeWindow ?? "24h",
    i.hass
  ) : u}
      <div class="grid">
        ${o.filter(([, d]) => d != null).map(
    ([d, p]) => l`<section class="surface">
              <div class="label">${d}</div>
              <div class="value">
                ${typeof p == "string" && p.includes("T") ? fe(p, e) : m("", p, e)}
              </div>
            </section>`
  )}
        ${a.map(
    ([d, p]) => {
      var h;
      return l`<section class="surface">
              <div class="label">${d.replaceAll("_", " ")}</div>
              <div class="value">
                ${$(
        p,
        e,
        void 0,
        (h = n.history_entities) == null ? void 0 : h[d],
        i.hass
      )}
              </div>
            </section>`;
    }
  )}
        ${c.map(
    ([d, p]) => {
      var h;
      return l`<section class="surface">
              <div class="label">${d.replaceAll("_", " ")}</div>
              <div class="value">
                ${$(
        p,
        e,
        void 0,
        (h = n.history_entities) == null ? void 0 : h[d],
        i.hass
      )}
              </div>
            </section>`;
    }
  )}
      </div>
    </div>
  </div>`;
}, wt = (s, e, t, i) => {
  var o, a, c, d, p, h, f;
  const r = [
    {
      label: "Hashrate",
      value: ((o = s.measurements) == null ? void 0 : o.hashrate) ?? s.hashrate
    },
    {
      label: t === "de" ? "ASIC-Temp." : "ASIC temp.",
      value: (a = s.measurements) == null ? void 0 : a.chip_temperature
    },
    {
      label: t === "de" ? "Leistung" : "Power",
      value: ((c = s.measurements) == null ? void 0 : c.power) ?? s.power
    },
    {
      label: t === "de" ? "Effizienz" : "Efficiency",
      value: (d = s.measurements) == null ? void 0 : d.efficiency_j_th
    }
  ], n = [
    (p = s.history_entities) == null ? void 0 : p.hashrate,
    (h = s.history_entities) == null ? void 0 : h.chip_temperature,
    (f = s.history_entities) == null ? void 0 : f.power,
    void 0
  ];
  return l`<section
    class="surface miner-tile ${e ? "selected" : ""}"
    role="listitem"
  >
    <button
      type="button"
      class="miner-tile-select"
      aria-pressed=${e}
      @click=${(b) => b.currentTarget.dispatchEvent(
    new CustomEvent("miner-change", {
      detail: s.miner_id,
      bubbles: !0,
      composed: !0
    })
  )}
    >
      <span>${te(s, t)}</span>
      ${s.available ? u : l`<span
            class="miner-warning"
            aria-label=${t === "de" ? "Miner hat ein Problem" : "Miner has a problem"}
            title=${t === "de" ? "Miner hat ein Problem" : "Miner has a problem"}
            >⚠</span
          >`}
      <span class="badge ${D(s.connection_state ?? s.quality)}">
        ${N(s.connection_state ?? s.quality, t)}
      </span>
    </button>
    <div class="miner-tile-values">
      ${r.map(
    (b, y) => l`<span
          ><span class="label">${b.label}</span>${$(
      b.value,
      t,
      y === 0 ? "H/s" : void 0,
      n[y],
      i
    )}</span
        >`
  )}
    </div>
  </section>`;
}, Ce = (s, e, t, i) => {
  var n, o, a, c, d;
  const r = s.account;
  return l`
  <section class="surface">
    <h2>${z(s.name ?? s.pool_id, e)}</h2>
    <span class="badge ${D(s.available ? "available" : "unavailable")}">
      ${N(s.available ? "available" : "unavailable", e)}
    </span>
    <dl>
      <dt class="label">${w(e).hashrate}</dt>
      <dd>
        ${$(
    s.hashrate,
    e,
    void 0,
    (n = s.history_entities) == null ? void 0 : n.hashrate,
    i
  )}
      </dd>
      <dt class="label">${e === "de" ? "Netzwerkanteil" : "Network share"}</dt>
      <dd>
        ${$(
    s.network_share,
    e,
    void 0,
    (o = s.history_entities) == null ? void 0 : o.network_share,
    i
  )}
      </dd>
      <dt class="label">${e === "de" ? "Blöcke (24h)" : "Blocks (24h)"}</dt>
      <dd>
        ${$(
    s.blocks_24h,
    e,
    void 0,
    (a = s.history_entities) == null ? void 0 : a.blocks_24h,
    i
  )}
      </dd>
      <dt class="label">${e === "de" ? "Blöcke (7d)" : "Blocks (7d)"}</dt>
      <dd>
        ${$(
    s.blocks_7d,
    e,
    void 0,
    (c = s.history_entities) == null ? void 0 : c.blocks_7d,
    i
  )}
      </dd>
    </dl>
    ${r ? l`<section class="account">
          <h3>${e === "de" ? "Worker-Vergleich" : "Worker comparison"}</h3>
          <p class="muted">
            ${e === "de" ? "Pool- und lokale Werte können unterschiedliche Mittelungsfenster haben." : "Pool and local values may use different averaging windows."}
          </p>
          ${(d = r.workers) != null && d.length ? l`<ul>
                ${r.workers.map((p) => {
    var b, y;
    const h = t.find(
      (se) => se.miner_id === p.miner_id
    ), f = p.hashrates;
    return l`<li>
                    <strong>${z(
      p.worker_id ?? p.miner_id,
      e
    )}</strong>
                    ·
                    ${e === "de" ? "Zuordnung:" : "Mapping:"}
                    ${z(p.mapping_status, e)}
                    <br />
                    ${e === "de" ? "Lokal:" : "Local:"}
                    ${$(
      (b = h == null ? void 0 : h.measurements) == null ? void 0 : b.hashrate,
      e,
      void 0,
      (y = h == null ? void 0 : h.history_entities) == null ? void 0 : y.hashrate,
      i
    )}
                    · ${e === "de" ? "Pool-Fenster:" : "Pool windows:"}
                    ${f == null ? void 0 : f.map(
      (se) => H(se, e)
    ).join(", ")}
                    <br />
                    ${e === "de" ? "Letzter Share:" : "Last share:"}
                    ${m(
      "last_share_at",
      p.last_share_at,
      e
    )}
                  </li>`;
  })}
              </ul>` : l`<p class="muted">
                ${e === "de" ? "Keine verifizierten Worker-Daten verfügbar." : "No verified worker data is available."}
              </p>`}
        </section>` : u}
  </section>
`;
}, At = (s, e, t, i = {}) => {
  const r = s.pools;
  if (r.length === 0) return _(e);
  if (t) {
    const n = r.find((o) => o.pool_id === t);
    return n ? l`${Ce(n, e, s.miners, i.hass)}
          ${i.charts ? Z(
      n,
      e,
      i.timeWindow,
      i.hass
    ) : u}` : _(e, !0);
  }
  return l`<div class="grid">${r.map(
    (n) => Ce(n, e, s.miners, i.hass)
  )}</div>
    ${i.charts ? Z(
    r[0] ?? {},
    e,
    i.timeWindow,
    i.hass
  ) : u}`;
}, De = (s) => Array.isArray(s) ? s : [s], U = (s, e) => {
  const t = s.history_entities;
  if (typeof t != "object" || t === null || Array.isArray(t))
    return;
  const i = t[e];
  return typeof i == "string" ? i : void 0;
}, xt = (s, e, t = {}) => {
  const i = De(s);
  return i.length === 0 ? _(e) : l`<div class="grid">
    ${i.flatMap((r) => [
    v(
      e === "de" ? "Blockhöhe" : "Block height",
      r.block_height,
      e,
      void 0,
      U(r, "block_height"),
      t.hass
    ),
    v(
      "Hashrate",
      r.hashrate_hs,
      e,
      "H/s",
      U(r, "network_hashrate"),
      t.hass
    ),
    v(
      "Difficulty",
      r.difficulty,
      e,
      void 0,
      U(r, "network_difficulty"),
      t.hass
    ),
    v(
      e === "de" ? "Mempool-Größe" : "Mempool size",
      r.mempool_size,
      e,
      void 0,
      U(r, "mempool_size"),
      t.hass
    ),
    v(
      e === "de" ? "Transaktionen" : "Transactions",
      r.transaction_count,
      e,
      void 0,
      U(r, "mempool_tx_count"),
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
    i[0] ?? {},
    e,
    t.timeWindow,
    t.hass
  ) : u}
  </div>`;
}, kt = (s, e, t = {}) => {
  const i = De(s);
  return i.length === 0 ? _(e) : l`<div class="grid">
    ${i.map(
    (r) => l`<section class="surface">
        <h2>${z(r.name, e)}</h2>
        <span class="badge ${D(r.quality ?? r.available)}">
          ${N(r.quality ?? r.available, e)}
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
      U(r, "price_per_kwh"),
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
            </span>` : u}
        <p class="muted">
          ${e === "de" ? "Fehlende Kosten werden nicht im Frontend berechnet; M04 bleibt die fachliche Quelle." : "Missing costs are not calculated in the frontend; M04 remains the authoritative source."}
        </p>
      </section>`
  )}
    ${t.charts ? Z(
    i[0] ?? {},
    e,
    t.timeWindow,
    t.hass
  ) : u}
  </div>`;
}, Et = (s, e) => l`<div class="grid">
  ${v(
  "Schema",
  s.schema_version,
  e
)}
  <section class="surface">
    <div class="label">${e === "de" ? "Generiert" : "Generated"}</div>
    <div class="value">${fe(s.generated_at, e)}</div>
  </section>
  <section class="surface">
    <div class="label">${e === "de" ? "Fähigkeiten" : "Capabilities"}</div>
    <div>${m("capabilities", s.capabilities, e)}</div>
  </section>
  <section class="surface">
    <div class="label">${e === "de" ? "Modus" : "Mode"}</div>
    <div class="value">
      ${w(e).readOnly}
    </div>
  </section>
</div>`, St = (s, e) => {
  var t;
  return l`<section class="surface">
  <h2>${e === "de" ? "Ereignis-Timeline" : "Event timeline"}</h2>
  <p class="muted">
    ${e === "de" ? "Historische Ereignisse sind noch von keiner verifizierten Datenquelle verfügbar. Aktuelle Zustandswarnungen bleiben davon getrennt." : "No verified data source currently provides historical events. Current state warnings remain separate."}
  </p>
  ${(t = s.alerts) != null && t.length ? l`<h3>${e === "de" ? "Aktuelle Warnungen" : "Current warnings"}</h3>
        <ul>
          ${s.alerts.map(
    (i) => l`<li>${i.message} (${i.section})</li>`
  )}
        </ul>` : u}
</section>`;
}, Ct = (s) => l`<section class="surface">
  <h2>${s === "de" ? "Zukünftige Steuerung" : "Future control"}</h2>
  <p class="muted">
    ${s === "de" ? "M03 ist ausschließlich lesend. Es sind keine Steueraktionen verfügbar." : "M03 is read-only. No control actions are available."}
  </p>
</section>`, Mt = (s, e, t, i = {}) => {
  switch (s) {
    case "miner":
      return e.capabilities.miners !== !0 ? _(t) : gt(e, t, i.minerId, i);
    case "pool":
      return e.capabilities.pools !== !0 ? _(t) : At(e, t, i.poolId, i);
    case "network":
      return e.capabilities.network !== !0 ? _(t) : xt(e.network, t, i);
    case "energy":
      return e.capabilities.energy !== !0 ? _(t) : kt(e.energy, t, i);
    case "events":
      return St(e, t);
    case "control":
      return Ct(t);
    case "diagnostics":
      return Et(e, t);
    default:
      return yt(e, t, i);
  }
}, Pt = (s, e) => fe(s.generated_at, e), Ht = [
  "overview",
  "miner",
  "pool",
  "network",
  "energy",
  "events",
  "control",
  "diagnostics"
], Q = class Q extends P {
  constructor() {
    super(...arguments), this.section = "overview", this.language = "en";
  }
  render() {
    return l`<nav aria-label=${this.language === "de" ? "Bereiche" : "Sections"}>
      ${Ht.map(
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
            ${ze(e, this.language)}
          </button>`
    )}
    </nav>`;
  }
};
Q.properties = {
  section: { type: String },
  language: { type: String }
}, Q.styles = X`
    nav {
      display: flex;
      flex-direction: row;
      gap: 4px;
      overflow-x: auto;
      padding: 8px;
    }
    button {
      background: transparent;
      border: 0;
      border-radius: 8px;
      color: var(--secondary-text-color);
      cursor: pointer;
      font: inherit;
      flex: 0 0 auto;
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
  `;
let le = Q;
customElements.get("mining-sidebar") || customElements.define("mining-sidebar", le);
const Y = class Y extends P {
  constructor() {
    super(...arguments), this.section = "overview", this.store = new nt(), this.connectionGeneration = 0, this.selectedMiner = "", this.timeWindow = "24h";
  }
  connectedCallback() {
    super.connectedCallback(), this.unsubscribeStore = this.store.subscribe(() => this.requestUpdate());
  }
  disconnectedCallback() {
    var e, t;
    super.disconnectedCallback(), this.connectionGeneration += 1, (e = this.unsubscribeStore) == null || e.call(this), (t = this.unsubscribeSocket) == null || t.call(this), this.unsubscribeStore = void 0, this.unsubscribeSocket = void 0, this.currentConnection = void 0;
  }
  updated(e) {
    e.has("hass") && this.hass && this.connect();
  }
  async connect() {
    var i;
    if (!this.hass || this.hass.connection === this.currentConnection) return;
    const e = ++this.connectionGeneration, t = this.hass.connection;
    this.currentConnection = this.hass.connection, (i = this.unsubscribeSocket) == null || i.call(this), this.store.begin();
    try {
      const r = new pt(t), n = await r.getSnapshot();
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
    this.store.replace(e), (!this.selectedMiner || !e.miners.some((i) => i.miner_id === this.selectedMiner)) && (this.selectedMiner = ((t = e.miners[0]) == null ? void 0 : t.miner_id) ?? "");
  }
  render() {
    var r;
    const e = ct((r = this.hass) == null ? void 0 : r.language), t = w(e), i = this.store.get();
    return l`<div class="shell">
      <aside>
        <mining-sidebar
          .section=${this.section}
          .language=${e}
          @section-change=${(n) => this.section = n.detail}
        ></mining-sidebar>
      </aside>
      <button
        type="button"
        class="menu-toggle"
        aria-label=${e === "de" ? "Home-Assistant-Menü öffnen" : "Open Home Assistant menu"}
        title=${e === "de" ? "Home-Assistant-Menü öffnen" : "Open Home Assistant menu"}
        @click=${() => this.toggleMenu()}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z"></path>
        </svg>
      </button>
      <main
        @miner-change=${(n) => this.changeMiner(n.detail)}
      >
        <header>
          <div>
            <h1>${t.title}</h1>
            ${i.snapshot ? l`<p class="muted">
                  ${t.updated}: ${Pt(i.snapshot, e)}
                </p>` : u}
          </div>
          <span class="readonly">${t.readOnly}</span>
        </header>
        ${i.snapshot ? l`<div class="dashboard-tools" aria-label=${e === "de" ? "Dashboard-Auswahl" : "Dashboard selection"}>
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
            </div>` : u}
        <h2>${ze(this.section, e)}</h2>
        ${this.content(i.loading, i.error, i.snapshot, e, t)}
      </main>
    </div>`;
  }
  content(e, t, i, r, n) {
    return t ? l`<p class="error" role="alert">${n.noConnection}: ${t}</p>` : e || !i ? l`<p class="muted" role="status">${n.loading}</p>` : Mt(this.section, i, r, {
      minerId: this.selectedMiner,
      charts: !0,
      timeWindow: this.timeWindow,
      hass: this.hass
    });
  }
  changeMiner(e) {
    this.selectedMiner = e, this.section = this.section === "overview" ? "miner" : this.section, this.requestUpdate();
  }
  changeTimeWindow(e) {
    this.timeWindow = e, this.requestUpdate();
  }
  toggleMenu() {
    this.dispatchEvent(
      new CustomEvent("hass-toggle-menu", {
        bubbles: !0,
        composed: !0
      })
    );
  }
};
Y.properties = {
  hass: { attribute: !1 },
  section: { state: !0 }
}, Y.styles = [
  ut,
  X`
      .shell {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        min-height: 100vh;
      }
      aside {
        border-bottom: 1px solid var(--divider-color);
        background: var(--sidebar-background, var(--primary-background-color));
        padding-left: 52px;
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
        align-items: center;
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 50%;
        box-shadow: 0 1px 4px rgb(0 0 0 / 20%);
        color: var(--primary-text-color);
        cursor: pointer;
        display: inline-flex;
        font: inherit;
        font-size: 1.4rem;
        height: 40px;
        justify-content: center;
        inset: 12px auto auto 12px;
        padding: 0;
        position: fixed;
        width: 40px;
        z-index: 4;
      }
      .menu-toggle:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 2px;
      }
      .menu-toggle svg {
        fill: currentColor;
        height: 24px;
        width: 24px;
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
        main {
          padding: 16px;
        }
      }
    `
];
let de = Y;
customElements.get("mining-dashboard") || customElements.define("mining-dashboard", de);
export {
  de as MiningDashboard
};
