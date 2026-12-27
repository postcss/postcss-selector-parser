import { test, nodeVersionAtLeast, nodeVersionBefore } from "./util/helpers.mjs";
import ava from "./util/runner.mjs";
import parser from "../../dist/index.js";

test("attribute selector", "[href]", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].attribute, "href");
  t.deepEqual(tree.nodes[0].nodes[0].type, "attribute");
  t.falsy(tree.nodes[0].nodes[0].quoted);
});

test("attribute selector spaces (before)", "[  href]", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].attribute, "href");
  t.deepEqual(tree.nodes[0].nodes[0].spaces.attribute.before, "  ");
  t.deepEqual(tree.nodes[0].nodes[0].type, "attribute");
  t.falsy(tree.nodes[0].nodes[0].quoted);
});

test("attribute selector spaces (after)", "[href  ]", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].attribute, "href");
  t.deepEqual(tree.nodes[0].nodes[0].spaces.attribute.after, "  ");
  t.deepEqual(tree.nodes[0].nodes[0].type, "attribute");
  t.falsy(tree.nodes[0].nodes[0].quoted);
});

test("attribute selector spaces with namespace (both)", "[  foo|bar   ]", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].ns, "foo");
  t.deepEqual(tree.nodes[0].nodes[0].attribute, "bar");
  t.deepEqual(tree.nodes[0].nodes[0].spaces.attribute.before, "  ");
  t.deepEqual(tree.nodes[0].nodes[0].spaces.attribute.after, "   ");
  t.deepEqual(tree.nodes[0].nodes[0].type, "attribute");
  t.falsy(tree.nodes[0].nodes[0].quoted);
});
test("attribute selector spaces with universal namespace (both)", "[  *|bar   ]", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].namespace, "*");
  t.deepEqual(tree.nodes[0].nodes[0].attribute, "bar");
  t.deepEqual(tree.nodes[0].nodes[0].spaces.attribute.before, "  ");
  t.deepEqual(tree.nodes[0].nodes[0].spaces.attribute.after, "   ");
  t.deepEqual(tree.nodes[0].nodes[0].type, "attribute");
});
test("attribute selector spaces (both)", "[  href   ]", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].attribute, "href");
  t.deepEqual(tree.nodes[0].nodes[0].spaces.attribute.before, "  ");
  t.deepEqual(tree.nodes[0].nodes[0].spaces.attribute.after, "   ");
  t.deepEqual(tree.nodes[0].nodes[0].type, "attribute");
  t.falsy(tree.nodes[0].nodes[0].quoted);
});

test("multiple attribute selectors", "[href][class][name]", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].attribute, "href");
  t.deepEqual(tree.nodes[0].nodes[1].attribute, "class");
  t.deepEqual(tree.nodes[0].nodes[2].attribute, "name");
});

test("select elements with or without a namespace", "[*|href]", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].namespace, "*");
  t.deepEqual(tree.nodes[0].nodes[0].attribute, "href");
});

test("namespace with escapes", "[\\31 \\#\\32 |href]", (t, tree) => {
  let attr = tree.nodes[0].nodes[0];
  t.deepEqual(attr.namespace, "1#2");
  t.deepEqual(attr.raws.namespace, "\\31 \\#\\32 ");
  attr.namespace = "foo";
  t.deepEqual(attr.namespace, "foo");
  t.deepEqual(attr.raws.namespace, undefined);
  attr.namespace = "1";
  t.deepEqual(attr.namespace, "1");
  t.deepEqual(attr.raws.namespace, "\\31");
});

test("attribute selector with a empty value", '[href=""]', (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].attribute, "href");
  t.deepEqual(tree.nodes[0].nodes[0].operator, "=");
  t.deepEqual(tree.nodes[0].nodes[0].value, "");
  t.true(tree.nodes[0].nodes[0].quoted);
});

test("attribute selector with a value", "[name=james]", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].attribute, "name");
  t.deepEqual(tree.nodes[0].nodes[0].operator, "=");
  t.deepEqual(tree.nodes[0].nodes[0].value, "james");
  t.falsy(tree.nodes[0].nodes[0].quoted);
});

test("attribute selector with quoted value", '[name="james"]', (t, tree) => {
  let attr = tree.nodes[0].nodes[0];
  t.deepEqual(attr.attribute, "name");
  t.deepEqual(attr.operator, "=");
  t.deepEqual(attr.value, "james");
  t.deepEqual(attr.quoteMark, '"');
  t.truthy(attr.quoted);
  t.deepEqual(attr.getQuotedValue(), '"james"');
});

test("attribute selector with escaped quote", '[title="Something \\"weird\\""]', (t, tree) => {
  let attr = tree.nodes[0].nodes[0];
  t.deepEqual(attr.value, 'Something "weird"');
  t.deepEqual(attr.getQuotedValue(), '"Something \\"weird\\""');
  t.deepEqual(attr.getQuotedValue({ smart: true }), "'Something \"weird\"'");
  t.deepEqual(attr.getQuotedValue({ quoteMark: null }), 'Something\\ \\"weird\\"');
  t.deepEqual(attr.quoteMark, '"');
  t.truthy(attr.quoted);
  t.deepEqual(attr.raws.value, '"Something \\"weird\\""');
  t.deepEqual(tree.toString(), '[title="Something \\"weird\\""]');
});

