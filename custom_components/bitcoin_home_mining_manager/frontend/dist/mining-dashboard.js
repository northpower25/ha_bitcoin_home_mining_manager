/*! Bitcoin Home Mining Manager Frontend v0.1.0 */
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Y = globalThis, fe = Y.ShadowRoot && (Y.ShadyCSS === void 0 || Y.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, me = Symbol(), _e = /* @__PURE__ */ new WeakMap();
let Ne = class {
  constructor(e, t, s) {
    if (this._$cssResult$ = !0, s !== me) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (fe && e === void 0) {
      const s = t !== void 0 && t.length === 1;
      s && (e = _e.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), s && _e.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Be = (r) => new Ne(typeof r == "string" ? r : r + "", void 0, me), re = (r, ...e) => {
  const t = r.length === 1 ? r[0] : e.reduce((s, i, n) => s + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(i) + r[n + 1], r[0]);
  return new Ne(t, r, me);
}, qe = (r, e) => {
  if (fe) r.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const s = document.createElement("style"), i = Y.litNonce;
    i !== void 0 && s.setAttribute("nonce", i), s.textContent = t.cssText, r.appendChild(s);
  }
}, ge = fe ? (r) => r : (r) => r instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const s of e.cssRules) t += s.cssText;
  return Be(t);
})(r) : r;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Ge, defineProperty: Ke, getOwnPropertyDescriptor: Ze, getOwnPropertyNames: Xe, getOwnPropertySymbols: Je, getPrototypeOf: Ye } = Object, k = globalThis, we = k.trustedTypes, Qe = we ? we.emptyScript : "", oe = k.reactiveElementPolyfillSupport, F = (r, e) => r, he = { toAttribute(r, e) {
  switch (e) {
    case Boolean:
      r = r ? Qe : null;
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
} }, De = (r, e) => !Ge(r, e), xe = { attribute: !0, type: String, converter: he, reflect: !1, useDefault: !1, hasChanged: De };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), k.litPropertyMetadata ?? (k.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let z = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = xe) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const s = Symbol(), i = this.getPropertyDescriptor(e, s, t);
      i !== void 0 && Ke(this.prototype, e, i);
    }
  }
  static getPropertyDescriptor(e, t, s) {
    const { get: i, set: n } = Ze(this.prototype, e) ?? { get() {
      return this[t];
    }, set(o) {
      this[t] = o;
    } };
    return { get: i, set(o) {
      const a = i == null ? void 0 : i.call(this);
      n == null || n.call(this, o), this.requestUpdate(e, a, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? xe;
  }
  static _$Ei() {
    if (this.hasOwnProperty(F("elementProperties"))) return;
    const e = Ye(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(F("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(F("properties"))) {
      const t = this.properties, s = [...Xe(t), ...Je(t)];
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
      for (const i of s) t.unshift(ge(i));
    } else e !== void 0 && t.push(ge(e));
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
    return qe(e, this.constructor.elementStyles), e;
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
      const o = (((n = s.converter) == null ? void 0 : n.toAttribute) !== void 0 ? s.converter : he).toAttribute(t, s.type);
      this._$Em = e, o == null ? this.removeAttribute(i) : this.setAttribute(i, o), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var n, o;
    const s = this.constructor, i = s._$Eh.get(e);
    if (i !== void 0 && this._$Em !== i) {
      const a = s.getPropertyOptions(i), l = typeof a.converter == "function" ? { fromAttribute: a.converter } : ((n = a.converter) == null ? void 0 : n.fromAttribute) !== void 0 ? a.converter : he;
      this._$Em = i;
      const d = l.fromAttribute(t, a.type);
      this[i] = d ?? ((o = this._$Ej) == null ? void 0 : o.get(i)) ?? d, this._$Em = null;
    }
  }
  requestUpdate(e, t, s, i = !1, n) {
    var o;
    if (e !== void 0) {
      const a = this.constructor;
      if (i === !1 && (n = this[e]), s ?? (s = a.getPropertyOptions(e)), !((s.hasChanged ?? De)(n, t) || s.useDefault && s.reflect && n === ((o = this._$Ej) == null ? void 0 : o.get(e)) && !this.hasAttribute(a._$Eu(e, s)))) return;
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
        const { wrapped: a } = o, l = this[n];
        a !== !0 || this._$AL.has(n) || l === void 0 || this.C(n, void 0, o, l);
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
z.elementStyles = [], z.shadowRootOptions = { mode: "open" }, z[F("elementProperties")] = /* @__PURE__ */ new Map(), z[F("finalized")] = /* @__PURE__ */ new Map(), oe == null || oe({ ReactiveElement: z }), (k.reactiveElementVersions ?? (k.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const B = globalThis, Ae = (r) => r, Q = B.trustedTypes, ke = Q ? Q.createPolicy("lit-html", { createHTML: (r) => r }) : void 0, ze = "$lit$", A = `lit$${Math.random().toFixed(9).slice(2)}$`, Re = "?" + A, et = `<${Re}>`, O = document, q = () => O.createComment(""), G = (r) => r === null || typeof r != "object" && typeof r != "function", $e = Array.isArray, tt = (r) => $e(r) || typeof (r == null ? void 0 : r[Symbol.iterator]) == "function", ae = `[ 	
\f\r]`, V = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Ee = /-->/g, Se = />/g, S = RegExp(`>|${ae}(?:([^\\s"'>=/]+)(${ae}*=${ae}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Me = /'/g, Ce = /"/g, je = /^(?:script|style|textarea|title)$/i, st = (r) => (e, ...t) => ({ _$litType$: r, strings: e, values: t }), u = st(1), j = Symbol.for("lit-noChange"), f = Symbol.for("lit-nothing"), Pe = /* @__PURE__ */ new WeakMap(), P = O.createTreeWalker(O, 129);
function We(r, e) {
  if (!$e(r) || !r.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ke !== void 0 ? ke.createHTML(e) : e;
}
const it = (r, e) => {
  const t = r.length - 1, s = [];
  let i, n = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = V;
  for (let a = 0; a < t; a++) {
    const l = r[a];
    let d, c, h = -1, p = 0;
    for (; p < l.length && (o.lastIndex = p, c = o.exec(l), c !== null); ) p = o.lastIndex, o === V ? c[1] === "!--" ? o = Ee : c[1] !== void 0 ? o = Se : c[2] !== void 0 ? (je.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = S) : c[3] !== void 0 && (o = S) : o === S ? c[0] === ">" ? (o = i ?? V, h = -1) : c[1] === void 0 ? h = -2 : (h = o.lastIndex - c[2].length, d = c[1], o = c[3] === void 0 ? S : c[3] === '"' ? Ce : Me) : o === Ce || o === Me ? o = S : o === Ee || o === Se ? o = V : (o = S, i = void 0);
    const $ = o === S && r[a + 1].startsWith("/>") ? " " : "";
    n += o === V ? l + et : h >= 0 ? (s.push(d), l.slice(0, h) + ze + l.slice(h) + A + $) : l + A + (h === -2 ? a : $);
  }
  return [We(r, n + (r[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), s];
};
class K {
  constructor({ strings: e, _$litType$: t }, s) {
    let i;
    this.parts = [];
    let n = 0, o = 0;
    const a = e.length - 1, l = this.parts, [d, c] = it(e, t);
    if (this.el = K.createElement(d, s), P.currentNode = this.el.content, t === 2 || t === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (i = P.nextNode()) !== null && l.length < a; ) {
      if (i.nodeType === 1) {
        if (i.hasAttributes()) for (const h of i.getAttributeNames()) if (h.endsWith(ze)) {
          const p = c[o++], $ = i.getAttribute(h).split(A), y = /([.?@])?(.*)/.exec(p);
          l.push({ type: 1, index: n, name: y[2], strings: $, ctor: y[1] === "." ? nt : y[1] === "?" ? ot : y[1] === "@" ? at : ne }), i.removeAttribute(h);
        } else h.startsWith(A) && (l.push({ type: 6, index: n }), i.removeAttribute(h));
        if (je.test(i.tagName)) {
          const h = i.textContent.split(A), p = h.length - 1;
          if (p > 0) {
            i.textContent = Q ? Q.emptyScript : "";
            for (let $ = 0; $ < p; $++) i.append(h[$], q()), P.nextNode(), l.push({ type: 2, index: ++n });
            i.append(h[p], q());
          }
        }
      } else if (i.nodeType === 8) if (i.data === Re) l.push({ type: 2, index: n });
      else {
        let h = -1;
        for (; (h = i.data.indexOf(A, h + 1)) !== -1; ) l.push({ type: 7, index: n }), h += A.length - 1;
      }
      n++;
    }
  }
  static createElement(e, t) {
    const s = O.createElement("template");
    return s.innerHTML = e, s;
  }
}
function W(r, e, t = r, s) {
  var o, a;
  if (e === j) return e;
  let i = s !== void 0 ? (o = t._$Co) == null ? void 0 : o[s] : t._$Cl;
  const n = G(e) ? void 0 : e._$litDirective$;
  return (i == null ? void 0 : i.constructor) !== n && ((a = i == null ? void 0 : i._$AO) == null || a.call(i, !1), n === void 0 ? i = void 0 : (i = new n(r), i._$AT(r, t, s)), s !== void 0 ? (t._$Co ?? (t._$Co = []))[s] = i : t._$Cl = i), i !== void 0 && (e = W(r, i._$AS(r, e.values), i, s)), e;
}
class rt {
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
    const { el: { content: t }, parts: s } = this._$AD, i = ((e == null ? void 0 : e.creationScope) ?? O).importNode(t, !0);
    P.currentNode = i;
    let n = P.nextNode(), o = 0, a = 0, l = s[0];
    for (; l !== void 0; ) {
      if (o === l.index) {
        let d;
        l.type === 2 ? d = new Z(n, n.nextSibling, this, e) : l.type === 1 ? d = new l.ctor(n, l.name, l.strings, this, e) : l.type === 6 && (d = new ct(n, this, e)), this._$AV.push(d), l = s[++a];
      }
      o !== (l == null ? void 0 : l.index) && (n = P.nextNode(), o++);
    }
    return P.currentNode = O, i;
  }
  p(e) {
    let t = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(e, s, t), t += s.strings.length - 2) : s._$AI(e[t])), t++;
  }
}
class Z {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, s, i) {
    this.type = 2, this._$AH = f, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = s, this.options = i, this._$Cv = (i == null ? void 0 : i.isConnected) ?? !0;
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
    e = W(this, e, t), G(e) ? e === f || e == null || e === "" ? (this._$AH !== f && this._$AR(), this._$AH = f) : e !== this._$AH && e !== j && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : tt(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== f && G(this._$AH) ? this._$AA.nextSibling.data = e : this.T(O.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var n;
    const { values: t, _$litType$: s } = e, i = typeof s == "number" ? this._$AC(e) : (s.el === void 0 && (s.el = K.createElement(We(s.h, s.h[0]), this.options)), s);
    if (((n = this._$AH) == null ? void 0 : n._$AD) === i) this._$AH.p(t);
    else {
      const o = new rt(i, this), a = o.u(this.options);
      o.p(t), this.T(a), this._$AH = o;
    }
  }
  _$AC(e) {
    let t = Pe.get(e.strings);
    return t === void 0 && Pe.set(e.strings, t = new K(e)), t;
  }
  k(e) {
    $e(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let s, i = 0;
    for (const n of e) i === t.length ? t.push(s = new Z(this.O(q()), this.O(q()), this, this.options)) : s = t[i], s._$AI(n), i++;
    i < t.length && (this._$AR(s && s._$AB.nextSibling, i), t.length = i);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, t); e !== this._$AB; ) {
      const i = Ae(e).nextSibling;
      Ae(e).remove(), e = i;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class ne {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, s, i, n) {
    this.type = 1, this._$AH = f, this._$AN = void 0, this.element = e, this.name = t, this._$AM = i, this.options = n, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = f;
  }
  _$AI(e, t = this, s, i) {
    const n = this.strings;
    let o = !1;
    if (n === void 0) e = W(this, e, t, 0), o = !G(e) || e !== this._$AH && e !== j, o && (this._$AH = e);
    else {
      const a = e;
      let l, d;
      for (e = n[0], l = 0; l < n.length - 1; l++) d = W(this, a[s + l], t, l), d === j && (d = this._$AH[l]), o || (o = !G(d) || d !== this._$AH[l]), d === f ? e = f : e !== f && (e += (d ?? "") + n[l + 1]), this._$AH[l] = d;
    }
    o && !i && this.j(e);
  }
  j(e) {
    e === f ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class nt extends ne {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === f ? void 0 : e;
  }
}
class ot extends ne {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== f);
  }
}
class at extends ne {
  constructor(e, t, s, i, n) {
    super(e, t, s, i, n), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = W(this, e, t, 0) ?? f) === j) return;
    const s = this._$AH, i = e === f && s !== f || e.capture !== s.capture || e.once !== s.once || e.passive !== s.passive, n = e !== f && (s === f || i);
    i && this.element.removeEventListener(this.name, this, s), n && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class ct {
  constructor(e, t, s) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    W(this, e);
  }
}
const ce = B.litHtmlPolyfillSupport;
ce == null || ce(K, Z), (B.litHtmlVersions ?? (B.litHtmlVersions = [])).push("3.3.3");
const lt = (r, e, t) => {
  const s = (t == null ? void 0 : t.renderBefore) ?? e;
  let i = s._$litPart$;
  if (i === void 0) {
    const n = (t == null ? void 0 : t.renderBefore) ?? null;
    s._$litPart$ = i = new Z(e.insertBefore(q(), n), n, void 0, t ?? {});
  }
  return i._$AI(r), i;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const T = globalThis;
class H extends z {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = lt(t, this.renderRoot, this.renderOptions);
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
    return j;
  }
}
var Ue;
H._$litElement$ = !0, H.finalized = !0, (Ue = T.litElementHydrateSupport) == null || Ue.call(T, { LitElement: H });
const le = T.litElementPolyfillSupport;
le == null || le({ LitElement: H });
(T.litElementVersions ?? (T.litElementVersions = [])).push("4.2.2");
class ht {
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
const dt = (r) => {
  const e = r.last_updated ?? r.lu ?? r.last_changed ?? r.lc;
  if (typeof e == "number" && Number.isFinite(e))
    return e * 1e3;
  if (typeof e == "string") {
    const t = Date.parse(e);
    return Number.isFinite(t) ? t : null;
  }
  return null;
}, ut = (r) => {
  const e = {};
  for (const [t, s] of Object.entries(r)) {
    const i = s.map((n) => {
      const o = dt(n), a = n.state ?? n.s, l = typeof a == "number" ? a : Number(a);
      return {
        timestamp: o ?? 0,
        value: Number.isFinite(l) ? l : null
      };
    }).filter((n) => n.timestamp > 0).sort((n, o) => n.timestamp - o.timestamp);
    e[t] = pt(i);
  }
  return e;
}, pt = (r, e = 500) => {
  if (r.length <= e) return r;
  const t = Math.max(1, Math.floor(e / 5)), s = Math.ceil(r.length / t), i = [];
  for (let n = 0; n < r.length; n += s) {
    const o = r.slice(n, n + s), a = o.filter(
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
    i.push(...d.values());
  }
  return i.sort((n, o) => n.timestamp - o.timestamp);
}, ft = (r) => {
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
}, mt = {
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
}, $t = {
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
}, bt = (r) => r != null && r.toLowerCase().startsWith("de") ? "de" : "en", g = (r) => r === "de" ? mt : $t, Le = (r, e) => g(e)[r], w = (r) => typeof r == "object" && r !== null && !Array.isArray(r), Te = (r) => w(r) ? r.schema_version === 1 && (typeof r.generated_at == "string" || r.generated_at === null) && w(r.capabilities) && w(r.fleet) && Array.isArray(r.miners) && Array.isArray(r.pools) && (r.alerts === void 0 || Array.isArray(r.alerts) && r.alerts.every(
  (e) => w(e) && typeof e.code == "string" && typeof e.section == "string" && typeof e.severity == "string" && typeof e.message == "string"
)) && (w(r.network) || Array.isArray(r.network) && r.network.every((e) => w(e))) && (w(r.energy) || Array.isArray(r.energy) && r.energy.every((e) => w(e))) : !1, M = "bitcoin_home_mining_manager/dashboard";
class vt {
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
      (s) => {
        const i = typeof s == "object" && s !== null && "event" in s ? s.event : s;
        Te(i) && e(i);
      },
      { type: `${M}/subscribe` }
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
    }[t], i = new Date(
      s === null ? 0 : Date.now() - s * 60 * 60 * 1e3
    ).toISOString(), n = [...new Set(e)].slice(0, 48), o = {};
    for (let a = 0; a < n.length; a += 12) {
      const l = await this.connection.sendMessagePromise({
        type: "history/history_during_period",
        start_time: i,
        entity_ids: n.slice(a, a + 12),
        minimal_response: !1,
        no_attributes: !0,
        significant_changes_only: !0
      });
      Object.assign(o, ut(l));
    }
    return o;
  }
}
const Ve = re`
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
`, E = (r) => r === "de" ? "Unbekannt" : "Unknown", yt = (r) => typeof r == "object" && r !== null && "value" in r ? r.value : r, v = (r, e, t, s = 2) => {
  const i = yt(r);
  if (typeof i != "number" || !Number.isFinite(i))
    return E(e);
  const n = new Intl.NumberFormat(e, {
    maximumFractionDigits: s
  }).format(i), o = typeof r == "object" && r !== null && "unit" in r ? r.unit : t;
  return o ? `${n} ${o}` : n;
}, be = (r, e) => {
  if (!r) return E(e);
  const t = new Date(r);
  return Number.isNaN(t.valueOf()) ? E(e) : new Intl.DateTimeFormat(e, {
    dateStyle: "short",
    timeStyle: "medium"
  }).format(t);
}, R = (r, e) => r == null || r === "" ? E(e) : typeof r == "string" || typeof r == "number" ? String(r) : E(e), m = (r, e, t) => {
  if (e == null) return E(t);
  if (typeof e == "object" && "value" in e && ("unit" in e || "quality" in e))
    return v(e, t);
  if (typeof e == "number")
    return v(e, t, _t(r));
  if (typeof e == "boolean") return e ? t === "de" ? "Ja" : "Yes" : t === "de" ? "Nein" : "No";
  if (Array.isArray(e))
    return e.length === 0 ? E(t) : e.map((s) => m("", s, t)).join(" • ");
  if (typeof e == "object") {
    const s = Object.entries(e);
    return s.length === 0 ? E(t) : s.map(([i, n]) => `${i.replaceAll("_", " ")}: ${m(i, n, t)}`).join(", ");
  }
  return R(e, t);
}, _t = (r) => {
  if (r.includes("power")) return "W";
  if (r.includes("temperature")) return "°C";
  if (r.includes("hashrate")) return "H/s";
}, L = (r, e) => {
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
}, X = (r) => r === "available" || r === "valid" || r === "online" ? "available" : r === "offline" ? "unavailable" : r === "unavailable" || r === "stale" ? r : "unknown";
class He {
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
    const s = Math.min(this.viewport[1] - this.viewport[0], t - e), i = Math.min(
      t,
      Math.max(e + s, this.viewport[1])
    ), n = Math.max(e, Math.min(i - s, this.viewport[0]));
    this.viewport = [n, i], this.cursor !== null && (this.cursor = Math.max(e, Math.min(t, this.cursor)));
  }
  getViewport() {
    return this.viewport;
  }
  zoom(e, t) {
    const s = this.viewport;
    if (!s || !this.extent) return;
    const i = Math.min(e, t), n = Math.max(e, t);
    n - i < 5e-3 || (this.viewport = [
      s[0] + i * (s[1] - s[0]),
      s[0] + n * (s[1] - s[0])
    ]);
  }
  pan(e, t) {
    const s = this.viewport, i = this.extent;
    if (!s || !i) return;
    const n = s[1] - s[0];
    let o = s[0] + (e - t) * n;
    o = Math.max(i[0], Math.min(i[1] - n, o)), this.viewport = [o, o + n];
  }
  reset() {
    this.viewport = this.extent, this.cursor = null;
  }
}
const N = 760, C = 230, D = 48, J = 44, x = 12, I = 30, te = class te extends H {
  constructor() {
    super(...arguments), this.history = {}, this.language = "en", this.timeWindow = "24h", this.markers = [], this.sync = new He(), this.hiddenSeries = /* @__PURE__ */ new Set();
  }
  willUpdate(e) {
    e.has("timeWindow") && (this.sync = new He());
  }
  render() {
    const e = this.language, t = this.series(), s = t.flatMap((o) => o.points).map((o) => o.timestamp);
    if (s.length === 0)
      return u`<section class="surface">
        <h2>${e === "de" ? "Synchronisierte Verläufe" : "Synchronized history"}</h2>
        <p class="muted" role="status">
          ${e === "de" ? "Keine Recorder-Daten für die freigegebenen Entitäten im gewählten Zeitraum." : "No recorder data for the allow-listed entities in the selected period."}
        </p>
      </section>`;
    this.sync.setExtent(Math.min(...s), Math.max(...s));
    const i = this.sync.getViewport();
    if (!i) return f;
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
        ${n.map((o) => this.chart(o.title, o.series, i))}
      </div>
    </section>`;
  }
  series() {
    var o;
    const e = ((o = this.miner) == null ? void 0 : o.history_entities) ?? {}, t = [], s = (a, l, d, c, h = "left") => {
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
    s(
      "hashrate",
      this.language === "de" ? "Lokale Hashrate" : "Local hashrate",
      "H/s",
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
    const i = e.hashrate, n = e.power;
    if (i && n) {
      const a = new Map(
        (this.history[n] ?? []).map((d) => [
          d.timestamp,
          d.value
        ])
      ), l = (this.history[i] ?? []).map((d) => {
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
  chart(e, t, s) {
    const i = t.map((c) => ({
      ...c,
      points: c.points.filter(
        (h) => h.timestamp >= s[0] && h.timestamp <= s[1]
      )
    })), n = (c) => i.filter((h) => !this.hiddenSeries.has(h.key) && h.axis === c).flatMap(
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
    }, a = { left: o("left"), right: o("right") }, l = (c) => D + (c - s[0]) / (s[1] - s[0]) * (N - D - J), d = (c, h) => x + (a[h][1] - c) / (a[h][1] - a[h][0]) * (C - x - I);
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
      const p = x + h * (C - x - I) / 4, $ = a.left[1] - h * (a.left[1] - a.left[0]) / 4;
      return u`<line
              class="grid-line"
              x1=${D}
              x2=${N - J}
              y1=${p}
              y2=${p}
            ></line>
            <text class="axis-label" x=${D - 5} y=${p + 3} text-anchor="end">
              ${$.toFixed(1)}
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
        ${i.filter((c) => !this.hiddenSeries.has(c.key)).map(
      (c) => u`<path
              class="series-path"
              stroke=${c.color}
              d=${this.path(c.points, l, (h) => d(h, c.axis))}
            ></path>`
    )}
        ${t.some((c) => c.axis === "right") ? Array.from({ length: 5 }, (c, h) => {
      const p = x + h * (C - x - I) / 4, $ = a.right[1] - h * (a.right[1] - a.right[0]) / 4;
      return u`<text
                class="axis-label"
                x=${N - J + 5}
                y=${p + 3}
              >
                ${$.toFixed(1)}
              </text>`;
    }) : f}
        ${this.markers.filter(
      (c) => c.timestamp >= s[0] && c.timestamp <= s[1]
    ).map(
      (c) => u`<line
                class="marker"
                x1=${l(c.timestamp)}
                x2=${l(c.timestamp)}
                y1=${x}
                y2=${C - I}
              ><title>${c.title}</title></line>`
    )}
        ${this.sync.cursor !== null ? u`<line
              class="cursor"
              x1=${l(this.sync.cursor)}
              x2=${l(this.sync.cursor)}
              y1=${x}
              y2=${C - I}
            ></line>` : f}
      </svg>
      <p class="muted detail" aria-live="polite">
        ${this.describe(t)}
      </p>
    </section>`;
  }
  path(e, t, s) {
    let i = "", n = !1;
    for (const o of e) {
      if (o.value === null) {
        n = !1;
        continue;
      }
      i += `${n ? "L" : "M"}${t(o.timestamp).toFixed(2)},${s(o.value).toFixed(2)} `, n = !0;
    }
    return i;
  }
  describe(e) {
    const t = this.sync.cursor;
    if (t === null)
      return this.language === "de" ? "Cursor im Diagramm bewegen oder antippen." : "Move or tap within the chart to inspect the shared cursor.";
    const s = e.filter((i) => !this.hiddenSeries.has(i.key)).map((i) => {
      const n = i.points.reduce(
        (o, a) => !o || Math.abs(a.timestamp - t) < Math.abs(o.timestamp - t) ? a : o,
        void 0
      );
      return (n == null ? void 0 : n.value) === null || n === void 0 ? `${i.label}: —` : `${i.label}: ${n.value.toFixed(2)} ${i.unit}`;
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
    const s = this.ratioAt(t.svg, t.clientX), i = this.ratioAt(t.svg, e.clientX);
    Math.abs(i - s) < 0.015 ? this.sync.cursor = this.timestampAt(t.svg, e.clientX) : t.pan ? this.sync.pan(s, i) : this.sync.zoom(s, i), this.requestUpdate();
  }
  keyDown(e) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const t = this.sync.getViewport();
    if (!t) return;
    const s = (t[1] - t[0]) / 100, i = this.sync.cursor ?? t[1];
    this.sync.cursor = Math.max(
      t[0],
      Math.min(
        t[1],
        i + (e.key === "ArrowRight" ? s : -s)
      )
    ), e.preventDefault(), this.requestUpdate();
  }
  reset() {
    this.sync.reset(), this.requestUpdate();
  }
  ratioAt(e, t) {
    const s = e.getBoundingClientRect(), i = (t - s.left) / s.width * N;
    return Math.max(
      0,
      Math.min(1, (i - D) / (N - D - J))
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
te.properties = {
  miner: { attribute: !1 },
  snapshot: { attribute: !1 },
  history: { attribute: !1 },
  language: { attribute: !1 },
  timeWindow: { attribute: !1 },
  markers: { attribute: !1 }
}, te.styles = [
  Ve,
  re`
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
let de = te;
customElements.get("synchronized-chart-group") || customElements.define("synchronized-chart-group", de);
const Ie = (r, e, t, s, i) => Object.values((r == null ? void 0 : r.history_entities) ?? {}).some(
  (o) => ((t == null ? void 0 : t[o]) ?? []).length > 0
) ? u`<synchronized-chart-group
    .miner=${r}
    .snapshot=${e}
    .history=${t ?? {}}
    .language=${s}
    .timeWindow=${i}
  ></synchronized-chart-group>` : u`<section class="surface history">
      <h2>${g(s).chartLabel} (${i})</h2>
      <p class="muted">
        ${s === "de" ? "Verlauf nicht verfügbar: Keine Recorder-Daten für freigegebene Entitäten." : "History unavailable: no recorder data for allow-listed entities."}
      </p>
    </section>`, b = (r, e, t, s) => {
  const i = typeof e == "object" && e !== null && "quality" in e ? e.quality : void 0;
  return u`<section class="surface metric">
    <div class="label">${r}</div>
    <div class="value">${v(e, t, s)}</div>
    ${i ? u`<span class="badge ${X(i)}">
          ${L(i, t)}
        </span>` : f}
  </section>`;
}, _ = (r, e = !1) => u`<p class="muted">
    ${e ? r === "de" ? "Das gewählte Element ist nicht verfügbar." : "The selected item is unavailable." : g(r).noData}
  </p>`, ee = (r, e, t, s) => {
  const i = r.history_entities && typeof r.history_entities == "object" && !Array.isArray(r.history_entities) ? r.history_entities : {}, n = Object.entries(i).map(([o, a]) => ({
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
          ${v(d, t)} – ${v(c, t)}
        </p>
      </figure>`;
  })}
  </section>`;
}, gt = (r, e, t) => {
  var o;
  const s = g(e), i = r.fleet, n = r.miners.find((a) => a.miner_id === t.minerId) ?? r.miners[0];
  return u`
    <div class="grid">
      ${b(s.miners, i.total ?? i.miner_count ?? null, e)}
      ${b(s.online, i.online ?? i.online_count ?? null, e)}
      ${b(s.hashrate, i.hashrate_hs ?? i.hashrate, e, "H/s")}
      ${b(s.power, i.power_w ?? i.power, e, "W")}
      ${b(
    s.efficiency,
    i.efficiency_j_per_th ?? i.efficiency,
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
              <span class="value">${ve(a, e)}</span>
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
              <span>${v(
        ((l = a.measurements) == null ? void 0 : l.hashrate) ?? a.hashrate,
        e,
        "H/s"
      )}</span>
            </button>`;
    }
  )}
        </div>` : f}
    ${t.charts ? Ie(
    n,
    r,
    t.history,
    e,
    t.timeWindow ?? "24h"
  ) : f}
  `;
}, ve = (r, e) => R(
  r.name ?? ([r.manufacturer, r.model].filter(Boolean).join(" ") || r.miner_id),
  e
), wt = (r, e) => {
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
    (s) => {
      var i, n;
      return u`<tr>
            <td>${ve(s, e)}</td>
            <td>
              <span
                class="badge ${X(s.connection_state ?? s.status)}"
              >${L(s.connection_state ?? s.status, e)}</span>
            </td>
            <td>${v(
        ((i = s.measurements) == null ? void 0 : i.hashrate) ?? s.hashrate,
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
}, xt = (r, e, t, s = {}) => {
  const i = r.miners;
  if (!t) return wt(i, e);
  const n = i.find((d) => d.miner_id === t);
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
      <h2>${ve(n, e)}</h2>
      <span class="badge ${n.available ? "available" : "unavailable"}">
        ${L(n.available ? "available" : "unavailable", e)}
      </span>
    </section>
    <div class="grid">
      ${o.filter(([, d]) => d != null).map(
    ([d, c]) => u`<section class="surface">
            <div class="label">${d}</div>
            <div class="value">
              ${typeof c == "string" && c.includes("T") ? be(c, e) : m("", c, e)}
            </div>
          </section>`
  )}
      ${a.map(
    ([d, c]) => u`<section class="surface">
            <div class="label">${d.replaceAll("_", " ")}</div>
            <div class="value">${v(c, e)}</div>
          </section>`
  )}
      ${l.map(
    ([d, c]) => u`<section class="surface">
            <div class="label">${d.replaceAll("_", " ")}</div>
            <div class="value">${m(d, c, e)}</div>
          </section>`
  )}
    </div>
    ${s.charts ? Ie(
    n,
    r,
    s.history,
    e,
    s.timeWindow ?? "24h"
  ) : f}
  `;
}, Oe = (r, e, t) => {
  var i;
  const s = r.account;
  return u`
  <section class="surface">
    <h2>${R(r.name ?? r.pool_id, e)}</h2>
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
    ${s ? u`<section class="account">
          <h3>${e === "de" ? "Worker-Vergleich" : "Worker comparison"}</h3>
          <p class="muted">
            ${e === "de" ? "Pool- und lokale Werte können unterschiedliche Mittelungsfenster haben." : "Pool and local values may use different averaging windows."}
          </p>
          ${(i = s.workers) != null && i.length ? u`<ul>
                ${s.workers.map((n) => {
    var l;
    const o = t.find(
      (d) => d.miner_id === n.miner_id
    ), a = n.hashrates;
    return u`<li>
                    <strong>${R(
      n.worker_id ?? n.miner_id,
      e
    )}</strong>
                    ·
                    ${e === "de" ? "Zuordnung:" : "Mapping:"}
                    ${R(n.mapping_status, e)}
                    <br />
                    ${e === "de" ? "Lokal:" : "Local:"}
                    ${v(
      (l = o == null ? void 0 : o.measurements) == null ? void 0 : l.hashrate,
      e
    )}
                    · ${e === "de" ? "Pool-Fenster:" : "Pool windows:"}
                    ${a == null ? void 0 : a.map(
      (d) => v(d, e)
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
}, At = (r, e, t, s = {}) => {
  const i = r.pools;
  if (i.length === 0) return _(e);
  if (t) {
    const n = i.find((o) => o.pool_id === t);
    return n ? u`${Oe(n, e, r.miners)}
          ${s.charts ? ee(
      n,
      s.history,
      e,
      s.timeWindow
    ) : f}` : _(e, !0);
  }
  return u`<div class="grid">${i.map(
    (n) => Oe(n, e, r.miners)
  )}</div>
    ${s.charts ? ee(
    i[0] ?? {},
    s.history,
    e,
    s.timeWindow
  ) : f}`;
}, Fe = (r) => Array.isArray(r) ? r : [r], kt = (r, e, t = {}) => {
  const s = Fe(r);
  return s.length === 0 ? _(e) : u`<div class="grid">
    ${s.flatMap((i) => [
    b(
      e === "de" ? "Blockhöhe" : "Block height",
      i.block_height,
      e
    ),
    b("Hashrate", i.hashrate_hs, e, "H/s"),
    b("Difficulty", i.difficulty, e),
    b(
      e === "de" ? "Mempool-Größe" : "Mempool size",
      i.mempool_size,
      e
    ),
    b(
      e === "de" ? "Transaktionen" : "Transactions",
      i.transaction_count,
      e
    ),
    u`<section class="surface">
        <h2>${e === "de" ? "Preise" : "Prices"}</h2>
        <div>${m("prices", i.prices, e)}</div>
      </section>`,
    u`<section class="surface">
        <h2>${e === "de" ? "Gebühren" : "Fees"}</h2>
        <div>${m("fees", i.fees, e)}</div>
      </section>`,
    u`<section class="surface">
        <h2>${e === "de" ? "Anpassung" : "Retarget"}</h2>
        <div>${m(
      "difficulty_adjustment",
      i.difficulty_adjustment,
      e
    )}</div>
        <div>${m("remaining_blocks", i.remaining_blocks, e)}</div>
        <div>${m("retarget_progress", i.retarget_progress, e)}</div>
        <div>${m("estimated_retarget", i.estimated_retarget, e)}</div>
      </section>`
  ])}
    ${t.charts ? ee(
    s[0] ?? {},
    t.history,
    e,
    t.timeWindow
  ) : f}
  </div>`;
}, Et = (r, e, t = {}) => {
  const s = Fe(r);
  return s.length === 0 ? _(e) : u`<div class="grid">
    ${s.map(
    (i) => u`<section class="surface">
        <h2>${R(i.name, e)}</h2>
        <span class="badge ${X(i.quality ?? i.available)}">
          ${L(i.quality ?? i.available, e)}
        </span>
        <dl>
          <dt class="label">${e === "de" ? "Tarif" : "Tariff"}</dt>
          <dd>${m("tariff_type", i.tariff_type, e)}</dd>
          <dt class="label">${e === "de" ? "Preis pro kWh" : "Price per kWh"}</dt>
          <dd>${m(
      "price_per_kwh",
      i.price_per_kwh,
      e
    )}</dd>
          <dt class="label">${e === "de" ? "Währung" : "Currency"}</dt>
          <dd>${m("currency", i.currency, e)}</dd>
          <dt class="label">${e === "de" ? "Gültig von" : "Valid from"}</dt>
          <dd>${m("price_valid_from", i.price_valid_from, e)}</dd>
          <dt class="label">${e === "de" ? "Gültig bis" : "Valid to"}</dt>
          <dd>${m("price_valid_to", i.price_valid_to, e)}</dd>
          <dt class="label">${e === "de" ? "Zugewiesene Miner" : "Assigned miners"}</dt>
          <dd>${m(
      "assigned_miner_count",
      i.assigned_miner_count,
      e
    )}</dd>
          <dt class="label">${e === "de" ? "Intervallenergie" : "Interval energy"}</dt>
          <dd>${m(
      "interval_energy_kwh",
      i.interval_energy_kwh,
      e
    )}</dd>
          <dt class="label">${e === "de" ? "Intervallkosten" : "Interval cost"}</dt>
          <dd>${m(
      "interval_cost",
      i.interval_cost,
      e
    )}</dd>
          <dt class="label">${e === "de" ? "Kumulierte Kosten" : "Cumulative cost"}</dt>
          <dd>${m(
      "cumulative_cost",
      i.cumulative_cost,
      e
    )}</dd>
        </dl>
        ${i.is_forecast === !0 ? u`<span class="badge unknown">
              ${e === "de" ? "Prognose" : "Forecast"}
            </span>` : f}
        <p class="muted">
          ${e === "de" ? "Fehlende Kosten werden nicht im Frontend berechnet; M04 bleibt die fachliche Quelle." : "Missing costs are not calculated in the frontend; M04 remains the authoritative source."}
        </p>
      </section>`
  )}
    ${t.charts ? ee(
    s[0] ?? {},
    t.history,
    e,
    t.timeWindow
  ) : f}
  </div>`;
}, St = (r, e) => u`<div class="grid">
  ${b(
  "Schema",
  r.schema_version,
  e
)}
  <section class="surface">
    <div class="label">${e === "de" ? "Generiert" : "Generated"}</div>
    <div class="value">${be(r.generated_at, e)}</div>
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
</div>`, Mt = (r, e) => {
  var t;
  return u`<section class="surface">
  <h2>${e === "de" ? "Ereignis-Timeline" : "Event timeline"}</h2>
  <p class="muted">
    ${e === "de" ? "Historische Ereignisse sind noch von keiner verifizierten Datenquelle verfügbar. Aktuelle Zustandswarnungen bleiben davon getrennt." : "No verified data source currently provides historical events. Current state warnings remain separate."}
  </p>
  ${(t = r.alerts) != null && t.length ? u`<h3>${e === "de" ? "Aktuelle Warnungen" : "Current warnings"}</h3>
        <ul>
          ${r.alerts.map(
    (s) => u`<li>${s.message} (${s.section})</li>`
  )}
        </ul>` : f}
</section>`;
}, Ct = (r) => u`<section class="surface">
  <h2>${r === "de" ? "Zukünftige Steuerung" : "Future control"}</h2>
  <p class="muted">
    ${r === "de" ? "M03 ist ausschließlich lesend. Es sind keine Steueraktionen verfügbar." : "M03 is read-only. No control actions are available."}
  </p>
</section>`, Pt = (r, e, t, s = {}) => {
  switch (r) {
    case "miner":
      return e.capabilities.miners !== !0 ? _(t) : xt(e, t, s.minerId, s);
    case "pool":
      return e.capabilities.pools !== !0 ? _(t) : At(e, t, s.poolId, s);
    case "network":
      return e.capabilities.network !== !0 ? _(t) : kt(e.network, t, s);
    case "energy":
      return e.capabilities.energy !== !0 ? _(t) : Et(e.energy, t, s);
    case "events":
      return Mt(e, t);
    case "control":
      return Ct(t);
    case "diagnostics":
      return St(e, t);
    default:
      return gt(e, t, s);
  }
}, Tt = (r, e) => be(r.generated_at, e), Ht = [
  "overview",
  "miner",
  "pool",
  "network",
  "energy",
  "events",
  "control",
  "diagnostics"
], se = class se extends H {
  constructor() {
    super(...arguments), this.section = "overview", this.language = "en";
  }
  render() {
    return u`<nav aria-label=${this.language === "de" ? "Bereiche" : "Sections"}>
      ${Ht.map(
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
            ${Le(e, this.language)}
          </button>`
    )}
    </nav>`;
  }
};
se.properties = {
  section: { type: String },
  language: { type: String }
}, se.styles = re`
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
let ue = se;
customElements.get("mining-sidebar") || customElements.define("mining-sidebar", ue);
const ie = class ie extends H {
  constructor() {
    super(...arguments), this.section = "overview", this.store = new ht(), this.connectionGeneration = 0, this.history = {}, this.historyKey = "", this.historyError = !1, this.historyGeneration = 0, this.historyRefreshedAt = 0, this.selectedMiner = "", this.timeWindow = "24h";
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
      const i = new vt(t);
      this.client = i;
      const n = await i.getSnapshot();
      if (e !== this.connectionGeneration)
        return;
      this.accept(n);
      const o = await i.subscribe((a) => this.accept(a));
      if (e !== this.connectionGeneration) {
        o();
        return;
      }
      this.unsubscribeSocket = o;
    } catch (i) {
      e === this.connectionGeneration && this.store.fail(i);
    }
  }
  accept(e) {
    var t;
    this.store.replace(e), (!this.selectedMiner || !e.miners.some((s) => s.miner_id === this.selectedMiner)) && (this.selectedMiner = ((t = e.miners[0]) == null ? void 0 : t.miner_id) ?? ""), this.loadHistory(e);
  }
  async loadHistory(e) {
    const t = ft(e), s = `${this.timeWindow}:${Object.values(t).join("|")}`;
    if (!this.client || s === this.historyKey && Date.now() - this.historyRefreshedAt < 6e4)
      return;
    const i = ++this.historyGeneration;
    this.historyKey = s, this.historyRefreshedAt = Date.now(), this.historyError = !1;
    try {
      if (this.history = await this.client.getHistory(
        Object.values(t),
        this.timeWindow
      ), i !== this.historyGeneration) return;
      this.requestUpdate();
    } catch {
      if (i !== this.historyGeneration) return;
      this.history = {}, this.historyError = !0, this.requestUpdate();
    }
  }
  render() {
    var i;
    const e = bt((i = this.hass) == null ? void 0 : i.language), t = g(e), s = this.store.get();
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
          <div>
            <h1>${t.title}</h1>
            ${s.snapshot ? u`<p class="muted">
                  ${t.updated}: ${Tt(s.snapshot, e)}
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
        <h2>${Le(this.section, e)}</h2>
        ${this.historyError ? u`<p class="error" role="alert">
              ${e === "de" ? "Home-Assistant-Verlauf ist momentan nicht verfügbar." : "Home Assistant history is currently unavailable."}
            </p>` : f}
        ${this.content(s.loading, s.error, s.snapshot, e, t)}
      </main>
    </div>`;
  }
  content(e, t, s, i, n) {
    return t ? u`<p class="error" role="alert">${n.noConnection}: ${t}</p>` : e || !s ? u`<p class="muted" role="status">${n.loading}</p>` : Pt(this.section, s, i, {
      minerId: this.selectedMiner,
      charts: !0,
      history: this.history,
      timeWindow: this.timeWindow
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
ie.properties = {
  hass: { attribute: !1 },
  section: { state: !0 }
}, ie.styles = [
  Ve,
  re`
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
let pe = ie;
customElements.get("mining-dashboard") || customElements.define("mining-dashboard", pe);
export {
  pe as MiningDashboard
};
