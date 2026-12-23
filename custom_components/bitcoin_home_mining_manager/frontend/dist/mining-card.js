/*! Bitcoin Home Mining Manager Frontend v0.3.0 */
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const te = globalThis, _e = te.ShadowRoot && (te.ShadyCSS === void 0 || te.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, ge = Symbol(), ke = /* @__PURE__ */ new WeakMap();
let Ve = class {
  constructor(e, t, i) {
    if (this._$cssResult$ = !0, i !== ge) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (_e && e === void 0) {
      const i = t !== void 0 && t.length === 1;
      i && (e = ke.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && ke.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Ye = (r) => new Ve(typeof r == "string" ? r : r + "", void 0, ge), ue = (r, ...e) => {
  const t = r.length === 1 ? r[0] : e.reduce((i, s, n) => i + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + r[n + 1], r[0]);
  return new Ve(t, r, ge);
}, Qe = (r, e) => {
  if (_e) r.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), s = te.litNonce;
    s !== void 0 && i.setAttribute("nonce", s), i.textContent = t.cssText, r.appendChild(i);
  }
}, Ee = _e ? (r) => r : (r) => r instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return Ye(t);
})(r) : r;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: et, defineProperty: tt, getOwnPropertyDescriptor: it, getOwnPropertyNames: st, getOwnPropertySymbols: rt, getPrototypeOf: nt } = Object, S = globalThis, Se = S.trustedTypes, ot = Se ? Se.emptyScript : "", fe = S.reactiveElementPolyfillSupport, G = (r, e) => r, ye = { toAttribute(r, e) {
  switch (e) {
    case Boolean:
      r = r ? ot : null;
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
} }, Le = (r, e) => !et(r, e), Me = { attribute: !0, type: String, converter: ye, reflect: !1, useDefault: !1, hasChanged: Le };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), S.litPropertyMetadata ?? (S.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let R = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = Me) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = Symbol(), s = this.getPropertyDescriptor(e, i, t);
      s !== void 0 && tt(this.prototype, e, s);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: s, set: n } = it(this.prototype, e) ?? { get() {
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
    return this.elementProperties.get(e) ?? Me;
  }
  static _$Ei() {
    if (this.hasOwnProperty(G("elementProperties"))) return;
    const e = nt(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(G("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(G("properties"))) {
      const t = this.properties, i = [...st(t), ...rt(t)];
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
      for (const s of i) t.unshift(Ee(s));
    } else e !== void 0 && t.push(Ee(e));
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
    return Qe(e, this.constructor.elementStyles), e;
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
      const o = (((n = i.converter) == null ? void 0 : n.toAttribute) !== void 0 ? i.converter : ye).toAttribute(t, i.type);
      this._$Em = e, o == null ? this.removeAttribute(s) : this.setAttribute(s, o), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var n, o;
    const i = this.constructor, s = i._$Eh.get(e);
    if (s !== void 0 && this._$Em !== s) {
      const a = i.getPropertyOptions(s), l = typeof a.converter == "function" ? { fromAttribute: a.converter } : ((n = a.converter) == null ? void 0 : n.fromAttribute) !== void 0 ? a.converter : ye;
      this._$Em = s;
      const d = l.fromAttribute(t, a.type);
      this[s] = d ?? ((o = this._$Ej) == null ? void 0 : o.get(s)) ?? d, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, s = !1, n) {
    var o;
    if (e !== void 0) {
      const a = this.constructor;
      if (s === !1 && (n = this[e]), i ?? (i = a.getPropertyOptions(e)), !((i.hasChanged ?? Le)(n, t) || i.useDefault && i.reflect && n === ((o = this._$Ej) == null ? void 0 : o.get(e)) && !this.hasAttribute(a._$Eu(e, i)))) return;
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
R.elementStyles = [], R.shadowRootOptions = { mode: "open" }, R[G("elementProperties")] = /* @__PURE__ */ new Map(), R[G("finalized")] = /* @__PURE__ */ new Map(), fe == null || fe({ ReactiveElement: R }), (S.reactiveElementVersions ?? (S.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const K = globalThis, Ce = (r) => r, ie = K.trustedTypes, Pe = ie ? ie.createPolicy("lit-html", { createHTML: (r) => r }) : void 0, Ie = "$lit$", E = `lit$${Math.random().toFixed(9).slice(2)}$`, We = "?" + E, at = `<${We}>`, U = document, Z = () => U.createComment(""), X = (r) => r === null || typeof r != "object" && typeof r != "function", we = Array.isArray, ct = (r) => we(r) || typeof (r == null ? void 0 : r[Symbol.iterator]) == "function", me = `[ 	
\f\r]`, B = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, He = /-->/g, Te = />/g, M = RegExp(`>|${me}(?:([^\\s"'>=/]+)(${me}*=${me}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Oe = /'/g, Ne = /"/g, Fe = /^(?:script|style|textarea|title)$/i, lt = (r) => (e, ...t) => ({ _$litType$: r, strings: e, values: t }), u = lt(1), I = Symbol.for("lit-noChange"), m = Symbol.for("lit-nothing"), Ue = /* @__PURE__ */ new WeakMap(), H = U.createTreeWalker(U, 129);
function Be(r, e) {
  if (!we(r) || !r.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Pe !== void 0 ? Pe.createHTML(e) : e;
}
const ht = (r, e) => {
  const t = r.length - 1, i = [];
  let s, n = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = B;
  for (let a = 0; a < t; a++) {
    const l = r[a];
    let d, c, h = -1, p = 0;
    for (; p < l.length && (o.lastIndex = p, c = o.exec(l), c !== null); ) p = o.lastIndex, o === B ? c[1] === "!--" ? o = He : c[1] !== void 0 ? o = Te : c[2] !== void 0 ? (Fe.test(c[2]) && (s = RegExp("</" + c[2], "g")), o = M) : c[3] !== void 0 && (o = M) : o === M ? c[0] === ">" ? (o = s ?? B, h = -1) : c[1] === void 0 ? h = -2 : (h = o.lastIndex - c[2].length, d = c[1], o = c[3] === void 0 ? M : c[3] === '"' ? Ne : Oe) : o === Ne || o === Oe ? o = M : o === He || o === Te ? o = B : (o = M, s = void 0);
    const f = o === M && r[a + 1].startsWith("/>") ? " " : "";
    n += o === B ? l + at : h >= 0 ? (i.push(d), l.slice(0, h) + Ie + l.slice(h) + E + f) : l + E + (h === -2 ? a : f);
  }
  return [Be(r, n + (r[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class J {
  constructor({ strings: e, _$litType$: t }, i) {
    let s;
    this.parts = [];
    let n = 0, o = 0;
    const a = e.length - 1, l = this.parts, [d, c] = ht(e, t);
    if (this.el = J.createElement(d, i), H.currentNode = this.el.content, t === 2 || t === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (s = H.nextNode()) !== null && l.length < a; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const h of s.getAttributeNames()) if (h.endsWith(Ie)) {
          const p = c[o++], f = s.getAttribute(h).split(E), $ = /([.?@])?(.*)/.exec(p);
          l.push({ type: 1, index: n, name: $[2], strings: f, ctor: $[1] === "." ? ut : $[1] === "?" ? pt : $[1] === "@" ? ft : pe }), s.removeAttribute(h);
        } else h.startsWith(E) && (l.push({ type: 6, index: n }), s.removeAttribute(h));
        if (Fe.test(s.tagName)) {
          const h = s.textContent.split(E), p = h.length - 1;
          if (p > 0) {
            s.textContent = ie ? ie.emptyScript : "";
            for (let f = 0; f < p; f++) s.append(h[f], Z()), H.nextNode(), l.push({ type: 2, index: ++n });
            s.append(h[p], Z());
          }
        }
      } else if (s.nodeType === 8) if (s.data === We) l.push({ type: 2, index: n });
      else {
        let h = -1;
        for (; (h = s.data.indexOf(E, h + 1)) !== -1; ) l.push({ type: 7, index: n }), h += E.length - 1;
      }
      n++;
    }
  }
  static createElement(e, t) {
    const i = U.createElement("template");
    return i.innerHTML = e, i;
  }
}
function W(r, e, t = r, i) {
  var o, a;
  if (e === I) return e;
  let s = i !== void 0 ? (o = t._$Co) == null ? void 0 : o[i] : t._$Cl;
  const n = X(e) ? void 0 : e._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== n && ((a = s == null ? void 0 : s._$AO) == null || a.call(s, !1), n === void 0 ? s = void 0 : (s = new n(r), s._$AT(r, t, i)), i !== void 0 ? (t._$Co ?? (t._$Co = []))[i] = s : t._$Cl = s), s !== void 0 && (e = W(r, s._$AS(r, e.values), s, i)), e;
}
class dt {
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
    const { el: { content: t }, parts: i } = this._$AD, s = ((e == null ? void 0 : e.creationScope) ?? U).importNode(t, !0);
    H.currentNode = s;
    let n = H.nextNode(), o = 0, a = 0, l = i[0];
    for (; l !== void 0; ) {
      if (o === l.index) {
        let d;
        l.type === 2 ? d = new Y(n, n.nextSibling, this, e) : l.type === 1 ? d = new l.ctor(n, l.name, l.strings, this, e) : l.type === 6 && (d = new mt(n, this, e)), this._$AV.push(d), l = i[++a];
      }
      o !== (l == null ? void 0 : l.index) && (n = H.nextNode(), o++);
    }
    return H.currentNode = U, s;
  }
  p(e) {
    let t = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, t), t += i.strings.length - 2) : i._$AI(e[t])), t++;
  }
}
class Y {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, i, s) {
    this.type = 2, this._$AH = m, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = i, this.options = s, this._$Cv = (s == null ? void 0 : s.isConnected) ?? !0;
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
    e = W(this, e, t), X(e) ? e === m || e == null || e === "" ? (this._$AH !== m && this._$AR(), this._$AH = m) : e !== this._$AH && e !== I && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : ct(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== m && X(this._$AH) ? this._$AA.nextSibling.data = e : this.T(U.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var n;
    const { values: t, _$litType$: i } = e, s = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = J.createElement(Be(i.h, i.h[0]), this.options)), i);
    if (((n = this._$AH) == null ? void 0 : n._$AD) === s) this._$AH.p(t);
    else {
      const o = new dt(s, this), a = o.u(this.options);
      o.p(t), this.T(a), this._$AH = o;
    }
  }
  _$AC(e) {
    let t = Ue.get(e.strings);
    return t === void 0 && Ue.set(e.strings, t = new J(e)), t;
  }
  k(e) {
    we(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, s = 0;
    for (const n of e) s === t.length ? t.push(i = new Y(this.O(Z()), this.O(Z()), this, this.options)) : i = t[s], i._$AI(n), s++;
    s < t.length && (this._$AR(i && i._$AB.nextSibling, s), t.length = s);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, t); e !== this._$AB; ) {
      const s = Ce(e).nextSibling;
      Ce(e).remove(), e = s;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class pe {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, i, s, n) {
    this.type = 1, this._$AH = m, this._$AN = void 0, this.element = e, this.name = t, this._$AM = s, this.options = n, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = m;
  }
  _$AI(e, t = this, i, s) {
    const n = this.strings;
    let o = !1;
    if (n === void 0) e = W(this, e, t, 0), o = !X(e) || e !== this._$AH && e !== I, o && (this._$AH = e);
    else {
      const a = e;
      let l, d;
      for (e = n[0], l = 0; l < n.length - 1; l++) d = W(this, a[i + l], t, l), d === I && (d = this._$AH[l]), o || (o = !X(d) || d !== this._$AH[l]), d === m ? e = m : e !== m && (e += (d ?? "") + n[l + 1]), this._$AH[l] = d;
    }
    o && !s && this.j(e);
  }
  j(e) {
    e === m ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class ut extends pe {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === m ? void 0 : e;
  }
}
class pt extends pe {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== m);
  }
}
class ft extends pe {
  constructor(e, t, i, s, n) {
    super(e, t, i, s, n), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = W(this, e, t, 0) ?? m) === I) return;
    const i = this._$AH, s = e === m && i !== m || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, n = e !== m && (i === m || s);
    s && this.element.removeEventListener(this.name, this, i), n && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class mt {
  constructor(e, t, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    W(this, e);
  }
}
const $e = K.litHtmlPolyfillSupport;
$e == null || $e(J, Y), (K.litHtmlVersions ?? (K.litHtmlVersions = [])).push("3.3.3");
const $t = (r, e, t) => {
  const i = (t == null ? void 0 : t.renderBefore) ?? e;
  let s = i._$litPart$;
  if (s === void 0) {
    const n = (t == null ? void 0 : t.renderBefore) ?? null;
    i._$litPart$ = s = new Y(e.insertBefore(Z(), n), n, void 0, t ?? {});
  }
  return s._$AI(r), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const T = globalThis;
class O extends R {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = $t(t, this.renderRoot, this.renderOptions);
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
    return I;
  }
}
var Re;
O._$litElement$ = !0, O.finalized = !0, (Re = T.litElementHydrateSupport) == null || Re.call(T, { LitElement: O });
const ve = T.litElementPolyfillSupport;
ve == null || ve({ LitElement: O });
(T.litElementVersions ?? (T.litElementVersions = [])).push("4.2.2");
const qe = [
  "overview",
  "miner",
  "pool",
  "network",
  "energy"
], vt = (r) => {
  var i, s;
  if (typeof r != "object" || r === null || !("type" in r) || ![
    "custom:bitcoin-mining-card",
    "custom:mining-manager-card"
  ].includes(r.type))
    throw new Error("Invalid mining manager card config");
  const e = r;
  if (!qe.includes(e.view ?? "overview"))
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
class yt {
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
const bt = (r) => {
  const e = r.last_updated ?? r.lu ?? r.last_changed ?? r.lc;
  if (typeof e == "number" && Number.isFinite(e))
    return e * 1e3;
  if (typeof e == "string") {
    const t = Date.parse(e);
    return Number.isFinite(t) ? t : null;
  }
  return null;
}, _t = (r) => {
  const e = {};
  for (const [t, i] of Object.entries(r)) {
    const s = i.map((n) => {
      const o = bt(n), a = n.state ?? n.s, l = typeof a == "number" ? a : Number(a);
      return {
        timestamp: o ?? 0,
        value: Number.isFinite(l) ? l : null
      };
    }).filter((n) => n.timestamp > 0).sort((n, o) => n.timestamp - o.timestamp);
    e[t] = gt(s);
  }
  return e;
}, gt = (r, e = 500) => {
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
}, wt = (r) => {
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
}, Ge = ue`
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
`, At = {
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
}, xt = {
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
}, kt = (r) => r != null && r.toLowerCase().startsWith("de") ? "de" : "en", w = (r) => r === "de" ? At : xt, x = (r) => typeof r == "object" && r !== null && !Array.isArray(r), ze = (r) => x(r) ? r.schema_version === 1 && (typeof r.generated_at == "string" || r.generated_at === null) && x(r.capabilities) && x(r.fleet) && Array.isArray(r.miners) && Array.isArray(r.pools) && (r.alerts === void 0 || Array.isArray(r.alerts) && r.alerts.every(
  (e) => x(e) && typeof e.code == "string" && typeof e.section == "string" && typeof e.severity == "string" && typeof e.message == "string"
)) && (x(r.network) || Array.isArray(r.network) && r.network.every((e) => x(e))) && (x(r.energy) || Array.isArray(r.energy) && r.energy.every((e) => x(e))) : !1, C = "bitcoin_home_mining_manager/dashboard";
class Ke {
  constructor(e) {
    this.connection = e;
  }
  async getSnapshot() {
    const e = await this.connection.sendMessagePromise({
      type: `${C}/get`
    });
    if (!ze(e))
      throw new Error("Invalid mining dashboard response");
    return e;
  }
  getMiners() {
    return this.connection.sendMessagePromise({ type: `${C}/miners` }).then((e) => e.miners);
  }
  getMiner(e) {
    return this.connection.sendMessagePromise({
      type: `${C}/miner`,
      miner_id: e
    }).then((t) => t.miner);
  }
  getPools() {
    return this.connection.sendMessagePromise({ type: `${C}/pools` }).then((e) => e.pools);
  }
  getNetwork() {
    return this.connection.sendMessagePromise({
      type: `${C}/network`
    }).then((e) => e.network);
  }
  getEnergy() {
    return this.connection.sendMessagePromise({
      type: `${C}/energy`
    }).then((e) => e.energy);
  }
  async subscribe(e) {
    return await this.connection.subscribeMessage(
      (i) => {
        const s = typeof i == "object" && i !== null && "event" in i ? i.event : i;
        ze(s) && e(s);
      },
      { type: `${C}/subscribe` }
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
      Object.assign(o, _t(l));
    }
    return o;
  }
}
const g = (r) => r === "de" ? "Unbekannt" : "Unknown", Et = (r) => typeof r == "object" && r !== null && "value" in r ? r.value : r, N = (r, e, t, i = 2) => {
  const s = Et(r);
  if (typeof s != "number" || !Number.isFinite(s))
    return g(e);
  const n = typeof r == "object" && r !== null && "unit" in r ? r.unit : t, o = n === "H/s" ? Mt(s) : { value: s, unit: n }, a = new Intl.NumberFormat(e, {
    maximumFractionDigits: i
  }).format(o.value);
  return o.unit ? `${a} ${o.unit}` : a;
}, se = (r, e) => {
  var i;
  if (!e) return;
  const t = (i = r == null ? void 0 : r.states[e]) == null ? void 0 : i.attributes.unit_of_measurement;
  return typeof t == "string" ? t : void 0;
}, re = (r, e, t, i, s = 2, n = !0) => {
  const o = e ? r == null ? void 0 : r.states[e] : void 0;
  if (!n)
    return N(
      t,
      i,
      se(r, e),
      s
    );
  if (o) {
    if (r != null && r.formatEntityState)
      try {
        return r.formatEntityState(o);
      } catch {
      }
    if (o.state === "unknown" || o.state === "unavailable")
      return g(i);
    const a = Number(o.state);
    if (Number.isFinite(a)) {
      const l = o.attributes.display_precision;
      return N(
        a,
        i,
        se(r, e),
        typeof l == "number" ? l : s
      );
    }
  }
  return N(t, i, void 0, s);
}, Ze = (r, e) => {
  if (!r) return g(e);
  const t = new Date(r);
  return Number.isNaN(t.valueOf()) ? g(e) : new Intl.DateTimeFormat(e, {
    dateStyle: "short",
    timeStyle: "medium"
  }).format(t);
}, L = (r, e) => r == null || r === "" ? g(e) : typeof r == "string" || typeof r == "number" ? String(r) : g(e), v = (r, e, t) => {
  if (e == null) return g(t);
  if (typeof e == "object" && "value" in e && ("unit" in e || "quality" in e))
    return N(e, t);
  if (typeof e == "number")
    return N(e, t, St(r));
  if (typeof e == "boolean") return e ? t === "de" ? "Ja" : "Yes" : t === "de" ? "Nein" : "No";
  if (Array.isArray(e))
    return e.length === 0 ? g(t) : e.map((i) => v("", i, t)).join(" • ");
  if (typeof e == "object") {
    const i = Object.entries(e);
    return i.length === 0 ? g(t) : i.map(([s, n]) => `${s.replaceAll("_", " ")}: ${v(s, n, t)}`).join(", ");
  }
  return L(e, t);
}, St = (r) => {
  if (r.includes("power")) return "W";
  if (r.includes("temperature")) return "°C";
  if (r.includes("hashrate")) return "H/s";
}, Mt = (r) => {
  const e = ["H/s", "kH/s", "MH/s", "GH/s", "TH/s", "PH/s", "EH/s"], t = Math.min(
    Math.floor(Math.log10(Math.abs(r) || 1) / 3),
    e.length - 1
  ), i = Math.max(0, t);
  return { value: r / 1e3 ** i, unit: e[i] ?? "H/s" };
}, F = (r, e) => {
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
}, Q = (r) => r === "available" || r === "valid" || r === "online" ? "available" : r === "offline" ? "unavailable" : r === "unavailable" || r === "stale" ? r : "unknown";
class De {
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
const D = 760, P = 230, j = 48, ee = 44, k = 12, q = 30, le = class le extends O {
  constructor() {
    super(...arguments), this.history = {}, this.language = "en", this.timeWindow = "24h", this.markers = [], this.sync = new De(), this.hiddenSeries = /* @__PURE__ */ new Set();
  }
  willUpdate(e) {
    e.has("timeWindow") && (this.sync = new De());
  }
  render() {
    const e = this.language, t = this.series(), i = t.flatMap((d) => d.points).map((d) => d.timestamp).filter(Number.isFinite);
    if (i.length === 0)
      return u`<section class="surface">
        <h2>${e === "de" ? "Synchronisierte Verläufe" : "Synchronized history"}</h2>
        <p class="muted" role="status">
          ${e === "de" ? "Keine Recorder-Daten für die freigegebenen Entitäten im gewählten Zeitraum." : "No recorder data for the allow-listed entities in the selected period."}
        </p>
      </section>`;
    const s = Math.min(...i), n = Math.max(...i), o = s === n ? 1800 * 1e3 : 0;
    this.sync.setExtent(s - o, n + o);
    const a = this.sync.getViewport();
    if (!a) return m;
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
    const e = ((o = this.miner) == null ? void 0 : o.history_entities) ?? {}, t = [], i = (d, c, h, p, f = "left") => {
      const $ = e[d];
      $ && t.push({
        key: d,
        label: c,
        unit: h,
        color: p,
        axis: f,
        points: this.history[$] ?? []
      });
    };
    i(
      "hashrate",
      this.language === "de" ? "Lokale Hashrate" : "Local hashrate",
      se(this.hass, (l = (a = this.miner) == null ? void 0 : a.history_entities) == null ? void 0 : l.hashrate) ?? "H/s",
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
      const d = se(this.hass, s) ?? "H/s", c = {
        "H/s": 1,
        "kH/s": 1e3,
        "MH/s": 1e6,
        "GH/s": 1e9,
        "TH/s": 1e12,
        "PH/s": 1e15,
        "EH/s": 1e18
      }[d] ?? 1, h = new Map(
        (this.history[n] ?? []).map((f) => [
          f.timestamp,
          f.value
        ])
      ), p = (this.history[s] ?? []).map((f) => {
        const $ = h.get(f.timestamp), A = f.value !== null && f.value > 0 && $ !== void 0 && $ !== null ? $ * 1e12 / (f.value * c) : null;
        return { timestamp: f.timestamp, value: A };
      }).filter((f) => f.value !== null);
      p.length > 0 && !t.some((f) => f.key === "efficiency") && t.push({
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
      let p = Math.min(...h), f = Math.max(...h);
      p === f && (p -= Math.abs(p || 1) * 0.1, f += Math.abs(f || 1) * 0.1);
      const $ = (f - p) * 0.1;
      return [p - $, f + $];
    }, a = { left: o("left"), right: o("right") }, l = (c) => j + (c - i[0]) / (i[1] - i[0]) * (D - j - ee), d = (c, h) => k + (a[h][1] - c) / (a[h][1] - a[h][0]) * (P - k - q);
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
        viewBox=${`0 0 ${D} ${P}`}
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
      const p = k + h * (P - k - q) / 4, f = a.left[1] - h * (a.left[1] - a.left[0]) / 4;
      return u`<line
              class="grid-line"
              x1=${j}
              x2=${D - ee}
              y1=${p}
              y2=${p}
            ></line>
            <text class="axis-label" x=${j - 5} y=${p + 3} text-anchor="end">
              ${f.toFixed(1)}
            </text>`;
    })}
        ${Array.from({ length: 4 }, (c, h) => {
      const p = i[0] + h * (i[1] - i[0]) / 3;
      return u`<text
            class="axis-label"
            x=${l(p)}
            y=${P - 8}
            text-anchor="middle"
          >
            ${this.formatTime(p)}
          </text>`;
    })}
        ${s.filter((c) => !this.hiddenSeries.has(c.key)).map(
      (c) => u`<path
              class="series-path"
              stroke=${c.color}
              style=${`stroke:${c.color}`}
              d=${this.path(c.points, l, (h) => d(h, c.axis))}
            ></path>
            ${c.points.map(
        (h) => h.value === null ? m : u`<circle
                    class="series-point"
                    cx=${l(h.timestamp)}
                    cy=${d(h.value, c.axis)}
                    r="1.75"
                    fill=${c.color}
                    style=${`fill:${c.color}`}
                  ></circle>`
      )}`
    )}
        ${t.some((c) => c.axis === "right") ? Array.from({ length: 5 }, (c, h) => {
      const p = k + h * (P - k - q) / 4, f = a.right[1] - h * (a.right[1] - a.right[0]) / 4;
      return u`<text
                class="axis-label"
                x=${D - ee + 5}
                y=${p + 3}
              >
                ${f.toFixed(1)}
              </text>`;
    }) : m}
        ${this.markers.filter(
      (c) => c.timestamp >= i[0] && c.timestamp <= i[1]
    ).map(
      (c) => u`<line
                class="marker"
                x1=${l(c.timestamp)}
                x2=${l(c.timestamp)}
                y1=${k}
                y2=${P - q}
              ><title>${c.title}</title></line>`
    )}
        ${this.sync.cursor !== null ? u`<line
              class="cursor"
              x1=${l(this.sync.cursor)}
              x2=${l(this.sync.cursor)}
              y1=${k}
              y2=${P - q}
            ></line>` : m}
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
      const a = t(o.timestamp), l = i(o.value);
      if (!Number.isFinite(a) || !Number.isFinite(l)) {
        n = !1;
        continue;
      }
      s += `${n ? "L" : "M"}${a.toFixed(2)},${l.toFixed(2)} `, n = !0;
    }
    return s;
  }
  describe(e) {
    const t = this.sync.cursor;
    if (t === null)
      return this.language === "de" ? "Cursor im Diagramm bewegen oder antippen." : "Move or tap within the chart to inspect the shared cursor.";
    const i = e.filter((s) => !this.hiddenSeries.has(s.key)).map((s) => {
      var o, a;
      const n = s.points.reduce(
        (l, d) => !l || Math.abs(d.timestamp - t) < Math.abs(l.timestamp - t) ? d : l,
        void 0
      );
      return (n == null ? void 0 : n.value) === null || n === void 0 ? `${s.label}: —` : `${s.label}: ${re(
        this.hass,
        (a = (o = this.miner) == null ? void 0 : o.history_entities) == null ? void 0 : a[s.key],
        { value: n.value, unit: s.unit },
        this.language,
        2,
        !1
      )}`;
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
    const i = e.getBoundingClientRect(), s = (t - i.left) / i.width * D;
    return Math.max(
      0,
      Math.min(1, (s - j) / (D - j - ee))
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
le.properties = {
  miner: { attribute: !1 },
  snapshot: { attribute: !1 },
  history: { attribute: !1 },
  language: { attribute: !1 },
  timeWindow: { attribute: !1 },
  markers: { attribute: !1 },
  hass: { attribute: !1 }
}, le.styles = [
  Ge,
  ue`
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
let be = le;
customElements.get("synchronized-chart-group") || customElements.define("synchronized-chart-group", be);
const Xe = (r, e, t, i, s, n) => Object.values((r == null ? void 0 : r.history_entities) ?? {}).some(
  (a) => ((t == null ? void 0 : t[a]) ?? []).length > 0
) ? u`<synchronized-chart-group
    .miner=${r}
    .snapshot=${e}
    .history=${t ?? {}}
    .language=${i}
    .timeWindow=${s}
    .hass=${n}
  ></synchronized-chart-group>` : u`<section class="surface history">
      <h2>${w(i).chartLabel} (${s})</h2>
      <p class="muted">
        ${i === "de" ? "Verlauf nicht verfügbar: Keine Recorder-Daten für freigegebene Entitäten." : "History unavailable: no recorder data for allow-listed entities."}
      </p>
    </section>`, b = (r, e, t, i, s, n) => {
  const o = typeof e == "object" && e !== null && "quality" in e ? e.quality : void 0;
  return u`<section class="surface metric">
    <div class="label">${r}</div>
    <div class="value">
      ${y(
    e,
    t,
    i,
    s,
    n
  )}
    </div>
    ${o ? u`<span class="badge ${Q(o)}">
          ${F(o, t)}
        </span>` : m}
  </section>`;
}, y = (r, e, t, i, s) => i ? u`<button
    type="button"
    class="entity-value"
    @click=${(n) => Ct(n, i)}
  >
    ${re(s, i, r, e)}
  </button>` : N(r, e, t), Ct = (r, e) => {
  r.stopPropagation(), r.currentTarget.dispatchEvent(
    new CustomEvent("hass-more-info", {
      detail: { entityId: e },
      bubbles: !0,
      composed: !0
    })
  );
}, _ = (r, e = !1) => u`<p class="muted">
    ${e ? r === "de" ? "Das gewählte Element ist nicht verfügbar." : "The selected item is unavailable." : w(r).noData}
  </p>`, ne = (r, e, t, i, s) => {
  const n = r.history_entities && typeof r.history_entities == "object" && !Array.isArray(r.history_entities) ? r.history_entities : {}, o = Object.entries(n).map(([a, l]) => ({
    metric: a,
    points: typeof l == "string" ? (e == null ? void 0 : e[l]) ?? [] : []
  })).filter((a) => a.points.some((l) => l.value !== null));
  return o.length === 0 ? u`<section class="surface history">
      <h2>${w(t).chartLabel} (${i ?? "24h"})</h2>
      <p class="muted">
        ${t === "de" ? "Verlauf nicht verfügbar: Keine Recorder-Daten für freigegebene Entitäten." : "History unavailable: no recorder data for allow-listed entities."}
      </p>
    </section>` : u`<section class="surface history">
    <h2>
      ${w(t).chartLabel} (${i ?? "24h"})
    </h2>
    ${o.map(({ metric: a, points: l }) => {
    var A, xe;
    const d = l.flatMap(
      (z) => z.value === null ? [] : [z.value]
    ), c = Math.min(...d), h = Math.max(...d), p = h - c || 1, f = ((A = l[0]) == null ? void 0 : A.timestamp) ?? 0, $ = (((xe = l.at(-1)) == null ? void 0 : xe.timestamp) ?? f) - f || 1;
    return u`<figure>
        <figcaption>${a.replaceAll("_", " ")}</figcaption>
        <svg
          class="chart"
          viewBox="0 0 600 140"
          role="img"
          aria-label=${`${a}, ${l.length} ${t === "de" ? "Messpunkte" : "samples"}`}
        >
          <path
            class="history-path"
            d=${Pt(l, f, $, c, p)}
          ></path>
          ${l.map(
      (z) => z.value === null ? m : u`<circle
                  cx=${(z.timestamp - f) / $ * 580 + 10}
                  cy=${125 - (z.value - c) / p * 105}
                  r="2.5"
                ></circle>`
    )}
        </svg>
        <p class="muted">
          ${re(
      s,
      n[a],
      { value: c },
      t,
      2,
      !1
    )}
          –
          ${re(
      s,
      n[a],
      { value: h },
      t,
      2,
      !1
    )}
        </p>
      </figure>`;
  })}
  </section>`;
}, Pt = (r, e, t, i, s) => {
  let n = !1, o = "";
  for (const a of r) {
    if (a.value === null) {
      n = !1;
      continue;
    }
    const l = (a.timestamp - e) / t * 580 + 10, d = 125 - (a.value - i) / s * 105;
    o += `${n ? "L" : "M"}${l.toFixed(2)},${d.toFixed(2)} `, n = !0;
  }
  return o;
}, Ht = (r, e, t) => {
  var o;
  const i = w(e), s = r.fleet, n = r.miners.find((a) => a.miner_id === t.minerId) ?? r.miners[0];
  return u`
    <div class="grid">
      ${b(i.miners, s.total ?? s.miner_count ?? null, e)}
      ${b(i.online, s.online ?? s.online_count ?? null, e)}
      ${b(i.hashrate, s.hashrate_hs ?? s.hashrate, e, "H/s")}
      ${b(i.power, s.power_w ?? s.power, e, "W")}
      ${b(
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
        </section>` : m}
    ${r.miners.length ? u`<div class="grid">
          ${r.miners.map(
    (a) => {
      var l, d;
      return u`<section class="surface miner-card">
              <button
                type="button"
                class="miner-select value"
                @click=${(c) => c.currentTarget.dispatchEvent(
        new CustomEvent("miner-change", {
          detail: a.miner_id,
          bubbles: !0,
          composed: !0
        })
      )}
              >
                ${Ae(a, e)}
              </button>
              <span
                class="badge ${Q(
        a.connection_state ?? a.quality
      )}"
              >
                ${F(
        a.connection_state ?? a.quality,
        e
      )}
              </span>
              <span>
                ${y(
        ((l = a.measurements) == null ? void 0 : l.hashrate) ?? a.hashrate,
        e,
        "H/s",
        (d = a.history_entities) == null ? void 0 : d.hashrate,
        t.hass
      )}
              </span>
            </section>`;
    }
  )}
        </div>` : m}
    ${t.charts ? Xe(
    n,
    r,
    t.history,
    e,
    t.timeWindow ?? "24h",
    t.hass
  ) : m}
  `;
}, Ae = (r, e) => L(
  r.name ?? ([r.manufacturer, r.model].filter(Boolean).join(" ") || r.miner_id),
  e
), Tt = (r, e, t) => {
  const i = w(e);
  return r.length === 0 ? _(e) : u`<div class="table-wrap surface">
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
        ${r.map(
    (s) => {
      var n, o, a, l;
      return u`<tr>
            <td>${Ae(s, e)}</td>
            <td>
              <span
                class="badge ${Q(s.connection_state ?? s.status)}"
              >${F(s.connection_state ?? s.status, e)}</span>
            </td>
            <td>
              ${y(
        ((n = s.measurements) == null ? void 0 : n.hashrate) ?? s.hashrate,
        e,
        void 0,
        (o = s.history_entities) == null ? void 0 : o.hashrate,
        t
      )}
            </td>
            <td>
              ${y(
        ((a = s.measurements) == null ? void 0 : a.power) ?? s.power,
        e,
        void 0,
        (l = s.history_entities) == null ? void 0 : l.power,
        t
      )}
            </td>
          </tr>`;
    }
  )}
      </tbody>
    </table>
  </div>`;
}, Ot = (r, e, t, i = {}) => {
  const s = r.miners;
  if (!t) return Tt(s, e, i.hass);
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
      <h2>${Ae(n, e)}</h2>
      <span class="badge ${n.available ? "available" : "unavailable"}">
        ${F(n.available ? "available" : "unavailable", e)}
      </span>
    </section>
    ${i.charts ? Xe(
    n,
    r,
    i.history,
    e,
    i.timeWindow ?? "24h",
    i.hass
  ) : m}
    <div class="grid">
      ${o.filter(([, d]) => d != null).map(
    ([d, c]) => u`<section class="surface">
            <div class="label">${d}</div>
            <div class="value">
              ${typeof c == "string" && c.includes("T") ? Ze(c, e) : v("", c, e)}
            </div>
          </section>`
  )}
      ${a.map(
    ([d, c]) => {
      var h;
      return u`<section class="surface">
            <div class="label">${d.replaceAll("_", " ")}</div>
            <div class="value">
              ${y(
        c,
        e,
        void 0,
        (h = n.history_entities) == null ? void 0 : h[d],
        i.hass
      )}
            </div>
          </section>`;
    }
  )}
      ${l.map(
    ([d, c]) => {
      var h;
      return u`<section class="surface">
            <div class="label">${d.replaceAll("_", " ")}</div>
            <div class="value">
              ${y(
        c,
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
  `;
}, je = (r, e, t, i) => {
  var n, o, a, l, d;
  const s = r.account;
  return u`
  <section class="surface">
    <h2>${L(r.name ?? r.pool_id, e)}</h2>
    <span class="badge ${Q(r.available ? "available" : "unavailable")}">
      ${F(r.available ? "available" : "unavailable", e)}
    </span>
    <dl>
      <dt class="label">${w(e).hashrate}</dt>
      <dd>
        ${y(
    r.hashrate,
    e,
    void 0,
    (n = r.history_entities) == null ? void 0 : n.hashrate,
    i
  )}
      </dd>
      <dt class="label">${e === "de" ? "Netzwerkanteil" : "Network share"}</dt>
      <dd>
        ${y(
    r.network_share,
    e,
    void 0,
    (o = r.history_entities) == null ? void 0 : o.network_share,
    i
  )}
      </dd>
      <dt class="label">${e === "de" ? "Blöcke (24h)" : "Blocks (24h)"}</dt>
      <dd>
        ${y(
    r.blocks_24h,
    e,
    void 0,
    (a = r.history_entities) == null ? void 0 : a.blocks_24h,
    i
  )}
      </dd>
      <dt class="label">${e === "de" ? "Blöcke (7d)" : "Blocks (7d)"}</dt>
      <dd>
        ${y(
    r.blocks_7d,
    e,
    void 0,
    (l = r.history_entities) == null ? void 0 : l.blocks_7d,
    i
  )}
      </dd>
    </dl>
    ${s ? u`<section class="account">
          <h3>${e === "de" ? "Worker-Vergleich" : "Worker comparison"}</h3>
          <p class="muted">
            ${e === "de" ? "Pool- und lokale Werte können unterschiedliche Mittelungsfenster haben." : "Pool and local values may use different averaging windows."}
          </p>
          ${(d = s.workers) != null && d.length ? u`<ul>
                ${s.workers.map((c) => {
    var f, $;
    const h = t.find(
      (A) => A.miner_id === c.miner_id
    ), p = c.hashrates;
    return u`<li>
                    <strong>${L(
      c.worker_id ?? c.miner_id,
      e
    )}</strong>
                    ·
                    ${e === "de" ? "Zuordnung:" : "Mapping:"}
                    ${L(c.mapping_status, e)}
                    <br />
                    ${e === "de" ? "Lokal:" : "Local:"}
                    ${y(
      (f = h == null ? void 0 : h.measurements) == null ? void 0 : f.hashrate,
      e,
      void 0,
      ($ = h == null ? void 0 : h.history_entities) == null ? void 0 : $.hashrate,
      i
    )}
                    · ${e === "de" ? "Pool-Fenster:" : "Pool windows:"}
                    ${p == null ? void 0 : p.map(
      (A) => N(A, e)
    ).join(", ")}
                    <br />
                    ${e === "de" ? "Letzter Share:" : "Last share:"}
                    ${v(
      "last_share_at",
      c.last_share_at,
      e
    )}
                  </li>`;
  })}
              </ul>` : u`<p class="muted">
                ${e === "de" ? "Keine verifizierten Worker-Daten verfügbar." : "No verified worker data is available."}
              </p>`}
        </section>` : m}
  </section>
`;
}, Nt = (r, e, t, i = {}) => {
  const s = r.pools;
  if (s.length === 0) return _(e);
  if (t) {
    const n = s.find((o) => o.pool_id === t);
    return n ? u`${je(n, e, r.miners, i.hass)}
          ${i.charts ? ne(
      n,
      i.history,
      e,
      i.timeWindow,
      i.hass
    ) : m}` : _(e, !0);
  }
  return u`<div class="grid">${s.map(
    (n) => je(n, e, r.miners, i.hass)
  )}</div>
    ${i.charts ? ne(
    s[0] ?? {},
    i.history,
    e,
    i.timeWindow,
    i.hass
  ) : m}`;
}, Je = (r) => Array.isArray(r) ? r : [r], V = (r, e) => {
  const t = r.history_entities;
  if (typeof t != "object" || t === null || Array.isArray(t))
    return;
  const i = t[e];
  return typeof i == "string" ? i : void 0;
}, Ut = (r, e, t = {}) => {
  const i = Je(r);
  return i.length === 0 ? _(e) : u`<div class="grid">
    ${i.flatMap((s) => [
    b(
      e === "de" ? "Blockhöhe" : "Block height",
      s.block_height,
      e,
      void 0,
      V(s, "block_height"),
      t.hass
    ),
    b(
      "Hashrate",
      s.hashrate_hs,
      e,
      "H/s",
      V(s, "network_hashrate"),
      t.hass
    ),
    b(
      "Difficulty",
      s.difficulty,
      e,
      void 0,
      V(s, "network_difficulty"),
      t.hass
    ),
    b(
      e === "de" ? "Mempool-Größe" : "Mempool size",
      s.mempool_size,
      e,
      void 0,
      V(s, "mempool_size"),
      t.hass
    ),
    b(
      e === "de" ? "Transaktionen" : "Transactions",
      s.transaction_count,
      e,
      void 0,
      V(s, "mempool_tx_count"),
      t.hass
    ),
    u`<section class="surface">
        <h2>${e === "de" ? "Preise" : "Prices"}</h2>
        <div>${v("prices", s.prices, e)}</div>
      </section>`,
    u`<section class="surface">
        <h2>${e === "de" ? "Gebühren" : "Fees"}</h2>
        <div>${v("fees", s.fees, e)}</div>
      </section>`,
    u`<section class="surface">
        <h2>${e === "de" ? "Anpassung" : "Retarget"}</h2>
        <div>${v(
      "difficulty_adjustment",
      s.difficulty_adjustment,
      e
    )}</div>
        <div>${v("remaining_blocks", s.remaining_blocks, e)}</div>
        <div>${v("retarget_progress", s.retarget_progress, e)}</div>
        <div>${v("estimated_retarget", s.estimated_retarget, e)}</div>
      </section>`
  ])}
    ${t.charts ? ne(
    i[0] ?? {},
    t.history,
    e,
    t.timeWindow,
    t.hass
  ) : m}
  </div>`;
}, zt = (r, e, t = {}) => {
  const i = Je(r);
  return i.length === 0 ? _(e) : u`<div class="grid">
    ${i.map(
    (s) => u`<section class="surface">
        <h2>${L(s.name, e)}</h2>
        <span class="badge ${Q(s.quality ?? s.available)}">
          ${F(s.quality ?? s.available, e)}
        </span>
        <dl>
          <dt class="label">${e === "de" ? "Tarif" : "Tariff"}</dt>
          <dd>${v("tariff_type", s.tariff_type, e)}</dd>
          <dt class="label">${e === "de" ? "Preis pro kWh" : "Price per kWh"}</dt>
          <dd>
            ${y(
      s.price_per_kwh,
      e,
      void 0,
      V(s, "price_per_kwh"),
      t.hass
    )}
          </dd>
          <dt class="label">${e === "de" ? "Währung" : "Currency"}</dt>
          <dd>${v("currency", s.currency, e)}</dd>
          <dt class="label">${e === "de" ? "Gültig von" : "Valid from"}</dt>
          <dd>${v("price_valid_from", s.price_valid_from, e)}</dd>
          <dt class="label">${e === "de" ? "Gültig bis" : "Valid to"}</dt>
          <dd>${v("price_valid_to", s.price_valid_to, e)}</dd>
          <dt class="label">${e === "de" ? "Zugewiesene Miner" : "Assigned miners"}</dt>
          <dd>${v(
      "assigned_miner_count",
      s.assigned_miner_count,
      e
    )}</dd>
          <dt class="label">${e === "de" ? "Intervallenergie" : "Interval energy"}</dt>
          <dd>${v(
      "interval_energy_kwh",
      s.interval_energy_kwh,
      e
    )}</dd>
          <dt class="label">${e === "de" ? "Intervallkosten" : "Interval cost"}</dt>
          <dd>${v(
      "interval_cost",
      s.interval_cost,
      e
    )}</dd>
          <dt class="label">${e === "de" ? "Kumulierte Kosten" : "Cumulative cost"}</dt>
          <dd>${v(
      "cumulative_cost",
      s.cumulative_cost,
      e
    )}</dd>
        </dl>
        ${s.is_forecast === !0 ? u`<span class="badge unknown">
              ${e === "de" ? "Prognose" : "Forecast"}
            </span>` : m}
        <p class="muted">
          ${e === "de" ? "Fehlende Kosten werden nicht im Frontend berechnet; M04 bleibt die fachliche Quelle." : "Missing costs are not calculated in the frontend; M04 remains the authoritative source."}
        </p>
      </section>`
  )}
    ${t.charts ? ne(
    i[0] ?? {},
    t.history,
    e,
    t.timeWindow,
    t.hass
  ) : m}
  </div>`;
}, Dt = (r, e) => u`<div class="grid">
  ${b(
  "Schema",
  r.schema_version,
  e
)}
  <section class="surface">
    <div class="label">${e === "de" ? "Generiert" : "Generated"}</div>
    <div class="value">${Ze(r.generated_at, e)}</div>
  </section>
  <section class="surface">
    <div class="label">${e === "de" ? "Fähigkeiten" : "Capabilities"}</div>
    <div>${v("capabilities", r.capabilities, e)}</div>
  </section>
  <section class="surface">
    <div class="label">${e === "de" ? "Modus" : "Mode"}</div>
    <div class="value">
      ${w(e).readOnly}
    </div>
  </section>
</div>`, jt = (r, e) => {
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
        </ul>` : m}
</section>`;
}, Rt = (r) => u`<section class="surface">
  <h2>${r === "de" ? "Zukünftige Steuerung" : "Future control"}</h2>
  <p class="muted">
    ${r === "de" ? "M03 ist ausschließlich lesend. Es sind keine Steueraktionen verfügbar." : "M03 is read-only. No control actions are available."}
  </p>
</section>`, Vt = (r, e, t, i = {}) => {
  switch (r) {
    case "miner":
      return e.capabilities.miners !== !0 ? _(t) : Ot(e, t, i.minerId, i);
    case "pool":
      return e.capabilities.pools !== !0 ? _(t) : Nt(e, t, i.poolId, i);
    case "network":
      return e.capabilities.network !== !0 ? _(t) : Ut(e.network, t, i);
    case "energy":
      return e.capabilities.energy !== !0 ? _(t) : zt(e.energy, t, i);
    case "events":
      return jt(e, t);
    case "control":
      return Rt(t);
    case "diagnostics":
      return Dt(e, t);
    default:
      return Ht(e, t, i);
  }
}, he = class he extends O {
  constructor() {
    super(...arguments), this.config = { type: "custom:bitcoin-mining-card" }, this.store = new yt(), this.connectionGeneration = 0, this.history = {}, this.historyKey = "", this.historyRefreshedAt = 0, this.historyGeneration = 0;
  }
  static async getConfigElement() {
    return await Promise.resolve().then(() => It), document.createElement("bitcoin-mining-card-editor");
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
    this.config = vt(e);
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
      const i = new Ke(t);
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
    const t = wt(e), i = this.config.time_window ?? "24h", s = `${i}:${Object.values(t).join("|")}`;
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
    const e = kt((n = this.hass) == null ? void 0 : n.language), t = w(e), i = this.store.get(), s = this.config.view ?? "overview";
    return u`<ha-card>
      <header>
        <h2>${this.config.title ?? t.title}</h2>
        <span class="readonly">${t.readOnly}</span>
      </header>
      ${i.error ? u`<p class="error" role="alert">${t.noConnection}: ${i.error}</p>` : i.loading || !i.snapshot ? u`<p class="muted" role="status">${t.loading}</p>` : u`<div class=${this.config.compact ? "compact" : ""}>
              ${Vt(s, i.snapshot, e, {
      minerId: this.config.miner_id,
      poolId: this.config.pool_id,
      compact: this.config.compact,
      charts: this.config.charts,
      timeWindow: this.config.time_window,
      history: this.history,
      hass: this.hass
    })}
            </div>`}
    </ha-card>`;
  }
};
he.properties = { hass: { attribute: !1 } }, he.styles = [
  Ge,
  ue`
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
let oe = he;
const ae = "bitcoin-mining-card";
customElements.get(ae) || customElements.define(ae, oe);
customElements.get("mining-manager-card") || customElements.define("mining-manager-card", oe);
window.customCards = window.customCards ?? [];
window.customCards.push({
  type: ae,
  name: "Bitcoin Home Mining Manager",
  description: "Read-only mining fleet overview / Schreibgeschützte Mining-Übersicht",
  preview: !0
});
const Bt = (r) => {
  const e = document.createElement(ae);
  return e.setConfig(r), e;
}, Lt = (r) => {
  const e = [r.manufacturer, r.model].filter(Boolean).join(" ");
  return r.name ?? (e.length > 0 ? e : r.miner_id);
}, de = class de extends O {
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
        this.snapshot = await new Ke(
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
    if (!qe.includes(e)) return;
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
                    ${Lt(s)}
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
            </label>` : m}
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
          </p>` : m}
    </div>`;
  }
};
de.properties = {
  config: { attribute: !1 },
  hass: { attribute: !1 },
  snapshot: { state: !0 },
  loadError: { state: !0 }
}, de.styles = ue`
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
let ce = de;
customElements.get("bitcoin-mining-card-editor") || customElements.define("bitcoin-mining-card-editor", ce);
const It = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  MiningCardEditor: ce
}, Symbol.toStringTag, { value: "Module" }));
export {
  oe as MiningManagerCard,
  Bt as createCardElement
};
