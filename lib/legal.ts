// The words on the legal pages: /terms, /privacy, /cookies and /refunds.
// Keep them true: when the site starts storing something new, or payments change, update these and LEGAL_UPDATED.
// Links are written [like this](/path).
import { AI_LIMITS, questions } from "./aiAllowance";
import { BOOK } from "./book";
import { money } from "./catalog";
import { PRO_PRICE } from "./tiers";

export const LEGAL_UPDATED = "29 December 2026";

/**
 * Who runs Podium and how to reach them. A shop taking real money must show its name, a postal address
 * and an email address, so fill these in before that happens. Empty ones are left out of the pages.
 */
export const OWNER = { name: "", email: "", address: "" };

export type Block = string | { list: string[] } | { head: string[]; rows: string[][] };
export type LegalDoc = { path: string; label: string; title: string; description: string; lede: string; sections: { id: string; title: string; body: Block[] }[] };

const reach = OWNER.email
  ? `Email [${OWNER.email}](mailto:${OWNER.email}).${OWNER.address ? ` Our postal address is ${OWNER.address}.` : ""}`
  : "Podium doesn't have a contact address yet, because it's a student project and takes no real money. One will be added here before it ever does.";
const who = `Podium is a student project${OWNER.name ? `, run by ${OWNER.name}` : ""}. It's a demo shop, not a registered company.`;
const testCard = "Payments run in Stripe's test mode. No real money is taken, and nothing is delivered except the PDF book, which you can download. Use the test card 4242 4242 4242 4242, never a real one.";

export const TERMS: LegalDoc = {
  path: "/terms", label: "Terms", title: "Terms and Conditions",
  description: "The terms for using Podium: practice payments, the Podium Pro subscription, accounts, reviews, the AI features and your rights.",
  lede: "The rules for using Podium and buying from it, in plain English.",
  sections: [
    { id: "about", title: "Who we are", body: [who, reach, "By using the site or paying for something on it, you agree to these terms. If you don't agree, please don't use it."] },
    { id: "practice", title: "Payments are practice only", body: [testCard, "Products, events, stock and sales figures are examples. A practice order doesn't create a contract to send you clothing or give you a place at an event."] },
    { id: "buying", title: "Prices and orders", body: [
      { list: [
        "Prices are in pounds sterling, and the total is shown before you pay.",
        "You pay on a page run by Stripe. We never see or keep your full card number.",
        "Your order is accepted when the payment goes through and you see the thank-you page.",
        `${BOOK.title} is a PDF. The download button appears straight after you pay. It's for your own use, so please don't sell or republish it.`,
      ] },
      "Cancelling and refunds are covered in the [refund policy](/refunds).",
    ] },
    { id: "pro", title: "Podium Pro subscription", body: [
      { list: [
        `Pro costs ${money(PRO_PRICE)} a month and gives you ${questions(AI_LIMITS.chat.proDay)} a day in the chat, instead of ${AI_LIMITS.chat.freeDay} on Free.`,
        "It renews by itself every month, on the date you joined, until you cancel. There's no minimum term.",
        "Cancel any time: open [Account settings](/account) and press Manage or cancel plan. You keep Pro until the end of the month you've paid for, then go back to Free.",
        "If a renewal payment fails, Stripe may try it again. If it still can't be taken, Pro ends.",
        "If the price goes up, the new price won't apply to your subscription unless you've been told first and had the chance to cancel.",
      ] },
    ] },
    { id: "accounts", title: "Your account", body: [
      "You need an account for Pro, favourites and saved kits. Give accurate details, keep your sign-in safe, and don't let anyone else use it. You must be 18 or over to buy something, and 13 or over to have an account.",
      "Your public profile can be seen by anyone unless you make it private in [Account settings](/account).",
    ] },
    { id: "reviews", title: "Reviews and what you post", body: [
      "Reviews are public. They must be your own honest opinion, and must not be abusive, unlawful, advertising, or include someone's private details. We can remove anything that breaks these rules.",
      "What you write stays yours. By posting it, you let Podium show it on the site.",
    ] },
    { id: "ai", title: "The chat and Kit Finder", body: [
      "Both use Google Gemini, an AI service. It can be wrong, so check anything important on the product or event page. It doesn't give medical advice.",
      "Daily limits apply so that everyone gets a turn. Please don't try to get round them, or use the AI for anything harmful or unlawful.",
    ] },
    { id: "training", title: "Training and events", body: [
      "Workout plans are general guidance. If you're new to exercise, injured or have a health condition, speak to a doctor first.",
      "Event booking isn't open. Noting your interest doesn't reserve a place.",
    ] },
    { id: "fair", title: "Fair use of the site", body: [
      "Don't try to break into the site, overload it, copy it in bulk or use it to break the law. We can suspend an account that does.",
      "The Podium name, design and text belong to Podium. Photos come from Unsplash and belong to the photographers credited beside them.",
    ] },
    { id: "liability", title: "If something goes wrong", body: [
      "Podium is a demo, so it may change, stop working or be taken down, and saved data may be cleared.",
      "We're not responsible for losses that neither of us could have expected, or for business losses. Nothing in these terms limits our responsibility where the law doesn't allow it, such as for death or injury caused by negligence, or for fraud. Your legal rights as a consumer aren't affected.",
    ] },
    { id: "law", title: "Changes and the law", body: [
      "We may update these terms. The date at the top shows the latest version, and the version in place when you buy is the one that applies to that order.",
      "The law of England and Wales applies. If you live somewhere else, you keep any consumer protection your own country's law gives you, and you can use your local courts.",
    ] },
  ],
};