test("attribute selector with escaped colon", "[ng\\:cloak]", (t, tree) => {
  t.deepEqual(tree.toString(), "[ng\\:cloak]");
  let attr = tree.nodes[0].nodes[0];
  t.deepEqual(attr.raws.attribute, "ng\\:cloak");
  t.deepEqual(attr.attribute, "ng:cloak");
});

test("attribute selector with short hex escape", "[ng\\3a cloak]", (t, tree) => {
  t.deepEqual(tree.toString(), "[ng\\3a cloak]");
  let attr = tree.nodes[0].nodes[0];
  t.deepEqual(attr.raws.attribute, "ng\\3a cloak");
  t.deepEqual(attr.attribute, "ng:cloak");
});

test("attribute selector with hex escape", "[ng\\00003acloak]", (t, tree) => {
  t.deepEqual(tree.toString(), "[ng\\00003acloak]");
  let attr = tree.nodes[0].nodes[0];
  t.deepEqual(attr.raws.attribute, "ng\\00003acloak");
  t.deepEqual(attr.attribute, "ng:cloak");
});

test("assign attribute name requiring escape", "[ng\\:cloak]", (t, tree) => {
  let attr = tree.nodes[0].nodes[0];
  attr.attribute = "ng:foo";
  t.deepEqual(attr.raws.attribute, "ng\\:foo");
  t.deepEqual(attr.attribute, "ng:foo");
  t.deepEqual(tree.toString(), "[ng\\:foo]");
});

test("multiple attribute selectors + combinator", "[href][class][name] h1 > h2", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[2].attribute, "name");
  t.deepEqual(tree.nodes[0].nodes[3].value, " ");
  t.deepEqual(tree.nodes[0].nodes[5].value, ">");
  t.deepEqual(tree.nodes[0].nodes[6].value, "h2");
});

test("attribute, class, combinator", "[href] > h2.test", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].attribute, "href");
  t.deepEqual(tree.nodes[0].nodes[1].value, ">");
  t.deepEqual(tree.nodes[0].nodes[2].value, "h2");
  t.deepEqual(tree.nodes[0].nodes[3].value, "test");
});

test("attribute selector with quoted value & combinator", '[name="james"] > h1', (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].value, "james");
  t.deepEqual(tree.nodes[0].nodes[0].quoteMark, '"');
  t.deepEqual(tree.nodes[0].nodes[1].value, ">");
  t.deepEqual(tree.nodes[0].nodes[2].value, "h1");
});

test(
  "multiple quoted attribute selectors",
  '[href*="test.com"][rel=\'external\'][id][class~="test"] > [name]',
  (t, tree) => {
    t.deepEqual(tree.nodes[0].nodes[0].attribute, "href");
    t.deepEqual(tree.nodes[0].nodes[0].value, "test.com");
    t.is(tree.nodes[0].nodes[0].quoteMark, '"');
    t.deepEqual(tree.nodes[0].nodes[1].attribute, "rel");
    t.deepEqual(tree.nodes[0].nodes[1].value, "external");
    t.is(tree.nodes[0].nodes[1].quoteMark, "'");
    t.deepEqual(tree.nodes[0].nodes[2].attribute, "id");
    t.falsy(tree.nodes[0].nodes[2].value, "should not have a value");
    t.is(tree.nodes[0].nodes[2].quoteMark, undefined, "should not have a quoteMark set");
    t.deepEqual(tree.nodes[0].nodes[3].attribute, "class");
    t.deepEqual(tree.nodes[0].nodes[3].value, "test");
    t.deepEqual(tree.nodes[0].nodes[3].quoteMark, '"');
    t.deepEqual(tree.nodes[0].nodes[4].value, ">");
    t.deepEqual(tree.nodes[0].nodes[5].attribute, "name");
    t.falsy(tree.nodes[0].nodes[5].value, "should not have a value");
    t.is(tree.nodes[0].nodes[5].quoteMark, undefined, "should not have a quoteMark set");
  },
);

test(
  "more attribute operators",
  "[href*=test],[href^=test],[href$=test],[href|=test]",
  (t, tree) => {
    t.deepEqual(tree.nodes[0].nodes[0].operator, "*=");
    t.deepEqual(tree.nodes[1].nodes[0].operator, "^=");
    t.deepEqual(tree.nodes[2].nodes[0].operator, "$=");
    t.deepEqual(tree.nodes[3].nodes[0].operator, "|=");
  },
);

test(
  'attribute selector with quoted value containing "="',
  '[data-weird-attr="Something=weird"]',
  (t, tree) => {
    t.deepEqual(tree.nodes[0].nodes[0].attribute, "data-weird-attr");
    t.deepEqual(tree.nodes[0].nodes[0].operator, "=");
    t.deepEqual(tree.nodes[0].nodes[0].value, "Something=weird");
    t.is(tree.nodes[0].nodes[0].quoteMark, '"');
    t.deepEqual(tree.nodes[0].nodes[0].getQuotedValue(), '"Something=weird"');
  },
);

