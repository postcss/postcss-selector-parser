import { test, throws } from "./util/helpers.mjs";

test("non-standard selector", ".icon.is-$(network)", (t, tree) => {
  let class1 = tree.nodes[0].nodes[0];
  t.deepEqual(class1.value, "icon");
  t.deepEqual(class1.type, "class");
  let class2 = tree.nodes[0].nodes[1];
  t.deepEqual(class2.value, "is-$(network)");
  t.deepEqual(class2.type, "class");
});

test("at word in selector", "em@il.com", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].value, "em@il");
  t.deepEqual(tree.nodes[0].nodes[1].value, "com");
});

test("leading combinator", "> *", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].value, ">");
  t.deepEqual(tree.nodes[0].nodes[1].value, "*");
});

test("sass escapes", ".#{$classname}", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].type, "class");
  t.deepEqual(tree.nodes[0].nodes[0].value, "#{$classname}");
});

test("sass escapes (2)", "[lang=#{$locale}]", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].type, "attribute");
  t.deepEqual(tree.nodes[0].nodes[0].attribute, "lang");
  t.deepEqual(tree.nodes[0].nodes[0].operator, "=");
  t.deepEqual(tree.nodes[0].nodes[0].value, "#{$locale}");
});

test("sass interpolation as an attribute name", "[#{$attr}]", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].type, "attribute");
  t.deepEqual(tree.nodes[0].nodes[0].attribute, "#{$attr}");
  t.deepEqual(tree.nodes[0].nodes[0].operator, undefined);
  t.deepEqual(tree.nodes[0].nodes[0].value, undefined);
});

test(
  "sass interpolation on both sides of an attribute selector",
  "[#{$attr}=#{$value}]",
  (t, tree) => {
    t.deepEqual(tree.nodes[0].nodes[0].attribute, "#{$attr}");
    t.deepEqual(tree.nodes[0].nodes[0].operator, "=");
    t.deepEqual(tree.nodes[0].nodes[0].value, "#{$value}");
  },
);

test("placeholder", "%foo", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].type, "tag");
  t.deepEqual(tree.nodes[0].nodes[0].value, "%foo");
});

test("styled selector", "${Step}", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].type, "tag");
  t.deepEqual(tree.nodes[0].nodes[0].value, "${Step}");
});

test("styled selector (2)", "${Step}:nth-child(odd)", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].type, "tag");
  t.deepEqual(tree.nodes[0].nodes[0].value, "${Step}");
  t.deepEqual(tree.nodes[0].nodes[1].type, "pseudo");
  t.deepEqual(tree.nodes[0].nodes[1].value, ":nth-child");
  t.deepEqual(tree.nodes[0].nodes[1].nodes[0].nodes[0].type, "tag");
  t.deepEqual(tree.nodes[0].nodes[1].nodes[0].nodes[0].value, "odd");
});

test("Less guard alternatives", ".mixin(@a) when (@a > 10), (@a < -10)", (t, tree) => {
  t.is(tree.length, 1, "one guarded mixin");
  t.is(tree.first.last.type, "string");
  t.is(tree.first.last.value, "(@a > 10), (@a < -10)");
  t.is(tree.first.last.sourceIndex, 16);
  t.deepEqual(tree.first.source.end, tree.source.end);
});

test("Less guard and selector commas", ".m()when(@a),(@b) ,\n (@c), .other", (t, tree) => {
  t.is(tree.length, 2, "a guarded mixin and a class");
  t.is(tree.first.last.value, "(@a),(@b) ,\n (@c)");
  t.deepEqual(tree.first.source.end, { line: 2, column: 5 });
  t.deepEqual(tree.last.source.start, { line: 2, column: 7 });
  t.is(tree.last.first.sourceIndex, tree.toString().indexOf(".other"));
});

test(
  "commas outside Less guards",
  "when(a), (b), .x .when(c), (d), .x > when(e), (f), :is(.x when(@a), (@b))",
  (t, tree) => {
    t.is(tree.length, 7);
    t.is(tree.last.first.length, 2);
  },
);

throws("unclosed Less guard", ".m() when (@a), (", "Expected a closing parenthesis.");
