/**
 * Wraps `fn` so the first call warns with `msg`. Node.js gets a
 * `DeprecationWarning` through `process.emitWarning`, which follows
 * `--no-deprecation`, `--throw-deprecation` and `--trace-deprecation` like
 * `util.deprecate` does. Elsewhere, such as in browsers, it uses `console.warn`.
 */
export default function deprecate(fn, msg) {
  let warned = false;
  return function (...args) {
    if (!warned) {
      warned = true;
      if (typeof process !== "undefined" && typeof process.emitWarning === "function") {
        process.emitWarning(msg, "DeprecationWarning");
      } else if (typeof console !== "undefined") {
        console.warn(msg);
      }
    }
    return fn.apply(this, args);
  };
}