export const REFUNDS: LegalDoc = {
  path: "/refunds", label: "Refunds", title: "Refunds, Cancellation and Delivery",
  description: "How cancelling, refunds and delivery work on Podium, for clothing, the PDF book, events and the Podium Pro subscription.",
  lede: "What happens if you change your mind, or something isn't right.",
  sections: [
    { id: "today", title: "Right now: nothing to refund", body: [testCard, "The rest of this page explains the policy that would apply to real orders."] },
    { id: "pro", title: "Podium Pro", body: [
      { list: [
        "Cancel any time in [Account settings](/account), with Manage or cancel plan. You won't be charged again, and you keep Pro until the end of the month you've paid for.",
        "Changed your mind within 14 days of first subscribing? You can have a full refund of that first payment, even if you've used Pro. Pro then ends straight away.",
        "After those 14 days, part-used months aren't refunded unless something was wrong with the service.",
      ] },
    ] },
    { id: "book", title: "The PDF book", body: ["You can download it straight after paying. You can have a full refund within 14 days of buying it, even if you've downloaded it. If the file is faulty, you're entitled to a working copy or, if that isn't possible, your money back."] },
    { id: "clothing", title: "Clothing", body: [
      { list: [
        "You can cancel for any reason from the moment you order until 14 days after it arrives. You then have another 14 days to send it back, unworn.",
        "The refund includes the standard delivery cost, and is made within 14 days of us getting the item back or seeing proof that you've sent it. You pay the return postage unless the item is faulty.",
        "If something is faulty or not as described, you can reject it within 30 days for a full refund. After that, you're entitled to a repair or replacement first.",
      ] },
    ] },
    { id: "events", title: "Events", body: ["Event places are for a set date, so the 14-day right to cancel doesn't apply. You could pass your place to someone else up to 14 days before, at no cost. If we cancel an event, you get a full refund. Booking isn't open yet."] },
    { id: "delivery", title: "Delivery", body: ["No clothing is sent while Podium is a demo, so there are no delivery charges or times. The book and Pro are digital and start straight after you pay."] },
    { id: "how", title: "How to ask", body: [reach, "Refunds go back to the card you paid with. You don't need to give a reason in the first 14 days."] },
  ],
};