let selector =
  '[data-weird-attr*="Something=weird"],' +
  '[data-weird-attr^="Something=weird"],' +
  '[data-weird-attr$="Something=weird"],' +
  '[data-weird-attr|="Something=weird"]';
test('more attribute selector with quoted value containing "="', selector, (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].attribute, "data-weird-attr");
  t.deepEqual(tree.nodes[0].nodes[0].operator, "*=");
  t.deepEqual(tree.nodes[0].nodes[0].value, "Something=weird");
  t.deepEqual(tree.nodes[1].nodes[0].attribute, "data-weird-attr");
  t.deepEqual(tree.nodes[1].nodes[0].operator, "^=");
  t.deepEqual(tree.nodes[1].nodes[0].value, "Something=weird");
  t.deepEqual(tree.nodes[2].nodes[0].attribute, "data-weird-attr");
  t.deepEqual(tree.nodes[2].nodes[0].operator, "$=");
  t.deepEqual(tree.nodes[2].nodes[0].value, "Something=weird");
  t.deepEqual(tree.nodes[3].nodes[0].attribute, "data-weird-attr");
  t.deepEqual(tree.nodes[3].nodes[0].operator, "|=");
  t.deepEqual(tree.nodes[3].nodes[0].value, "Something=weird");
});

test(
  'attribute selector with quoted value containing multiple "="',
  '[data-weird-attr="Something=weird SomethingElse=weirder"]',
  (t, tree) => {
    t.deepEqual(tree.nodes[0].nodes[0].attribute, "data-weird-attr");
    t.deepEqual(tree.nodes[0].nodes[0].operator, "=");
    t.deepEqual(tree.nodes[0].nodes[0].value, "Something=weird SomethingElse=weirder");
  },
);

selector =
  '[data-weird-attr*="Something=weird SomethingElse=weirder"],' +
  '[data-weird-attr^="Something=weird SomethingElse=weirder"],' +
  '[data-weird-attr$="Something=weird SomethingElse=weirder"],' +
  '[data-weird-attr|="Something=weird SomethingElse=weirder"]';
test('more attribute selector with quoted value containing multiple "="', selector, (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].attribute, "data-weird-attr");
  t.deepEqual(tree.nodes[0].nodes[0].operator, "*=");
  t.deepEqual(tree.nodes[0].nodes[0].value, "Something=weird SomethingElse=weirder");
  t.deepEqual(tree.nodes[1].nodes[0].attribute, "data-weird-attr");
  t.deepEqual(tree.nodes[1].nodes[0].operator, "^=");
  t.deepEqual(tree.nodes[1].nodes[0].value, "Something=weird SomethingElse=weirder");
  t.deepEqual(tree.nodes[2].nodes[0].attribute, "data-weird-attr");
  t.deepEqual(tree.nodes[2].nodes[0].operator, "$=");
  t.deepEqual(tree.nodes[2].nodes[0].value, "Something=weird SomethingElse=weirder");
  t.deepEqual(tree.nodes[3].nodes[0].attribute, "data-weird-attr");
  t.deepEqual(tree.nodes[3].nodes[0].operator, "|=");
  t.deepEqual(tree.nodes[3].nodes[0].value, "Something=weird SomethingElse=weirder");
});

test(
  'multiple attribute selectors with quoted value containing "="',
  '[data-weird-foo="foo=weird"][data-weird-bar="bar=weird"]',
  (t, tree) => {
    t.deepEqual(tree.nodes[0].nodes[0].attribute, "data-weird-foo");
    t.deepEqual(tree.nodes[0].nodes[0].operator, "=");
    t.deepEqual(tree.nodes[0].nodes[0].value, "foo=weird");
    t.deepEqual(tree.nodes[0].nodes[1].attribute, "data-weird-bar");
    t.deepEqual(tree.nodes[0].nodes[1].operator, "=");
    t.deepEqual(tree.nodes[0].nodes[1].value, "bar=weird");
  },
);

test(
  'multiple attribute selectors with value containing escaped "="',
  "[data-weird-foo=foo\\=weird][data-weird-bar=bar\\3d weird]",
  (t, tree) => {
    t.deepEqual(tree.nodes[0].nodes[0].attribute, "data-weird-foo");
    t.deepEqual(tree.nodes[0].nodes[0].operator, "=");
    t.deepEqual(tree.nodes[0].nodes[0].value, "foo=weird");
    t.deepEqual(tree.nodes[0].nodes[1].attribute, "data-weird-bar");
    t.deepEqual(tree.nodes[0].nodes[1].operator, "=");
    t.deepEqual(tree.nodes[0].nodes[1].value, "bar=weird");
  },
);

selector =
  '[data-weird-foo*="foo2=weirder"][data-weird-bar*="bar2=weirder"],' +
  '[data-weird-foo^="foo2=weirder"][data-weird-bar^="bar2=weirder"],' +
  '[data-weird-foo$="foo2=weirder"][data-weird-bar$="bar2=weirder"],' +
  '[data-weird-foo|="foo2=weirder"][data-weird-bar|="bar2=weirder"]';
