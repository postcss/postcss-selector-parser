import process from "process";
import ava from "./util/runner.mjs";
import deprecateModule from "../../dist/util/deprecate.js";

const deprecate = deprecateModule.default;

function collectWarnings() {
  const warnings = [];
  const listener = (warning) => warnings.push(warning);
  process.on("warning", listener);
  return {
    warnings,
    done: () =>
      new Promise((resolve) => {
        // emitWarning dispatches the event on the next tick
        setImmediate(() => {
          process.off("warning", listener);
          resolve(warnings);
        });
      }),
  };
}

ava.serial("deprecate passes this, arguments and the return value through", (t) => {
  const wrapped = deprecate(function (a, b) {
    return [this, a, b];
  }, "deprecate test: passthrough");
  const self = {};
  t.deepEqual(wrapped.call(self, 1, 2), [self, 1, 2]);
});

ava.serial("deprecate emits a DeprecationWarning only on the first call", (t) => {
  const collector = collectWarnings();
  const wrapped = deprecate(() => "ok", "deprecate test: once");

  t.is(wrapped(), "ok");
  t.is(wrapped(), "ok");
  t.is(wrapped(), "ok");

  return collector.done().then((warnings) => {
    const ours = warnings.filter((w) => w.message === "deprecate test: once");
    t.is(ours.length, 1);
    t.is(ours[0].name, "DeprecationWarning");
  });
});

ava.serial("deprecate falls back to console.warn without process.emitWarning", (t) => {
  const emitWarning = process.emitWarning;
  const warn = console.warn;
  const messages = [];
  process.emitWarning = undefined;
  console.warn = (msg) => messages.push(msg);
  try {
    const wrapped = deprecate(() => "ok", "deprecate test: console");
    t.is(wrapped(), "ok");
    t.is(wrapped(), "ok");
  } finally {
    process.emitWarning = emitWarning;
    console.warn = warn;
  }
  t.deepEqual(messages, ["deprecate test: console"]);
});
