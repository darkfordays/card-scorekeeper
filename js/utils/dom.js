// dom.js — tiny hyperscript-style DOM builder. The foundation every UI module uses.

/**
 * Create a DOM element.
 * @param {string} tag - e.g. 'div', 'button'
 * @param {object} [props] - attributes/props. Special keys:
 *   class -> className, html -> innerHTML, dataset -> data-* map,
 *   onClick/onInput/... -> addEventListener. Other keys -> setAttribute.
 * @param {...(Node|string|Array|null|false)} children
 * @returns {HTMLElement}
 */
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'html') node.innerHTML = v;
    else if (k === 'dataset') Object.assign(node.dataset, v);
    else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
    else if (k.startsWith('on') && typeof v === 'function')
      node.addEventListener(k.slice(2).toLowerCase(), v);
    else node.setAttribute(k, v === true ? '' : v);
  }
  append(node, children);
  return node;
}

/** Append children (recursively flattening arrays, skipping null/false). */
export function append(node, children) {
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false) continue;
    node.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return node;
}

/** Replace all children of a node with new ones. */
export function mount(node, ...children) {
  node.replaceChildren();
  return append(node, children);
}

/** Shorthand query selector. */
export const $ = (sel, root = document) => root.querySelector(sel);