test('more multiple attribute selectors with quoted value containing "="', selector, (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].attribute, "data-weird-foo");
  t.deepEqual(tree.nodes[0].nodes[0].operator, "*=");
  t.deepEqual(tree.nodes[0].nodes[0].value, "foo2=weirder");
  t.deepEqual(tree.nodes[0].nodes[1].attribute, "data-weird-bar");
  t.deepEqual(tree.nodes[0].nodes[1].operator, "*=");
  t.deepEqual(tree.nodes[0].nodes[1].value, "bar2=weirder");
  t.deepEqual(tree.nodes[1].nodes[0].attribute, "data-weird-foo");
  t.deepEqual(tree.nodes[1].nodes[0].operator, "^=");
  t.deepEqual(tree.nodes[1].nodes[0].value, "foo2=weirder");
  t.deepEqual(tree.nodes[1].nodes[1].attribute, "data-weird-bar");
  t.deepEqual(tree.nodes[1].nodes[1].operator, "^=");
  t.deepEqual(tree.nodes[1].nodes[1].value, "bar2=weirder");
  t.deepEqual(tree.nodes[2].nodes[0].attribute, "data-weird-foo");
  t.deepEqual(tree.nodes[2].nodes[0].operator, "$=");
  t.deepEqual(tree.nodes[2].nodes[0].value, "foo2=weirder");
  t.deepEqual(tree.nodes[2].nodes[1].attribute, "data-weird-bar");
  t.deepEqual(tree.nodes[2].nodes[1].operator, "$=");
  t.deepEqual(tree.nodes[2].nodes[1].value, "bar2=weirder");
  t.deepEqual(tree.nodes[3].nodes[0].attribute, "data-weird-foo");
  t.deepEqual(tree.nodes[3].nodes[0].operator, "|=");
  t.deepEqual(tree.nodes[3].nodes[0].value, "foo2=weirder");
  t.deepEqual(tree.nodes[3].nodes[1].attribute, "data-weird-bar");
  t.deepEqual(tree.nodes[3].nodes[1].operator, "|=");
  t.deepEqual(tree.nodes[3].nodes[1].value, "bar2=weirder");
});

test(
  'multiple attribute selectors with quoted value containing multiple "="',
  '[data-weird-foo="foo1=weirder foo2=weirder"][data-weird-bar="bar1=weirder bar2=weirder"]',
  (t, tree) => {
    t.deepEqual(tree.nodes[0].nodes[0].attribute, "data-weird-foo");
    t.deepEqual(tree.nodes[0].nodes[0].operator, "=");
    t.deepEqual(tree.nodes[0].nodes[0].value, "foo1=weirder foo2=weirder");
    t.deepEqual(tree.nodes[0].nodes[1].attribute, "data-weird-bar");
    t.deepEqual(tree.nodes[0].nodes[1].operator, "=");
    t.deepEqual(tree.nodes[0].nodes[1].value, "bar1=weirder bar2=weirder");
  },
);

selector =
  '[data-weird-foo*="foo1=weirder foo2=weirder"][data-weird-bar*="bar1=weirder bar2=weirder"],' +
  '[data-weird-foo^="foo1=weirder foo2=weirder"][data-weird-bar^="bar1=weirder bar2=weirder"],' +
  '[data-weird-foo$="foo1=weirder foo2=weirder"][data-weird-bar$="bar1=weirder bar2=weirder"],' +
  '[data-weird-foo|="foo1=weirder foo2=weirder"][data-weird-bar|="bar1=weirder bar2=weirder"]';
test(
  'more multiple attribute selectors with quoted value containing multiple "="',
  selector,
  (t, tree) => {
    t.deepEqual(tree.nodes[0].nodes[0].attribute, "data-weird-foo");
    t.deepEqual(tree.nodes[0].nodes[0].operator, "*=");
    t.deepEqual(tree.nodes[0].nodes[0].value, "foo1=weirder foo2=weirder");
    t.deepEqual(tree.nodes[0].nodes[1].attribute, "data-weird-bar");
    t.deepEqual(tree.nodes[0].nodes[1].operator, "*=");
    t.deepEqual(tree.nodes[0].nodes[1].value, "bar1=weirder bar2=weirder");
    t.deepEqual(tree.nodes[1].nodes[0].attribute, "data-weird-foo");
    t.deepEqual(tree.nodes[1].nodes[0].operator, "^=");
    t.deepEqual(tree.nodes[1].nodes[0].value, "foo1=weirder foo2=weirder");
    t.deepEqual(tree.nodes[1].nodes[1].attribute, "data-weird-bar");
    t.deepEqual(tree.nodes[1].nodes[1].operator, "^=");
    t.deepEqual(tree.nodes[1].nodes[1].value, "bar1=weirder bar2=weirder");
    t.deepEqual(tree.nodes[2].nodes[0].attribute, "data-weird-foo");
    t.deepEqual(tree.nodes[2].nodes[0].operator, "$=");
    t.deepEqual(tree.nodes[2].nodes[0].value, "foo1=weirder foo2=weirder");
    t.deepEqual(tree.nodes[2].nodes[1].attribute, "data-weird-bar");
    t.deepEqual(tree.nodes[2].nodes[1].operator, "$=");
    t.deepEqual(tree.nodes[2].nodes[1].value, "bar1=weirder bar2=weirder");
    t.deepEqual(tree.nodes[3].nodes[0].attribute, "data-weird-foo");
    t.deepEqual(tree.nodes[3].nodes[0].operator, "|=");
    t.deepEqual(tree.nodes[3].nodes[0].value, "foo1=weirder foo2=weirder");
    t.deepEqual(tree.nodes[3].nodes[1].attribute, "data-weird-bar");
    t.deepEqual(tree.nodes[3].nodes[1].operator, "|=");
    t.deepEqual(tree.nodes[3].nodes[1].value, "bar1=weirder bar2=weirder");
  },
);

