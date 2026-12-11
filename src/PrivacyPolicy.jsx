import LegalLayout from "./LegalLayout";

export default function PrivacyPolicy() {
  const htmlString = `
<h2 class="mt-6 mb-3 text-base font-bold">Introduction</h2>
<p class="mb-3">Your privacy is important to us. Musical Health Technologies, LLC, doing business as SingFit, respects your privacy and is committed to protecting your personal information in accordance with applicable laws and regulations.</p>
<p class="mb-3">This Privacy Policy describes how we collect, use, retain and disclose personal information in connection with our websites, including <a class="break-words underline" href="https://www.singfit.com">www.singfit.com</a> and <a class="break-words underline" href="https://musicismedicine.singfit.com">musicismedicine.singfit.com</a>, and our associated products and services.</p>
<p class="mb-3">Our websites may contain links to third-party websites and services. Those websites and services may have their own privacy policies, which we encourage you to review.</p>
<h2 class="mt-6 mb-3 text-base font-bold">Children Under the Age of 13</h2>
<p class="mb-3">Our websites and services are not directed at children under the age of 13, and we do not knowingly collect personal information directly from children under 13. If we become aware that we have collected such information without appropriate parental consent, we will take steps to delete it.</p>
<h2 class="mt-6 mb-3 text-base font-bold">Information We Collect</h2>
<p class="mb-3">We collect information that you voluntarily provide to us and information that is automatically collected when you interact with our websites and services.</p>
<h3 class="mt-4 mb-2 text-base font-semibold">Information You Provide</h3>
<p class="mb-3">Depending on how you interact with SingFit, we may collect:</p>
<ul class="mb-3 list-disc pl-6">
<li>Name and contact information.</li>
<li>Email address and telephone number.</li>
<li>Billing or mailing address.</li>
<li>Account registration and subscription information.</li>
<li>Communications with our customer support team.</li>
<li>Information submitted through contact forms, mailing list registrations and other voluntary interactions.</li>
</ul>
<h3 class="mt-4 mb-2 text-base font-semibold">Subscription and Payment Information</h3>
<p class="mb-3">When you purchase a subscription or register for a free trial, we collect information necessary to establish and administer your account, provide access to our services and manage your subscription.</p>
<p class="mb-3">Payments are processed through third-party payment providers, including Stripe. Payment information submitted through Stripe is processed in accordance with Stripe&#x27;s applicable privacy and security practices.</p>
<p class="mb-3">We may receive transaction information, subscription status, billing details and other information necessary to administer your subscription and provide customer support.</p>
<h3 class="mt-4 mb-2 text-base font-semibold">Automatically Collected Information</h3>
<p class="mb-3">When you visit our websites or interact with our online services, we and our service providers may automatically collect information such as:</p>
<ul class="mb-3 list-disc pl-6">
<li>Internet Protocol (IP) address.</li>
<li>Browser type and version.</li>
<li>Device type and operating system.</li>
<li>Online and device identifiers.</li>
<li>Pages visited and referring websites.</li>
<li>Dates, times and duration of visits.</li>
<li>Website interactions and navigation activity.</li>
<li>Advertising campaign and referral information.</li>
<li>Technical errors and performance information.</li>
</ul>
<p class="mb-3">This information helps us operate our websites, understand visitor behavior, improve our services and measure the effectiveness of our marketing activities.</p>
<h3 class="mt-4 mb-2 text-base font-semibold">Interactive Demonstrations</h3>
<p class="mb-3">Our websites may offer interactive demonstrations that allow visitors to explore selected SingFit features without creating an account.</p>
<p class="mb-3">We may collect general interaction and engagement information, such as whether a demonstration was accessed or completed, to help us understand how visitors use these experiences.</p>
<p class="mb-3">Our public website registration and marketing forms do not request medical diagnoses, medical histories or information about an individual&#x27;s health condition.</p>
<h2 class="mt-6 mb-3 text-base font-bold">How We Use Information</h2>
<p class="mb-3">We may collect, retain, use and disclose personal information for the following purposes:</p>
<ul class="mb-3 list-disc pl-6">
<li>Providing and maintaining our products and services.</li>
<li>Creating and administering customer accounts and subscriptions.</li>
<li>Processing transactions and managing billing.</li>
<li>Responding to inquiries and providing customer support.</li>
<li>Delivering account-related, subscription and service communications.</li>
<li>Sending marketing communications to individuals who subscribe to our mailing lists or otherwise authorize such communications.</li>
<li>Understanding how visitors use our websites and interactive experiences.</li>
<li>Improving website functionality, accessibility and user experience.</li>
<li>Measuring advertising campaign performance and optimizing marketing activities.</li>
<li>Maintaining internal business and administrative records.</li>
<li>Protecting the security and integrity of our websites and services.</li>
<li>Preventing fraud and unauthorized activity.</li>
<li>Complying with legal obligations and resolving disputes.</li>
<li>Other purposes disclosed at the time of collection or authorized by you.</li>
</ul>
<h2 class="mt-6 mb-3 text-base font-bold">Cookies and Similar Technologies</h2>
<p class="mb-3">We use cookies, tracking pixels, browser storage and similar technologies to operate our websites, understand website usage and measure marketing performance.</p>
<p class="mb-3">These technologies may be provided by SingFit or third-party service providers.</p>
<p class="mb-3">For additional information about the technologies we use and available privacy choices, please review our Cookie Policy at <a class="break-words underline" href="/cookies">https://musicismedicine.singfit.com/cookies</a>.</p>
<h2 class="mt-6 mb-3 text-base font-bold">Marketing and Advertising</h2>
<p class="mb-3">We use third-party analytics and advertising technologies to understand how visitors discover our websites, interact with our content and respond to our marketing campaigns.</p>
<p class="mb-3">These technologies may collect online identifiers, device information, website interactions, referral information and conversion events.</p>
<p class="mb-3">We currently use advertising technologies for campaign measurement and optimization. We do not currently conduct website visitor retargeting campaigns through Google or Meta. Advertising personalization using our Google Analytics property is disabled.</p>
<p class="mb-3">Individuals who subscribe to our mailing lists may receive marketing communications from SingFit. You may unsubscribe at any time using the unsubscribe link included in our marketing emails or by contacting us.</p>
<p class="mb-3">Unsubscribing from marketing communications does not prevent us from sending necessary account, subscription, billing, security or service-related communications.</p>
<h2 class="mt-6 mb-3 text-base font-bold">Disclosure of Personal Information</h2>
<p class="mb-3">We may disclose personal information to third parties where reasonably necessary to operate our business, provide our services or comply with applicable legal obligations.</p>
<p class="mb-3">These third parties may include:</p>
<ul class="mb-3 list-disc pl-6">
<li>Website hosting and technology providers.</li>
<li>Analytics and advertising service providers.</li>
<li>Payment and subscription processing providers.</li>
<li>Email communication and marketing platforms.</li>
<li>Customer support and business administration providers.</li>
<li>Workflow automation and integration providers.</li>
<li>Employees, contractors and professional advisors.</li>
<li>Business partners where necessary to provide requested services.</li>
<li>Government authorities, regulators and law enforcement agencies where required by law.</li>
</ul>
<p class="mb-3">We may also disclose information in connection with a merger, acquisition, restructuring or other transfer of business assets, subject to applicable privacy requirements.</p>
<h3 class="mt-4 mb-2 text-base font-semibold">Third-Party Service Providers</h3>
<p class="mb-3">Third-party services used in connection with our websites and related business operations include:</p>
<ul class="mb-3 list-disc pl-6">
<li>Wix: Website hosting, functionality and forms.</li>
<li>Vercel: Website hosting and delivery.</li>
<li>Google Analytics: Website analytics and performance measurement.</li>
<li>Google Tag Manager: Management of website tracking technologies.</li>
<li>Google advertising services: Advertising and campaign measurement.</li>
<li>Meta: Advertising and conversion measurement.</li>
<li>Microsoft Clarity: Website interaction and usability analytics.</li>
<li>Stripe: Payment processing and subscription management.</li>
<li>Emma: Email communications and marketing.</li>
<li>Make: Business process automation and system integrations.</li>
<li>Vimeo: Video hosting and playback.</li>
</ul>
<p class="mb-3">These providers may process information in accordance with their applicable privacy policies and agreements with SingFit.</p>
<p class="mb-3">We do not sell personal information in exchange for monetary compensation. Certain disclosures associated with advertising technologies may nevertheless be classified as selling or sharing personal information under applicable privacy laws.</p>
<h2 class="mt-6 mb-3 text-base font-bold">Your Privacy Rights and Choices</h2>
<p class="mb-3">Depending on your location and applicable law, you may have rights concerning the personal information we maintain about you, including the ability to:</p>
<ul class="mb-3 list-disc pl-6">
<li>Request access to your personal information.</li>
<li>Request correction of inaccurate or incomplete information.</li>
<li>Request deletion of your personal information.</li>
<li>Request a copy of your information in a reasonably accessible format.</li>
<li>Object to or request restrictions on certain processing activities.</li>
<li>Withdraw consent where processing is based on consent.</li>
<li>Opt out of certain advertising-related disclosures where applicable.</li>
<li>Submit a complaint concerning our privacy practices.</li>
</ul>
<p class="mb-3">You may submit a privacy request by contacting <a class="break-words underline" href="mailto:privacy@singfit.com">privacy@singfit.com</a>.</p>
<p class="mb-3">We may request additional information reasonably necessary to verify your identity before processing certain requests.</p>
<p class="mb-3">We will not unlawfully discriminate against you for exercising applicable privacy rights.</p>
<h3 class="mt-4 mb-2 text-base font-semibold">Account and Personal Information Deletion</h3>
<p class="mb-3">When you request deletion of your account or personal information, we will take reasonable steps to process verified deletion requests within seven days.</p>
<p class="mb-3">Certain information may be retained as necessary to comply with legal, tax, accounting, security or contractual obligations.</p>
<p class="mb-3">Cancellation of a subscription does not automatically delete your account or personal information.</p>
<h3 class="mt-4 mb-2 text-base font-semibold">Marketing Communications</h3>
<p class="mb-3">You may unsubscribe from marketing communications using the unsubscribe link provided in our emails or by contacting us directly.</p>
<h3 class="mt-4 mb-2 text-base font-semibold">Cookies and Browser Controls</h3>
<p class="mb-3">Most web browsers provide settings that allow you to manage, restrict or delete cookies. Restricting certain cookies may affect the functionality of our websites.</p>
<p class="mb-3">Additional information about available tracking controls is provided in our <a class="break-words underline" href="/cookies">Cookie Policy</a>.</p>
<h3 class="mt-4 mb-2 text-base font-semibold">Do Not Track</h3>
<p class="mb-3">Some browsers provide a Do Not Track feature. Our websites do not currently respond to traditional Do Not Track signals.</p>
<p class="mb-3">Other legally recognized privacy preference signals are distinct from traditional Do Not Track signals and are subject to applicable legal requirements.</p>
<h2 class="mt-6 mb-3 text-base font-bold">California Residents</h2>
<p class="mb-3">California residents may have additional privacy rights under applicable California law.</p>
<p class="mb-3">Under California Civil Code Section 1798.83, qualifying California residents may request information concerning certain disclosures of personal information to third parties for their direct marketing purposes.</p>
<p class="mb-3">California residents may also contact us to request access to, correction of or deletion of their personal information.</p>
<p class="mb-3">Requests may be submitted to <a class="break-words underline" href="mailto:privacy@singfit.com">privacy@singfit.com</a>.</p>
<h2 class="mt-6 mb-3 text-base font-bold">International Visitors</h2>
<p class="mb-3">Our public websites and commercial offerings are currently directed primarily toward customers in the United States.</p>
<p class="mb-3">Personal information collected through our websites and services may be processed in the United States or other locations where our service providers operate.</p>
<p class="mb-3">Where applicable international privacy laws impose additional requirements, we will handle personal information in accordance with those requirements.</p>
<h2 class="mt-6 mb-3 text-base font-bold">Security of Personal Information</h2>
<p class="mb-3">We use commercially reasonable administrative, technical and organizational measures designed to protect personal information against unauthorized access, disclosure, alteration, loss or misuse.</p>
<p class="mb-3">However, no method of electronic transmission or storage is completely secure, and we cannot guarantee absolute security.</p>
<p class="mb-3">We will comply with applicable legal requirements concerning data breaches and security incidents.</p>
<h2 class="mt-6 mb-3 text-base font-bold">Data Retention</h2>
<p class="mb-3">We retain personal information for as long as reasonably necessary to provide our services, fulfill the purposes described in this Privacy Policy and meet applicable legal and business obligations.</p>
<p class="mb-3">Retention periods may vary depending on the type of information, the nature of our relationship with you and applicable legal, accounting, security or contractual requirements.</p>
<p class="mb-3">When information is no longer reasonably necessary, we take appropriate steps to delete or de-identify it.</p>
<h2 class="mt-6 mb-3 text-base font-bold">Changes to This Policy</h2>
<p class="mb-3">We may update this Privacy Policy to reflect changes in our business practices, technology, services or applicable legal requirements.</p>
<p class="mb-3">Updated versions will be published on our website with a revised effective date.</p>
<p class="mb-3">Where required by law, we will provide additional notice or obtain consent for material changes to our privacy practices.</p>
<h2 class="mt-6 mb-3 text-base font-bold">Contact Us</h2>
<p class="mb-3">For questions, concerns or requests regarding your personal information or our privacy practices, please contact:</p>
<p class="mb-3">Musical Health Technologies, LLC</p>
<p class="mb-3">SingFit</p>
<p class="mb-3">1010 Wilshire Blvd.</p>
<p class="mb-3">Los Angeles, CA 90017</p>
<p class="mb-3">Email: <a class="break-words underline" href="mailto:privacy@singfit.com">privacy@singfit.com</a></p>
`;
  return (
    <LegalLayout>
      {/* Custom top header */}
      <div className="mx-auto max-w-3xl px-4 py-10 text-center">
        <p className="font-bold text-lg">
          Musical Health Technologies, LLC (“SingFit” or the “Company”)
        </p>
        <p className="font-bold text-xl mt-1">Privacy Policy</p>
        <p className="text-gray-700 mt-1">Last updated: December 10, 2026</p>
      </div>

      <div
        className="prose max-w-none mx-auto px-4 pb-10"
        dangerouslySetInnerHTML={{ __html: htmlString }}
      />
    </LegalLayout>
  );
}
