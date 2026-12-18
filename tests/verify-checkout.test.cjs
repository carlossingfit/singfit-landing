const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createHandler } = require('../api/stripe/verify-checkout');
const env = { STRIPE_SECRET_KEY: 'not-a-real-key', STRIPE_CAREGIVER_PAYMENT_LINK_ID: 'plink_caregiver', STRIPE_CAREGIVER_PRICE_ID: 'price_caregiver' };
async function run({ session = {}, subscription = {}, items, error, query = { session_id: 'cs_test_1234567890abc' }, method = 'GET', headers, config = env } = {}) {
  let calls = 0;
  const stripe = {
    checkout: { sessions: { retrieve: async () => { calls++; if (error) throw error; return { status: 'complete', mode: 'subscription', payment_link: env.STRIPE_CAREGIVER_PAYMENT_LINK_ID, subscription: 'sub_caregiver', payment_status: 'no_payment_required', ...session }; } } },
    subscriptions: { retrieve: async () => ({ status: 'trialing', trial_end: 1900000000, ...subscription }) },
    subscriptionItems: { list: async function* () { yield* (items || [{ price: { id: env.STRIPE_CAREGIVER_PRICE_ID, type: 'recurring', recurring: { interval: 'month' } } }]); } },
  };
  const res = { headers: {}, setHeader(k,v) { this.headers[k]=v; }, status(n) { this.code=n; return this; }, json(data) { this.body=data; return this; } };
  await createHandler({ env: config, stripeFactory: () => stripe })({ method, query, headers },res);
  assert.equal(res.headers['Cache-Control'],'private, no-store');
  return { ...res, calls };
}
test('completed $0 trial does not require payment_status paid; minimal response',async()=>{
  const r=await run(); assert.equal(r.code,200); assert.deepEqual(r.body,{ verified:true,trial_end:1900000000 });
});
test('active subscription accepted, absent trial date stays null',async()=>{assert.deepEqual((await run({subscription:{status:'active',trial_end:null}})).body,{verified:true,trial_end:null});});
test('invalid, missing and duplicate session IDs do not call Stripe',async()=>{
  for(const query of [{},{session_id:'bad'},{session_id:['cs_test_1234567890abc','cs_test_other']}]){ const r=await run({query});assert.equal(r.code,400);assert.equal(r.calls,0); }
});
for(const [name,options] of [
  ['wrong Payment Link',{session:{payment_link:'plink_other'}}],
  ['wrong price',{items:[{price:{id:'price_other',type:'recurring',recurring:{}}}]}],
  ['one-time price',{items:[{price:{id:env.STRIPE_CAREGIVER_PRICE_ID,type:'one_time'}}]}],
  ['canceled subscription',{subscription:{status:'canceled'}}],
  ['incomplete checkout',{session:{status:'open'}}],
  ['wrong mode',{session:{mode:'payment'}}],
  ['missing subscription',{session:{subscription:null}}],
])test(name,async()=>{const r=await run(options);assert.equal(r.code,422);assert.deepEqual(r.body,{verified:false,error:'unable_to_verify'});});
test('Stripe API errors are sanitized',async()=>{const r=await run({error:new Error('secret customer data')});assert.equal(r.code,503);assert.deepEqual(r.body,{verified:false,error:'verification_unavailable'});});
test('missing configuration fails closed',async()=>{const r=await run({config:{}});assert.equal(r.code,503);assert.equal(r.calls,0);});
test('GET only',async()=>{const r=await run({method:'POST'});assert.equal(r.code,405);assert.equal(r.calls,0);});
test("checkout and lead rewrites precede the demo and SPA fallback", () => {
  const { rewrites } = require("../vercel.json");
  assert.equal(rewrites[0].source, "/api/stripe/verify-checkout");
  assert.equal(rewrites[0].destination, "/api/stripe/verify-checkout");
  assert.equal(rewrites[1].source, "/api/lead");
  assert.equal(new URL(rewrites[1].destination).hostname, "hook.us2.make.com");
  const production = [{ type: "host", value: "musicismedicine.singfit.com" }];
  assert.deepEqual(rewrites.slice(2), [
    { source: "/demo", destination: "https://singfit-free.vercel.app/demo/index.html" },
    { source: "/demo/:path*", destination: "https://singfit-free.vercel.app/demo/:path*" },
    { source: "/caregiver-free-trial", has: production, destination: "/caregiver-free-trial.html" },
    { source: "/robots.txt", has: production, destination: "/caregiver-robots.txt" },
    { source: "/robots.txt", destination: "/restricted-robots.txt" },
    { source: "/(.*)", destination: "/" },
  ]);
});

