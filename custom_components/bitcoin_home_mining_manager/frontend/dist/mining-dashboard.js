/*! Bitcoin Home Mining Manager Frontend v0.3.0 */
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const te = globalThis, ye = te.ShadowRoot && (te.ShadyCSS === void 0 || te.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, _e = Symbol(), ke = /* @__PURE__ */ new WeakMap();
let Le = class {
  constructor(e, t, s) {
    if (this._$cssResult$ = !0, s !== _e) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (ye && e === void 0) {
      const s = t !== void 0 && t.length === 1;
      s && (e = ke.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), s && ke.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Xe = (r) => new Le(typeof r == "string" ? r : r + "", void 0, _e), le = (r, ...e) => {
  const t = r.length === 1 ? r[0] : e.reduce((s, i, n) => s + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(i) + r[n + 1], r[0]);
  return new Le(t, r, _e);
}, Je = (r, e) => {
  if (ye) r.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const s = document.createElement("style"), i = te.litNonce;
    i !== void 0 && s.setAttribute("nonce", i), s.textContent = t.cssText, r.appendChild(s);
  }
}, Ee = ye ? (r) => r : (r) => r instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const s of e.cssRules) t += s.cssText;
  return Xe(t);
})(r) : r;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Ye, defineProperty: Qe, getOwnPropertyDescriptor: et, getOwnPropertyNames: tt, getOwnPropertySymbols: st, getPrototypeOf: it } = Object, M = globalThis, Me = M.trustedTypes, rt = Me ? Me.emptyScript : "", de = M.reactiveElementPolyfillSupport, G = (r, e) => r, me = { toAttribute(r, e) {
  switch (e) {
    case Boolean:
      r = r ? rt : null;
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
} }, Ve = (r, e) => !Ye(r, e), Se = { attribute: !0, type: String, converter: me, reflect: !1, useDefault: !1, hasChanged: Ve };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), M.litPropertyMetadata ?? (M.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let R = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = Se) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const s = Symbol(), i = this.getPropertyDescriptor(e, s, t);
      i !== void 0 && Qe(this.prototype, e, i);
    }
  }
  static getPropertyDescriptor(e, t, s) {
    const { get: i, set: n } = et(this.prototype, e) ?? { get() {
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
    return this.elementProperties.get(e) ?? Se;
  }
  static _$Ei() {
    if (this.hasOwnProperty(G("elementProperties"))) return;
    const e = it(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(G("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(G("properties"))) {
      const t = this.properties, s = [...tt(t), ...st(t)];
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
      for (const i of s) t.unshift(Ee(i));
    } else e !== void 0 && t.push(Ee(e));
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
    return Je(e, this.constructor.elementStyles), e;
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
      const o = (((n = s.converter) == null ? void 0 : n.toAttribute) !== void 0 ? s.converter : me).toAttribute(t, s.type);
      this._$Em = e, o == null ? this.removeAttribute(i) : this.setAttribute(i, o), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var n, o;
    const s = this.constructor, i = s._$Eh.get(e);
    if (i !== void 0 && this._$Em !== i) {
      const a = s.getPropertyOptions(i), l = typeof a.converter == "function" ? { fromAttribute: a.converter } : ((n = a.converter) == null ? void 0 : n.fromAttribute) !== void 0 ? a.converter : me;
      this._$Em = i;
      const d = l.fromAttribute(t, a.type);
      this[i] = d ?? ((o = this._$Ej) == null ? void 0 : o.get(i)) ?? d, this._$Em = null;
    }
  }
  requestUpdate(e, t, s, i = !1, n) {
    var o;
    if (e !== void 0) {
      const a = this.constructor;
      if (i === !1 && (n = this[e]), s ?? (s = a.getPropertyOptions(e)), !((s.hasChanged ?? Ve)(n, t) || s.useDefault && s.reflect && n === ((o = this._$Ej) == null ? void 0 : o.get(e)) && !this.hasAttribute(a._$Eu(e, s)))) return;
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
R.elementStyles = [], R.shadowRootOptions = { mode: "open" }, R[G("elementProperties")] = /* @__PURE__ */ new Map(), R[G("finalized")] = /* @__PURE__ */ new Map(), de == null || de({ ReactiveElement: R }), (M.reactiveElementVersions ?? (M.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const K = globalThis, He = (r) => r, se = K.trustedTypes, Ce = se ? se.createPolicy("lit-html", { createHTML: (r) => r }) : void 0, We = "$lit$", E = `lit$${Math.random().toFixed(9).slice(2)}$`, Fe = "?" + E, nt = `<${Fe}>`, N = document, Z = () => N.createComment(""), X = (r) => r === null || typeof r != "object" && typeof r != "function", ge = Array.isArray, ot = (r) => ge(r) || typeof (r == null ? void 0 : r[Symbol.iterator]) == "function", ue = `[ 	
\f\r]`, B = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Pe = /-->/g, Te = />/g, S = RegExp(`>|${ue}(?:([^\\s"'>=/]+)(${ue}*=${ue}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Oe = /'/g, Ue = /"/g, Ie = /^(?:script|style|textarea|title)$/i, at = (r) => (e, ...t) => ({ _$litType$: r, strings: e, values: t }), u = at(1), W = Symbol.for("lit-noChange"), m = Symbol.for("lit-nothing"), Ne = /* @__PURE__ */ new WeakMap(), P = N.createTreeWalker(N, 129);
function Be(r, e) {
  if (!ge(r) || !r.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Ce !== void 0 ? Ce.createHTML(e) : e;
}
const ct = (r, e) => {
  const t = r.length - 1, s = [];
  let i, n = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = B;
  for (let a = 0; a < t; a++) {
    const l = r[a];
    let d, c, h = -1, p = 0;
    for (; p < l.length && (o.lastIndex = p, c = o.exec(l), c !== null); ) p = o.lastIndex, o === B ? c[1] === "!--" ? o = Pe : c[1] !== void 0 ? o = Te : c[2] !== void 0 ? (Ie.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = S) : c[3] !== void 0 && (o = S) : o === S ? c[0] === ">" ? (o = i ?? B, h = -1) : c[1] === void 0 ? h = -2 : (h = o.lastIndex - c[2].length, d = c[1], o = c[3] === void 0 ? S : c[3] === '"' ? Ue : Oe) : o === Ue || o === Oe ? o = S : o === Pe || o === Te ? o = B : (o = S, i = void 0);
    const f = o === S && r[a + 1].startsWith("/>") ? " " : "";
    n += o === B ? l + nt : h >= 0 ? (s.push(d), l.slice(0, h) + We + l.slice(h) + E + f) : l + E + (h === -2 ? a : f);
  }
  return [Be(r, n + (r[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), s];
};
class J {
  constructor({ strings: e, _$litType$: t }, s) {
    let i;
    this.parts = [];
    let n = 0, o = 0;
    const a = e.length - 1, l = this.parts, [d, c] = ct(e, t);
    if (this.el = J.createElement(d, s), P.currentNode = this.el.content, t === 2 || t === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (i = P.nextNode()) !== null && l.length < a; ) {
      if (i.nodeType === 1) {
        if (i.hasAttributes()) for (const h of i.getAttributeNames()) if (h.endsWith(We)) {
          const p = c[o++], f = i.getAttribute(h).split(E), $ = /([.?@])?(.*)/.exec(p);
          l.push({ type: 1, index: n, name: $[2], strings: f, ctor: $[1] === "." ? ht : $[1] === "?" ? dt : $[1] === "@" ? ut : he }), i.removeAttribute(h);
        } else h.startsWith(E) && (l.push({ type: 6, index: n }), i.removeAttribute(h));
        if (Ie.test(i.tagName)) {
          const h = i.textContent.split(E), p = h.length - 1;
          if (p > 0) {
            i.textContent = se ? se.emptyScript : "";
            for (let f = 0; f < p; f++) i.append(h[f], Z()), P.nextNode(), l.push({ type: 2, index: ++n });
            i.append(h[p], Z());
          }
        }
      } else if (i.nodeType === 8) if (i.data === Fe) l.push({ type: 2, index: n });
      else {
        let h = -1;
        for (; (h = i.data.indexOf(E, h + 1)) !== -1; ) l.push({ type: 7, index: n }), h += E.length - 1;
      }
      n++;
    }
  }
  static createElement(e, t) {
    const s = N.createElement("template");
    return s.innerHTML = e, s;
  }
}
function F(r, e, t = r, s) {
  var o, a;
  if (e === W) return e;
  let i = s !== void 0 ? (o = t._$Co) == null ? void 0 : o[s] : t._$Cl;
  const n = X(e) ? void 0 : e._$litDirective$;
  return (i == null ? void 0 : i.constructor) !== n && ((a = i == null ? void 0 : i._$AO) == null || a.call(i, !1), n === void 0 ? i = void 0 : (i = new n(r), i._$AT(r, t, s)), s !== void 0 ? (t._$Co ?? (t._$Co = []))[s] = i : t._$Cl = i), i !== void 0 && (e = F(r, i._$AS(r, e.values), i, s)), e;
}
class lt {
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
    const { el: { content: t }, parts: s } = this._$AD, i = ((e == null ? void 0 : e.creationScope) ?? N).importNode(t, !0);
    P.currentNode = i;
    let n = P.nextNode(), o = 0, a = 0, l = s[0];
    for (; l !== void 0; ) {
      if (o === l.index) {
        let d;
        l.type === 2 ? d = new Y(n, n.nextSibling, this, e) : l.type === 1 ? d = new l.ctor(n, l.name, l.strings, this, e) : l.type === 6 && (d = new pt(n, this, e)), this._$AV.push(d), l = s[++a];
      }
      o !== (l == null ? void 0 : l.index) && (n = P.nextNode(), o++);
    }
    return P.currentNode = N, i;
  }
  p(e) {
    let t = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(e, s, t), t += s.strings.length - 2) : s._$AI(e[t])), t++;
  }
}
class Y {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, s, i) {
    this.type = 2, this._$AH = m, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = s, this.options = i, this._$Cv = (i == null ? void 0 : i.isConnected) ?? !0;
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
    e = F(this, e, t), X(e) ? e === m || e == null || e === "" ? (this._$AH !== m && this._$AR(), this._$AH = m) : e !== this._$AH && e !== W && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : ot(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== m && X(this._$AH) ? this._$AA.nextSibling.data = e : this.T(N.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var n;
    const { values: t, _$litType$: s } = e, i = typeof s == "number" ? this._$AC(e) : (s.el === void 0 && (s.el = J.createElement(Be(s.h, s.h[0]), this.options)), s);
    if (((n = this._$AH) == null ? void 0 : n._$AD) === i) this._$AH.p(t);
    else {
      const o = new lt(i, this), a = o.u(this.options);
      o.p(t), this.T(a), this._$AH = o;
    }
  }
  _$AC(e) {
    let t = Ne.get(e.strings);
    return t === void 0 && Ne.set(e.strings, t = new J(e)), t;
  }
  k(e) {
    ge(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let s, i = 0;
    for (const n of e) i === t.length ? t.push(s = new Y(this.O(Z()), this.O(Z()), this, this.options)) : s = t[i], s._$AI(n), i++;
    i < t.length && (this._$AR(s && s._$AB.nextSibling, i), t.length = i);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, t); e !== this._$AB; ) {
      const i = He(e).nextSibling;
      He(e).remove(), e = i;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class he {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, s, i, n) {
    this.type = 1, this._$AH = m, this._$AN = void 0, this.element = e, this.name = t, this._$AM = i, this.options = n, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = m;
  }
  _$AI(e, t = this, s, i) {
    const n = this.strings;
    let o = !1;
    if (n === void 0) e = F(this, e, t, 0), o = !X(e) || e !== this._$AH && e !== W, o && (this._$AH = e);
    else {
      const a = e;
      let l, d;
      for (e = n[0], l = 0; l < n.length - 1; l++) d = F(this, a[s + l], t, l), d === W && (d = this._$AH[l]), o || (o = !X(d) || d !== this._$AH[l]), d === m ? e = m : e !== m && (e += (d ?? "") + n[l + 1]), this._$AH[l] = d;
    }
    o && !i && this.j(e);
  }
  j(e) {
    e === m ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class ht extends he {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === m ? void 0 : e;
  }
}
class dt extends he {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== m);
  }
}
class ut extends he {
  constructor(e, t, s, i, n) {
    super(e, t, s, i, n), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = F(this, e, t, 0) ?? m) === W) return;
    const s = this._$AH, i = e === m && s !== m || e.capture !== s.capture || e.once !== s.once || e.passive !== s.passive, n = e !== m && (s === m || i);
    i && this.element.removeEventListener(this.name, this, s), n && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class pt {
  constructor(e, t, s) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    F(this, e);
  }
}
const pe = K.litHtmlPolyfillSupport;
pe == null || pe(J, Y), (K.litHtmlVersions ?? (K.litHtmlVersions = [])).push("3.3.3");
const ft = (r, e, t) => {
  const s = (t == null ? void 0 : t.renderBefore) ?? e;
  let i = s._$litPart$;
  if (i === void 0) {
    const n = (t == null ? void 0 : t.renderBefore) ?? null;
    s._$litPart$ = i = new Y(e.insertBefore(Z(), n), n, void 0, t ?? {});
  }
  return i._$AI(r), i;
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = ft(t, this.renderRoot, this.renderOptions);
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
    return W;
  }
}
var Re;
O._$litElement$ = !0, O.finalized = !0, (Re = T.litElementHydrateSupport) == null || Re.call(T, { LitElement: O });
const fe = T.litElementPolyfillSupport;
fe == null || fe({ LitElement: O });
(T.litElementVersions ?? (T.litElementVersions = [])).push("4.2.2");
class mt {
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
const $t = (r) => {
  const e = r.last_updated ?? r.lu ?? r.last_changed ?? r.lc;
  if (typeof e == "number" && Number.isFinite(e))
    return e * 1e3;
  if (typeof e == "string") {
    const t = Date.parse(e);
    return Number.isFinite(t) ? t : null;
  }
  return null;
}, vt = (r) => {
  const e = {};
  for (const [t, s] of Object.entries(r)) {
    const i = s.map((n) => {
      const o = $t(n), a = n.state ?? n.s, l = typeof a == "number" ? a : Number(a);
      return {
        timestamp: o ?? 0,
        value: Number.isFinite(l) ? l : null
      };
    }).filter((n) => n.timestamp > 0).sort((n, o) => n.timestamp - o.timestamp);
    e[t] = bt(i);
  }
  return e;
}, bt = (r, e = 500) => {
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
}, yt = (r) => {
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
}, _t = {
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
}, gt = {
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
}, wt = (r) => r != null && r.toLowerCase().startsWith("de") ? "de" : "en", g = (r) => r === "de" ? _t : gt, qe = (r, e) => g(e)[r], A = (r) => typeof r == "object" && r !== null && !Array.isArray(r), ze = (r) => A(r) ? r.schema_version === 1 && (typeof r.generated_at == "string" || r.generated_at === null) && A(r.capabilities) && A(r.fleet) && Array.isArray(r.miners) && Array.isArray(r.pools) && (r.alerts === void 0 || Array.isArray(r.alerts) && r.alerts.every(
  (e) => A(e) && typeof e.code == "string" && typeof e.section == "string" && typeof e.severity == "string" && typeof e.message == "string"
)) && (A(r.network) || Array.isArray(r.network) && r.network.every((e) => A(e))) && (A(r.energy) || Array.isArray(r.energy) && r.energy.every((e) => A(e))) : !1, H = "bitcoin_home_mining_manager/dashboard";
class xt {
  constructor(e) {
    this.connection = e;
  }
  async getSnapshot() {
    const e = await this.connection.sendMessagePromise({
      type: `${H}/get`
    });
    if (!ze(e))
      throw new Error("Invalid mining dashboard response");
    return e;
  }
  getMiners() {
    return this.connection.sendMessagePromise({ type: `${H}/miners` }).then((e) => e.miners);
  }
  getMiner(e) {
    return this.connection.sendMessagePromise({
      type: `${H}/miner`,
      miner_id: e
    }).then((t) => t.miner);
  }
  getPools() {
    return this.connection.sendMessagePromise({ type: `${H}/pools` }).then((e) => e.pools);
  }
  getNetwork() {
    return this.connection.sendMessagePromise({
      type: `${H}/network`
    }).then((e) => e.network);
  }
  getEnergy() {
    return this.connection.sendMessagePromise({
      type: `${H}/energy`
    }).then((e) => e.energy);
  }
  async subscribe(e) {
    return await this.connection.subscribeMessage(
      (s) => {
        const i = typeof s == "object" && s !== null && "event" in s ? s.event : s;
        ze(i) && e(i);
      },
      { type: `${H}/subscribe` }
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
      Object.assign(o, vt(l));
    }
    return o;
  }
}
const Ge = le`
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
`, w = (r) => r === "de" ? "Unbekannt" : "Unknown", At = (r) => typeof r == "object" && r !== null && "value" in r ? r.value : r, U = (r, e, t, s = 2) => {
  const i = At(r);
  if (typeof i != "number" || !Number.isFinite(i))
    return w(e);
  const n = typeof r == "object" && r !== null && "unit" in r ? r.unit : t, o = n === "H/s" ? Et(i) : { value: i, unit: n }, a = new Intl.NumberFormat(e, {
    maximumFractionDigits: s
  }).format(o.value);
  return o.unit ? `${a} ${o.unit}` : a;
}, ie = (r, e) => {
  var s;
  if (!e) return;
  const t = (s = r == null ? void 0 : r.states[e]) == null ? void 0 : s.attributes.unit_of_measurement;
  return typeof t == "string" ? t : void 0;
}, re = (r, e, t, s, i = 2, n = !0) => {
  const o = e ? r == null ? void 0 : r.states[e] : void 0;
  if (!n)
    return U(
      t,
      s,
      ie(r, e),
      i
    );
  if (o) {
    if (r != null && r.formatEntityState)
      try {
        return r.formatEntityState(o);
      } catch {
      }
    if (o.state === "unknown" || o.state === "unavailable")
      return w(s);
    const a = Number(o.state);
    if (Number.isFinite(a)) {
      const l = o.attributes.display_precision;
      return U(
        a,
        s,
        ie(r, e),
        typeof l == "number" ? l : i
      );
    }
  }
  return U(t, s, void 0, i);
}, we = (r, e) => {
  if (!r) return w(e);
  const t = new Date(r);
  return Number.isNaN(t.valueOf()) ? w(e) : new Intl.DateTimeFormat(e, {
    dateStyle: "short",
    timeStyle: "medium"
  }).format(t);
}, V = (r, e) => r == null || r === "" ? w(e) : typeof r == "string" || typeof r == "number" ? String(r) : w(e), v = (r, e, t) => {
  if (e == null) return w(t);
  if (typeof e == "object" && "value" in e && ("unit" in e || "quality" in e))
    return U(e, t);
  if (typeof e == "number")
    return U(e, t, kt(r));
  if (typeof e == "boolean") return e ? t === "de" ? "Ja" : "Yes" : t === "de" ? "Nein" : "No";
  if (Array.isArray(e))
    return e.length === 0 ? w(t) : e.map((s) => v("", s, t)).join(" • ");
  if (typeof e == "object") {
    const s = Object.entries(e);
    return s.length === 0 ? w(t) : s.map(([i, n]) => `${i.replaceAll("_", " ")}: ${v(i, n, t)}`).join(", ");
  }
  return V(e, t);
}, kt = (r) => {
  if (r.includes("power")) return "W";
  if (r.includes("temperature")) return "°C";
  if (r.includes("hashrate")) return "H/s";
}, Et = (r) => {
  const e = ["H/s", "kH/s", "MH/s", "GH/s", "TH/s", "PH/s", "EH/s"], t = Math.min(
    Math.floor(Math.log10(Math.abs(r) || 1) / 3),
    e.length - 1
  ), s = Math.max(0, t);
  return { value: r / 1e3 ** s, unit: e[s] ?? "H/s" };
}, I = (r, e) => {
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
const D = 760, C = 230, j = 48, ee = 44, k = 12, q = 30, oe = class oe extends O {
  constructor() {
    super(...arguments), this.history = {}, this.language = "en", this.timeWindow = "24h", this.markers = [], this.sync = new De(), this.hiddenSeries = /* @__PURE__ */ new Set();
  }
  willUpdate(e) {
    e.has("timeWindow") && (this.sync = new De());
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
    const i = Math.min(...s), n = Math.max(...s), o = i === n ? 1800 * 1e3 : 0;
    this.sync.setExtent(i - o, n + o);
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
    const e = ((o = this.miner) == null ? void 0 : o.history_entities) ?? {}, t = [], s = (d, c, h, p, f = "left") => {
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
    s(
      "hashrate",
      this.language === "de" ? "Lokale Hashrate" : "Local hashrate",
      ie(this.hass, (l = (a = this.miner) == null ? void 0 : a.history_entities) == null ? void 0 : l.hashrate) ?? "H/s",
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
      const d = ie(this.hass, i) ?? "H/s", c = {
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
      ), p = (this.history[i] ?? []).map((f) => {
        const $ = h.get(f.timestamp), x = f.value !== null && f.value > 0 && $ !== void 0 && $ !== null ? $ * 1e12 / (f.value * c) : null;
        return { timestamp: f.timestamp, value: x };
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
      let p = Math.min(...h), f = Math.max(...h);
      p === f && (p -= Math.abs(p || 1) * 0.1, f += Math.abs(f || 1) * 0.1);
      const $ = (f - p) * 0.1;
      return [p - $, f + $];
    }, a = { left: o("left"), right: o("right") }, l = (c) => j + (c - s[0]) / (s[1] - s[0]) * (D - j - ee), d = (c, h) => k + (a[h][1] - c) / (a[h][1] - a[h][0]) * (C - k - q);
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
        viewBox=${`0 0 ${D} ${C}`}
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
      const p = k + h * (C - k - q) / 4, f = a.left[1] - h * (a.left[1] - a.left[0]) / 4;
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
      const p = k + h * (C - k - q) / 4, f = a.right[1] - h * (a.right[1] - a.right[0]) / 4;
      return u`<text
                class="axis-label"
                x=${D - ee + 5}
                y=${p + 3}
              >
                ${f.toFixed(1)}
              </text>`;
    }) : m}
        ${this.markers.filter(
      (c) => c.timestamp >= s[0] && c.timestamp <= s[1]
    ).map(
      (c) => u`<line
                class="marker"
                x1=${l(c.timestamp)}
                x2=${l(c.timestamp)}
                y1=${k}
                y2=${C - q}
              ><title>${c.title}</title></line>`
    )}
        ${this.sync.cursor !== null ? u`<line
              class="cursor"
              x1=${l(this.sync.cursor)}
              x2=${l(this.sync.cursor)}
              y1=${k}
              y2=${C - q}
            ></line>` : m}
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
      const a = t(o.timestamp), l = s(o.value);
      if (!Number.isFinite(a) || !Number.isFinite(l)) {
        n = !1;
        continue;
      }
      i += `${n ? "L" : "M"}${a.toFixed(2)},${l.toFixed(2)} `, n = !0;
    }
    return i;
  }
  describe(e) {
    const t = this.sync.cursor;
    if (t === null)
      return this.language === "de" ? "Cursor im Diagramm bewegen oder antippen." : "Move or tap within the chart to inspect the shared cursor.";
    const s = e.filter((i) => !this.hiddenSeries.has(i.key)).map((i) => {
      var o, a;
      const n = i.points.reduce(
        (l, d) => !l || Math.abs(d.timestamp - t) < Math.abs(l.timestamp - t) ? d : l,
        void 0
      );
      return (n == null ? void 0 : n.value) === null || n === void 0 ? `${i.label}: —` : `${i.label}: ${re(
        this.hass,
        (a = (o = this.miner) == null ? void 0 : o.history_entities) == null ? void 0 : a[i.key],
        { value: n.value, unit: i.unit },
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
    const s = e.getBoundingClientRect(), i = (t - s.left) / s.width * D;
    return Math.max(
      0,
      Math.min(1, (i - j) / (D - j - ee))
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
oe.properties = {
  miner: { attribute: !1 },
  snapshot: { attribute: !1 },
  history: { attribute: !1 },
  language: { attribute: !1 },
  timeWindow: { attribute: !1 },
  markers: { attribute: !1 },
  hass: { attribute: !1 }
}, oe.styles = [
  Ge,
  le`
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
let $e = oe;
customElements.get("synchronized-chart-group") || customElements.define("synchronized-chart-group", $e);
const Ke = (r, e, t, s, i, n) => Object.values((r == null ? void 0 : r.history_entities) ?? {}).some(
  (a) => ((t == null ? void 0 : t[a]) ?? []).length > 0
) ? u`<synchronized-chart-group
    .miner=${r}
    .snapshot=${e}
    .history=${t ?? {}}
    .language=${s}
    .timeWindow=${i}
    .hass=${n}
  ></synchronized-chart-group>` : u`<section class="surface history">
      <h2>${g(s).chartLabel} (${i})</h2>
      <p class="muted">
        ${s === "de" ? "Verlauf nicht verfügbar: Keine Recorder-Daten für freigegebene Entitäten." : "History unavailable: no recorder data for allow-listed entities."}
      </p>
    </section>`, y = (r, e, t, s, i, n) => {
  const o = typeof e == "object" && e !== null && "quality" in e ? e.quality : void 0;
  return u`<section class="surface metric">
    <div class="label">${r}</div>
    <div class="value">
      ${b(
    e,
    t,
    s,
    i,
    n
  )}
    </div>
    ${o ? u`<span class="badge ${Q(o)}">
          ${I(o, t)}
        </span>` : m}
  </section>`;
}, b = (r, e, t, s, i) => s ? u`<button
    type="button"
    class="entity-value"
    @click=${(n) => Mt(n, s)}
  >
    ${re(i, s, r, e)}
  </button>` : U(r, e, t), Mt = (r, e) => {
  r.stopPropagation(), r.currentTarget.dispatchEvent(
    new CustomEvent("hass-more-info", {
      detail: { entityId: e },
      bubbles: !0,
      composed: !0
    })
  );
}, _ = (r, e = !1) => u`<p class="muted">
    ${e ? r === "de" ? "Das gewählte Element ist nicht verfügbar." : "The selected item is unavailable." : g(r).noData}
  </p>`, ne = (r, e, t, s, i) => {
  const n = r.history_entities && typeof r.history_entities == "object" && !Array.isArray(r.history_entities) ? r.history_entities : {}, o = Object.entries(n).map(([a, l]) => ({
    metric: a,
    points: typeof l == "string" ? (e == null ? void 0 : e[l]) ?? [] : []
  })).filter((a) => a.points.some((l) => l.value !== null));
  return o.length === 0 ? u`<section class="surface history">
      <h2>${g(t).chartLabel} (${s ?? "24h"})</h2>
      <p class="muted">
        ${t === "de" ? "Verlauf nicht verfügbar: Keine Recorder-Daten für freigegebene Entitäten." : "History unavailable: no recorder data for allow-listed entities."}
      </p>
    </section>` : u`<section class="surface history">
    <h2>
      ${g(t).chartLabel} (${s ?? "24h"})
    </h2>
    ${o.map(({ metric: a, points: l }) => {
    var x, Ae;
    const d = l.flatMap(
      (z) => z.value === null ? [] : [z.value]
    ), c = Math.min(...d), h = Math.max(...d), p = h - c || 1, f = ((x = l[0]) == null ? void 0 : x.timestamp) ?? 0, $ = (((Ae = l.at(-1)) == null ? void 0 : Ae.timestamp) ?? f) - f || 1;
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
            d=${St(l, f, $, c, p)}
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
      i,
      n[a],
      { value: c },
      t,
      2,
      !1
    )}
          –
          ${re(
      i,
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
}, St = (r, e, t, s, i) => {
  let n = !1, o = "";
  for (const a of r) {
    if (a.value === null) {
      n = !1;
      continue;
    }
    const l = (a.timestamp - e) / t * 580 + 10, d = 125 - (a.value - s) / i * 105;
    o += `${n ? "L" : "M"}${l.toFixed(2)},${d.toFixed(2)} `, n = !0;
  }
  return o;
}, Ht = (r, e, t) => {
  var o;
  const s = g(e), i = r.fleet, n = r.miners.find((a) => a.miner_id === t.minerId) ?? r.miners[0];
  return u`
    <div class="grid">
      ${y(s.miners, i.total ?? i.miner_count ?? null, e)}
      ${y(s.online, i.online ?? i.online_count ?? null, e)}
      ${y(s.hashrate, i.hashrate_hs ?? i.hashrate, e, "H/s")}
      ${y(s.power, i.power_w ?? i.power, e, "W")}
      ${y(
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
                ${xe(a, e)}
              </button>
              <span
                class="badge ${Q(
        a.connection_state ?? a.quality
      )}"
              >
                ${I(
        a.connection_state ?? a.quality,
        e
      )}
              </span>
              <span>
                ${b(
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
    ${t.charts ? Ke(
    n,
    r,
    t.history,
    e,
    t.timeWindow ?? "24h",
    t.hass
  ) : m}
  `;
}, xe = (r, e) => V(
  r.name ?? ([r.manufacturer, r.model].filter(Boolean).join(" ") || r.miner_id),
  e
), Ct = (r, e, t) => {
  const s = g(e);
  return r.length === 0 ? _(e) : u`<div class="table-wrap surface">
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
        ${r.map(
    (i) => {
      var n, o, a, l;
      return u`<tr>
            <td>${xe(i, e)}</td>
            <td>
              <span
                class="badge ${Q(i.connection_state ?? i.status)}"
              >${I(i.connection_state ?? i.status, e)}</span>
            </td>
            <td>
              ${b(
        ((n = i.measurements) == null ? void 0 : n.hashrate) ?? i.hashrate,
        e,
        void 0,
        (o = i.history_entities) == null ? void 0 : o.hashrate,
        t
      )}
            </td>
            <td>
              ${b(
        ((a = i.measurements) == null ? void 0 : a.power) ?? i.power,
        e,
        void 0,
        (l = i.history_entities) == null ? void 0 : l.power,
        t
      )}
            </td>
          </tr>`;
    }
  )}
      </tbody>
    </table>
  </div>`;
}, Pt = (r, e, t, s = {}) => {
  const i = r.miners;
  if (!t) return Ct(i, e, s.hass);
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
      <h2>${xe(n, e)}</h2>
      <span class="badge ${n.available ? "available" : "unavailable"}">
        ${I(n.available ? "available" : "unavailable", e)}
      </span>
    </section>
    ${s.charts ? Ke(
    n,
    r,
    s.history,
    e,
    s.timeWindow ?? "24h",
    s.hass
  ) : m}
    <div class="grid">
      ${o.filter(([, d]) => d != null).map(
    ([d, c]) => u`<section class="surface">
            <div class="label">${d}</div>
            <div class="value">
              ${typeof c == "string" && c.includes("T") ? we(c, e) : v("", c, e)}
            </div>
          </section>`
  )}
      ${a.map(
    ([d, c]) => {
      var h;
      return u`<section class="surface">
            <div class="label">${d.replaceAll("_", " ")}</div>
            <div class="value">
              ${b(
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
    ([d, c]) => {
      var h;
      return u`<section class="surface">
            <div class="label">${d.replaceAll("_", " ")}</div>
            <div class="value">
              ${b(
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
    </div>
  `;
}, je = (r, e, t, s) => {
  var n, o, a, l, d;
  const i = r.account;
  return u`
  <section class="surface">
    <h2>${V(r.name ?? r.pool_id, e)}</h2>
    <span class="badge ${Q(r.available ? "available" : "unavailable")}">
      ${I(r.available ? "available" : "unavailable", e)}
    </span>
    <dl>
      <dt class="label">${g(e).hashrate}</dt>
      <dd>
        ${b(
    r.hashrate,
    e,
    void 0,
    (n = r.history_entities) == null ? void 0 : n.hashrate,
    s
  )}
      </dd>
      <dt class="label">${e === "de" ? "Netzwerkanteil" : "Network share"}</dt>
      <dd>
        ${b(
    r.network_share,
    e,
    void 0,
    (o = r.history_entities) == null ? void 0 : o.network_share,
    s
  )}
      </dd>
      <dt class="label">${e === "de" ? "Blöcke (24h)" : "Blocks (24h)"}</dt>
      <dd>
        ${b(
    r.blocks_24h,
    e,
    void 0,
    (a = r.history_entities) == null ? void 0 : a.blocks_24h,
    s
  )}
      </dd>
      <dt class="label">${e === "de" ? "Blöcke (7d)" : "Blocks (7d)"}</dt>
      <dd>
        ${b(
    r.blocks_7d,
    e,
    void 0,
    (l = r.history_entities) == null ? void 0 : l.blocks_7d,
    s
  )}
      </dd>
    </dl>
    ${i ? u`<section class="account">
          <h3>${e === "de" ? "Worker-Vergleich" : "Worker comparison"}</h3>
          <p class="muted">
            ${e === "de" ? "Pool- und lokale Werte können unterschiedliche Mittelungsfenster haben." : "Pool and local values may use different averaging windows."}
          </p>
          ${(d = i.workers) != null && d.length ? u`<ul>
                ${i.workers.map((c) => {
    var f, $;
    const h = t.find(
      (x) => x.miner_id === c.miner_id
    ), p = c.hashrates;
    return u`<li>
                    <strong>${V(
      c.worker_id ?? c.miner_id,
      e
    )}</strong>
                    ·
                    ${e === "de" ? "Zuordnung:" : "Mapping:"}
                    ${V(c.mapping_status, e)}
                    <br />
                    ${e === "de" ? "Lokal:" : "Local:"}
                    ${b(
      (f = h == null ? void 0 : h.measurements) == null ? void 0 : f.hashrate,
      e,
      void 0,
      ($ = h == null ? void 0 : h.history_entities) == null ? void 0 : $.hashrate,
      s
    )}
                    · ${e === "de" ? "Pool-Fenster:" : "Pool windows:"}
                    ${p == null ? void 0 : p.map(
      (x) => U(x, e)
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
}, Tt = (r, e, t, s = {}) => {
  const i = r.pools;
  if (i.length === 0) return _(e);
  if (t) {
    const n = i.find((o) => o.pool_id === t);
    return n ? u`${je(n, e, r.miners, s.hass)}
          ${s.charts ? ne(
      n,
      s.history,
      e,
      s.timeWindow,
      s.hass
    ) : m}` : _(e, !0);
  }
  return u`<div class="grid">${i.map(
    (n) => je(n, e, r.miners, s.hass)
  )}</div>
    ${s.charts ? ne(
    i[0] ?? {},
    s.history,
    e,
    s.timeWindow,
    s.hass
  ) : m}`;
}, Ze = (r) => Array.isArray(r) ? r : [r], L = (r, e) => {
  const t = r.history_entities;
  if (typeof t != "object" || t === null || Array.isArray(t))
    return;
  const s = t[e];
  return typeof s == "string" ? s : void 0;
}, Ot = (r, e, t = {}) => {
  const s = Ze(r);
  return s.length === 0 ? _(e) : u`<div class="grid">
    ${s.flatMap((i) => [
    y(
      e === "de" ? "Blockhöhe" : "Block height",
      i.block_height,
      e,
      void 0,
      L(i, "block_height"),
      t.hass
    ),
    y(
      "Hashrate",
      i.hashrate_hs,
      e,
      "H/s",
      L(i, "network_hashrate"),
      t.hass
    ),
    y(
      "Difficulty",
      i.difficulty,
      e,
      void 0,
      L(i, "network_difficulty"),
      t.hass
    ),
    y(
      e === "de" ? "Mempool-Größe" : "Mempool size",
      i.mempool_size,
      e,
      void 0,
      L(i, "mempool_size"),
      t.hass
    ),
    y(
      e === "de" ? "Transaktionen" : "Transactions",
      i.transaction_count,
      e,
      void 0,
      L(i, "mempool_tx_count"),
      t.hass
    ),
    u`<section class="surface">
        <h2>${e === "de" ? "Preise" : "Prices"}</h2>
        <div>${v("prices", i.prices, e)}</div>
      </section>`,
    u`<section class="surface">
        <h2>${e === "de" ? "Gebühren" : "Fees"}</h2>
        <div>${v("fees", i.fees, e)}</div>
      </section>`,
    u`<section class="surface">
        <h2>${e === "de" ? "Anpassung" : "Retarget"}</h2>
        <div>${v(
      "difficulty_adjustment",
      i.difficulty_adjustment,
      e
    )}</div>
        <div>${v("remaining_blocks", i.remaining_blocks, e)}</div>
        <div>${v("retarget_progress", i.retarget_progress, e)}</div>
        <div>${v("estimated_retarget", i.estimated_retarget, e)}</div>
      </section>`
  ])}
    ${t.charts ? ne(
    s[0] ?? {},
    t.history,
    e,
    t.timeWindow,
    t.hass
  ) : m}
  </div>`;
}, Ut = (r, e, t = {}) => {
  const s = Ze(r);
  return s.length === 0 ? _(e) : u`<div class="grid">
    ${s.map(
    (i) => u`<section class="surface">
        <h2>${V(i.name, e)}</h2>
        <span class="badge ${Q(i.quality ?? i.available)}">
          ${I(i.quality ?? i.available, e)}
        </span>
        <dl>
          <dt class="label">${e === "de" ? "Tarif" : "Tariff"}</dt>
          <dd>${v("tariff_type", i.tariff_type, e)}</dd>
          <dt class="label">${e === "de" ? "Preis pro kWh" : "Price per kWh"}</dt>
          <dd>
            ${b(
      i.price_per_kwh,
      e,
      void 0,
      L(i, "price_per_kwh"),
      t.hass
    )}
          </dd>
          <dt class="label">${e === "de" ? "Währung" : "Currency"}</dt>
          <dd>${v("currency", i.currency, e)}</dd>
          <dt class="label">${e === "de" ? "Gültig von" : "Valid from"}</dt>
          <dd>${v("price_valid_from", i.price_valid_from, e)}</dd>
          <dt class="label">${e === "de" ? "Gültig bis" : "Valid to"}</dt>
          <dd>${v("price_valid_to", i.price_valid_to, e)}</dd>
          <dt class="label">${e === "de" ? "Zugewiesene Miner" : "Assigned miners"}</dt>
          <dd>${v(
      "assigned_miner_count",
      i.assigned_miner_count,
      e
    )}</dd>
          <dt class="label">${e === "de" ? "Intervallenergie" : "Interval energy"}</dt>
          <dd>${v(
      "interval_energy_kwh",
      i.interval_energy_kwh,
      e
    )}</dd>
          <dt class="label">${e === "de" ? "Intervallkosten" : "Interval cost"}</dt>
          <dd>${v(
      "interval_cost",
      i.interval_cost,
      e
    )}</dd>
          <dt class="label">${e === "de" ? "Kumulierte Kosten" : "Cumulative cost"}</dt>
          <dd>${v(
      "cumulative_cost",
      i.cumulative_cost,
      e
    )}</dd>
        </dl>
        ${i.is_forecast === !0 ? u`<span class="badge unknown">
              ${e === "de" ? "Prognose" : "Forecast"}
            </span>` : m}
        <p class="muted">
          ${e === "de" ? "Fehlende Kosten werden nicht im Frontend berechnet; M04 bleibt die fachliche Quelle." : "Missing costs are not calculated in the frontend; M04 remains the authoritative source."}
        </p>
      </section>`
  )}
    ${t.charts ? ne(
    s[0] ?? {},
    t.history,
    e,
    t.timeWindow,
    t.hass
  ) : m}
  </div>`;
}, Nt = (r, e) => u`<div class="grid">
  ${y(
  "Schema",
  r.schema_version,
  e
)}
  <section class="surface">
    <div class="label">${e === "de" ? "Generiert" : "Generated"}</div>
    <div class="value">${we(r.generated_at, e)}</div>
  </section>
  <section class="surface">
    <div class="label">${e === "de" ? "Fähigkeiten" : "Capabilities"}</div>
    <div>${v("capabilities", r.capabilities, e)}</div>
  </section>
  <section class="surface">
    <div class="label">${e === "de" ? "Modus" : "Mode"}</div>
    <div class="value">
      ${g(e).readOnly}
    </div>
  </section>
</div>`, zt = (r, e) => {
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
        </ul>` : m}
</section>`;
}, Dt = (r) => u`<section class="surface">
  <h2>${r === "de" ? "Zukünftige Steuerung" : "Future control"}</h2>
  <p class="muted">
    ${r === "de" ? "M03 ist ausschließlich lesend. Es sind keine Steueraktionen verfügbar." : "M03 is read-only. No control actions are available."}
  </p>
</section>`, jt = (r, e, t, s = {}) => {
  switch (r) {
    case "miner":
      return e.capabilities.miners !== !0 ? _(t) : Pt(e, t, s.minerId, s);
    case "pool":
      return e.capabilities.pools !== !0 ? _(t) : Tt(e, t, s.poolId, s);
    case "network":
      return e.capabilities.network !== !0 ? _(t) : Ot(e.network, t, s);
    case "energy":
      return e.capabilities.energy !== !0 ? _(t) : Ut(e.energy, t, s);
    case "events":
      return zt(e, t);
    case "control":
      return Dt(t);
    case "diagnostics":
      return Nt(e, t);
    default:
      return Ht(e, t, s);
  }
}, Rt = (r, e) => we(r.generated_at, e), Lt = [
  "overview",
  "miner",
  "pool",
  "network",
  "energy",
  "events",
  "control",
  "diagnostics"
], ae = class ae extends O {
  constructor() {
    super(...arguments), this.section = "overview", this.language = "en";
  }
  render() {
    return u`<nav aria-label=${this.language === "de" ? "Bereiche" : "Sections"}>
      ${Lt.map(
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
            ${qe(e, this.language)}
          </button>`
    )}
    </nav>`;
  }
};
ae.properties = {
  section: { type: String },
  language: { type: String }
}, ae.styles = le`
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
let ve = ae;
customElements.get("mining-sidebar") || customElements.define("mining-sidebar", ve);
const ce = class ce extends O {
  constructor() {
    super(...arguments), this.section = "overview", this.store = new mt(), this.connectionGeneration = 0, this.history = {}, this.historyKey = "", this.historyError = !1, this.historyGeneration = 0, this.historyRefreshedAt = 0, this.selectedMiner = "", this.timeWindow = "24h";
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
      const i = new xt(t);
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
    const t = yt(e), s = `${this.timeWindow}:${Object.values(t).join("|")}`;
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
    const e = wt((i = this.hass) == null ? void 0 : i.language), t = g(e), s = this.store.get();
    return u`<div class="shell">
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
            ${s.snapshot ? u`<p class="muted">
                  ${t.updated}: ${Rt(s.snapshot, e)}
                </p>` : m}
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
            </div>` : m}
        <h2>${qe(this.section, e)}</h2>
        ${this.historyError ? u`<p class="error" role="alert">
              ${e === "de" ? "Home-Assistant-Verlauf ist momentan nicht verfügbar." : "Home Assistant history is currently unavailable."}
            </p>` : m}
        ${this.content(s.loading, s.error, s.snapshot, e, t)}
      </main>
    </div>`;
  }
  content(e, t, s, i, n) {
    return t ? u`<p class="error" role="alert">${n.noConnection}: ${t}</p>` : e || !s ? u`<p class="muted" role="status">${n.loading}</p>` : jt(this.section, s, i, {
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
  toggleMenu() {
    this.dispatchEvent(
      new CustomEvent("hass-toggle-menu", {
        bubbles: !0,
        composed: !0
      })
    );
  }
};
ce.properties = {
  hass: { attribute: !1 },
  section: { state: !0 }
}, ce.styles = [
  Ge,
  le`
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
        .shell {
          grid-template-columns: 1fr;
        }
        aside {
          border-bottom: 1px solid var(--divider-color);
          border-right: 0;
        }
        main {
          padding: 16px;
          padding-top: 64px;
        }
        mining-sidebar::part(unused) {
          display: block;
        }
      }
    `
];
let be = ce;
customElements.get("mining-dashboard") || customElements.define("mining-dashboard", be);
export {
  be as MiningDashboard
};