test("spaces in attribute selectors", 'h1[  href  *=  "test"  ]', (t, tree) => {
  let attr = tree.nodes[0].nodes[1];
  t.deepEqual(attr.attribute, "href");
  t.deepEqual(attr.spaces.attribute.before, "  ");
  t.deepEqual(attr.spaces.attribute.after, "  ");
  t.deepEqual(attr.operator, "*=");
  t.deepEqual(attr.spaces.operator.after, "  ");
  t.deepEqual(attr.value, "test");
  t.deepEqual(attr.spaces.value.after, "  ");
  t.truthy(tree.nodes[0].nodes[1].quoted);
});

test("insensitive attribute selector 1", '[href="test" i]', (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].value, "test");
  t.deepEqual(tree.nodes[0].nodes[0].insensitive, true);
  t.deepEqual(tree.nodes[0].nodes[0].insensitive, true);
});

test("insensitive attribute selector with a empty value", '[href="" i]', (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].attribute, "href");
  t.deepEqual(tree.nodes[0].nodes[0].operator, "=");
  t.deepEqual(tree.nodes[0].nodes[0].value, "");
  t.deepEqual(tree.nodes[0].nodes[0].insensitive, true);
  t.true(tree.nodes[0].nodes[0].quoted);
});

test("insensitive attribute selector 2", "[href=TEsT i  ]", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].value, "TEsT");
  t.deepEqual(tree.nodes[0].nodes[0].insensitive, true);
  t.deepEqual(tree.nodes[0].nodes[0].spaces.value.after, " ");
  t.deepEqual(tree.nodes[0].nodes[0].spaces.insensitive.after, "  ");
});

test("insensitive attribute selector 3", "[href=test i]", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].value, "test");
  t.deepEqual(tree.nodes[0].nodes[0].insensitive, true);

  tree.nodes[0].nodes[0].insensitive = false;

  t.deepEqual(tree.toString(), "[href=test ]");
});
test("capitalized insensitive attribute selector 3", "[href=test I]", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].value, "test");
  t.deepEqual(tree.nodes[0].nodes[0].insensitive, true);

  tree.nodes[0].nodes[0].insensitive = false;

  t.deepEqual(tree.toString(), "[href=test ]");
});

test("insensitive attribute selector 4", '[href="test"i]', (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].value, "test");
  t.deepEqual(tree.nodes[0].nodes[0].insensitive, true);
});

test("capitalized insensitive attribute selector 4", '[href="test"I]', (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].value, "test");
  t.deepEqual(tree.nodes[0].nodes[0].insensitive, true);
});

test("insensitive attribute selector 5", '[href="test" i ]', (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].value, "test");
  t.deepEqual(tree.nodes[0].nodes[0].insensitive, true);
});

test("insensitive attribute selector 6", "[href=test i ]", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].value, "test");
  t.deepEqual(tree.nodes[0].nodes[0].insensitive, true);
});

test("extraneous non-combinating whitespace", "  [href]   ,  [class]   ", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].attribute, "href");
  t.deepEqual(tree.nodes[0].nodes[0].spaces.before, "  ");
  t.deepEqual(tree.nodes[0].nodes[0].spaces.after, "   ");
  t.deepEqual(tree.nodes[1].nodes[0].attribute, "class");
  t.deepEqual(tree.nodes[1].nodes[0].spaces.before, "  ");
  t.deepEqual(tree.nodes[1].nodes[0].spaces.after, "   ");
});

test("newline in attribute selector", '[class="woop \\\nwoop woop"]', (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].attribute, "class");
  t.deepEqual(tree.nodes[0].nodes[0].operator, "=");
  t.deepEqual(tree.nodes[0].nodes[0].value, "woop \nwoop woop");
  t.true(tree.nodes[0].nodes[0].quoted);
});

test("comments within attribute selectors", "[href/* wow */=/* wow */test]", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].attribute, "href");
  t.deepEqual(tree.nodes[0].nodes[0].operator, "=");
  t.deepEqual(tree.nodes[0].nodes[0].value, "test");
  t.deepEqual(tree.nodes[0].nodes[0].raws.attribute, "href/* wow */");
  t.deepEqual(tree.nodes[0].nodes[0].raws.operator, "=/* wow */");
  t.deepEqual(tree.nodes[0].nodes[0].value, "test");
});

