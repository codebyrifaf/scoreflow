/**
 * The built-in FIRST DRAFTS of the two legal pages (/terms, /privacy).
 *
 * These are only the starting point. The operator edits the live wording from the
 * console (/operator/legal); the moment a page is saved there, the database copy is
 * used and these drafts are no longer shown. They remain as the "reset to the
 * original draft" option.
 *
 * Written for how ScoreFlow actually works (checked against the code, Dec 2026):
 *   • guest data: score, chosen reasons, comment, table, order number, optional
 *     name + phone, the review platform tapped, a HASHED IP for spam control;
 *   • till data: order number, item names, time — never card or payment details;
 *     Square access is read-only (orders, business profile, items);
 *   • AI (Google Gemini) sees menu photos and dish names only — never guest data;
 *   • closing an account permanently deletes everything, billing records included;
 *   • data is processed outside the UK (hosting in the US, database in Singapore).
 *
 * ⚠️ NOT LEGAL ADVICE. These drafts should be reviewed by a solicitor before the
 * business relies on them.
 *
 * Format: Markdown. `## ` headings are the numbered sections (they build the table
 * of contents), `### ` are sub-headings. Company details are NOT written into the
 * text — they live in their own fields and appear in the contact block.
 */

export const LEGAL_SLUGS = ["terms", "privacy"] as const;
export type LegalSlug = (typeof LEGAL_SLUGS)[number];

export function isLegalSlug(value: unknown): value is LegalSlug {
  return typeof value === "string" && (LEGAL_SLUGS as readonly string[]).includes(value);
}

/** Page titles — fixed, so links and the footer always match. */
export const LEGAL_TITLES: Record<LegalSlug, string> = {
  terms: "Terms & Conditions",
  privacy: "Privacy Policy",
};

/** The "Last updated" date shown for a draft that has never been saved. */
export const DRAFT_EFFECTIVE_AT = new Date("2026-12-25T00:00:00Z");

