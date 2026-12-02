import test from "./util/runner.mjs";
import parser from "../../dist/index.js";

test("constructors#nesting", (t) => {
  t.deepEqual(parser.nesting().toString(), "&");
  t.deepEqual(parser.nesting({}).toString(), "&");
});

test("constructor children can be removed from the resulting tree", (t) => {
  const obsolete = parser.className({ value: "obsolete" });
  const kept = parser.className({ value: "kept" });
  const inner = parser.selector({ nodes: [obsolete, kept] });
  const pseudo = parser.pseudo({ value: ":is", nodes: [inner] });
  const selector = parser.selector({ nodes: [pseudo] });
  const root = parser.root({ nodes: [selector] });

  t.is(selector.parent, root, "root owns its selector");
  t.is(pseudo.parent, selector, "selector owns its pseudo");
  t.is(inner.parent, pseudo, "pseudo owns its argument selector");
  t.is(obsolete.parent, inner, "selector owns its first class");
  t.is(kept.parent, inner, "selector owns its second class");
  obsolete.remove();
  t.is(root.toString(), ":is(.kept)", "removing the class changes the output");
  t.is(obsolete.parent, undefined, "removed class is detached");
});

test("constructor children keep their existing parent", (t) => {
  const original = parser().astSync(".obsolete.kept").first;
  const obsolete = original.first;
  const preview = parser.selector({ nodes: [obsolete] });

  t.is(preview.toString(), ".obsolete", "preview contains the original class");
  t.is(obsolete.parent, original, "constructor preserves the original parent");
  obsolete.remove();
  t.is(original.toString(), ".kept", "removing the class updates its original selector");
});