test("comments within attribute selectors (2)", "[/* wow */href=test/* wow */]", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].attribute, "href");
  t.deepEqual(tree.nodes[0].nodes[0].operator, "=");
  t.deepEqual(tree.nodes[0].nodes[0].value, "test");
  t.deepEqual(tree.nodes[0].nodes[0].raws.spaces.attribute.before, "/* wow */");
  t.deepEqual(tree.nodes[0].nodes[0].operator, "=");
  t.deepEqual(tree.nodes[0].nodes[0].raws.value, "test/* wow */");
});

test("comments within attribute selectors (3)", "[href=test/* wow */i]", (t, tree) => {
  t.deepEqual(tree.nodes[0].nodes[0].attribute, "href");
  t.deepEqual(tree.nodes[0].nodes[0].value, "testi");
  t.deepEqual(tree.nodes[0].nodes[0].raws.value, "test/* wow */i");
  t.falsy(tree.nodes[0].nodes[0].insensitive);
});

test(
  "comments within attribute selectors (4)",
  "[ /*before*/ href /* after-attr */ = /* after-operator */ te/*inside-value*/st/* wow */ /*omg*/i/*bbq*/ /*whodoesthis*/]",
  (t, tree) => {
    let attr = tree.nodes[0].nodes[0];
    t.deepEqual(attr.attribute, "href");
    t.deepEqual(attr.value, "test");
    t.deepEqual(attr.getQuotedValue(), "test");
    t.deepEqual(attr.raws.value, "te/*inside-value*/st");
    t.deepEqual(attr.raws.spaces.value.after, "/* wow */ /*omg*/");
    t.truthy(attr.insensitive);
    t.deepEqual(attr.offsetOf("attribute"), 13);
    t.deepEqual(attr.offsetOf("operator"), 35);
    t.deepEqual(attr.offsetOf("insensitive"), 95);
    t.deepEqual(attr.raws.spaces.insensitive.after, "/*bbq*/ /*whodoesthis*/");
    attr.value = "foo";
    t.is(attr.raws.value, undefined);
  },
);

test("non standard modifiers", '[href="foo" y]', (t, tree) => {
  let attr = tree.atPosition(1, 13);
  t.deepEqual(attr.insensitive, false);
  t.deepEqual(attr.insensitiveFlag, "");
  t.deepEqual(attr.raws.insensitiveFlag, "y");
  t.deepEqual(tree.toString(), '[href="foo" y]');
});

// https://github.com/postcss/postcss-selector-parser/issues/309
test("case sensitive attribute selector", '[href="foo" s]', (t, tree) => {
  let attr = tree.atPosition(1, 13);
  t.deepEqual(attr.sensitive, true);
  t.deepEqual(attr.sensitiveFlag, "s");
  t.deepEqual(attr.insensitive, false);
  t.deepEqual(attr.insensitiveFlag, "");
  // The `s` flag must be modeled explicitly, not mis-filed into raws.insensitiveFlag.
  t.is(attr.raws.insensitiveFlag, undefined);
  // Both flags occupy the same slot, so only the one that is present resolves.
  t.deepEqual(attr.offsetOf("sensitive"), 12);
  t.deepEqual(attr.offsetOf("insensitive"), -1);
  t.deepEqual(tree.toString(), '[href="foo" s]');
});

test("case insensitive attribute selector offset", '[href="foo" i]', (t, tree) => {
  let attr = tree.atPosition(1, 13);
  t.deepEqual(attr.offsetOf("insensitive"), 12);
  t.deepEqual(attr.offsetOf("sensitive"), -1);
});

test("case sensitivity flags are mutually exclusive (i to s)", '[href="foo" i]', (t, tree) => {
  let attr = tree.atPosition(1, 13);
  t.deepEqual(attr.insensitive, true);

  attr.sensitive = true;

  // `[href="foo" i s]` is not valid CSS, so adopting one flag drops the other.
  t.deepEqual(attr.sensitive, true);
  t.deepEqual(attr.insensitive, false);
  t.deepEqual(attr.sensitiveFlag, "s");
  t.deepEqual(attr.insensitiveFlag, "");
  t.deepEqual(tree.toString(), '[href="foo" s]');
});

test("case sensitivity flags are mutually exclusive (s to i)", '[href="foo" s]', (t, tree) => {
  let attr = tree.atPosition(1, 13);
  t.deepEqual(attr.sensitive, true);

  attr.insensitive = true;

  t.deepEqual(attr.insensitive, true);
  t.deepEqual(attr.sensitive, false);
  t.deepEqual(attr.insensitiveFlag, "i");
  t.deepEqual(attr.sensitiveFlag, "");
  t.deepEqual(tree.toString(), '[href="foo" i]');
});