const TERMS = `## 1. About these terms

These terms set out the rules for using ScoreFlow, the guest feedback service for restaurants, cafés and other hospitality businesses. "ScoreFlow", "we", "us" and "our" mean the business that provides the service, whose details are shown in the contact section at the end of this page.

By creating an account or using ScoreFlow, you agree to these terms. If you are accepting them on behalf of a business, you confirm that you have the authority to do so.

## 2. Definitions

- **Service** means the ScoreFlow website, dashboards, guest feedback pages, alerts, integrations and any related features.
- **Customer** or **you** means the business that holds a ScoreFlow account.
- **Account owner** means the person who created the account and manages it.
- **Manager** means a person the account owner invites to look after a location.
- **Guest** means a person who leaves feedback through a ScoreFlow feedback page.
- **Guest data** means the information guests submit, such as their score, comments and optional contact details.
- **Trial** means the free introductory period described in section 5.

## 3. The service

ScoreFlow lets your guests rate their visit by scanning a QR code or tapping an NFC chip, shows you the results on a private dashboard, and alerts you when a guest is unhappy. It can invite every guest to leave a review on platforms such as Google, Tripadvisor, Yelp and Zomato, and it can connect to your till (including Square) so feedback is linked to what the guest ordered.

Some features use artificial intelligence, for example reading a photo of your menu or suggesting feedback options for each dish. See section 11.

## 4. Your account

- You must give accurate information when you sign up and keep it up to date.
- Keep your password secure and do not share it. You are responsible for everything that happens under your account, including the actions of managers you invite.
- Tell us straight away if you think someone has accessed your account without permission.
- You may only invite managers who work for your business, and you should remove their access when they leave.

## 5. Free trial

New accounts start with a free trial, the length of which is shown on our website at the time you sign up. When the trial ends, your dashboard is paused until you subscribe. Your guest feedback pages keep working during that time, so your table cards never stop.

## 6. Fees and payment

- Our prices are shown on our website and exclude VAT, which is added where it applies.
- Subscriptions are charged monthly, per location. How and when you pay is confirmed with you when you subscribe.
- We may change our prices. We will give you at least 30 days' notice before a change affects you, so you can decide whether to continue.
- If a payment is not made, we may pause your dashboard until it is.

## 7. Cancellation

You can cancel at any time. Your access continues until the end of the period you have already paid for. Unless the law says otherwise, we do not give refunds for part of a month.

You can also close your account entirely from your settings. Closing an account permanently deletes the account, every location and all of its guest feedback, and this cannot be undone.

## 8. Acceptable use

When you use ScoreFlow, you must:

- use it lawfully and in line with these terms;
- not post, buy or encourage fake reviews, and not offer guests rewards in return for positive reviews;
- not try to stop unhappy guests from reviewing you, or invite only happy guests to review you ("review gating"), which breaches the rules of the review platforms and UK consumer law;
- use guests' contact details only to respond to the feedback they gave you, and not for marketing unless they have separately agreed to it;
- not upload content that is unlawful, offensive or that you do not have the right to use;
- not try to break, overload, copy or reverse engineer the service, or access data that is not yours.

## 9. Guest data and data protection

You decide why and how guest data is collected and used, so for guest data **you are the controller** and **we are your processor**. You are responsible for having a lawful reason to collect it and for telling your guests how it is used. Our guest feedback pages link to our Privacy Policy to help with this, but the responsibility stays with you.

When we process guest data for you, we will:

- only use it to provide the service, on your instructions;
- make sure our staff and service providers keep it confidential;
- keep it secure using appropriate technical and organisational measures;
- only use service providers who give the same protection, and keep a list of them in our Privacy Policy;
- help you respond to guests who exercise their data protection rights;
- tell you without undue delay if we become aware of a security breach affecting it;
- delete it when your account is closed.

Our Privacy Policy explains how we handle personal data in more detail.

## 10. Third-party services

ScoreFlow links to and works with services we do not control, such as review platforms, Square and other till providers. Your use of those services is covered by their own terms. We are not responsible for their availability, for changes they make, or for what they choose to publish. Review platforms decide for themselves whether and how reviews appear.

## 11. AI-assisted features

Some features use artificial intelligence to suggest content, such as reading dishes from a photo of your menu or wording the feedback options guests see. These suggestions can contain mistakes. Please check them before you save them; you remain responsible for what is shown to your guests.

## 12. Intellectual property

We own the ScoreFlow software, design and brand. You keep ownership of the content you add, such as your logo, menu and settings. You give us permission to use that content only as needed to provide the service to you.

## 13. Availability and changes to the service

We work hard to keep ScoreFlow available, but we cannot promise it will always be uninterrupted or error-free. We may need to carry out maintenance, and we may improve, change or remove features over time. If a change significantly reduces what you are paying for, we will let you know in advance.

## 14. Our liability

Nothing in these terms limits our liability for death or personal injury caused by our negligence, for fraud, or for anything else that cannot be limited by law.

Otherwise, we are not liable for indirect or consequential losses, or for loss of profits, revenue, business or reputation, including the content of any review a guest chooses to publish. Our total liability to you in any 12-month period is limited to the fees you paid us in that period.

## 15. Suspension and termination by us

We may suspend or close your account if you seriously or repeatedly break these terms, if payments are not made, or if we are required to by law. Where it is reasonable, we will warn you first and give you a chance to put things right.

## 16. Changes to these terms

We may update these terms from time to time. The date at the top of this page shows when they last changed. If a change is significant, we will tell account owners by email before it takes effect. If you continue to use ScoreFlow after a change takes effect, you accept the updated terms.

## 17. Governing law

These terms are governed by the laws of England and Wales, and the courts of England and Wales will deal with any dispute.

## 18. Contact

If you have any questions about these terms, please contact us using the details below.
`;