test("only qualifying initial zero-dollar USD trials receive a stable opaque event ID", async () => {
  const trialStart = 1897408000;
  const session = { amount_total: 0, currency: "usd", created: trialStart - 60 };
  const subscription = { trial_start: trialStart, start_date: trialStart };
  const result = await run({ session, subscription });
  assert.match(result.body.trial_event_id, /^cg_trial_[a-f0-9]{64}$/);
  assert.equal((await run({ session, subscription })).body.trial_event_id, result.body.trial_event_id);
  for (const options of [
    { session: { ...session, amount_total: 1199 }, subscription },
    { session, subscription: { ...subscription, start_date: trialStart - 1 } },
    { session, subscription: { ...subscription, trial_end: 1900000001 } },
  ]) assert.equal((await run(options)).body.trial_event_id, undefined);
});

test("confirmation URL is sanitized before GTM is loaded", () => {
  const fs = require("node:fs");
  const vm = require("node:vm");
  const html = fs.readFileSync("public/index.html", "utf8");
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const location = { pathname: "/caregiver-checkout-confirmation", href: "https://example.com/caregiver-checkout-confirmation?session_id=cs_test_1234567890abc&utm_source=mail" };
  const storage = new Map();
  const window = {};
  const history = { replaceState(state, _, path) { this.state = state; location.href = path; } };
  vm.runInNewContext(script, { URL, location, window, history,
    sessionStorage: { setItem: (key, value) => storage.set(key, value) } });
  assert.equal(location.href, "/caregiver-checkout-confirmation?utm_source=mail");
  assert.equal(storage.get("caregiverCheckoutSession:" + history.state.caregiverCheckoutEntry), "cs_test_1234567890abc");
  assert.ok(!JSON.stringify(history.state).includes("cs_test_"));
  assert.ok(html.indexOf(script) < html.indexOf("googletagmanager.com/gtm.js"));
});

test("private session header works and rejects an ambiguous second ID", async () => {
  const headers = { "x-stripe-checkout-session": "cs_test_1234567890abc" };
  assert.equal((await run({ query: {}, headers })).code, 200);
  const ambiguous = await run({ headers });
  assert.equal(ambiguous.code, 400);
  assert.equal(ambiguous.calls, 0);
});
test("zero-dollar Stripe trial with paid status qualifies for conversion tracking", async () => {
  const session = {
    amount_total: 0,
    currency: "usd",
    payment_status: "paid",
    created: 1796950129
  };

  const subscription = {
    status: "trialing",
    start_date: 1796950209,
    trial_start: 1796950209,
    trial_end: 1799542209
  };

  const result = await run({ session, subscription });

  assert.equal(result.code, 200);
  assert.equal(result.body.verified, true);
  assert.match(result.body.trial_event_id, /^cg_trial_[a-f0-9]{64}$/);

  const unpaid = await run({
    session: { ...session, payment_status: "unpaid" },
    subscription
  });
  assert.equal(unpaid.body.trial_event_id, undefined);

  const nonzero = await run({
    session: { ...session, amount_total: 1199 },
    subscription
  });
  assert.equal(nonzero.body.trial_event_id, undefined);
});
