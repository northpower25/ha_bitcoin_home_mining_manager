/*! Bitcoin Home Mining Manager Frontend v0.1.0 */
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const F = globalThis, nt = F.ShadowRoot && (F.ShadyCSS === void 0 || F.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, ot = Symbol(), dt = /* @__PURE__ */ new WeakMap();
let Et = class {
  constructor(t, e, s) {
    if (this._$cssResult$ = !0, s !== ot) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (nt && t === void 0) {
      const s = e !== void 0 && e.length === 1;
      s && (t = dt.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), s && dt.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const Ht = (i) => new Et(typeof i == "string" ? i : i + "", void 0, ot), at = (i, ...t) => {
  const e = i.length === 1 ? i[0] : t.reduce((s, r, n) => s + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(r) + i[n + 1], i[0]);
  return new Et(e, i, ot);
}, Tt = (i, t) => {
  if (nt) i.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const s = document.createElement("style"), r = F.litNonce;
    r !== void 0 && s.setAttribute("nonce", r), s.textContent = e.cssText, i.appendChild(s);
  }
}, pt = nt ? (i) => i : (i) => i instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const s of t.cssRules) e += s.cssText;
  return Ht(e);
})(i) : i;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: jt, defineProperty: Dt, getOwnPropertyDescriptor: Rt, getOwnPropertyNames: zt, getOwnPropertySymbols: Lt, getPrototypeOf: Vt } = Object, A = globalThis, ut = A.trustedTypes, Bt = ut ? ut.emptyScript : "", Q = A.reactiveElementPolyfillSupport, R = (i, t) => i, st = { toAttribute(i, t) {
  switch (t) {
    case Boolean:
      i = i ? Bt : null;
      break;
    case Object:
    case Array:
      i = i == null ? i : JSON.stringify(i);
  }
  return i;
}, fromAttribute(i, t) {
  let e = i;
  switch (t) {
    case Boolean:
      e = i !== null;
      break;
    case Number:
      e = i === null ? null : Number(i);
      break;
    case Object:
    case Array:
      try {
        e = JSON.parse(i);
      } catch {
        e = null;
      }
  }
  return e;
} }, kt = (i, t) => !jt(i, t), ft = { attribute: !0, type: String, converter: st, reflect: !1, useDefault: !1, hasChanged: kt };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), A.litPropertyMetadata ?? (A.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let U = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = ft) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const s = Symbol(), r = this.getPropertyDescriptor(t, s, e);
      r !== void 0 && Dt(this.prototype, t, r);
    }
  }
  static getPropertyDescriptor(t, e, s) {
    const { get: r, set: n } = Rt(this.prototype, t) ?? { get() {
      return this[e];
    }, set(o) {
      this[e] = o;
    } };
    return { get: r, set(o) {
      const c = r == null ? void 0 : r.call(this);
      n == null || n.call(this, o), this.requestUpdate(t, c, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? ft;
  }
  static _$Ei() {
    if (this.hasOwnProperty(R("elementProperties"))) return;
    const t = Vt(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(R("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(R("properties"))) {
      const e = this.properties, s = [...zt(e), ...Lt(e)];
      for (const r of s) this.createProperty(r, e[r]);
    }
    const t = this[Symbol.metadata];
    if (t !== null) {
      const e = litPropertyMetadata.get(t);
      if (e !== void 0) for (const [s, r] of e) this.elementProperties.set(s, r);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [e, s] of this.elementProperties) {
      const r = this._$Eu(e, s);
      r !== void 0 && this._$Eh.set(r, e);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(t) {
    const e = [];
    if (Array.isArray(t)) {
      const s = new Set(t.flat(1 / 0).reverse());
      for (const r of s) e.unshift(pt(r));
    } else t !== void 0 && e.push(pt(t));
    return e;
  }
  static _$Eu(t, e) {
    const s = e.attribute;
    return s === !1 ? void 0 : typeof s == "string" ? s : typeof t == "string" ? t.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    var t;
    this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (t = this.constructor.l) == null || t.forEach((e) => e(this));
  }
  addController(t) {
    var e;
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t), this.renderRoot !== void 0 && this.isConnected && ((e = t.hostConnected) == null || e.call(t));
  }
  removeController(t) {
    var e;
    (e = this._$EO) == null || e.delete(t);
  }
  _$E_() {
    const t = /* @__PURE__ */ new Map(), e = this.constructor.elementProperties;
    for (const s of e.keys()) this.hasOwnProperty(s) && (t.set(s, this[s]), delete this[s]);
    t.size > 0 && (this._$Ep = t);
  }
  createRenderRoot() {
    const t = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Tt(t, this.constructor.elementStyles), t;
  }
  connectedCallback() {
    var t;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (t = this._$EO) == null || t.forEach((e) => {
      var s;
      return (s = e.hostConnected) == null ? void 0 : s.call(e);
    });
  }
  enableUpdating(t) {
  }
  disconnectedCallback() {
    var t;
    (t = this._$EO) == null || t.forEach((e) => {
      var s;
      return (s = e.hostDisconnected) == null ? void 0 : s.call(e);
    });
  }
  attributeChangedCallback(t, e, s) {
    this._$AK(t, s);
  }
  _$ET(t, e) {
    var n;
    const s = this.constructor.elementProperties.get(t), r = this.constructor._$Eu(t, s);
    if (r !== void 0 && s.reflect === !0) {
      const o = (((n = s.converter) == null ? void 0 : n.toAttribute) !== void 0 ? s.converter : st).toAttribute(e, s.type);
      this._$Em = t, o == null ? this.removeAttribute(r) : this.setAttribute(r, o), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var n, o;
    const s = this.constructor, r = s._$Eh.get(t);
    if (r !== void 0 && this._$Em !== r) {
      const c = s.getPropertyOptions(r), a = typeof c.converter == "function" ? { fromAttribute: c.converter } : ((n = c.converter) == null ? void 0 : n.fromAttribute) !== void 0 ? c.converter : st;
      this._$Em = r;
      const l = a.fromAttribute(e, c.type);
      this[r] = l ?? ((o = this._$Ej) == null ? void 0 : o.get(r)) ?? l, this._$Em = null;
    }
  }
  requestUpdate(t, e, s, r = !1, n) {
    var o;
    if (t !== void 0) {
      const c = this.constructor;
      if (r === !1 && (n = this[t]), s ?? (s = c.getPropertyOptions(t)), !((s.hasChanged ?? kt)(n, e) || s.useDefault && s.reflect && n === ((o = this._$Ej) == null ? void 0 : o.get(t)) && !this.hasAttribute(c._$Eu(t, s)))) return;
      this.C(t, e, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, e, { useDefault: s, reflect: r, wrapped: n }, o) {
    s && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t) && (this._$Ej.set(t, o ?? e ?? this[t]), n !== !0 || o !== void 0) || (this._$AL.has(t) || (this.hasUpdated || s || (e = void 0), this._$AL.set(t, e)), r === !0 && this._$Em !== t && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (e) {
      Promise.reject(e);
    }
    const t = this.scheduleUpdate();
    return t != null && await t, !this.isUpdatePending;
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
    let t = !1;
    const e = this._$AL;
    try {
      t = this.shouldUpdate(e), t ? (this.willUpdate(e), (s = this._$EO) == null || s.forEach((r) => {
        var n;
        return (n = r.hostUpdate) == null ? void 0 : n.call(r);
      }), this.update(e)) : this._$EM();
    } catch (r) {
      throw t = !1, this._$EM(), r;
    }
    t && this._$AE(e);
  }
  willUpdate(t) {
  }
  _$AE(t) {
    var e;
    (e = this._$EO) == null || e.forEach((s) => {
      var r;
      return (r = s.hostUpdated) == null ? void 0 : r.call(s);
    }), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(t)), this.updated(t);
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
  shouldUpdate(t) {
    return !0;
  }
  update(t) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((e) => this._$ET(e, this[e]))), this._$EM();
  }
  updated(t) {
  }
  firstUpdated(t) {
  }
};
U.elementStyles = [], U.shadowRootOptions = { mode: "open" }, U[R("elementProperties")] = /* @__PURE__ */ new Map(), U[R("finalized")] = /* @__PURE__ */ new Map(), Q == null || Q({ ReactiveElement: U }), (A.reactiveElementVersions ?? (A.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const z = globalThis, $t = (i) => i, G = z.trustedTypes, mt = G ? G.createPolicy("lit-html", { createHTML: (i) => i }) : void 0, St = "$lit$", _ = `lit$${Math.random().toFixed(9).slice(2)}$`, Ct = "?" + _, Wt = `<${Ct}>`, M = document, L = () => M.createComment(""), V = (i) => i === null || typeof i != "object" && typeof i != "function", ct = Array.isArray, It = (i) => ct(i) || typeof (i == null ? void 0 : i[Symbol.iterator]) == "function", X = `[ 	
\f\r]`, D = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, bt = /-->/g, yt = />/g, E = RegExp(`>|${X}(?:([^\\s"'>=/]+)(${X}*=${X}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), vt = /'/g, _t = /"/g, Pt = /^(?:script|style|textarea|title)$/i, Ft = (i) => (t, ...e) => ({ _$litType$: i, strings: t, values: e }), h = Ft(1), H = Symbol.for("lit-noChange"), d = Symbol.for("lit-nothing"), At = /* @__PURE__ */ new WeakMap(), C = M.createTreeWalker(M, 129);
function Mt(i, t) {
  if (!ct(i) || !i.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return mt !== void 0 ? mt.createHTML(t) : t;
}
const Gt = (i, t) => {
  const e = i.length - 1, s = [];
  let r, n = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = D;
  for (let c = 0; c < e; c++) {
    const a = i[c];
    let l, f, p = -1, $ = 0;
    for (; $ < a.length && (o.lastIndex = $, f = o.exec(a), f !== null); ) $ = o.lastIndex, o === D ? f[1] === "!--" ? o = bt : f[1] !== void 0 ? o = yt : f[2] !== void 0 ? (Pt.test(f[2]) && (r = RegExp("</" + f[2], "g")), o = E) : f[3] !== void 0 && (o = E) : o === E ? f[0] === ">" ? (o = r ?? D, p = -1) : f[1] === void 0 ? p = -2 : (p = o.lastIndex - f[2].length, l = f[1], o = f[3] === void 0 ? E : f[3] === '"' ? _t : vt) : o === _t || o === vt ? o = E : o === bt || o === yt ? o = D : (o = E, r = void 0);
    const b = o === E && i[c + 1].startsWith("/>") ? " " : "";
    n += o === D ? a + Wt : p >= 0 ? (s.push(l), a.slice(0, p) + St + a.slice(p) + _ + b) : a + _ + (p === -2 ? c : b);
  }
  return [Mt(i, n + (i[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), s];
};
class B {
  constructor({ strings: t, _$litType$: e }, s) {
    let r;
    this.parts = [];
    let n = 0, o = 0;
    const c = t.length - 1, a = this.parts, [l, f] = Gt(t, e);
    if (this.el = B.createElement(l, s), C.currentNode = this.el.content, e === 2 || e === 3) {
      const p = this.el.content.firstChild;
      p.replaceWith(...p.childNodes);
    }
    for (; (r = C.nextNode()) !== null && a.length < c; ) {
      if (r.nodeType === 1) {
        if (r.hasAttributes()) for (const p of r.getAttributeNames()) if (p.endsWith(St)) {
          const $ = f[o++], b = r.getAttribute(p).split(_), x = /([.?@])?(.*)/.exec($);
          a.push({ type: 1, index: n, name: x[2], strings: b, ctor: x[1] === "." ? Kt : x[1] === "?" ? Jt : x[1] === "@" ? Zt : J }), r.removeAttribute(p);
        } else p.startsWith(_) && (a.push({ type: 6, index: n }), r.removeAttribute(p));
        if (Pt.test(r.tagName)) {
          const p = r.textContent.split(_), $ = p.length - 1;
          if ($ > 0) {
            r.textContent = G ? G.emptyScript : "";
            for (let b = 0; b < $; b++) r.append(p[b], L()), C.nextNode(), a.push({ type: 2, index: ++n });
            r.append(p[$], L());
          }
        }
      } else if (r.nodeType === 8) if (r.data === Ct) a.push({ type: 2, index: n });
      else {
        let p = -1;
        for (; (p = r.data.indexOf(_, p + 1)) !== -1; ) a.push({ type: 7, index: n }), p += _.length - 1;
      }
      n++;
    }
  }
  static createElement(t, e) {
    const s = M.createElement("template");
    return s.innerHTML = t, s;
  }
}
function T(i, t, e = i, s) {
  var o, c;
  if (t === H) return t;
  let r = s !== void 0 ? (o = e._$Co) == null ? void 0 : o[s] : e._$Cl;
  const n = V(t) ? void 0 : t._$litDirective$;
  return (r == null ? void 0 : r.constructor) !== n && ((c = r == null ? void 0 : r._$AO) == null || c.call(r, !1), n === void 0 ? r = void 0 : (r = new n(i), r._$AT(i, e, s)), s !== void 0 ? (e._$Co ?? (e._$Co = []))[s] = r : e._$Cl = r), r !== void 0 && (t = T(i, r._$AS(i, t.values), r, s)), t;
}
class qt {
  constructor(t, e) {
    this._$AV = [], this._$AN = void 0, this._$AD = t, this._$AM = e;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t) {
    const { el: { content: e }, parts: s } = this._$AD, r = ((t == null ? void 0 : t.creationScope) ?? M).importNode(e, !0);
    C.currentNode = r;
    let n = C.nextNode(), o = 0, c = 0, a = s[0];
    for (; a !== void 0; ) {
      if (o === a.index) {
        let l;
        a.type === 2 ? l = new W(n, n.nextSibling, this, t) : a.type === 1 ? l = new a.ctor(n, a.name, a.strings, this, t) : a.type === 6 && (l = new Yt(n, this, t)), this._$AV.push(l), a = s[++c];
      }
      o !== (a == null ? void 0 : a.index) && (n = C.nextNode(), o++);
    }
    return C.currentNode = M, r;
  }
  p(t) {
    let e = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(t, s, e), e += s.strings.length - 2) : s._$AI(t[e])), e++;
  }
}
class W {
  get _$AU() {
    var t;
    return ((t = this._$AM) == null ? void 0 : t._$AU) ?? this._$Cv;
  }
  constructor(t, e, s, r) {
    this.type = 2, this._$AH = d, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = s, this.options = r, this._$Cv = (r == null ? void 0 : r.isConnected) ?? !0;
  }
  get parentNode() {
    let t = this._$AA.parentNode;
    const e = this._$AM;
    return e !== void 0 && (t == null ? void 0 : t.nodeType) === 11 && (t = e.parentNode), t;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t, e = this) {
    t = T(this, t, e), V(t) ? t === d || t == null || t === "" ? (this._$AH !== d && this._$AR(), this._$AH = d) : t !== this._$AH && t !== H && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : It(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== d && V(this._$AH) ? this._$AA.nextSibling.data = t : this.T(M.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var n;
    const { values: e, _$litType$: s } = t, r = typeof s == "number" ? this._$AC(t) : (s.el === void 0 && (s.el = B.createElement(Mt(s.h, s.h[0]), this.options)), s);
    if (((n = this._$AH) == null ? void 0 : n._$AD) === r) this._$AH.p(e);
    else {
      const o = new qt(r, this), c = o.u(this.options);
      o.p(e), this.T(c), this._$AH = o;
    }
  }
  _$AC(t) {
    let e = At.get(t.strings);
    return e === void 0 && At.set(t.strings, e = new B(t)), e;
  }
  k(t) {
    ct(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let s, r = 0;
    for (const n of t) r === e.length ? e.push(s = new W(this.O(L()), this.O(L()), this, this.options)) : s = e[r], s._$AI(n), r++;
    r < e.length && (this._$AR(s && s._$AB.nextSibling, r), e.length = r);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, e); t !== this._$AB; ) {
      const r = $t(t).nextSibling;
      $t(t).remove(), t = r;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
}
class J {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, s, r, n) {
    this.type = 1, this._$AH = d, this._$AN = void 0, this.element = t, this.name = e, this._$AM = r, this.options = n, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = d;
  }
  _$AI(t, e = this, s, r) {
    const n = this.strings;
    let o = !1;
    if (n === void 0) t = T(this, t, e, 0), o = !V(t) || t !== this._$AH && t !== H, o && (this._$AH = t);
    else {
      const c = t;
      let a, l;
      for (t = n[0], a = 0; a < n.length - 1; a++) l = T(this, c[s + a], e, a), l === H && (l = this._$AH[a]), o || (o = !V(l) || l !== this._$AH[a]), l === d ? t = d : t !== d && (t += (l ?? "") + n[a + 1]), this._$AH[a] = l;
    }
    o && !r && this.j(t);
  }
  j(t) {
    t === d ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class Kt extends J {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === d ? void 0 : t;
  }
}
class Jt extends J {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== d);
  }
}
class Zt extends J {
  constructor(t, e, s, r, n) {
    super(t, e, s, r, n), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = T(this, t, e, 0) ?? d) === H) return;
    const s = this._$AH, r = t === d && s !== d || t.capture !== s.capture || t.once !== s.once || t.passive !== s.passive, n = t !== d && (s === d || r);
    r && this.element.removeEventListener(this.name, this, s), n && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class Yt {
  constructor(t, e, s) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    T(this, t);
  }
}
const tt = z.litHtmlPolyfillSupport;
tt == null || tt(B, W), (z.litHtmlVersions ?? (z.litHtmlVersions = [])).push("3.3.3");
const Qt = (i, t, e) => {
  const s = (e == null ? void 0 : e.renderBefore) ?? t;
  let r = s._$litPart$;
  if (r === void 0) {
    const n = (e == null ? void 0 : e.renderBefore) ?? null;
    s._$litPart$ = r = new W(t.insertBefore(L(), n), n, void 0, e ?? {});
  }
  return r._$AI(i), r;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const P = globalThis;
class N extends U {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var e;
    const t = super.createRenderRoot();
    return (e = this.renderOptions).renderBefore ?? (e.renderBefore = t.firstChild), t;
  }
  update(t) {
    const e = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = Qt(e, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    var t;
    super.connectedCallback(), (t = this._$Do) == null || t.setConnected(!0);
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), (t = this._$Do) == null || t.setConnected(!1);
  }
  render() {
    return H;
  }
}
var xt;
N._$litElement$ = !0, N.finalized = !0, (xt = P.litElementHydrateSupport) == null || xt.call(P, { LitElement: N });
const et = P.litElementPolyfillSupport;
et == null || et({ LitElement: N });
(P.litElementVersions ?? (P.litElementVersions = [])).push("4.2.2");
class Xt {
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
  subscribe(t) {
    return this.listeners.add(t), t(this.state), () => this.listeners.delete(t);
  }
  replace(t) {
    this.set({ snapshot: t, loading: !1, error: null });
  }
  begin() {
    this.set({ ...this.state, loading: !0, error: null });
  }
  fail(t) {
    this.set({
      ...this.state,
      loading: !1,
      error: t instanceof Error ? t.message : "Mining dashboard unavailable"
    });
  }
  set(t) {
    this.state = t;
    for (const e of this.listeners) e(t);
  }
}
const te = (i) => {
  const t = i.last_updated ?? i.lu ?? i.last_changed ?? i.lc;
  if (typeof t == "number" && Number.isFinite(t))
    return t * 1e3;
  if (typeof t == "string") {
    const e = Date.parse(t);
    return Number.isFinite(e) ? e : null;
  }
  return null;
}, ee = (i) => {
  const t = {};
  for (const [e, s] of Object.entries(i))
    t[e] = s.map((r) => {
      const n = te(r), o = r.state ?? r.s, c = typeof o == "number" ? o : Number(o);
      return {
        timestamp: n ?? 0,
        value: Number.isFinite(c) ? c : null
      };
    }).filter((r) => r.timestamp > 0).slice(-500);
  return t;
}, se = (i) => {
  const t = {}, e = (s) => {
    if (typeof s == "object" && s !== null && "history_entities" in s) {
      const r = s.history_entities;
      if (typeof r != "object" || r === null) return;
      for (const [n, o] of Object.entries(r))
        typeof o == "string" && (t[`${n}:${o}`] = o);
    }
  };
  return i.miners.forEach(e), i.pools.forEach(e), (Array.isArray(i.network) ? i.network : [i.network]).forEach(
    e
  ), (Array.isArray(i.energy) ? i.energy : [i.energy]).forEach(
    e
  ), t;
}, ie = {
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
}, re = {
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
}, ne = (i) => i != null && i.toLowerCase().startsWith("de") ? "de" : "en", v = (i) => i === "de" ? ie : re, Ot = (i, t) => v(t)[i], k = (i) => typeof i == "object" && i !== null && !Array.isArray(i), wt = (i) => k(i) ? i.schema_version === 1 && (typeof i.generated_at == "string" || i.generated_at === null) && k(i.capabilities) && k(i.fleet) && Array.isArray(i.miners) && Array.isArray(i.pools) && (k(i.network) || Array.isArray(i.network) && i.network.every((t) => k(t))) && (k(i.energy) || Array.isArray(i.energy) && i.energy.every((t) => k(t))) : !1, S = "bitcoin_home_mining_manager/dashboard";
class oe {
  constructor(t) {
    this.connection = t;
  }
  async getSnapshot() {
    const t = await this.connection.sendMessagePromise({
      type: `${S}/get`
    });
    if (!wt(t))
      throw new Error("Invalid mining dashboard response");
    return t;
  }
  getMiners() {
    return this.connection.sendMessagePromise({ type: `${S}/miners` }).then((t) => t.miners);
  }
  getMiner(t) {
    return this.connection.sendMessagePromise({
      type: `${S}/miner`,
      miner_id: t
    }).then((e) => e.miner);
  }
  getPools() {
    return this.connection.sendMessagePromise({ type: `${S}/pools` }).then((t) => t.pools);
  }
  getNetwork() {
    return this.connection.sendMessagePromise({
      type: `${S}/network`
    }).then((t) => t.network);
  }
  getEnergy() {
    return this.connection.sendMessagePromise({
      type: `${S}/energy`
    }).then((t) => t.energy);
  }
  async subscribe(t) {
    return await this.connection.subscribeMessage(
      (s) => {
        const r = typeof s == "object" && s !== null && "event" in s ? s.event : s;
        wt(r) && t(r);
      },
      { type: `${S}/subscribe` }
    );
  }
  async getHistory(t, e = "24h") {
    if (t.length === 0) return {};
    const s = { "1h": 1, "6h": 6, "24h": 24, "7d": 168 }[e], r = new Date(Date.now() - s * 60 * 60 * 1e3).toISOString(), n = [...new Set(t)].slice(0, 48), o = {};
    for (let c = 0; c < n.length; c += 12) {
      const a = await this.connection.sendMessagePromise({
        type: "history/history_during_period",
        start_time: r,
        entity_ids: n.slice(c, c + 12),
        minimal_response: !1,
        no_attributes: !0,
        significant_changes_only: !0
      });
      Object.assign(o, ee(a));
    }
    return o;
  }
}
const ae = at`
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
`, w = (i) => i === "de" ? "Unbekannt" : "Unknown", ce = (i) => typeof i == "object" && i !== null && "value" in i ? i.value : i, g = (i, t, e, s = 2) => {
  const r = ce(i);
  if (typeof r != "number" || !Number.isFinite(r))
    return w(t);
  const n = new Intl.NumberFormat(t, {
    maximumFractionDigits: s
  }).format(r), o = typeof i == "object" && i !== null && "unit" in i ? i.unit : e;
  return o ? `${n} ${o}` : n;
}, lt = (i, t) => {
  if (!i) return w(t);
  const e = new Date(i);
  return Number.isNaN(e.valueOf()) ? w(t) : new Intl.DateTimeFormat(t, {
    dateStyle: "short",
    timeStyle: "medium"
  }).format(e);
}, Z = (i, t) => i == null || i === "" ? w(t) : typeof i == "string" || typeof i == "number" ? String(i) : w(t), u = (i, t, e) => {
  if (t == null) return w(e);
  if (typeof t == "object" && "value" in t && ("unit" in t || "quality" in t))
    return g(t, e);
  if (typeof t == "number")
    return g(t, e, le(i));
  if (typeof t == "boolean") return t ? e === "de" ? "Ja" : "Yes" : e === "de" ? "Nein" : "No";
  if (Array.isArray(t))
    return t.length === 0 ? w(e) : t.map((s) => u("", s, e)).join(" • ");
  if (typeof t == "object") {
    const s = Object.entries(t);
    return s.length === 0 ? w(e) : s.map(([r, n]) => `${r.replaceAll("_", " ")}: ${u(r, n, e)}`).join(", ");
  }
  return Z(t, e);
}, le = (i) => {
  if (i.includes("power")) return "W";
  if (i.includes("temperature")) return "°C";
  if (i.includes("hashrate")) return "H/s";
}, I = (i, t) => {
  const s = typeof i == "string" ? {
    available: ["Verfügbar", "Available"],
    valid: ["Verfügbar", "Available"],
    online: ["Online", "Online"],
    offline: ["Offline", "Offline"],
    unknown: ["Unbekannt", "Unknown"],
    unavailable: ["Nicht verfügbar", "Unavailable"],
    stale: ["Veraltet", "Stale"]
  }[i] : void 0;
  return (s == null ? void 0 : s[t === "de" ? 0 : 1]) ?? (t === "de" ? "Unbekannt" : "Unknown");
}, Y = (i) => i === "available" || i === "valid" || i === "online" ? "available" : i === "offline" ? "unavailable" : i === "unavailable" || i === "stale" ? i : "unknown", m = (i, t, e, s) => {
  const r = typeof t == "object" && t !== null && "quality" in t ? t.quality : void 0;
  return h`<section class="surface metric">
    <div class="label">${i}</div>
    <div class="value">${g(t, e, s)}</div>
    ${r ? h`<span class="badge ${Y(r)}">
          ${I(r, e)}
        </span>` : d}
  </section>`;
}, y = (i, t = !1) => h`<p class="muted">
    ${t ? i === "de" ? "Das gewählte Element ist nicht verfügbar." : "The selected item is unavailable." : v(i).noData}
  </p>`, j = (i, t, e, s) => {
  const r = i.history_entities && typeof i.history_entities == "object" && !Array.isArray(i.history_entities) ? i.history_entities : {}, n = Object.entries(r).map(([o, c]) => ({
    metric: o,
    points: typeof c == "string" ? (t == null ? void 0 : t[c]) ?? [] : []
  })).filter((o) => o.points.some((c) => c.value !== null));
  return n.length === 0 ? h`<section class="surface history">
      <h2>${v(e).chartLabel} (${s ?? "24h"})</h2>
      <p class="muted">
        ${e === "de" ? "Verlauf nicht verfügbar: Keine Recorder-Daten für freigegebene Entitäten." : "History unavailable: no recorder data for allow-listed entities."}
      </p>
    </section>` : h`<section class="surface history">
    <h2>
      ${v(e).chartLabel} (${s ?? "24h"})
    </h2>
    ${n.map(({ metric: o, points: c }) => {
    var x, ht;
    const a = c.flatMap(
      (O) => O.value === null ? [] : [O.value]
    ), l = Math.min(...a), f = Math.max(...a), p = f - l || 1, $ = ((x = c[0]) == null ? void 0 : x.timestamp) ?? 0, b = (((ht = c.at(-1)) == null ? void 0 : ht.timestamp) ?? $) - $ || 1;
    return h`<figure>
        <figcaption>${o.replaceAll("_", " ")}</figcaption>
        <svg
          viewBox="0 0 600 140"
          role="img"
          aria-label=${`${o}, ${c.length} ${e === "de" ? "Messpunkte" : "samples"}`}
        >
          ${c.map(
      (O) => O.value === null ? d : h`<circle
                  cx=${(O.timestamp - $) / b * 580 + 10}
                  cy=${125 - (O.value - l) / p * 105}
                  r="2.5"
                ></circle>`
    )}
        </svg>
        <p class="muted">
          ${g(l, e)} – ${g(f, e)}
        </p>
      </figure>`;
  })}
  </section>`;
}, he = (i, t, e) => {
  const s = v(t), r = i.fleet;
  return h`
    <div class="grid">
      ${m(s.miners, r.total ?? r.miner_count ?? null, t)}
      ${m(s.online, r.online ?? r.online_count ?? null, t)}
      ${m(s.hashrate, r.hashrate_hs ?? r.hashrate, t, "H/s")}
      ${m(s.power, r.power_w ?? r.power, t, "W")}
      ${m(
    s.efficiency,
    r.efficiency_j_per_th ?? r.efficiency,
    t,
    "J/TH"
  )}
    </div>
    ${e.charts ? j(
    i.miners[0] ?? {},
    e.history,
    t,
    e.timeWindow
  ) : d}
  `;
}, Ut = (i, t) => Z(
  i.name ?? ([i.manufacturer, i.model].filter(Boolean).join(" ") || i.miner_id),
  t
), de = (i, t) => {
  const e = v(t);
  return i.length === 0 ? y(t) : h`<div class="table-wrap surface">
    <table>
      <thead>
        <tr>
          <th>${e.miners}</th>
          <th>${e.status}</th>
          <th>${e.hashrate}</th>
          <th>${e.power}</th>
        </tr>
      </thead>
      <tbody>
        ${i.map(
    (s) => {
      var r, n;
      return h`<tr>
            <td>${Ut(s, t)}</td>
            <td>
              <span
                class="badge ${Y(s.connection_state ?? s.status)}"
              >${I(s.connection_state ?? s.status, t)}</span>
            </td>
            <td>${g(
        ((r = s.measurements) == null ? void 0 : r.hashrate) ?? s.hashrate,
        t
      )}</td>
            <td>${g(
        ((n = s.measurements) == null ? void 0 : n.power) ?? s.power,
        t
      )}</td>
          </tr>`;
    }
  )}
      </tbody>
    </table>
  </div>`;
}, pe = (i, t, e, s = {}) => {
  if (!e) return de(i, t);
  const r = i.find((a) => a.miner_id === e);
  if (!r) return y(t, !0);
  const n = [
    ["Manufacturer / Hersteller", r.manufacturer],
    ["Model / Modell", r.model],
    ["Firmware", r.firmware_version],
    ["Connection / Verbindung", r.connection_state],
    ["Observed / Beobachtet", r.observed_at]
  ], o = Object.entries(r.measurements ?? {}), c = Object.entries(r.counters ?? {});
  return h`
    <section class="surface">
      <h2>${Ut(r, t)}</h2>
      <span class="badge ${r.available ? "available" : "unavailable"}">
        ${I(r.available ? "available" : "unavailable", t)}
      </span>
    </section>
    <div class="grid">
      ${n.filter(([, a]) => a != null).map(
    ([a, l]) => h`<section class="surface">
            <div class="label">${a}</div>
            <div class="value">
              ${typeof l == "string" && l.includes("T") ? lt(l, t) : u("", l, t)}
            </div>
          </section>`
  )}
      ${o.map(
    ([a, l]) => h`<section class="surface">
            <div class="label">${a.replaceAll("_", " ")}</div>
            <div class="value">${g(l, t)}</div>
          </section>`
  )}
      ${c.map(
    ([a, l]) => h`<section class="surface">
            <div class="label">${a.replaceAll("_", " ")}</div>
            <div class="value">${u(a, l, t)}</div>
          </section>`
  )}
    </div>
    ${s.charts ? j(
    r,
    s.history,
    t,
    s.timeWindow
  ) : d}
  `;
}, gt = (i, t) => h`
  <section class="surface">
    <h2>${Z(i.name ?? i.pool_id, t)}</h2>
    <span class="badge ${Y(i.available ? "available" : "unavailable")}">
      ${I(i.available ? "available" : "unavailable", t)}
    </span>
    <dl>
      <dt class="label">${v(t).hashrate}</dt>
      <dd>${u("hashrate", i.hashrate, t)}</dd>
      <dt class="label">${t === "de" ? "Netzwerkanteil" : "Network share"}</dt>
      <dd>${u("network_share", i.network_share, t)}</dd>
      <dt class="label">${t === "de" ? "Blöcke (24h)" : "Blocks (24h)"}</dt>
      <dd>${u("blocks_24h", i.blocks_24h, t)}</dd>
      <dt class="label">${t === "de" ? "Blöcke (7d)" : "Blocks (7d)"}</dt>
      <dd>${u("blocks_7d", i.blocks_7d, t)}</dd>
    </dl>
    ${i.account ? h`<section class="account">
          <h3>${"Account"}</h3>
          <div>${u("account", i.account, t)}</div>
        </section>` : d}
  </section>
`, ue = (i, t, e, s = {}) => {
  if (i.length === 0) return y(t);
  if (e) {
    const r = i.find((n) => n.pool_id === e);
    return r ? h`${gt(r, t)}
          ${s.charts ? j(
      r,
      s.history,
      t,
      s.timeWindow
    ) : d}` : y(t, !0);
  }
  return h`<div class="grid">${i.map((r) => gt(r, t))}</div>
    ${s.charts ? j(
    i[0] ?? {},
    s.history,
    t,
    s.timeWindow
  ) : d}`;
}, Nt = (i) => Array.isArray(i) ? i : [i], fe = (i, t, e = {}) => {
  const s = Nt(i);
  return s.length === 0 ? y(t) : h`<div class="grid">
    ${s.flatMap((r) => [
    m(
      t === "de" ? "Blockhöhe" : "Block height",
      r.block_height,
      t
    ),
    m("Hashrate", r.hashrate_hs, t, "H/s"),
    m("Difficulty", r.difficulty, t),
    m(
      t === "de" ? "Mempool-Größe" : "Mempool size",
      r.mempool_size,
      t
    ),
    m(
      t === "de" ? "Transaktionen" : "Transactions",
      r.transaction_count,
      t
    ),
    h`<section class="surface">
        <h2>${t === "de" ? "Preise" : "Prices"}</h2>
        <div>${u("prices", r.prices, t)}</div>
      </section>`,
    h`<section class="surface">
        <h2>${t === "de" ? "Gebühren" : "Fees"}</h2>
        <div>${u("fees", r.fees, t)}</div>
      </section>`,
    h`<section class="surface">
        <h2>${t === "de" ? "Anpassung" : "Retarget"}</h2>
        <div>${u(
      "difficulty_adjustment",
      r.difficulty_adjustment,
      t
    )}</div>
        <div>${u("remaining_blocks", r.remaining_blocks, t)}</div>
        <div>${u("retarget_progress", r.retarget_progress, t)}</div>
        <div>${u("estimated_retarget", r.estimated_retarget, t)}</div>
      </section>`
  ])}
    ${e.charts ? j(
    s[0] ?? {},
    e.history,
    t,
    e.timeWindow
  ) : d}
  </div>`;
}, $e = (i, t, e = {}) => {
  const s = Nt(i);
  return s.length === 0 ? y(t) : h`<div class="grid">
    ${s.map(
    (r) => h`<section class="surface">
        <h2>${Z(r.name, t)}</h2>
        <span class="badge ${Y(r.quality ?? r.available)}">
          ${I(r.quality ?? r.available, t)}
        </span>
        <dl>
          <dt class="label">${t === "de" ? "Tarif" : "Tariff"}</dt>
          <dd>${u("tariff_type", r.tariff_type, t)}</dd>
          <dt class="label">${t === "de" ? "Preis pro kWh" : "Price per kWh"}</dt>
          <dd>${u(
      "price_per_kwh",
      r.price_per_kwh,
      t
    )}</dd>
          <dt class="label">${t === "de" ? "Währung" : "Currency"}</dt>
          <dd>${u("currency", r.currency, t)}</dd>
          <dt class="label">${t === "de" ? "Gültig von" : "Valid from"}</dt>
          <dd>${u("price_valid_from", r.price_valid_from, t)}</dd>
          <dt class="label">${t === "de" ? "Gültig bis" : "Valid to"}</dt>
          <dd>${u("price_valid_to", r.price_valid_to, t)}</dd>
          <dt class="label">${t === "de" ? "Zugewiesene Miner" : "Assigned miners"}</dt>
          <dd>${u(
      "assigned_miner_count",
      r.assigned_miner_count,
      t
    )}</dd>
        </dl>
      </section>`
  )}
    ${e.charts ? j(
    s[0] ?? {},
    e.history,
    t,
    e.timeWindow
  ) : d}
  </div>`;
}, me = (i, t) => h`<div class="grid">
  ${m(
  "Schema",
  i.schema_version,
  t
)}
  <section class="surface">
    <div class="label">${t === "de" ? "Generiert" : "Generated"}</div>
    <div class="value">${lt(i.generated_at, t)}</div>
  </section>
  <section class="surface">
    <div class="label">${t === "de" ? "Fähigkeiten" : "Capabilities"}</div>
    <div>${u("capabilities", i.capabilities, t)}</div>
  </section>
  <section class="surface">
    <div class="label">${t === "de" ? "Modus" : "Mode"}</div>
    <div class="value">
      ${v(t).readOnly}
    </div>
  </section>
</div>`, be = (i, t, e, s = {}) => {
  switch (i) {
    case "miner":
      return t.capabilities.miners !== !0 ? y(e) : pe(t.miners, e, s.minerId, s);
    case "pool":
      return t.capabilities.pools !== !0 ? y(e) : ue(t.pools, e, s.poolId, s);
    case "network":
      return t.capabilities.network !== !0 ? y(e) : fe(t.network, e, s);
    case "energy":
      return t.capabilities.energy !== !0 ? y(e) : $e(t.energy, e, s);
    case "diagnostics":
      return me(t, e);
    default:
      return he(t, e, s);
  }
}, ye = (i, t) => lt(i.generated_at, t), ve = [
  "overview",
  "miner",
  "pool",
  "network",
  "energy",
  "diagnostics"
], q = class q extends N {
  constructor() {
    super(...arguments), this.section = "overview", this.language = "en";
  }
  render() {
    return h`<nav aria-label=${this.language === "de" ? "Bereiche" : "Sections"}>
      ${ve.map(
      (t) => h`<button
            type="button"
            aria-current=${t === this.section ? "page" : "false"}
            @click=${() => this.dispatchEvent(
        new CustomEvent("section-change", {
          detail: t,
          bubbles: !0,
          composed: !0
        })
      )}
          >
            ${Ot(t, this.language)}
          </button>`
    )}
    </nav>`;
  }
};
q.properties = {
  section: { type: String },
  language: { type: String }
}, q.styles = at`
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
let it = q;
customElements.get("mining-sidebar") || customElements.define("mining-sidebar", it);
const K = class K extends N {
  constructor() {
    super(...arguments), this.section = "overview", this.store = new Xt(), this.connectionGeneration = 0, this.history = {}, this.historyKey = "";
  }
  connectedCallback() {
    super.connectedCallback(), this.unsubscribeStore = this.store.subscribe(() => this.requestUpdate());
  }
  disconnectedCallback() {
    var t, e;
    super.disconnectedCallback(), this.connectionGeneration += 1, (t = this.unsubscribeStore) == null || t.call(this), (e = this.unsubscribeSocket) == null || e.call(this), this.unsubscribeStore = void 0, this.unsubscribeSocket = void 0, this.client = void 0;
  }
  updated(t) {
    t.has("hass") && this.hass && this.connect();
  }
  async connect() {
    var s;
    if (!this.hass || this.hass.connection === this.currentConnection) return;
    const t = ++this.connectionGeneration, e = this.hass.connection;
    this.currentConnection = this.hass.connection, (s = this.unsubscribeSocket) == null || s.call(this), this.store.begin();
    try {
      const r = new oe(e);
      this.client = r;
      const n = await r.getSnapshot();
      if (t !== this.connectionGeneration)
        return;
      this.accept(n);
      const o = await r.subscribe((c) => this.accept(c));
      if (t !== this.connectionGeneration) {
        o();
        return;
      }
      this.unsubscribeSocket = o;
    } catch (r) {
      t === this.connectionGeneration && this.store.fail(r);
    }
  }
  accept(t) {
    this.store.replace(t), this.loadHistory(t);
  }
  async loadHistory(t) {
    const e = se(t), s = Object.values(e).join("|");
    if (!(!this.client || s === this.historyKey)) {
      this.historyKey = s;
      try {
        this.history = await this.client.getHistory(Object.values(e), "24h"), this.requestUpdate();
      } catch {
        this.history = {}, this.requestUpdate();
      }
    }
  }
  render() {
    var r;
    const t = ne((r = this.hass) == null ? void 0 : r.language), e = v(t), s = this.store.get();
    return h`<div class="shell">
      <aside>
        <mining-sidebar
          .section=${this.section}
          .language=${t}
          @section-change=${(n) => this.section = n.detail}
        ></mining-sidebar>
      </aside>
      <main>
        <header>
          <div>
            <h1>${e.title}</h1>
            ${s.snapshot ? h`<p class="muted">
                  ${e.updated}: ${ye(s.snapshot, t)}
                </p>` : d}
          </div>
          <span class="readonly">${e.readOnly}</span>
        </header>
        <h2>${Ot(this.section, t)}</h2>
        ${this.content(s.loading, s.error, s.snapshot, t, e)}
      </main>
    </div>`;
  }
  content(t, e, s, r, n) {
    return e ? h`<p class="error" role="alert">${n.noConnection}: ${e}</p>` : t || !s ? h`<p class="muted" role="status">${n.loading}</p>` : be(this.section, s, r, {
      charts: !0,
      history: this.history
    });
  }
};
K.properties = {
  hass: { attribute: !1 },
  section: { state: !0 }
}, K.styles = [
  ae,
  at`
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
let rt = K;
customElements.get("mining-dashboard") || customElements.define("mining-dashboard", rt);
export {
  rt as MiningDashboard
};