const PRIVACY = `## 1. About this policy

This policy explains how ScoreFlow collects and uses personal information. "ScoreFlow", "we", "us" and "our" mean the business that provides the service, whose details are shown in the contact section at the end of this page.

It covers three groups of people:

- **Our customers**: the restaurants and other businesses that use ScoreFlow, and the owners and managers who sign in to it.
- **Guests**: people who leave feedback through a ScoreFlow feedback page at a business they have visited.
- **Website visitors**: anyone who visits our website.

For our customers' account information, we are the **controller**. For the feedback guests leave, the business they visited is the controller and we act as its **processor**, handling that information on the business's behalf. If you are a guest with a question about your feedback, you can contact the business directly, or contact us and we will pass your request on.

## 2. Information we collect

### Our customers

- business and location names, and the review links you add;
- the names and email addresses of the owner and any managers;
- your password, which we store only in a scrambled form that cannot be reversed;
- your settings, notification preferences, logo and menu;
- your subscription and payment records.

### Guests

When you leave feedback, we collect:

- your score, the reasons you tap and any comment you write;
- your table and order number, if provided;
- your name and phone number, **only if you choose** to leave them so the business can contact you;
- which review site you tap through to, if any;
- the date and time.

You do not need to create an account. To stop spam, we keep a one-way scrambled ("hashed") version of your device's internet address rather than the address itself.

### Till and Square information

If a business connects its till, we receive basic order details: the order number, the names of the items ordered and the time. If it connects Square, we can also read its business profile, locations and menu items. Our access to Square is read-only, and we never receive card numbers or payment details.

### Website visitors

We measure how our website is used with privacy-friendly analytics that do not use cookies and do not build a profile of you. If you contact us, we keep the details you send.

## 3. How we use information, and our lawful bases

| What we use it for | Our lawful basis |
| --- | --- |
| Providing the service to our customers | Contract |
| Sending alerts, daily summaries and account emails | Contract |
| Showing guest feedback to the business that was visited | On the business's instructions (as its processor) |
| Keeping the service secure and preventing spam and misuse | Legitimate interests |
| Improving and fixing the service | Legitimate interests |
| Managing subscriptions and payments | Contract |
| Replying to enquiries | Legitimate interests |
| Meeting legal obligations | Legal obligation |

We do not sell personal information, and we do not use it for advertising.

## 4. AI-assisted features

Some features use artificial intelligence, currently Google's Gemini service. When a business owner sets up their menu, we may send a photo of the menu and the names of their dishes to this service, to read the menu and suggest feedback options for each dish. We do not send guests' feedback or guests' personal details to it.

## 5. Cookies and similar technologies

We use only what the service needs to work:

- a secure sign-in cookie that keeps owners and managers signed in;
- a short-lived security cookie when a business connects its Square account;
- a small note saved in your browser so the opening animation is not replayed on every page.

We do not use advertising or tracking cookies, and our website analytics work without cookies.

## 6. Who we share information with

We share information only where it is needed to provide the service:

- **The business you visited**: guest feedback is shown to that business's owner and managers.
- **Our service providers**, who process information on our behalf:
  - Vercel, for website hosting and privacy-friendly analytics;
  - Neon, for our database;
  - Google, for sending email and for the AI-assisted features described above;
  - Square, if a business chooses to connect its Square account;
  - payment providers, where they are used to take subscription payments.
- **Others where the law requires it**, for example to respond to a valid legal request, or as part of a sale or reorganisation of our business.

## 7. International transfers

Some of our service providers store or process information outside the UK. Our website runs on servers in the United States and our database is hosted in Singapore. Where information is transferred outside the UK, we rely on the protections UK law provides, such as adequacy regulations or the UK International Data Transfer Agreement and Addendum.

## 8. How long we keep information

- **Customer accounts**: for as long as the account is open. When an account is closed, we permanently delete the account, its locations, its guest feedback, menu and till information, and its payment records.
- **Guest feedback**: for as long as the business's account is open, unless the business deletes it sooner.
- **Sign-in and security records**: only for as long as needed to keep accounts secure.

## 9. How we keep information safe

Information is encrypted while it travels over the internet. Passwords are stored only in a scrambled form, and connections to till systems such as Square are protected with encryption. Each business can see only its own information, and managers see only the locations they look after. Our own staff can see whether an account is active and how much it is used, but cannot read guests' feedback.

## 10. Your rights

Under UK data protection law, you have the right to:

- ask for a copy of your personal information;
- ask us to correct information that is wrong;
- ask us to delete your information;
- ask us to limit how we use it, or object to how we use it;
- ask for your information in a format you can take elsewhere.

To use these rights, contact us using the details below. We will reply within one month. If you are a guest, you can also contact the business you visited, as it controls your feedback.

## 11. Children

ScoreFlow is a service for businesses and is not aimed at children. Guests do not need to give any personal details to leave feedback. The optional name and phone number fields should only be filled in by adults, or with a parent's or guardian's permission.

## 12. Changes to this policy

We may update this policy from time to time. The date at the top of this page shows when it last changed. If a change is significant, we will tell our customers by email.

## 13. Contact and complaints

If you have a question about this policy or about your personal information, please contact us using the details below.

If you are unhappy with how we have handled your information, you have the right to complain to the Information Commissioner's Office (ICO), the UK's data protection regulator, at [ico.org.uk](https://ico.org.uk) or on 0303 123 1113. We would appreciate the chance to put things right first, so please contact us before going to the ICO.
`;

export const LEGAL_DEFAULTS: Record<LegalSlug, string> = {
  terms: TERMS,
  privacy: PRIVACY,
};
