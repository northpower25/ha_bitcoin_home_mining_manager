/*! Bitcoin Home Mining Manager Frontend v0.1.0 */
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Y = globalThis, me = Y.ShadowRoot && (Y.ShadyCSS === void 0 || Y.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, $e = Symbol(), _e = /* @__PURE__ */ new WeakMap();
let Ne = class {
  constructor(e, t, i) {
    if (this._$cssResult$ = !0, i !== $e) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (me && e === void 0) {
      const i = t !== void 0 && t.length === 1;
      i && (e = _e.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && _e.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Ge = (r) => new Ne(typeof r == "string" ? r : r + "", void 0, $e), ae = (r, ...e) => {
  const t = r.length === 1 ? r[0] : e.reduce((i, s, n) => i + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + r[n + 1], r[0]);
  return new Ne(t, r, $e);
}, Ke = (r, e) => {
  if (me) r.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), s = Y.litNonce;
    s !== void 0 && i.setAttribute("nonce", s), i.textContent = t.cssText, r.appendChild(i);
  }
}, ge = me ? (r) => r : (r) => r instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return Ge(t);
})(r) : r;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Ze, defineProperty: Xe, getOwnPropertyDescriptor: Je, getOwnPropertyNames: Ye, getOwnPropertySymbols: Qe, getPrototypeOf: et } = Object, k = globalThis, we = k.trustedTypes, tt = we ? we.emptyScript : "", le = k.reactiveElementPolyfillSupport, F = (r, e) => r, pe = { toAttribute(r, e) {
  switch (e) {
    case Boolean:
      r = r ? tt : null;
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
} }, ze = (r, e) => !Ze(r, e), Ae = { attribute: !0, type: String, converter: pe, reflect: !1, useDefault: !1, hasChanged: ze };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), k.litPropertyMetadata ?? (k.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let D = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = Ae) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = Symbol(), s = this.getPropertyDescriptor(e, i, t);
      s !== void 0 && Xe(this.prototype, e, s);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: s, set: n } = Je(this.prototype, e) ?? { get() {
      return this[t];
    }, set(o) {
      this[t] = o;
    } };
    return { get: s, set(o) {
      const a = s == null ? void 0 : s.call(this);
      n == null || n.call(this, o), this.requestUpdate(e, a, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? Ae;
  }
  static _$Ei() {
    if (this.hasOwnProperty(F("elementProperties"))) return;
    const e = et(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(F("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(F("properties"))) {
      const t = this.properties, i = [...Ye(t), ...Qe(t)];
      for (const s of i) this.createProperty(s, t[s]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [i, s] of t) this.elementProperties.set(i, s);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, i] of this.elementProperties) {
      const s = this._$Eu(t, i);
      s !== void 0 && this._$Eh.set(s, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const i = new Set(e.flat(1 / 0).reverse());
      for (const s of i) t.unshift(ge(s));
    } else e !== void 0 && t.push(ge(e));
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
    return Ke(e, this.constructor.elementStyles), e;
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
    const i = this.constructor.elementProperties.get(e), s = this.constructor._$Eu(e, i);
    if (s !== void 0 && i.reflect === !0) {
      const o = (((n = i.converter) == null ? void 0 : n.toAttribute) !== void 0 ? i.converter : pe).toAttribute(t, i.type);
      this._$Em = e, o == null ? this.removeAttribute(s) : this.setAttribute(s, o), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var n, o;
    const i = this.constructor, s = i._$Eh.get(e);
    if (s !== void 0 && this._$Em !== s) {
      const a = i.getPropertyOptions(s), l = typeof a.converter == "function" ? { fromAttribute: a.converter } : ((n = a.converter) == null ? void 0 : n.fromAttribute) !== void 0 ? a.converter : pe;
      this._$Em = s;
      const d = l.fromAttribute(t, a.type);
      this[s] = d ?? ((o = this._$Ej) == null ? void 0 : o.get(s)) ?? d, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, s = !1, n) {
    var o;
    if (e !== void 0) {
      const a = this.constructor;
      if (s === !1 && (n = this[e]), i ?? (i = a.getPropertyOptions(e)), !((i.hasChanged ?? ze)(n, t) || i.useDefault && i.reflect && n === ((o = this._$Ej) == null ? void 0 : o.get(e)) && !this.hasAttribute(a._$Eu(e, i)))) return;
      this.C(e, t, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: i, reflect: s, wrapped: n }, o) {
    i && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, o ?? t ?? this[e]), n !== !0 || o !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (t = void 0), this._$AL.set(e, t)), s === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
      const s = this.constructor.elementProperties;
      if (s.size > 0) for (const [n, o] of s) {
        const { wrapped: a } = o, l = this[n];
        a !== !0 || this._$AL.has(n) || l === void 0 || this.C(n, void 0, o, l);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (i = this._$EO) == null || i.forEach((s) => {
        var n;
        return (n = s.hostUpdate) == null ? void 0 : n.call(s);
      }), this.update(t)) : this._$EM();
    } catch (s) {
      throw e = !1, this._$EM(), s;
    }
    e && this._$AE(t);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    var t;
    (t = this._$EO) == null || t.forEach((i) => {
      var s;
      return (s = i.hostUpdated) == null ? void 0 : s.call(i);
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
D.elementStyles = [], D.shadowRootOptions = { mode: "open" }, D[F("elementProperties")] = /* @__PURE__ */ new Map(), D[F("finalized")] = /* @__PURE__ */ new Map(), le == null || le({ ReactiveElement: D }), (k.reactiveElementVersions ?? (k.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const B = globalThis, xe = (r) => r, Q = B.trustedTypes, ke = Q ? Q.createPolicy("lit-html", { createHTML: (r) => r }) : void 0, De = "$lit$", x = `lit$${Math.random().toFixed(9).slice(2)}$`, je = "?" + x, it = `<${je}>`, H = document, q = () => H.createComment(""), G = (r) => r === null || typeof r != "object" && typeof r != "function", ve = Array.isArray, st = (r) => ve(r) || typeof (r == null ? void 0 : r[Symbol.iterator]) == "function", he = `[ 	
\f\r]`, I = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Ee = /-->/g, Se = />/g, S = RegExp(`>|${he}(?:([^\\s"'>=/]+)(${he}*=${he}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Me = /'/g, Ce = /"/g, Re = /^(?:script|style|textarea|title)$/i, rt = (r) => (e, ...t) => ({ _$litType$: r, strings: e, values: t }), u = rt(1), R = Symbol.for("lit-noChange"), f = Symbol.for("lit-nothing"), Pe = /* @__PURE__ */ new WeakMap(), P = H.createTreeWalker(H, 129);
function Ve(r, e) {
  if (!ve(r) || !r.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ke !== void 0 ? ke.createHTML(e) : e;
}
const nt = (r, e) => {
  const t = r.length - 1, i = [];
  let s, n = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = I;
  for (let a = 0; a < t; a++) {
    const l = r[a];
    let d, c, h = -1, p = 0;
    for (; p < l.length && (o.lastIndex = p, c = o.exec(l), c !== null); ) p = o.lastIndex, o === I ? c[1] === "!--" ? o = Ee : c[1] !== void 0 ? o = Se : c[2] !== void 0 ? (Re.test(c[2]) && (s = RegExp("</" + c[2], "g")), o = S) : c[3] !== void 0 && (o = S) : o === S ? c[0] === ">" ? (o = s ?? I, h = -1) : c[1] === void 0 ? h = -2 : (h = o.lastIndex - c[2].length, d = c[1], o = c[3] === void 0 ? S : c[3] === '"' ? Ce : Me) : o === Ce || o === Me ? o = S : o === Ee || o === Se ? o = I : (o = S, s = void 0);
    const $ = o === S && r[a + 1].startsWith("/>") ? " " : "";
    n += o === I ? l + it : h >= 0 ? (i.push(d), l.slice(0, h) + De + l.slice(h) + x + $) : l + x + (h === -2 ? a : $);
  }
  return [Ve(r, n + (r[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class K {
  constructor({ strings: e, _$litType$: t }, i) {
    let s;
    this.parts = [];
    let n = 0, o = 0;
    const a = e.length - 1, l = this.parts, [d, c] = nt(e, t);
    if (this.el = K.createElement(d, i), P.currentNode = this.el.content, t === 2 || t === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (s = P.nextNode()) !== null && l.length < a; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const h of s.getAttributeNames()) if (h.endsWith(De)) {
          const p = c[o++], $ = s.getAttribute(h).split(x), y = /([.?@])?(.*)/.exec(p);
          l.push({ type: 1, index: n, name: y[2], strings: $, ctor: y[1] === "." ? at : y[1] === "?" ? ct : y[1] === "@" ? lt : ce }), s.removeAttribute(h);
        } else h.startsWith(x) && (l.push({ type: 6, index: n }), s.removeAttribute(h));
        if (Re.test(s.tagName)) {
          const h = s.textContent.split(x), p = h.length - 1;
          if (p > 0) {
            s.textContent = Q ? Q.emptyScript : "";
            for (let $ = 0; $ < p; $++) s.append(h[$], q()), P.nextNode(), l.push({ type: 2, index: ++n });
            s.append(h[p], q());
          }
        }
      } else if (s.nodeType === 8) if (s.data === je) l.push({ type: 2, index: n });
      else {
        let h = -1;
        for (; (h = s.data.indexOf(x, h + 1)) !== -1; ) l.push({ type: 7, index: n }), h += x.length - 1;
      }
      n++;
    }
  }
  static createElement(e, t) {
    const i = H.createElement("template");
    return i.innerHTML = e, i;
  }
}
function V(r, e, t = r, i) {
  var o, a;
  if (e === R) return e;
  let s = i !== void 0 ? (o = t._$Co) == null ? void 0 : o[i] : t._$Cl;
  const n = G(e) ? void 0 : e._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== n && ((a = s == null ? void 0 : s._$AO) == null || a.call(s, !1), n === void 0 ? s = void 0 : (s = new n(r), s._$AT(r, t, i)), i !== void 0 ? (t._$Co ?? (t._$Co = []))[i] = s : t._$Cl = s), s !== void 0 && (e = V(r, s._$AS(r, e.values), s, i)), e;
}
class ot {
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
    const { el: { content: t }, parts: i } = this._$AD, s = ((e == null ? void 0 : e.creationScope) ?? H).importNode(t, !0);
    P.currentNode = s;
    let n = P.nextNode(), o = 0, a = 0, l = i[0];
    for (; l !== void 0; ) {
      if (o === l.index) {
        let d;
        l.type === 2 ? d = new Z(n, n.nextSibling, this, e) : l.type === 1 ? d = new l.ctor(n, l.name, l.strings, this, e) : l.type === 6 && (d = new ht(n, this, e)), this._$AV.push(d), l = i[++a];
      }
      o !== (l == null ? void 0 : l.index) && (n = P.nextNode(), o++);
    }
    return P.currentNode = H, s;
  }
  p(e) {
    let t = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, t), t += i.strings.length - 2) : i._$AI(e[t])), t++;
  }
}
class Z {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, i, s) {
    this.type = 2, this._$AH = f, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = i, this.options = s, this._$Cv = (s == null ? void 0 : s.isConnected) ?? !0;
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
    e = V(this, e, t), G(e) ? e === f || e == null || e === "" ? (this._$AH !== f && this._$AR(), this._$AH = f) : e !== this._$AH && e !== R && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : st(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== f && G(this._$AH) ? this._$AA.nextSibling.data = e : this.T(H.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var n;
    const { values: t, _$litType$: i } = e, s = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = K.createElement(Ve(i.h, i.h[0]), this.options)), i);
    if (((n = this._$AH) == null ? void 0 : n._$AD) === s) this._$AH.p(t);
    else {
      const o = new ot(s, this), a = o.u(this.options);
      o.p(t), this.T(a), this._$AH = o;
    }
  }
  _$AC(e) {
    let t = Pe.get(e.strings);
    return t === void 0 && Pe.set(e.strings, t = new K(e)), t;
  }
  k(e) {
    ve(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, s = 0;
    for (const n of e) s === t.length ? t.push(i = new Z(this.O(q()), this.O(q()), this, this.options)) : i = t[s], i._$AI(n), s++;
    s < t.length && (this._$AR(i && i._$AB.nextSibling, s), t.length = s);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, t); e !== this._$AB; ) {
      const s = xe(e).nextSibling;
      xe(e).remove(), e = s;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class ce {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, i, s, n) {
    this.type = 1, this._$AH = f, this._$AN = void 0, this.element = e, this.name = t, this._$AM = s, this.options = n, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = f;
  }
  _$AI(e, t = this, i, s) {
    const n = this.strings;
    let o = !1;
    if (n === void 0) e = V(this, e, t, 0), o = !G(e) || e !== this._$AH && e !== R, o && (this._$AH = e);
    else {
      const a = e;
      let l, d;
      for (e = n[0], l = 0; l < n.length - 1; l++) d = V(this, a[i + l], t, l), d === R && (d = this._$AH[l]), o || (o = !G(d) || d !== this._$AH[l]), d === f ? e = f : e !== f && (e += (d ?? "") + n[l + 1]), this._$AH[l] = d;
    }
    o && !s && this.j(e);
  }
  j(e) {
    e === f ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class at extends ce {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === f ? void 0 : e;
  }
}
class ct extends ce {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== f);
  }
}
class lt extends ce {
  constructor(e, t, i, s, n) {
    super(e, t, i, s, n), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = V(this, e, t, 0) ?? f) === R) return;
    const i = this._$AH, s = e === f && i !== f || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, n = e !== f && (i === f || s);
    s && this.element.removeEventListener(this.name, this, i), n && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class ht {
  constructor(e, t, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    V(this, e);
  }
}
const de = B.litHtmlPolyfillSupport;
de == null || de(K, Z), (B.litHtmlVersions ?? (B.litHtmlVersions = [])).push("3.3.3");
const dt = (r, e, t) => {
  const i = (t == null ? void 0 : t.renderBefore) ?? e;
  let s = i._$litPart$;
  if (s === void 0) {
    const n = (t == null ? void 0 : t.renderBefore) ?? null;
    i._$litPart$ = s = new Z(e.insertBefore(q(), n), n, void 0, t ?? {});
  }
  return s._$AI(r), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const T = globalThis;
class O extends D {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = dt(t, this.renderRoot, this.renderOptions);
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
var Ue;
O._$litElement$ = !0, O.finalized = !0, (Ue = T.litElementHydrateSupport) == null || Ue.call(T, { LitElement: O });
const ue = T.litElementPolyfillSupport;
ue == null || ue({ LitElement: O });
(T.litElementVersions ?? (T.litElementVersions = [])).push("4.2.2");
const Le = [
  "overview",
  "miner",
  "pool",
  "network",
  "energy"
], ut = (r) => {
  var i, s;
  if (typeof r != "object" || r === null || !("type" in r) || ![
    "custom:bitcoin-mining-card",
    "custom:mining-manager-card"
  ].includes(r.type))
    throw new Error("Invalid mining manager card config");
  const e = r;
  if (!Le.includes(e.view ?? "overview"))
    throw new Error("Invalid mining manager card view");
  const t = e.view ?? "overview";
  if (t === "miner" && !((i = e.miner_id) != null && i.trim()))
    throw new Error("miner_id is required for the miner view");
  if (t === "pool" && !((s = e.pool_id) != null && s.trim()))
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
class pt {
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
const ft = (r) => {
  const e = r.last_updated ?? r.lu ?? r.last_changed ?? r.lc;
  if (typeof e == "number" && Number.isFinite(e))
    return e * 1e3;
  if (typeof e == "string") {
    const t = Date.parse(e);
    return Number.isFinite(t) ? t : null;
  }
  return null;
}, mt = (r) => {
  const e = {};
  for (const [t, i] of Object.entries(r)) {
    const s = i.map((n) => {
      const o = ft(n), a = n.state ?? n.s, l = typeof a == "number" ? a : Number(a);
      return {
        timestamp: o ?? 0,
        value: Number.isFinite(l) ? l : null
      };
    }).filter((n) => n.timestamp > 0).sort((n, o) => n.timestamp - o.timestamp);
    e[t] = $t(s);
  }
  return e;
}, $t = (r, e = 500) => {
  if (r.length <= e) return r;
  const t = Math.max(1, Math.floor(e / 5)), i = Math.ceil(r.length / t), s = [];
  for (let n = 0; n < r.length; n += i) {
    const o = r.slice(n, n + i), a = o.filter(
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
    s.push(...d.values());
  }
  return s.sort((n, o) => n.timestamp - o.timestamp);
}, vt = (r) => {
  const e = {}, t = (i) => {
    if (typeof i == "object" && i !== null && "history_entities" in i) {
      const s = i.history_entities;
      if (typeof s != "object" || s === null) return;
      for (const [n, o] of Object.entries(s))
        typeof o == "string" && (e[`${n}:${o}`] = o);
    }
  };
  return r.miners.forEach(t), r.pools.forEach(t), (Array.isArray(r.network) ? r.network : [r.network]).forEach(
    t
  ), (Array.isArray(r.energy) ? r.energy : [r.energy]).forEach(
    t
  ), e;
}, Ie = ae`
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
`, bt = {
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
}, yt = {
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
}, _t = (r) => r != null && r.toLowerCase().startsWith("de") ? "de" : "en", g = (r) => r === "de" ? bt : yt, w = (r) => typeof r == "object" && r !== null && !Array.isArray(r), Te = (r) => w(r) ? r.schema_version === 1 && (typeof r.generated_at == "string" || r.generated_at === null) && w(r.capabilities) && w(r.fleet) && Array.isArray(r.miners) && Array.isArray(r.pools) && (r.alerts === void 0 || Array.isArray(r.alerts) && r.alerts.every(
  (e) => w(e) && typeof e.code == "string" && typeof e.section == "string" && typeof e.severity == "string" && typeof e.message == "string"
)) && (w(r.network) || Array.isArray(r.network) && r.network.every((e) => w(e))) && (w(r.energy) || Array.isArray(r.energy) && r.energy.every((e) => w(e))) : !1, M = "bitcoin_home_mining_manager/dashboard";
class We {
  constructor(e) {
    this.connection = e;
  }
  async getSnapshot() {
    const e = await this.connection.sendMessagePromise({
      type: `${M}/get`
    });
    if (!Te(e))
      throw new Error("Invalid mining dashboard response");
    return e;
  }
  getMiners() {
    return this.connection.sendMessagePromise({ type: `${M}/miners` }).then((e) => e.miners);
  }
  getMiner(e) {
    return this.connection.sendMessagePromise({
      type: `${M}/miner`,
      miner_id: e
    }).then((t) => t.miner);
  }
  getPools() {
    return this.connection.sendMessagePromise({ type: `${M}/pools` }).then((e) => e.pools);
  }
  getNetwork() {
    return this.connection.sendMessagePromise({
      type: `${M}/network`
    }).then((e) => e.network);
  }
  getEnergy() {
    return this.connection.sendMessagePromise({
      type: `${M}/energy`
    }).then((e) => e.energy);
  }
  async subscribe(e) {
    return await this.connection.subscribeMessage(
      (i) => {
        const s = typeof i == "object" && i !== null && "event" in i ? i.event : i;
        Te(s) && e(s);
      },
      { type: `${M}/subscribe` }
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
    }[t], s = new Date(
      i === null ? 0 : Date.now() - i * 60 * 60 * 1e3
    ).toISOString(), n = [...new Set(e)].slice(0, 48), o = {};
    for (let a = 0; a < n.length; a += 12) {
      const l = await this.connection.sendMessagePromise({
        type: "history/history_during_period",
        start_time: s,
        entity_ids: n.slice(a, a + 12),
        minimal_response: !1,
        no_attributes: !0,
        significant_changes_only: !0
      });
      Object.assign(o, mt(l));
    }
    return o;
  }
}
const E = (r) => r === "de" ? "Unbekannt" : "Unknown", gt = (r) => typeof r == "object" && r !== null && "value" in r ? r.value : r, b = (r, e, t, i = 2) => {
  const s = gt(r);
  if (typeof s != "number" || !Number.isFinite(s))
    return E(e);
  const n = new Intl.NumberFormat(e, {
    maximumFractionDigits: i
  }).format(s), o = typeof r == "object" && r !== null && "unit" in r ? r.unit : t;
  return o ? `${n} ${o}` : n;
}, Fe = (r, e) => {
  if (!r) return E(e);
  const t = new Date(r);
  return Number.isNaN(t.valueOf()) ? E(e) : new Intl.DateTimeFormat(e, {
    dateStyle: "short",
    timeStyle: "medium"
  }).format(t);
}, j = (r, e) => r == null || r === "" ? E(e) : typeof r == "string" || typeof r == "number" ? String(r) : E(e), m = (r, e, t) => {
  if (e == null) return E(t);
  if (typeof e == "object" && "value" in e && ("unit" in e || "quality" in e))
    return b(e, t);
  if (typeof e == "number")
    return b(e, t, wt(r));
  if (typeof e == "boolean") return e ? t === "de" ? "Ja" : "Yes" : t === "de" ? "Nein" : "No";
  if (Array.isArray(e))
    return e.length === 0 ? E(t) : e.map((i) => m("", i, t)).join(" • ");
  if (typeof e == "object") {
    const i = Object.entries(e);
    return i.length === 0 ? E(t) : i.map(([s, n]) => `${s.replaceAll("_", " ")}: ${m(s, n, t)}`).join(", ");
  }
  return j(e, t);
}, wt = (r) => {
  if (r.includes("power")) return "W";
  if (r.includes("temperature")) return "°C";
  if (r.includes("hashrate")) return "H/s";
}, L = (r, e) => {
  const i = typeof r == "string" ? {
    available: ["Verfügbar", "Available"],
    valid: ["Verfügbar", "Available"],
    online: ["Online", "Online"],
    offline: ["Offline", "Offline"],
    unknown: ["Unbekannt", "Unknown"],
    unavailable: ["Nicht verfügbar", "Unavailable"],
    stale: ["Veraltet", "Stale"]
  }[r] : void 0;
  return (i == null ? void 0 : i[e === "de" ? 0 : 1]) ?? (e === "de" ? "Unbekannt" : "Unknown");
}, X = (r) => r === "available" || r === "valid" || r === "online" ? "available" : r === "offline" ? "unavailable" : r === "unavailable" || r === "stale" ? r : "unknown";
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
    const i = Math.min(this.viewport[1] - this.viewport[0], t - e), s = Math.min(
      t,
      Math.max(e + i, this.viewport[1])
    ), n = Math.max(e, Math.min(s - i, this.viewport[0]));
    this.viewport = [n, s], this.cursor !== null && (this.cursor = Math.max(e, Math.min(t, this.cursor)));
  }
  getViewport() {
    return this.viewport;
  }
  zoom(e, t) {
    const i = this.viewport;
    if (!i || !this.extent) return;
    const s = Math.min(e, t), n = Math.max(e, t);
    n - s < 5e-3 || (this.viewport = [
      i[0] + s * (i[1] - i[0]),
      i[0] + n * (i[1] - i[0])
    ]);
  }
  pan(e, t) {
    const i = this.viewport, s = this.extent;
    if (!i || !s) return;
    const n = i[1] - i[0];
    let o = i[0] + (e - t) * n;
    o = Math.max(s[0], Math.min(s[1] - n, o)), this.viewport = [o, o + n];
  }
  reset() {
    this.viewport = this.extent, this.cursor = null;
  }
}
const N = 760, C = 230, z = 48, J = 44, A = 12, W = 30, re = class re extends O {
  constructor() {
    super(...arguments), this.history = {}, this.language = "en", this.timeWindow = "24h", this.markers = [], this.sync = new Oe(), this.hiddenSeries = /* @__PURE__ */ new Set();
  }
  willUpdate(e) {
    e.has("timeWindow") && (this.sync = new Oe());
  }
  render() {
    const e = this.language, t = this.series(), i = t.flatMap((o) => o.points).map((o) => o.timestamp);
    if (i.length === 0)
      return u`<section class="surface">
        <h2>${e === "de" ? "Synchronisierte Verläufe" : "Synchronized history"}</h2>
        <p class="muted" role="status">
          ${e === "de" ? "Keine Recorder-Daten für die freigegebenen Entitäten im gewählten Zeitraum." : "No recorder data for the allow-listed entities in the selected period."}
        </p>
      </section>`;
    this.sync.setExtent(Math.min(...i), Math.max(...i));
    const s = this.sync.getViewport();
    if (!s) return f;
    const n = [
      {
        title: "Hashrate",
        series: t.filter(
          (o) => ["hashrate", "pool_hashrate"].includes(o.key)
        )
      },
      {
        title: e === "de" ? "Temperatur und Hardware" : "Temperature and hardware",
        series: t.filter(
          (o) => ["chip_temperature", "vr_temperature", "power"].includes(o.key)
        )
      },
      {
        title: e === "de" ? "Effizienz" : "Efficiency",
        series: t.filter((o) => o.key === "efficiency")
      }
    ].filter((o) => o.series.length > 0);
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
        ${n.map((o) => this.chart(o.title, o.series, s))}
      </div>
    </section>`;
  }
  series() {
    var o;
    const e = ((o = this.miner) == null ? void 0 : o.history_entities) ?? {}, t = [], i = (a, l, d, c, h = "left") => {
      const p = e[a];
      p && t.push({
        key: a,
        label: l,
        unit: d,
        color: c,
        axis: h,
        points: this.history[p] ?? []
      });
    };
    i(
      "hashrate",
      this.language === "de" ? "Lokale Hashrate" : "Local hashrate",
      "H/s",
      "var(--purple-color, #b18aff)"
    ), i(
      "power",
      this.language === "de" ? "Leistung" : "Power",
      "W",
      "var(--orange-color, #ffb35b)",
      "right"
    ), i(
      "chip_temperature",
      this.language === "de" ? "ASIC-Temperatur" : "ASIC temperature",
      "°C",
      "var(--cyan-color, #4bd6dd)"
    ), i(
      "vr_temperature",
      this.language === "de" ? "VR-Temperatur" : "VR temperature",
      "°C",
      "var(--warning-color, #ffb35b)"
    ), i(
      "efficiency",
      this.language === "de" ? "Effizienz" : "Efficiency",
      "J/TH",
      "var(--success-color, #6be3aa)"
    );
    const s = e.hashrate, n = e.power;
    if (s && n) {
      const a = new Map(
        (this.history[n] ?? []).map((d) => [
          d.timestamp,
          d.value
        ])
      ), l = (this.history[s] ?? []).map((d) => {
        const c = a.get(d.timestamp), h = d.value !== null && d.value > 0 && c !== void 0 && c !== null ? c * 1e12 / d.value : null;
        return { timestamp: d.timestamp, value: h };
      }).filter((d) => d.value !== null);
      l.length > 0 && !t.some((d) => d.key === "efficiency") && t.push({
        key: "efficiency",
        label: this.language === "de" ? "Effizienz (berechnet)" : "Efficiency (calculated)",
        unit: "J/TH",
        color: "var(--success-color, #6be3aa)",
        axis: "left",
        points: l
      });
    }
    return t;
  }
  chart(e, t, i) {
    const s = t.map((c) => ({
      ...c,
      points: c.points.filter(
        (h) => h.timestamp >= i[0] && h.timestamp <= i[1]
      )
    })), n = (c) => s.filter((h) => !this.hiddenSeries.has(h.key) && h.axis === c).flatMap(
      (h) => h.points.flatMap(
        (p) => p.value !== null && Number.isFinite(p.value) ? [p.value] : []
      )
    ), o = (c) => {
      const h = n(c);
      if (h.length === 0) return [0, 1];
      let p = Math.min(...h), $ = Math.max(...h);
      p === $ && (p -= Math.abs(p || 1) * 0.1, $ += Math.abs($ || 1) * 0.1);
      const y = ($ - p) * 0.1;
      return [p - y, $ + y];
    }, a = { left: o("left"), right: o("right") }, l = (c) => z + (c - i[0]) / (i[1] - i[0]) * (N - z - J), d = (c, h) => A + (a[h][1] - c) / (a[h][1] - a[h][0]) * (C - A - W);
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
            ${c.label}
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
      const p = A + h * (C - A - W) / 4, $ = a.left[1] - h * (a.left[1] - a.left[0]) / 4;
      return u`<line
              class="grid-line"
              x1=${z}
              x2=${N - J}
              y1=${p}
              y2=${p}
            ></line>
            <text class="axis-label" x=${z - 5} y=${p + 3} text-anchor="end">
              ${$.toFixed(1)}
            </text>`;
    })}
        ${Array.from({ length: 4 }, (c, h) => {
      const p = i[0] + h * (i[1] - i[0]) / 3;
      return u`<text
            class="axis-label"
            x=${l(p)}
            y=${C - 8}
            text-anchor="middle"
          >
            ${this.formatTime(p)}
          </text>`;
    })}
        ${s.filter((c) => !this.hiddenSeries.has(c.key)).map(
      (c) => u`<path
              class="series-path"
              stroke=${c.color}
              d=${this.path(c.points, l, (h) => d(h, c.axis))}
            ></path>`
    )}
        ${t.some((c) => c.axis === "right") ? Array.from({ length: 5 }, (c, h) => {
      const p = A + h * (C - A - W) / 4, $ = a.right[1] - h * (a.right[1] - a.right[0]) / 4;
      return u`<text
                class="axis-label"
                x=${N - J + 5}
                y=${p + 3}
              >
                ${$.toFixed(1)}
              </text>`;
    }) : f}
        ${this.markers.filter(
      (c) => c.timestamp >= i[0] && c.timestamp <= i[1]
    ).map(
      (c) => u`<line
                class="marker"
                x1=${l(c.timestamp)}
                x2=${l(c.timestamp)}
                y1=${A}
                y2=${C - W}
              ><title>${c.title}</title></line>`
    )}
        ${this.sync.cursor !== null ? u`<line
              class="cursor"
              x1=${l(this.sync.cursor)}
              x2=${l(this.sync.cursor)}
              y1=${A}
              y2=${C - W}
            ></line>` : f}
      </svg>
      <p class="muted detail" aria-live="polite">
        ${this.describe(t)}
      </p>
    </section>`;
  }
  path(e, t, i) {
    let s = "", n = !1;
    for (const o of e) {
      if (o.value === null) {
        n = !1;
        continue;
      }
      s += `${n ? "L" : "M"}${t(o.timestamp).toFixed(2)},${i(o.value).toFixed(2)} `, n = !0;
    }
    return s;
  }
  describe(e) {
    const t = this.sync.cursor;
    if (t === null)
      return this.language === "de" ? "Cursor im Diagramm bewegen oder antippen." : "Move or tap within the chart to inspect the shared cursor.";
    const i = e.filter((s) => !this.hiddenSeries.has(s.key)).map((s) => {
      const n = s.points.reduce(
        (o, a) => !o || Math.abs(a.timestamp - t) < Math.abs(o.timestamp - t) ? a : o,
        void 0
      );
      return (n == null ? void 0 : n.value) === null || n === void 0 ? `${s.label}: —` : `${s.label}: ${n.value.toFixed(2)} ${s.unit}`;
    });
    return `${new Date(t).toISOString()} · ${i.join(" | ")}`;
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
    const i = this.ratioAt(t.svg, t.clientX), s = this.ratioAt(t.svg, e.clientX);
    Math.abs(s - i) < 0.015 ? this.sync.cursor = this.timestampAt(t.svg, e.clientX) : t.pan ? this.sync.pan(i, s) : this.sync.zoom(i, s), this.requestUpdate();
  }
  keyDown(e) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const t = this.sync.getViewport();
    if (!t) return;
    const i = (t[1] - t[0]) / 100, s = this.sync.cursor ?? t[1];
    this.sync.cursor = Math.max(
      t[0],
      Math.min(
        t[1],
        s + (e.key === "ArrowRight" ? i : -i)
      )
    ), e.preventDefault(), this.requestUpdate();
  }
  reset() {
    this.sync.reset(), this.requestUpdate();
  }
  ratioAt(e, t) {
    const i = e.getBoundingClientRect(), s = (t - i.left) / i.width * N;
    return Math.max(
      0,
      Math.min(1, (s - z) / (N - z - J))
    );
  }
  timestampAt(e, t) {
    const i = this.sync.getViewport();
    return i ? i[0] + this.ratioAt(e, t) * (i[1] - i[0]) : null;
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
re.properties = {
  miner: { attribute: !1 },
  snapshot: { attribute: !1 },
  history: { attribute: !1 },
  language: { attribute: !1 },
  timeWindow: { attribute: !1 },
  markers: { attribute: !1 }
}, re.styles = [
  Ie,
  ae`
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
let fe = re;
customElements.get("synchronized-chart-group") || customElements.define("synchronized-chart-group", fe);
const Be = (r, e, t, i, s) => Object.values((r == null ? void 0 : r.history_entities) ?? {}).some(
  (o) => ((t == null ? void 0 : t[o]) ?? []).length > 0
) ? u`<synchronized-chart-group
    .miner=${r}
    .snapshot=${e}
    .history=${t ?? {}}
    .language=${i}
    .timeWindow=${s}
  ></synchronized-chart-group>` : u`<section class="surface history">
      <h2>${g(i).chartLabel} (${s})</h2>
      <p class="muted">
        ${i === "de" ? "Verlauf nicht verfügbar: Keine Recorder-Daten für freigegebene Entitäten." : "History unavailable: no recorder data for allow-listed entities."}
      </p>
    </section>`, v = (r, e, t, i) => {
  const s = typeof e == "object" && e !== null && "quality" in e ? e.quality : void 0;
  return u`<section class="surface metric">
    <div class="label">${r}</div>
    <div class="value">${b(e, t, i)}</div>
    ${s ? u`<span class="badge ${X(s)}">
          ${L(s, t)}
        </span>` : f}
  </section>`;
}, _ = (r, e = !1) => u`<p class="muted">
    ${e ? r === "de" ? "Das gewählte Element ist nicht verfügbar." : "The selected item is unavailable." : g(r).noData}
  </p>`, ee = (r, e, t, i) => {
  const s = r.history_entities && typeof r.history_entities == "object" && !Array.isArray(r.history_entities) ? r.history_entities : {}, n = Object.entries(s).map(([o, a]) => ({
    metric: o,
    points: typeof a == "string" ? (e == null ? void 0 : e[a]) ?? [] : []
  })).filter((o) => o.points.some((a) => a.value !== null));
  return n.length === 0 ? u`<section class="surface history">
      <h2>${g(t).chartLabel} (${i ?? "24h"})</h2>
      <p class="muted">
        ${t === "de" ? "Verlauf nicht verfügbar: Keine Recorder-Daten für freigegebene Entitäten." : "History unavailable: no recorder data for allow-listed entities."}
      </p>
    </section>` : u`<section class="surface history">
    <h2>
      ${g(t).chartLabel} (${i ?? "24h"})
    </h2>
    ${n.map(({ metric: o, points: a }) => {
    var y, ye;
    const l = a.flatMap(
      (U) => U.value === null ? [] : [U.value]
    ), d = Math.min(...l), c = Math.max(...l), h = c - d || 1, p = ((y = a[0]) == null ? void 0 : y.timestamp) ?? 0, $ = (((ye = a.at(-1)) == null ? void 0 : ye.timestamp) ?? p) - p || 1;
    return u`<figure>
        <figcaption>${o.replaceAll("_", " ")}</figcaption>
        <svg
          viewBox="0 0 600 140"
          role="img"
          aria-label=${`${o}, ${a.length} ${t === "de" ? "Messpunkte" : "samples"}`}
        >
          ${a.map(
      (U) => U.value === null ? f : u`<circle
                  cx=${(U.timestamp - p) / $ * 580 + 10}
                  cy=${125 - (U.value - d) / h * 105}
                  r="2.5"
                ></circle>`
    )}
        </svg>
        <p class="muted">
          ${b(d, t)} – ${b(c, t)}
        </p>
      </figure>`;
  })}
  </section>`;
}, At = (r, e, t) => {
  var o;
  const i = g(e), s = r.fleet, n = r.miners.find((a) => a.miner_id === t.minerId) ?? r.miners[0];
  return u`
    <div class="grid">
      ${v(i.miners, s.total ?? s.miner_count ?? null, e)}
      ${v(i.online, s.online ?? s.online_count ?? null, e)}
      ${v(i.hashrate, s.hashrate_hs ?? s.hashrate, e, "H/s")}
      ${v(i.power, s.power_w ?? s.power, e, "W")}
      ${v(
    i.efficiency,
    s.efficiency_j_per_th ?? s.efficiency,
    e,
    "J/TH"
  )}
    </div>
    ${(o = r.alerts) != null && o.length ? u`<section class="surface">
          <h2>${e === "de" ? "Aktuelle Hinweise" : "Current warnings"}</h2>
          <ul>
            ${r.alerts.map(
    (a) => u`<li>
                <strong>${a.severity}</strong>: ${a.message}
              </li>`
  )}
          </ul>
        </section>` : f}
    ${r.miners.length ? u`<div class="grid">
          ${r.miners.map(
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
              <span class="value">${be(a, e)}</span>
              <span
                class="badge ${X(
        a.connection_state ?? a.quality
      )}"
              >
                ${L(
        a.connection_state ?? a.quality,
        e
      )}
              </span>
              <span>${b(
        ((l = a.measurements) == null ? void 0 : l.hashrate) ?? a.hashrate,
        e,
        "H/s"
      )}</span>
            </button>`;
    }
  )}
        </div>` : f}
    ${t.charts ? Be(
    n,
    r,
    t.history,
    e,
    t.timeWindow ?? "24h"
  ) : f}
  `;
}, be = (r, e) => j(
  r.name ?? ([r.manufacturer, r.model].filter(Boolean).join(" ") || r.miner_id),
  e
), xt = (r, e) => {
  const t = g(e);
  return r.length === 0 ? _(e) : u`<div class="table-wrap surface">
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
    (i) => {
      var s, n;
      return u`<tr>
            <td>${be(i, e)}</td>
            <td>
              <span
                class="badge ${X(i.connection_state ?? i.status)}"
              >${L(i.connection_state ?? i.status, e)}</span>
            </td>
            <td>${b(
        ((s = i.measurements) == null ? void 0 : s.hashrate) ?? i.hashrate,
        e
      )}</td>
            <td>${b(
        ((n = i.measurements) == null ? void 0 : n.power) ?? i.power,
        e
      )}</td>
          </tr>`;
    }
  )}
      </tbody>
    </table>
  </div>`;
}, kt = (r, e, t, i = {}) => {
  const s = r.miners;
  if (!t) return xt(s, e);
  const n = s.find((d) => d.miner_id === t);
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
      <h2>${be(n, e)}</h2>
      <span class="badge ${n.available ? "available" : "unavailable"}">
        ${L(n.available ? "available" : "unavailable", e)}
      </span>
    </section>
    <div class="grid">
      ${o.filter(([, d]) => d != null).map(
    ([d, c]) => u`<section class="surface">
            <div class="label">${d}</div>
            <div class="value">
              ${typeof c == "string" && c.includes("T") ? Fe(c, e) : m("", c, e)}
            </div>
          </section>`
  )}
      ${a.map(
    ([d, c]) => u`<section class="surface">
            <div class="label">${d.replaceAll("_", " ")}</div>
            <div class="value">${b(c, e)}</div>
          </section>`
  )}
      ${l.map(
    ([d, c]) => u`<section class="surface">
            <div class="label">${d.replaceAll("_", " ")}</div>
            <div class="value">${m(d, c, e)}</div>
          </section>`
  )}
    </div>
    ${i.charts ? Be(
    n,
    r,
    i.history,
    e,
    i.timeWindow ?? "24h"
  ) : f}
  `;
}, He = (r, e, t) => {
  var s;
  const i = r.account;
  return u`
  <section class="surface">
    <h2>${j(r.name ?? r.pool_id, e)}</h2>
    <span class="badge ${X(r.available ? "available" : "unavailable")}">
      ${L(r.available ? "available" : "unavailable", e)}
    </span>
    <dl>
      <dt class="label">${g(e).hashrate}</dt>
      <dd>${m("hashrate", r.hashrate, e)}</dd>
      <dt class="label">${e === "de" ? "Netzwerkanteil" : "Network share"}</dt>
      <dd>${m("network_share", r.network_share, e)}</dd>
      <dt class="label">${e === "de" ? "Blöcke (24h)" : "Blocks (24h)"}</dt>
      <dd>${m("blocks_24h", r.blocks_24h, e)}</dd>
      <dt class="label">${e === "de" ? "Blöcke (7d)" : "Blocks (7d)"}</dt>
      <dd>${m("blocks_7d", r.blocks_7d, e)}</dd>
    </dl>
    ${i ? u`<section class="account">
          <h3>${e === "de" ? "Worker-Vergleich" : "Worker comparison"}</h3>
          <p class="muted">
            ${e === "de" ? "Pool- und lokale Werte können unterschiedliche Mittelungsfenster haben." : "Pool and local values may use different averaging windows."}
          </p>
          ${(s = i.workers) != null && s.length ? u`<ul>
                ${i.workers.map((n) => {
    var l;
    const o = t.find(
      (d) => d.miner_id === n.miner_id
    ), a = n.hashrates;
    return u`<li>
                    <strong>${j(
      n.worker_id ?? n.miner_id,
      e
    )}</strong>
                    ·
                    ${e === "de" ? "Zuordnung:" : "Mapping:"}
                    ${j(n.mapping_status, e)}
                    <br />
                    ${e === "de" ? "Lokal:" : "Local:"}
                    ${b(
      (l = o == null ? void 0 : o.measurements) == null ? void 0 : l.hashrate,
      e
    )}
                    · ${e === "de" ? "Pool-Fenster:" : "Pool windows:"}
                    ${a == null ? void 0 : a.map(
      (d) => b(d, e)
    ).join(", ")}
                    <br />
                    ${e === "de" ? "Letzter Share:" : "Last share:"}
                    ${m(
      "last_share_at",
      n.last_share_at,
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
}, Et = (r, e, t, i = {}) => {
  const s = r.pools;
  if (s.length === 0) return _(e);
  if (t) {
    const n = s.find((o) => o.pool_id === t);
    return n ? u`${He(n, e, r.miners)}
          ${i.charts ? ee(
      n,
      i.history,
      e,
      i.timeWindow
    ) : f}` : _(e, !0);
  }
  return u`<div class="grid">${s.map(
    (n) => He(n, e, r.miners)
  )}</div>
    ${i.charts ? ee(
    s[0] ?? {},
    i.history,
    e,
    i.timeWindow
  ) : f}`;
}, qe = (r) => Array.isArray(r) ? r : [r], St = (r, e, t = {}) => {
  const i = qe(r);
  return i.length === 0 ? _(e) : u`<div class="grid">
    ${i.flatMap((s) => [
    v(
      e === "de" ? "Blockhöhe" : "Block height",
      s.block_height,
      e
    ),
    v("Hashrate", s.hashrate_hs, e, "H/s"),
    v("Difficulty", s.difficulty, e),
    v(
      e === "de" ? "Mempool-Größe" : "Mempool size",
      s.mempool_size,
      e
    ),
    v(
      e === "de" ? "Transaktionen" : "Transactions",
      s.transaction_count,
      e
    ),
    u`<section class="surface">
        <h2>${e === "de" ? "Preise" : "Prices"}</h2>
        <div>${m("prices", s.prices, e)}</div>
      </section>`,
    u`<section class="surface">
        <h2>${e === "de" ? "Gebühren" : "Fees"}</h2>
        <div>${m("fees", s.fees, e)}</div>
      </section>`,
    u`<section class="surface">
        <h2>${e === "de" ? "Anpassung" : "Retarget"}</h2>
        <div>${m(
      "difficulty_adjustment",
      s.difficulty_adjustment,
      e
    )}</div>
        <div>${m("remaining_blocks", s.remaining_blocks, e)}</div>
        <div>${m("retarget_progress", s.retarget_progress, e)}</div>
        <div>${m("estimated_retarget", s.estimated_retarget, e)}</div>
      </section>`
  ])}
    ${t.charts ? ee(
    i[0] ?? {},
    t.history,
    e,
    t.timeWindow
  ) : f}
  </div>`;
}, Mt = (r, e, t = {}) => {
  const i = qe(r);
  return i.length === 0 ? _(e) : u`<div class="grid">
    ${i.map(
    (s) => u`<section class="surface">
        <h2>${j(s.name, e)}</h2>
        <span class="badge ${X(s.quality ?? s.available)}">
          ${L(s.quality ?? s.available, e)}
        </span>
        <dl>
          <dt class="label">${e === "de" ? "Tarif" : "Tariff"}</dt>
          <dd>${m("tariff_type", s.tariff_type, e)}</dd>
          <dt class="label">${e === "de" ? "Preis pro kWh" : "Price per kWh"}</dt>
          <dd>${m(
      "price_per_kwh",
      s.price_per_kwh,
      e
    )}</dd>
          <dt class="label">${e === "de" ? "Währung" : "Currency"}</dt>
          <dd>${m("currency", s.currency, e)}</dd>
          <dt class="label">${e === "de" ? "Gültig von" : "Valid from"}</dt>
          <dd>${m("price_valid_from", s.price_valid_from, e)}</dd>
          <dt class="label">${e === "de" ? "Gültig bis" : "Valid to"}</dt>
          <dd>${m("price_valid_to", s.price_valid_to, e)}</dd>
          <dt class="label">${e === "de" ? "Zugewiesene Miner" : "Assigned miners"}</dt>
          <dd>${m(
      "assigned_miner_count",
      s.assigned_miner_count,
      e
    )}</dd>
          <dt class="label">${e === "de" ? "Intervallenergie" : "Interval energy"}</dt>
          <dd>${m(
      "interval_energy_kwh",
      s.interval_energy_kwh,
      e
    )}</dd>
          <dt class="label">${e === "de" ? "Intervallkosten" : "Interval cost"}</dt>
          <dd>${m(
      "interval_cost",
      s.interval_cost,
      e
    )}</dd>
          <dt class="label">${e === "de" ? "Kumulierte Kosten" : "Cumulative cost"}</dt>
          <dd>${m(
      "cumulative_cost",
      s.cumulative_cost,
      e
    )}</dd>
        </dl>
        ${s.is_forecast === !0 ? u`<span class="badge unknown">
              ${e === "de" ? "Prognose" : "Forecast"}
            </span>` : f}
        <p class="muted">
          ${e === "de" ? "Fehlende Kosten werden nicht im Frontend berechnet; M04 bleibt die fachliche Quelle." : "Missing costs are not calculated in the frontend; M04 remains the authoritative source."}
        </p>
      </section>`
  )}
    ${t.charts ? ee(
    i[0] ?? {},
    t.history,
    e,
    t.timeWindow
  ) : f}
  </div>`;
}, Ct = (r, e) => u`<div class="grid">
  ${v(
  "Schema",
  r.schema_version,
  e
)}
  <section class="surface">
    <div class="label">${e === "de" ? "Generiert" : "Generated"}</div>
    <div class="value">${Fe(r.generated_at, e)}</div>
  </section>
  <section class="surface">
    <div class="label">${e === "de" ? "Fähigkeiten" : "Capabilities"}</div>
    <div>${m("capabilities", r.capabilities, e)}</div>
  </section>
  <section class="surface">
    <div class="label">${e === "de" ? "Modus" : "Mode"}</div>
    <div class="value">
      ${g(e).readOnly}
    </div>
  </section>
</div>`, Pt = (r, e) => {
  var t;
  return u`<section class="surface">
  <h2>${e === "de" ? "Ereignis-Timeline" : "Event timeline"}</h2>
  <p class="muted">
    ${e === "de" ? "Historische Ereignisse sind noch von keiner verifizierten Datenquelle verfügbar. Aktuelle Zustandswarnungen bleiben davon getrennt." : "No verified data source currently provides historical events. Current state warnings remain separate."}
  </p>
  ${(t = r.alerts) != null && t.length ? u`<h3>${e === "de" ? "Aktuelle Warnungen" : "Current warnings"}</h3>
        <ul>
          ${r.alerts.map(
    (i) => u`<li>${i.message} (${i.section})</li>`
  )}
        </ul>` : f}
</section>`;
}, Tt = (r) => u`<section class="surface">
  <h2>${r === "de" ? "Zukünftige Steuerung" : "Future control"}</h2>
  <p class="muted">
    ${r === "de" ? "M03 ist ausschließlich lesend. Es sind keine Steueraktionen verfügbar." : "M03 is read-only. No control actions are available."}
  </p>
</section>`, Ot = (r, e, t, i = {}) => {
  switch (r) {
    case "miner":
      return e.capabilities.miners !== !0 ? _(t) : kt(e, t, i.minerId, i);
    case "pool":
      return e.capabilities.pools !== !0 ? _(t) : Et(e, t, i.poolId, i);
    case "network":
      return e.capabilities.network !== !0 ? _(t) : St(e.network, t, i);
    case "energy":
      return e.capabilities.energy !== !0 ? _(t) : Mt(e.energy, t, i);
    case "events":
      return Pt(e, t);
    case "control":
      return Tt(t);
    case "diagnostics":
      return Ct(e, t);
    default:
      return At(e, t, i);
  }
}, ne = class ne extends O {
  constructor() {
    super(...arguments), this.config = { type: "custom:bitcoin-mining-card" }, this.store = new pt(), this.connectionGeneration = 0, this.history = {}, this.historyKey = "", this.historyRefreshedAt = 0, this.historyGeneration = 0;
  }
  static async getConfigElement() {
    return await Promise.resolve().then(() => Ut), document.createElement("bitcoin-mining-card-editor");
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
    this.config = ut(e);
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
      const i = new We(t);
      this.client = i;
      const s = await i.getSnapshot();
      if (e !== this.connectionGeneration)
        return;
      this.accept(s);
      const n = await i.subscribe((o) => this.accept(o));
      if (e !== this.connectionGeneration) {
        n();
        return;
      }
      this.unsubscribeSocket = n;
    } catch (i) {
      e === this.connectionGeneration && this.store.fail(i);
    }
  }
  accept(e) {
    this.store.replace(e), this.loadHistory(e);
  }
  async loadHistory(e) {
    const t = vt(e), i = this.config.time_window ?? "24h", s = `${i}:${Object.values(t).join("|")}`;
    if (!this.client || s === this.historyKey && Date.now() - this.historyRefreshedAt < 6e4)
      return;
    const n = ++this.historyGeneration;
    this.historyKey = s, this.historyRefreshedAt = Date.now();
    try {
      if (this.history = await this.client.getHistory(
        Object.values(t),
        i
      ), n !== this.historyGeneration) return;
      this.requestUpdate();
    } catch {
      if (n !== this.historyGeneration) return;
      this.history = {}, this.requestUpdate();
    }
  }
  render() {
    var n;
    const e = _t((n = this.hass) == null ? void 0 : n.language), t = g(e), i = this.store.get(), s = this.config.view ?? "overview";
    return u`<ha-card>
      <header>
        <h2>${this.config.title ?? t.title}</h2>
        <span class="readonly">${t.readOnly}</span>
      </header>
      ${i.error ? u`<p class="error" role="alert">${t.noConnection}: ${i.error}</p>` : i.loading || !i.snapshot ? u`<p class="muted" role="status">${t.loading}</p>` : u`<div class=${this.config.compact ? "compact" : ""}>
              ${Ot(s, i.snapshot, e, {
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
ne.properties = { hass: { attribute: !1 } }, ne.styles = [
  Ie,
  ae`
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
let te = ne;
const ie = "bitcoin-mining-card";
customElements.get(ie) || customElements.define(ie, te);
customElements.get("mining-manager-card") || customElements.define("mining-manager-card", te);
window.customCards = window.customCards ?? [];
window.customCards.push({
  type: ie,
  name: "Bitcoin Home Mining Manager",
  description: "Read-only mining fleet overview / Schreibgeschützte Mining-Übersicht",
  preview: !0
});
const Dt = (r) => {
  const e = document.createElement(ie);
  return e.setConfig(r), e;
}, Ht = (r) => {
  const e = [r.manufacturer, r.model].filter(Boolean).join(" ");
  return r.name ?? (e.length > 0 ? e : r.miner_id);
}, oe = class oe extends O {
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
        this.snapshot = await new We(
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
    var i, s, n, o;
    if (!Le.includes(e)) return;
    const t = {
      view: e
    };
    e === "miner" ? (t.miner_id = (s = (i = this.snapshot) == null ? void 0 : i.miners[0]) == null ? void 0 : s.miner_id, t.pool_id = void 0) : e === "pool" ? (t.pool_id = (o = (n = this.snapshot) == null ? void 0 : n.pools[0]) == null ? void 0 : o.pool_id, t.miner_id = void 0) : (t.miner_id = void 0, t.pool_id = void 0), this.updateConfig(t);
  }
  render() {
    var t, i;
    const e = this.config.view ?? "overview";
    return u`<div class="fields">
      <label
        >${"Title / Titel"}<input
          .value=${this.config.title ?? ""}
          @change=${(s) => this.updateConfig({
      title: s.target.value || void 0
    })}
      /></label>
      <label
        >${"View / Ansicht"}<select
          .value=${e}
          @change=${(s) => this.changeView(s.target.value)}
        >
          <option value="overview">Overview / Übersicht</option>
          <option value="miner">Miner detail / Miner-Detail</option>
          <option value="pool">Pool detail / Pool-Detail</option>
          <option value="network">Network / Netzwerk</option>
          <option value="energy">Energy / Energie</option>
        </select></label
      >
      ${e === "miner" ? u`<label>
            ${"Miner selection / Miner-Auswahl"}
            <select
              .value=${this.config.miner_id ?? ""}
              @change=${(s) => this.updateConfig({
      miner_id: s.target.value
    })}
            >
              <option value="">${"Select a miner / Miner wählen"}</option>
              ${(((t = this.snapshot) == null ? void 0 : t.miners) ?? []).map(
      (s) => u`<option value=${s.miner_id}>
                    ${Ht(s)}
                  </option>`
    )}
            </select>
          </label>` : e === "pool" ? u`<label>
              ${"Pool selection / Pool-Auswahl"}
              <select
                .value=${this.config.pool_id ?? ""}
                @change=${(s) => this.updateConfig({
      pool_id: s.target.value
    })}
              >
                <option value="">${"Select a pool / Pool wählen"}</option>
                ${(((i = this.snapshot) == null ? void 0 : i.pools) ?? []).map(
      (s) => u`<option value=${s.pool_id}>
                      ${s.name ?? s.pool_id}
                    </option>`
    )}
              </select>
            </label>` : f}
      <label class="toggle">
        <input
          type="checkbox"
          .checked=${this.config.compact ?? !1}
          @change=${(s) => this.updateConfig({
      compact: s.target.checked
    })}
        />
        ${"Compact layout / Kompakte Ansicht"}
      </label>
      <label class="toggle">
        <input
          type="checkbox"
          .checked=${this.config.charts ?? !1}
          @change=${(s) => this.updateConfig({
      charts: s.target.checked
    })}
        />
        ${"Show charts / Diagramme anzeigen"}
      </label>
      <label>
        ${"History time window / Zeitfenster"}
        <select
          .value=${this.config.time_window ?? "24h"}
          @change=${(s) => this.updateConfig({
      time_window: s.target.value
    })}
        >
          <option value="1h">1 hour / 1 Stunde</option>
          <option value="4h">4 hours / 4 Stunden</option>
          <option value="24h">24 hours / 24 Stunden</option>
          <option value="7d">7 days / 7 Tage</option>
          <option value="all">All available / Alle verfügbaren</option>
        </select>
      </label>
      ${this.loadError ? u`<p class="hint">
            ${"Selections unavailable; enter a snapshot-backed setup / Auswahl vorübergehend nicht verfügbar"}
          </p>` : f}
    </div>`;
  }
};
oe.properties = {
  config: { attribute: !1 },
  hass: { attribute: !1 },
  snapshot: { state: !0 },
  loadError: { state: !0 }
}, oe.styles = ae`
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
let se = oe;
customElements.get("bitcoin-mining-card-editor") || customElements.define("bitcoin-mining-card-editor", se);
const Ut = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  MiningCardEditor: se
}, Symbol.toStringTag, { value: "Module" }));
export {
  te as MiningManagerCard,
  Dt as createCardElement
};
