import { AI_LIMITS, questions } from "./aiAllowance";
import { BOOK } from "./book";
import { PRO_PRICE } from "./tiers";

// Help centre content: one topic for every part of the site.
// Keep answers honest about what's live (checkout is Stripe test mode; no bookings yet; accounts run on Clerk).

export type HelpItem = { q: string; a: string; links?: [string, string][] };
export type HelpTopic = { id: string; title: string; intro: string; items: HelpItem[] };

export const HELP: HelpTopic[] = [
  {
    id: "start", title: "Getting started", intro: "What Podium is and how to find your way around.",
    items: [
      { q: "What is Podium?", a: "Podium makes considered sportswear and runs small-field sports events: races, swims, rides, tennis and charity football. The site lets you browse the collection, find events, follow free workout plans and read honest reviews." },
      { q: "How do I find my way around?", a: "The header has links to the Collection, Events, Insights and Pricing. The Guides menu holds the workout plans and guides for the next six events. On a phone, the same links are in the menu button at the top right. The header stays at the top as you scroll.", links: [["Home", "/"]] },
      { q: "What works today, and what's coming?", a: "You can browse, search, read and post reviews, download data, and follow the plans. You can also try the newsletter sign-up, which saves your details but sends no emails. You can create an account and sign in with Google, GitHub or email. You can also try the checkout with a practice payment: no real money is taken and nothing is sent. Event booking and volunteering aren't open yet, and the site says so where you can try them." },
      { q: "How do I contact Podium?", a: "There's no support inbox, because Podium is a demo: orders are practice only and bookings aren't open." },
    ],
  },
  {
    id: "shop", title: "Shopping the collection", intro: "Browsing, sizes, the bag and delivery.",
    items: [
      { q: "How do I find the right piece?", a: "On the Collection page, filter by sport (Run, Train, Court, Swim, Cycle, Layers), search by name or colour, and sort by price or rating. Your choices are kept in the address, so you can share a filtered view.", links: [["Browse the collection", "/products"]] },
      { q: "How do I choose a size?", a: "Press Find your size on any piece's page and enter your measurements in centimetres: it suggests a size from that piece's chart and can select it for you. The Size guide below has the full chart, and reviews show whether people found it small, true to size or large." },
      { q: "What should I wear for my sport?", a: "The style guides suggest a full outfit for races, matches, swims, rides, the gym and different weather, with what to change if the forecast does. There are side-by-side comparisons too, for when you can't choose between two pieces.", links: [["Style guides", "/style-guides"], ["Compare products", "/compare"], ["Kit Finder", "/kit-finder"]] },
      { q: "What is it made of, and how do I wash it?", a: "Open Materials and care on the piece's page for the fabric and washing instructions." },
      { q: "What happens when I add something to my bag?", a: "It's saved in your browser on this device, so it's still there when you come back. Open the bag from the header to see the total or remove items." },
      { q: "Can I check out?", a: "Yes, as practice. Press Buy now on a piece's page, or open your bag and press Checkout, to go to a secure payment page run by Stripe, in test mode. Use the test card 4242 4242 4242 4242 with any future date and any CVC, and never a real card. No real money is taken and nothing is sent." },
      { q: "What is the Podium book?", a: `${BOOK.title} is a ${BOOK.pages}-page PDF about our first ten pieces and six 2027 events. Newer ones aren't in it yet. It costs £${BOOK.price} as a practice payment, and you don't need an account. The download button appears straight after you pay. We don't send it by email, so save the file or bookmark that page.`, links: [["See the book", "/book"]] },
      { q: "What about delivery and returns?", a: "Podium is a demo shop, so no clothing is delivered and there's nothing to return. The PDF book is a download. The refund policy explains how cancelling and returns would work for real orders.", links: [["Refund policy", "/refunds"], ["Terms", "/terms"]] },
    ],
  },
  {
    id: "events", title: "Events", intro: "Finding an event, entering and getting ready for the day.",
    items: [
      { q: "How do I find an event?", a: "The Events page lists everything coming up, soonest first. Filter by sport or city, or download the list as a spreadsheet.", links: [["See all events", "/events"]] },
      { q: "How do I enter?", a: "Choose how many places you'd like on the event's page and press Enter. Booking isn't open yet, so this notes your interest on this device only. No place is reserved and nothing is charged." },
      { q: "Can I add an event to my calendar?", a: "Yes. Press Add to calendar on any event page to download a calendar file with the right UK times and a reminder the day before. It works with Apple, Google and Outlook calendars." },
      { q: "How do I get ready for the day?", a: "Each event page has a Plan your day section with how to get there, a training outline with a countdown, and answers to common questions. You can also jump to it from the Guides menu." },
      { q: "What should I wear?", a: "Every event page suggests a few pieces under What we'd wear, chosen for that sport and the conditions." },
      { q: "Can I volunteer?", a: "Yes, we'd love that. Roles include course marshal, water station, registration, finish line and water safety. Volunteers get a tee, food on the day and a free entry after two events. Sign-up isn't open yet, so the form doesn't save anything for now.", links: [["Volunteer", "/volunteer"]] },
      { q: "Can I transfer my place, or get a refund?", a: "Places can be transferred to someone else up to 14 days before, at no cost. If we cancel an event, you get a full refund." },
    ],
  },
  {
    id: "training", title: "Workout plans", intro: "Free plans for running, swimming and hiking.",
    items: [
      { q: "Which plan should I pick?", a: "Choose your sport, then your level. Beginner plans assume little or no experience, intermediate plans build on regular training, and advanced plans are for longer goals like a 30 km trail race or a multi-day trek.", links: [["Workout plans", "/training"]] },
      { q: "What does each plan include?", a: "Its goal, length, sessions and time per week, how it builds phase by phase, and a typical week from Monday to Sunday. Some plans link to an event they prepare you for, and to kit that suits them." },
      { q: "Can I change the plan?", a: "Yes. Move sessions to fit your week and take an extra rest day whenever you need one. Consistency matters more than any single session." },
      { q: "Is this medical advice?", a: "No. The plans are general guidance. If you're new to exercise, coming back from injury or have a health condition, check with a doctor first." },
    ],
  },
  {
    id: "locations", title: "Locations", intro: "Where events take place.",
    items: [
      { q: "Where do Podium events happen?", a: "In Brighton, Keswick, London, Bristol, Bath and Manchester. The Locations page has a map, the events in each place and how to get there.", links: [["See locations", "/locations"]] },
      { q: "Is there a Podium shop I can visit?", a: "Not yet. Podium is online only for now." },
    ],
  },
  {
    id: "reviews", title: "Reviews", intro: "Reading and writing reviews.",
    items: [
      { q: "How do I write a review?", a: "Scroll to Reviews on any product or event page. Pick a star rating, add your name and a few lines, and press Post review. Your review appears straight away." },
      { q: "What is the fit question?", a: "On product reviews you can say whether a piece runs small, true to size or large. It's optional, and the answers are summed up above the reviews to help others choose a size." },
      { q: "What makes a helpful review?", a: "Say how you used it and for how long. For clothing, mention fit and how it washed. For events, mention the course, the organisation and the finish." },
      { q: "Can I edit or delete my review?", a: "Not yet. Reviews aren't linked to accounts yet, so there's no way to prove a review is yours." },
      { q: "Why couldn't I post my review?", a: "Check the highlighted fields: you need a rating, your name and at least 12 characters of text. If the site shows an error after that, try again later." },
    ],
  },
  {
    id: "insights", title: "Insights and downloads", intro: "The numbers behind the collection and events.",
    items: [
      { q: "What's on the Insights page?", a: "Revenue and pieces sold by month, pieces sold by category, how full each event is, and ratings. Every figure is worked out from the same catalogue and reviews you see on the site.", links: [["Open Insights", "/insights"]] },
      { q: "Can I download the data?", a: "Yes. Use Export to CSV on the Collection and Events pages, or the CSV buttons on the Insights page. The files open in Excel, Numbers or Google Sheets." },
      { q: "Are the sales figures real?", a: "No. The sales figures are sample data used to show how the dashboard works. Ratings and reviews come from the reviews on the site." },
    ],
  },
  {
    id: "search", title: "Search", intro: "Finding anything on the site.",
    items: [
      { q: "How does search work?", a: "Use the magnifying glass in the header. Search looks through pieces and events by name, sport, colour, city and description. Try words like trail, swim or Bath.", links: [["Search", "/search"]] },
    ],
  },
  {
    id: "account", title: "Your account", intro: "Signing in and what's saved on your device.",
    items: [
      { q: "Can I create an account?", a: "Yes: create one with Google, GitHub or your email address. Accounts are run by Clerk, our sign-in provider, which keeps your name, email address and profile picture. Your bag and noted entries still stay on your device for now.", links: [["Create an account", "/sign-up"], ["Sign in", "/sign-in"]] },
      { q: "What's the difference between Free and Pro?", a: `Free gives you ${questions(AI_LIMITS.chat.freeDay)} a day to the chat assistant. Pro gives you ${AI_LIMITS.chat.proDay} a day, for £${PRO_PRICE} a month. Everything else on Podium is the same on both. To upgrade, sign in and press Upgrade to Pro on the pricing page. It's a practice subscription: use the test card 4242 4242 4242 4242, never a real one. Your plan and the questions you have left today are at the top of Account settings.`, links: [["See pricing", "/pricing"], ["Account settings", "/account"]] },
      { q: "How do I cancel Pro?", a: "Open Account settings and press Manage or cancel plan next to Your plan. You can cancel there, change your card or see invoices on a page run by Stripe. You keep Pro until the end of the month you've paid for, then go back to Free.", links: [["Account settings", "/account"]] },
      { q: "How do I change my name or email, or sign out?", a: "Once you're signed in, click your profile picture in the top-right corner (or open the menu on a phone). Choose Account settings to change your first name, last name or email address, or Sign out to leave.", links: [["Account settings", "/account"]] },
      { q: "I forgot my password.", a: "If you signed up with Google or GitHub, there's no Podium password: use that account's own recovery. If you signed up with your email, choose Forgot password on the sign-in page." },
      { q: "What's saved on this device?", a: "Your bag and the event entries you've noted are kept in your browser's local storage, only on this device. Your bag is only sent to us, and on to Stripe, when you press Checkout. Buy now sends only that piece." },
      { q: "How do I clear what's saved?", a: "Remove items from your bag, or clear this site's data in your browser settings. That removes both your bag and your noted entries." },
    ],
  },
  {
    id: "newsletter", title: "Newsletter", intro: "Race-day notes by email.",
    items: [
      { q: "How do I sign up?", a: "Use the Race-day notes form at the bottom of every page: add a first name, last name and email address, then press Subscribe. Podium is a demo site, so please use made-up details rather than your real ones." },
      { q: "Will I get emails?", a: "No. Sign-ups are saved so the form can be tried out, but no emails are sent, and the list may be cleared at any time." },
    ],
  },
  {
    id: "accessibility", title: "Accessibility", intro: "Using Podium with a keyboard, screen reader or other tools.",
    items: [
      { q: "Can I use the site with a keyboard?", a: "Yes. Press Tab to move between links and controls, and Enter or Space to use them. Skip to content appears on the first Tab. Menus, the bag and the Guides drop-down close with Escape." },
      { q: "Does it work with screen readers?", a: "Pages use headings, labels and landmarks, images have descriptions, and updates such as adding to your bag are announced." },
      { q: "Can I turn off the animations?", a: "Yes. If your device is set to reduce motion, the fade-in effects and transitions are switched off." },
      { q: "I found a problem.", a: "We'd like to fix it. Until a support inbox opens, please note the page and what happened so it can be reported then." },
    ],
  },
  {
    id: "privacy", title: "Privacy and data", intro: "What we keep, and where.",
    items: [
      { q: "What do you store about me?", a: "If you post a review: your name, rating, text and fit answer, which are public. If you subscribe to race-day notes: the first name, last name, email address and date, which are private and never shown on the site. No emails are sent, and the list may be cleared at any time. Both are kept in our database, hosted by Supabase. If you create an account: your name, email address and profile picture, kept by Clerk, our sign-in provider, with a copy in your Podium profile in our database (Supabase). If you make a practice payment: what was in the order, the total, the date and, if you're signed in, your account's ID, kept in our database. If you subscribe to Pro: your plan, Stripe's reference numbers for you and your subscription, and its end date if you cancel. Stripe, our payment provider, handles the email address and card details you type on its page, and we don't keep them. Until you check out, your bag stays in your own browser, and so do your noted entries. The privacy policy has the full details and your rights.", links: [["Privacy policy", "/privacy"]] },
      { q: "Do you use tracking cookies?", a: "No. The site doesn't use advertising or tracking cookies, only the ones needed to keep you signed in.", links: [["Cookie policy", "/cookies"]] },
      { q: "Do you measure visits?", a: "Yes, with Umami, a privacy-friendly analytics tool. It counts page views, which pages are popular and roughly where visitors come from, without cookies and without collecting anything that identifies you." },
      { q: "How does the Kit Finder work?", a: "Answer seven quick questions about your sport, weather, experience, event, budget, size and colours. On the last, optional step you can tick extra needs, such as running hot, rain, pockets or sensitive skin, and describe anything else in your own words. Google Gemini then builds a kit from Podium's real collection, with an event and a training plan to match. If the AI is busy, our built-in kit guide picks instead, so you always get a result. Your answers are sent to Google to build the kit, so please don't include personal details in your notes. It can't give medical advice: for injuries or health conditions, check with a doctor or physiotherapist.", links: [["Try the Kit Finder", "/kit-finder"]] },
      { q: "Is there a limit on the chat and Kit Finder?", a: `Yes, so everyone gets a turn. In the chat you can ask ${questions(AI_LIMITS.chat.freeDay)} a day on Free, or ${AI_LIMITS.chat.proDay} on Pro. If the assistant can't answer, that question isn't counted. In the Kit Finder you can build ${AI_LIMITS.kit.visitorDay} kits a day, or ${AI_LIMITS.kit.memberDay} when you're signed in. There's also a short pause if you send lots very quickly. Allowances reset overnight. On a very busy day the whole site has a limit too: then the chat rests until tomorrow, and the Kit Finder uses our built-in kit guide instead.`, links: [["See pricing", "/pricing"], ["Sign in", "/sign-in"]] },
      { q: "How does the chat assistant work?", a: "The chat bubble in the bottom-left corner is an assistant powered by Google Gemini. It answers from Podium's own collection, events, plans and help answers, and can get things wrong. What you type is sent to Google to write the reply, and on the free plan Google may use it to improve its products, so please don't share personal details. The conversation stays in this browser tab until you close it or start a new chat." },
      { q: "Where do the photos come from?", a: "Product and event photos are free photos from Unsplash, loaded from Unsplash and credited to each photographer." },
    ],
  },
];