export const PRIVACY: LegalDoc = {
  path: "/privacy", label: "Privacy", title: "Privacy Policy",
  description: "What Podium collects about you, why, who it's shared with, how long it's kept, and your data protection rights.",
  lede: "What we keep about you, why, and what you can do about it.",
  sections: [
    { id: "who", title: "Who's responsible", body: [who, reach, "Because it's a demo, please use made-up details in the newsletter form and at checkout."] },
    { id: "what", title: "What we collect and why", body: [
      { head: ["What", "Why", "Legal reason"], rows: [
        ["Account: name, email address, profile picture, and anything you add to your profile", "To sign you in and show your profile", "Our contract with you"],
        ["Favourites and saved kits", "To keep them for you", "Our contract with you"],
        ["Orders: what you bought, the total, the date and, if you're signed in, your account ID", "To complete your order and show your receipt", "Our contract with you"],
        ["Pro: your plan, Stripe's reference numbers and, if you cancel, the end date", "To give you Pro and let you manage it", "Our contract with you"],
        ["Newsletter: first name, last name, email address and date", "To keep the list. No emails are sent", "Your consent"],
        ["Reviews: name, rating, text and fit answer", "To show them publicly on the site", "Our legitimate interest in showing honest reviews"],
        ["Chat messages and Kit Finder answers", "To write the reply or build your kit", "Our contract with you, or our legitimate interest in answering you"],
        ["AI use: a count for your account or, if you're signed out, a scrambled code made from your internet address that changes daily", "To keep the daily limits fair", "Our legitimate interest in preventing misuse"],
        ["Visits: pages viewed, type of device and rough location, without identifying you", "To see what's popular", "Our legitimate interest in improving the site"],
      ] },
      "We don't sell your data, use it for advertising, or make important decisions about you by computer alone. You can browse without giving us any of it, but an account or an order can't work without the details marked as a contract.",
    ] },
    { id: "cards", title: "Card details", body: ["You type these on Stripe's page, not on Podium. We never see or keep your full card number. Stripe also handles the email address you enter there, under [its own privacy policy](https://stripe.com/gb/privacy)."] },
    { id: "ai", title: "The chat and Kit Finder", body: ["What you type is sent to Google Gemini to write the answer, and Google may use it to improve its products. Please don't include personal details, or health details you'd rather keep private. We don't save your chats in our database. A finished kit may be reused for a day or so for anyone who gives the same answers, without your name."] },
    { id: "share", title: "Who we share it with", body: [
      "Only the companies that run parts of the site:",
      { list: [
        "**Clerk**: accounts and sign-in, including Google and GitHub if you choose them",
        "**Supabase**: our database",
        "**Stripe**: payments and subscriptions",
        "**Google Gemini**: the chat and Kit Finder",
        "**Vercel**: hosting, which includes technical logs such as internet addresses",
        "**Umami**: visit counts without cookies",
        "**Unsplash**: photos, which your browser loads from its servers",
      ] },
      "Some of them handle data outside the UK, including in the United States. They set out the safeguards they use for this in their own data protection terms. We may also share information if the law requires it.",
    ] },
    { id: "long", title: "How long we keep it", body: [
      { list: [
        "**Account, favourites and kits**: until they're removed. Deleting your sign-in account doesn't yet delete the copy of your profile in our database, so clear your profile and make it private first.",
        "**Orders, newsletter details and reviews**: until they're removed. As this is a demo, they may be cleared at any time.",
        "**AI counts and reused kits**: usually a few days.",
        "**Chats**: in your browser tab, until you close it.",
      ] },
    ] },
    { id: "rights", title: "Your rights", body: [
      "You can ask to see your data, correct it, delete it, limit how it's used, or have a copy to take elsewhere. You can object to anything based on our legitimate interest, and withdraw your consent to the newsletter at any time.",
      "You can change your name, email address and profile yourself in [Account settings](/account).",
      reach,
      "If you're unhappy with how your data is handled, you can complain to us. You can also complain to the UK's data protection regulator, the [Information Commissioner's Office](https://ico.org.uk/make-a-complaint/), or to the regulator where you live.",
    ] },
    { id: "children", title: "Children", body: ["Podium isn't aimed at children under 13, and they shouldn't create an account."] },
    { id: "changes", title: "Changes", body: ["If what we collect changes, this page changes too. The date at the top shows the latest version."] },
  ],
};

export const COOKIES: LegalDoc = {
  path: "/cookies", label: "Cookies", title: "Cookie Policy",
  description: "The cookies and browser storage Podium uses: only what's needed to sign you in and remember your bag, with no advertising cookies.",
  lede: "Only what the site needs to work. No advertising, and no tracking cookies.",
  sections: [
    { id: "cookies", title: "Cookies", body: [
      "Cookies are small files a site keeps in your browser. Podium's come from Clerk, which runs sign-in:",
      { head: ["Cookie", "What it does"], rows: [
        ["__session", "Shows that you're signed in"],
        ["__client_uat", "Helps check whether your sign-in is still valid"],
        ["Others starting with __clerk, clerk_ or __refresh", "Keep sign-in working and secure"],
      ] },
    ] },
    { id: "storage", title: "Saved in your browser", body: [
      "These aren't cookies, but they work in a similar way. They stay on your device:",
      { head: ["Name", "What it does", "How long"], rows: [
        ["podium-preview-v1", "Remembers your bag and noted events", "Until you clear it"],
        ["podium-last-order", "Stops a paid order emptying a new bag", "Until you clear it"],
        ["podium-chat", "Keeps your chat as you move between pages", "Until you close the tab"],
        ["podium-kit-finder", "Keeps your Kit Finder answers", "Until you close the tab"],
      ] },
      "Clerk may keep a few items of its own here too, for sign-in.",
    ] },
    { id: "banner", title: "Why there's no cookie banner", body: ["A site has to ask before using cookies it doesn't strictly need, such as advertising ones. Podium only uses what's needed for things you ask for, so there's nothing to accept or refuse. Umami counts visits without cookies. If that ever changes, we'll ask you first."] },
    { id: "stripe", title: "On Stripe's pages", body: ["When you pay or manage your plan, you're on Stripe's website, which uses its own cookies to run payments and prevent fraud. See [Stripe's cookie policy](https://stripe.com/gb/legal/cookies-policy)."] },
    { id: "control", title: "How to remove them", body: ["Clear this site's data in your browser settings. You'll be signed out, and your bag and noted events will be emptied. If you block cookies completely, you won't be able to sign in."] },
  ],
};

export const LEGAL_DOCS = [TERMS, PRIVACY, COOKIES, REFUNDS];