test(
  "switching case sensitivity erases the original notation (I to s)",
  '[href="foo" I]',
  (t, tree) => {
    let attr = tree.atPosition(1, 13);
    t.deepEqual(attr.raws.insensitiveFlag, "I");

    attr.sensitive = true;

    t.is(attr.raws.insensitiveFlag, undefined);
    t.deepEqual(tree.toString(), '[href="foo" s]');
  },
);

test(
  "switching case sensitivity erases the original notation (S to i)",
  '[href="foo" S]',
  (t, tree) => {
    let attr = tree.atPosition(1, 13);
    t.deepEqual(attr.raws.sensitiveFlag, "S");

    attr.insensitive = true;

    t.is(attr.raws.sensitiveFlag, undefined);
    t.deepEqual(tree.toString(), '[href="foo" i]');
  },
);

test("case sensitivity setters keep non standard modifiers", '[href="foo" y]', (t, tree) => {
  let attr = tree.atPosition(1, 13);
  t.deepEqual(attr.raws.insensitiveFlag, "y");

  // Only the standard "i"/"I" notations are erased, so an unrecognised flag kept
  // in raws survives the round trip rather than being silently destroyed.
  attr.sensitive = true;
  t.deepEqual(attr.raws.insensitiveFlag, "y");
  t.deepEqual(tree.toString(), '[href="foo" s]');

  attr.sensitive = false;
  t.deepEqual(attr.raws.insensitiveFlag, "y");
  t.deepEqual(tree.toString(), '[href="foo" y]');
});

test("capitalized case sensitive attribute selector", '[href="foo" S]', (t, tree) => {
  let attr = tree.atPosition(1, 13);
  t.deepEqual(attr.sensitive, true);
  t.deepEqual(attr.sensitiveFlag, "s");
  t.deepEqual(attr.insensitive, false);
  t.is(attr.raws.insensitiveFlag, undefined);
  t.deepEqual(attr.raws.sensitiveFlag, "S");
  t.deepEqual(tree.toString(), '[href="foo" S]');

  // Clearing the flag must erase the original "S" notation from raws.
  attr.sensitive = false;
  t.is(attr.raws.sensitiveFlag, undefined);
  t.deepEqual(tree.toString(), '[href="foo" ]');
});

test("case sensitive attribute selector (unquoted)", "[href=test s]", (t, tree) => {
  let attr = tree.nodes[0].nodes[0];
  t.deepEqual(attr.value, "test");
  t.deepEqual(attr.sensitive, true);

  attr.sensitive = false;

  t.deepEqual(tree.toString(), "[href=test ]");
});

test("comment after insensitive(non space)", '[href="foo" i/**/]', (t, tree) => {
  // https://github.com/postcss/postcss-selector-parser/issues/150
  let attr = tree.atPosition(1, 13);
  t.deepEqual(attr.insensitive, true);
  t.deepEqual(attr.insensitiveFlag, "i");
  t.is(attr.raws.insensitiveFlag, undefined);
  t.deepEqual(attr.raws.spaces.insensitive.after, "/**/");
  t.deepEqual(tree.toString(), '[href="foo" i/**/]');
});

test("comment after insensitive(space after)", '[href="foo" i/**/ ]', (t, tree) => {
  let attr = tree.atPosition(1, 13);
  t.deepEqual(attr.insensitive, true);
  t.deepEqual(attr.insensitiveFlag, "i");
  t.deepEqual(attr.raws.spaces.insensitive.after, "/**/ ");
  t.deepEqual(tree.toString(), '[href="foo" i/**/ ]');
});

test("comment after insensitive(space before)", '[href="foo" i /**/]', (t, tree) => {
  let attr = tree.atPosition(1, 13);
  t.deepEqual(attr.insensitive, true);
  t.deepEqual(attr.insensitiveFlag, "i");
  t.deepEqual(attr.raws.spaces.insensitive.after, " /**/");
  t.deepEqual(tree.toString(), '[href="foo" i /**/]');
});

const testDeprecation =
  nodeVersionAtLeast("7.0.0") || nodeVersionBefore("6.0.0") ? test : test.skip;

testDeprecation("smart quotes", "[data-foo=bar]", (t, tree) => {
  let attr = tree.nodes[0].nodes[0];
  attr.setValue("changed", { quoteMark: '"' });
  t.deepEqual(attr.toString(), '[data-foo="changed"]');
  attr.setValue("changed again", { quoteMark: "'", preferCurrentQuoteMark: true });
  t.deepEqual(attr.toString(), '[data-foo="changed again"]');
  attr.setValue("smart-ident", { smart: true });
  t.deepEqual(attr.toString(), "[data-foo=smart-ident]");
  attr.setValue("smart quoted", { smart: true });
  t.deepEqual(attr.toString(), "[data-foo=smart\\ quoted]");
  attr.setValue("smart quoted three spaces", { smart: true });
  t.deepEqual(attr.toString(), '[data-foo="smart quoted three spaces"]');
  attr.setValue("smart quoted three spaces", { smart: true, quoteMark: "'" });
  t.deepEqual(attr.toString(), "[data-foo='smart quoted three spaces']");
  attr.setValue("smart with 'single quotes'", { smart: true });
  t.deepEqual(attr.toString(), "[data-foo=\"smart with 'single quotes'\"]");
  attr.setValue('smart with "double quotes"', { smart: true });
  t.deepEqual(attr.toString(), "[data-foo='smart with \"double quotes\"']");
});

