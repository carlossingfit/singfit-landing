import LegalLayout from "./LegalLayout";

export default function CookiePolicy() {
  const htmlString = `
<h2 class="mt-6 mb-3 text-base font-bold">Introduction</h2>
<p class="mb-3">SingFit uses cookies and similar technologies to operate and improve our websites, understand how visitors use our services and measure the effectiveness of our marketing activities.</p>
<p class="mb-3">This Cookie Policy applies to <a class="break-words underline" href="https://www.singfit.com">www.singfit.com</a>, <a class="break-words underline" href="https://musicismedicine.singfit.com">musicismedicine.singfit.com</a> and associated website experiences operated by SingFit.</p>
<p class="mb-3">This policy supplements our Privacy Policy, available at <a class="break-words underline" href="/privacy">https://musicismedicine.singfit.com/privacy</a>.</p>
<h2 class="mt-6 mb-3 text-base font-bold">What Are Cookies and Similar Technologies?</h2>
<p class="mb-3">Cookies are small pieces of information stored on your device when you visit a website. They may allow websites to recognize your browser, remember preferences, maintain website functionality or understand how visitors interact with online content.</p>
<p class="mb-3">We may also use similar technologies, including tracking pixels, browser storage, scripts and online identifiers.</p>
<p class="mb-3">These technologies may be provided directly by SingFit or by third-party service providers.</p>
<h2 class="mt-6 mb-3 text-base font-bold">Types of Cookies and Technologies We Use</h2>
<h3 class="mt-4 mb-2 text-base font-semibold">Essential Technologies</h3>
<p class="mb-3">Essential technologies support the operation, security and functionality of our websites and services.</p>
<p class="mb-3">They may be used to:</p>
<ul class="mb-3 list-disc pl-6">
<li>Maintain website functionality.</li>
<li>Support account access and authentication.</li>
<li>Enable subscription and payment processes.</li>
<li>Protect against fraud and security threats.</li>
<li>Maintain necessary session information.</li>
</ul>
<h3 class="mt-4 mb-2 text-base font-semibold">Analytics and Performance Technologies</h3>
<p class="mb-3">Analytics and performance technologies help us understand how visitors use our websites and identify opportunities to improve functionality, content and user experience.</p>
<p class="mb-3">These technologies may collect information such as:</p>
<ul class="mb-3 list-disc pl-6">
<li>Pages visited.</li>
<li>Navigation and interaction activity.</li>
<li>Device and browser information.</li>
<li>Referral sources.</li>
<li>Website performance and technical errors.</li>
<li>General engagement with interactive content.</li>
</ul>
<p class="mb-3">Information collected through analytics technologies may include online identifiers and other information that qualifies as personal information under applicable law.</p>
<p class="mb-3">We use services such as Google Analytics and Microsoft Clarity for website analytics and performance measurement.</p>
<h3 class="mt-4 mb-2 text-base font-semibold">Functionality Technologies</h3>
<p class="mb-3">Functionality technologies may help remember visitor preferences, support embedded content and provide enhanced website features.</p>
<p class="mb-3">Third-party services, including video hosting providers, may use their own cookies or similar technologies when delivering content through our websites.</p>
<h3 class="mt-4 mb-2 text-base font-semibold">Advertising and Marketing Technologies</h3>
<p class="mb-3">We use advertising and marketing technologies to measure campaign performance, understand how visitors discover SingFit and evaluate actions such as subscription-related conversions.</p>
<p class="mb-3">These technologies may collect online identifiers, referral information, website interactions and conversion events.</p>
<p class="mb-3">We use advertising services provided by Google and Meta for these purposes.</p>
<p class="mb-3">We do not currently conduct website visitor retargeting campaigns through Google or Meta. Advertising personalization using our Google Analytics property is disabled. However, these providers may process information in accordance with their own privacy policies and applicable agreements.</p>
<h2 class="mt-6 mb-3 text-base font-bold">Third-Party Technologies</h2>
<p class="mb-3">Third-party services used on or in connection with our websites may include:</p>
<ul class="mb-3 list-disc pl-6">
<li>Wix: Website functionality and hosting.</li>
<li>Google Analytics: Website usage and performance analytics.</li>
<li>Google Tag Manager: Management of tracking technologies.</li>
<li>Google advertising services: Advertising campaign measurement.</li>
<li>Meta: Advertising and conversion measurement.</li>
<li>Microsoft Clarity: Website interaction and usability analytics.</li>
<li>Vimeo: Embedded video content.</li>
<li>Stripe: Payment and subscription functionality.</li>
</ul>
<p class="mb-3">Additional information about these providers&#x27; privacy practices is available through their respective privacy policies.</p>
<h2 class="mt-6 mb-3 text-base font-bold">Managing Cookies and Tracking Technologies</h2>
<p class="mb-3">Most web browsers allow you to manage cookies through their settings.</p>
<p class="mb-3">Depending on your browser, you may be able to:</p>
<ul class="mb-3 list-disc pl-6">
<li>Block certain or all cookies.</li>
<li>Delete previously stored cookies.</li>
<li>Restrict third-party cookies.</li>
<li>Receive notifications when cookies are being set.</li>
</ul>
<p class="mb-3">Restricting essential cookies may affect the availability or functionality of certain website features.</p>
<p class="mb-3">Third-party providers may also offer tools for managing advertising and analytics preferences, including:</p>
<ul class="mb-3 list-disc pl-6">
<li>Google advertising preferences: <a class="break-words underline" href="https://myadcenter.google.com/">https://myadcenter.google.com/</a></li>
<li>Google Analytics opt-out browser add-on: <a class="break-words underline" href="https://tools.google.com/dlpage/gaoptout">https://tools.google.com/dlpage/gaoptout</a></li>
<li>Meta advertising preferences: <a class="break-words underline" href="https://www.facebook.com/adpreferences/">https://www.facebook.com/adpreferences/</a></li>
</ul>
<p class="mb-3">These third-party controls may not prevent all collection or processing of information.</p>
<p class="mb-3">For questions about available privacy choices or to submit a privacy request, contact <a class="break-words underline" href="mailto:privacy@singfit.com">privacy@singfit.com</a>.</p>
<h2 class="mt-6 mb-3 text-base font-bold">Changes to This Policy</h2>
<p class="mb-3">We may update this Cookie Policy to reflect changes in our website functionality, tracking technologies, business practices or applicable legal requirements.</p>
<p class="mb-3">Updated versions will be published on our website with a revised effective date.</p>
<h2 class="mt-6 mb-3 text-base font-bold">Contact Us</h2>
<p class="mb-3">Musical Health Technologies, LLC</p>
<p class="mb-3">SingFit</p>
<p class="mb-3">1010 Wilshire Blvd.</p>
<p class="mb-3">Los Angeles, CA 90017</p>
<p class="mb-3">Email: <a class="break-words underline" href="mailto:privacy@singfit.com">privacy@singfit.com</a></p>
`;
  return (
  <LegalLayout>
    <div className="mx-auto max-w-3xl px-4 py-10 text-center">
      <p className="font-bold text-lg">
        Musical Health Technologies, LLC (“SingFit” or the “Company”)
      </p>
      <p className="font-bold text-xl mt-1">Cookie Policy</p>
      <p className="text-gray-700 mt-1">Last updated: December 10, 2026</p>
    </div>

    <div
      className="prose max-w-none mx-auto px-4 pb-10"
      dangerouslySetInnerHTML={{ __html: htmlString }}
    />
  </LegalLayout>
);

}