// An empty string and a lone hyphen escape to themselves as identifiers, but
// neither is a valid identifier, so leaving them unquoted wrote `[data-foo=]`
// (a syntax error for this parser) and `[data-foo=-]` (rejected by browsers).
for (const [value, quoteMark, expected] of [
  ["", undefined, '[data-foo=""]'],
  ["", "'", "[data-foo='']"],
  ["", null, '[data-foo=""]'],
  ["-", undefined, '[data-foo="-"]'],
  ["-", "'", "[data-foo='-']"],
  ["-", null, '[data-foo="-"]'],
]) {
  test(
    `smart quotes quote ${JSON.stringify(value)} with quoteMark ${quoteMark}`,
    "[data-foo=bar]",
    (t, tree) => {
      let attr = tree.nodes[0].nodes[0];
      attr.setValue(value, { smart: true, quoteMark });
      t.deepEqual(attr.toString(), expected);
      t.deepEqual(attr.quoteMark, expected.charAt(10));
      t.deepEqual(attr.getQuotedValue({ smart: true, quoteMark }), expected.slice(10, -1));
      t.deepEqual(parser().astSync(tree.toString()).nodes[0].nodes[0].value, value);
    },
  );
}

test(
  "smart quotes keep the current quote mark of an empty value",
  "[data-foo='bar']",
  (t, tree) => {
    let attr = tree.nodes[0].nodes[0];
    attr.setValue("", { smart: true, preferCurrentQuoteMark: true, quoteMark: null });
    t.deepEqual(attr.toString(), "[data-foo='']");
  },
);

test("smart quotes still leave identifiers unquoted", "[data-foo='bar']", (t, tree) => {
  let attr = tree.nodes[0].nodes[0];
  for (const value of ["a", "-a", "--", "_", "é"]) {
    attr.setValue(value, { smart: true });
    t.deepEqual(attr.quoteMark, null, value);
  }
});

testDeprecation("set Attribute#quoteMark", "[data-foo=bar]", (t, tree) => {
  let attr = tree.nodes[0].nodes[0];
  attr.quoteMark = '"';
  t.deepEqual(attr.toString(), '[data-foo="bar"]');
  attr.quoteMark = "'";
  t.deepEqual(attr.toString(), "[data-foo='bar']");
  attr.quoteMark = null;
  t.deepEqual(attr.toString(), "[data-foo=bar]");
  attr.value = "has space";
  t.deepEqual(attr.toString(), "[data-foo=has\\ space]");
  attr.quoteMark = '"';
  t.deepEqual(attr.toString(), '[data-foo="has space"]');
});

// A trailing `* $ ^ ~ |` immediately before the closing bracket used to look
// ahead past the end of the token stream and throw a raw TypeError. None of
// them is a valid operator without a following `=`, so report a syntax error
// rather than dropping the token and silently changing the selector.
for (const trailing of ["*", "$", "^", "~", "|"]) {
  ava(`attribute name followed by a trailing ${trailing}`, (t) => {
    const error = t.throws(() => parser().astSync(`[href${trailing}]`), {
      message: "Expected an attribute operator.",
    });
    t.is(error.name, "Error");
  });
}

// The whitespace after a hexadecimal escape is part of the escape, so the flag
// needs another one in front of it to stay out of the value.
for (const flag of ["i", "s"]) {
  for (const [value, expected] of [
    ["1", "\\31 "],
    ["é", "\\E9 "],
    ["Café", "Caf\\E9 "],
    ["a1", "a1"],
  ]) {
    ava(`keeps the ${flag} flag apart from the unquoted value ${value}`, (t) => {
      const root = parser().astSync(`[data-foo=bar ${flag}]`);
      root.first.first.value = value;
      t.is(root.toString(), `[data-foo=${expected} ${flag}]`);
      const attr = parser().astSync(root.toString()).first.first;
      t.is(attr.value, value);
      t.is(attr.insensitive, flag === "i");
      const name = flag === "i" ? "insensitive" : "sensitive";
      t.is(root.first.first.offsetOf(name), root.toString().lastIndexOf(flag));
    });
  }
}

ava("keeps a flag set after an escaped value apart from it", (t) => {
  const attr = parser().astSync("[data-foo=\\31]").first.first;
  attr.insensitive = true;
  t.is(attr.toString(), "[data-foo=\\31  i]");
});

ava("adds a single space after an escaped backslash followed by digits", (t) => {
  const attr = parser().astSync("[data-foo=\\\\31]").first.first;
  attr.insensitive = true;
  t.is(attr.toString(), "[data-foo=\\\\31 i]");
});

ava("does not add whitespace to a parsed flag that is already separated", (t) => {
  for (const selector of ["[a=\\31  i]", "[a=\\31 /**/ i]", '[a="\\31" i]', '[a="\\31"i]']) {
    t.is(parser().astSync(selector).toString(), selector);
  }
});
