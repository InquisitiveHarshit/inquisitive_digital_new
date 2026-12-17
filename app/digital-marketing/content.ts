export const SITE = "https://www.inquisitivedigital.com";
export const PAGE_URL = `${SITE}/digital-marketing`;
export const LAST_UPDATED = "December 2026";
export const LAST_UPDATED_ISO = "2026-12-01";

export const META_TITLE = "Digital Marketing: Complete Guide, Services & Strategy 2027";
export const META_DESCRIPTION =
  "Learn digital marketing from scratch: SEO, PPC, social media, content and email. Get a proven strategy, expert tips and services to grow leads and ROI.";
export const H1 = "Digital Marketing: The Complete Guide to Growing Your Business Online";

export const TOC = [
  { id: "what-is-digital-marketing", label: "What Is Digital Marketing?" },
  { id: "why-it-matters", label: "Why Digital Marketing Matters" },
  { id: "types", label: "Types of Digital Marketing" },
  { id: "funnel", label: "The Digital Marketing Funnel" },
  { id: "strategy", label: "How to Build a Strategy" },
  { id: "metrics", label: "Key Metrics and KPIs" },
  { id: "tools", label: "Tools Digital Marketers Use" },
  { id: "industries", label: "Digital Marketing by Industry" },
  { id: "choose-agency", label: "How to Choose an Agency" },
  { id: "mistakes", label: "Common Mistakes" },
  { id: "trends", label: "Trends to Watch" },
  { id: "faq", label: "Frequently Asked Questions" },
  { id: "locations", label: "Services by Location" },
] as const;

export const COMPARISON = {
  head: ["Factor", "Digital Marketing", "Traditional Marketing"],
  rows: [
    ["Targeting", "Specific by location, interest, behavior and intent", "Broad, based on area or medium"],
    ["Measurement", "Clicks, leads, calls, sales tracked in detail", "Difficult to measure accurately"],
    ["Budget control", "Start small, scale what works", "Usually needs a large upfront spend"],
    ["Speed", "Campaigns can go live within days", "Production and booking take longer"],
    ["Engagement", "Two-way: comments, messages, reviews", "Mostly one-way"],
    ["Flexibility", "Change ads and offers anytime", "Hard to change once published"],
  ],
};

export const BENEFITS = [
  {
    title: "Makes you visible when customers are searching",
    body: "People who search for your service already have intent. Ranking or advertising in front of them is one of the most efficient ways to grow.",
  },
  {
    title: "Reaches the right audience",
    body: "You can target by city, age group, interests, job role or even past website visits, instead of paying to reach everyone.",
  },
  {
    title: "Gives you measurable results",
    body: "You can see how many people saw your ad, visited your site, called you or bought, and calculate your cost per lead and return on ad spend.",
  },
  {
    title: "Builds trust and authority",
    body: "Helpful content, good reviews and a professional website make people more comfortable buying from you.",
  },
  {
    title: "Works for every budget",
    body: "A local shop and a funded startup can both run effective campaigns, only the scale differs.",
  },
  {
    title: "Compounds over time",
    body: "Channels like SEO and content keep delivering traffic long after the work is done, lowering your acquisition cost over time.",
  },
];

export interface Channel {
  id: string;
  title: string;
  intro: string[];
  bullets?: string[];
  after?: string[];
  bestFor?: string;
  link?: { label: string; href: string };
}

export const CHANNELS: Channel[] = [
  {
    id: "seo",
    title: "Search Engine Optimization (SEO)",
    intro: [
      "SEO is the process of improving your website so it ranks higher in unpaid Google results for the terms your customers search. It covers three areas:",
    ],
    bullets: [
      "Technical SEO: site speed, mobile experience, crawlability, structured data and security.",
      "On-page SEO: page titles, headings, content quality, internal links and keyword targeting.",
      "Off-page SEO: earning quality backlinks and mentions from trusted websites.",
    ],
    after: [
      "SEO is a long-term channel. Results usually build over several months, but the traffic is not paid per click and tends to convert well because the visitor was actively searching.",
    ],
    bestFor:
      "Businesses that want steady, long-term lead flow, local service providers, e-commerce stores, and brands in competitive markets.",
    link: { label: "Explore our SEO / AEO / GEO services", href: "/services/seo-services" },
  },
  {
    id: "ppc",
    title: "Pay-Per-Click Advertising (PPC) and Google Ads",
    intro: [
      "PPC means you pay only when someone clicks your ad. The most common platforms are Google Ads (Search, Display, Shopping, YouTube, Performance Max) and Microsoft Ads.",
      "Search ads place you at the top of results the moment someone looks for your service, which makes them one of the fastest ways to generate leads.",
    ],
    bestFor:
      "Businesses that need leads quickly, product launches, seasonal offers, and any business with a clear service or product people already search for.",
    link: { label: "See how we manage paid campaigns", href: "/services/performance-marketing" },
  },
  {
    id: "social",
    title: "Social Media Marketing",
    intro: [
      "Social media marketing uses platforms like Instagram, Facebook, LinkedIn, X, YouTube and Pinterest to build awareness, engage an audience and drive sales. It has two parts:",
    ],
    bullets: [
      "Organic social: regular posts, reels, stories and community engagement that build your brand.",
      "Paid social: targeted ads on Meta (Facebook and Instagram), LinkedIn and others to reach specific audiences and generate leads or sales.",
    ],
    after: [
      "The right platform depends on your audience. LinkedIn suits B2B and professional services, Instagram suits lifestyle, fashion, food and local brands, and Facebook still works well for local businesses and broad audiences.",
    ],
    link: { label: "Explore our Social Media Marketing services", href: "/services/social-media-marketing" },
  },
  {
    id: "content",
    title: "Content Marketing",
    intro: [
      "Content marketing means creating useful material such as blog posts, guides, case notes, videos, infographics and email newsletters that answers your customers’ questions. Instead of pushing a sales message, it earns attention by being helpful.",
      "Good content supports every other channel. It gives SEO something to rank, gives social media something to share, and gives sales teams something to send to prospects.",
    ],
    bestFor:
      "Businesses with a longer buying cycle, B2B companies, education, healthcare, finance and any brand that wants to be seen as an authority.",
    link: { label: "See our Content Marketing services", href: "/services/content-marketing" },
  },
  {
    id: "email",
    title: "Email Marketing",
    intro: [
      "Email marketing lets you speak directly to people who have already shown interest. Common uses include welcome sequences, product updates, abandoned-cart reminders, offers and nurturing leads until they are ready to buy.",
      "Because you own your email list, it is not affected by algorithm changes on social platforms. It is often one of the highest-return channels when done with consent and good segmentation.",
    ],
  },
  {
    id: "whatsapp",
    title: "WhatsApp and SMS Marketing",
    intro: [
      "In markets like India, WhatsApp is where customers actually respond. Businesses use it for lead follow-up, order updates, appointment reminders, catalogs and click-to-WhatsApp ads. Always use opt-in contacts and follow platform policies.",
    ],
  },
  {
    id: "video",
    title: "Video Marketing",
    intro: [
      "YouTube, Instagram Reels and short-form video are now among the most watched content formats. Video works for product demos, explainers, testimonials, tutorials and brand storytelling, and it also supports SEO through YouTube search.",
    ],
  },
  {
    id: "influencer",
    title: "Influencer and Affiliate Marketing",
    intro: [],
    bullets: [
      "Influencer marketing uses creators who already have an engaged audience to promote your product or service.",
      "Affiliate marketing pays partners a commission for each sale or lead they bring in, so you pay only for results.",
    ],
    after: ["Both work best when the creator or partner genuinely matches your audience."],
  },
  {
    id: "local",
    title: "Local SEO and Google Business Profile",
    intro: [
      "If you serve customers in a specific city or area, local SEO helps you appear in “near me” searches and on Google Maps. It relies on a complete Google Business Profile, accurate name-address-phone details, local reviews and location-focused content.",
    ],
    bestFor:
      "Clinics, law firms, real estate, restaurants, coaching centers, home services and any business with a physical location or service area.",
  },
  {
    id: "web",
    title: "Website Design and Conversion Optimization",
    intro: [
      "Every channel above sends people to your website. If the site is slow, confusing or not mobile-friendly, you lose leads you already paid for. Conversion rate optimization (CRO) improves layouts, messaging, forms and calls to action so more visitors become enquiries or customers.",
    ],
    link: { label: "See our Web Design & Development services", href: "/services/web-development" },
  },
];

export const SEO_AI_NOTE =
  "Search is also changing. AI-powered answers now appear alongside traditional results, so modern SEO includes Answer Engine Optimization (AEO) and Generative Engine Optimization (GEO), which structure your content so AI tools can understand and cite it.";

export const GOAL_TABLE = {
  head: ["Your Goal", "Good Starting Point"],
  rows: [
    ["Get leads quickly", "Google Ads or Meta Ads"],
    ["Build long-term organic traffic", "SEO and content marketing"],
    ["Build brand awareness", "Social media and video"],
    ["Win local customers", "Local SEO and Google Business Profile"],
    ["Increase repeat sales", "Email and WhatsApp marketing"],
    ["Fix poor conversions", "Website and CRO improvements"],
  ],
};

export const FUNNEL = [
  {
    stage: "Awareness",
    who: "The person does not know you yet.",
    channels: "SEO, social media, video, display ads, influencers",
    goal: "Be seen.",
  },
  {
    stage: "Consideration",
    who: "They are comparing options.",
    channels: "Blog content, case notes, email, retargeting ads, reviews",
    goal: "Build trust and show expertise.",
  },
  {
    stage: "Conversion",
    who: "They are ready to act.",
    channels: "Search ads, landing pages, WhatsApp, offers, sales calls",
    goal: "Get the enquiry or sale.",
  },
  {
    stage: "Retention and advocacy",
    who: "They have bought once.",
    channels: "Email, WhatsApp, loyalty offers, review requests",
    goal: "Repeat business and referrals.",
  },
];

export const STRATEGY = [
  {
    title: "Set clear goals",
    body: "Decide what success means in numbers. For example: “generate 60 qualified leads a month” or “increase online sales by 30% in six months.” Vague goals like “get more visibility” are hard to measure and hard to achieve.",
  },
  {
    title: "Understand your audience",
    body: "Write down who your ideal customer is: their location, age range, problems, what they search for, where they spend time online, and what makes them hesitate to buy. Talk to your sales team and existing customers. Real conversations beat assumptions.",
  },
  {
    title: "Research your market and competitors",
    body: "See who ranks for your target keywords, what ads they run, what their offers look like, and where they are weak. Look for gaps you can fill, such as questions nobody answers well or services nobody explains clearly.",
  },
  {
    title: "Pick your channels",
    body: "Choose channels based on where your audience is and what your goal needs, not on trends. Start with the one or two that fit best and expand once they work.",
  },
  {
    title: "Set a realistic budget",
    body: "Divide your budget between channels, and leave room to test. Paid channels need enough spend to collect meaningful data, and SEO and content need consistent investment over months.",
  },
  {
    title: "Build your foundation",
    body: "Before driving traffic, make sure your website loads fast, works on mobile, explains your offer clearly and has an obvious way to contact you. Install Google Analytics 4, Search Console and conversion tracking so every lead can be measured.",
  },
  {
    title: "Create and launch your campaigns",
    body: "Publish content, set up ads, optimize your Google Business Profile and begin outreach. Keep messaging consistent across channels so people recognize your brand wherever they find it.",
  },
  {
    title: "Measure, learn and improve",
    body: "Review results weekly or monthly. Pause what is not working, put more budget into what is, test new ad copy and landing pages, and refine your targeting. Digital marketing rewards continuous improvement, not one-time setup.",
  },
];

export const METRICS = {
  head: ["Metric", "What It Means", "Why It Matters"],
  rows: [
    ["Impressions", "How many times your ad or listing was shown", "Shows reach and visibility"],
    ["CTR (Click-Through Rate)", "Clicks divided by impressions", "Shows how appealing your ad or listing is"],
    ["CPC (Cost Per Click)", "What you pay for each click", "Helps control ad costs"],
    ["Conversion Rate", "Percentage of visitors who take your desired action", "Shows how well your site and offer work"],
    ["CPL (Cost Per Lead)", "Ad spend divided by leads generated", "Key for lead generation businesses"],
    ["CAC (Customer Acquisition Cost)", "Total cost to win one paying customer", "Shows if growth is profitable"],
    ["ROAS (Return on Ad Spend)", "Revenue earned for each unit spent on ads", "Key for e-commerce and paid campaigns"],
    ["Organic Traffic", "Visitors from unpaid search", "Shows SEO progress"],
    ["Keyword Rankings", "Your position for target search terms", "Tracks visibility on Google"],
    ["Customer Lifetime Value (LTV)", "Total revenue from a customer over time", "Helps decide how much you can spend to acquire them"],
  ],
};

export const TOOLS = [
  { group: "Analytics and tracking", items: "Google Analytics 4, Google Tag Manager, Google Search Console, Microsoft Clarity" },
  { group: "SEO", items: "Ahrefs, SEMrush, Screaming Frog, Google Keyword Planner" },
  { group: "Paid advertising", items: "Google Ads, Meta Ads Manager, LinkedIn Campaign Manager" },
  { group: "Social media management", items: "Meta Business Suite, Buffer, Hootsuite" },
  { group: "Email and automation", items: "Mailchimp, HubSpot, Brevo, WhatsApp Business API platforms" },
  { group: "Design and video", items: "Canva, Figma, Adobe Creative Suite, CapCut" },
  { group: "CRM and lead management", items: "HubSpot, Zoho CRM, Salesforce" },
];

export const INDUSTRIES = [
  { name: "Real Estate", body: "Buyers research for weeks and compare projects. Meta lead ads, Google Search ads, project-focused landing pages, video walkthroughs and fast lead follow-up on WhatsApp work well." },
  { name: "Healthcare and Medical", body: "Trust is everything. Local SEO, Google Business Profile, patient reviews, educational content and appointment-focused landing pages perform best. Always follow advertising rules for health claims." },
  { name: "E-Commerce and Retail", body: "Google Shopping, Meta catalog ads, retargeting, email flows for abandoned carts, and product page SEO drive most revenue." },
  { name: "Education and EdTech", body: "Students and parents search before enrolling. Search ads, YouTube, content, webinars and lead nurturing through email and WhatsApp are effective." },
  { name: "Finance and Insurance", body: "Long decision cycles and high trust needs. Content marketing, SEO, LinkedIn, search ads and compliance-friendly messaging work well." },
  { name: "Technology and IT", body: "B2B buyers research deeply. SEO, LinkedIn, thought-leadership content, case-based landing pages and account-based outreach are strong choices." },
  { name: "Legal and Law Firms", body: "Clients search at the moment of need. Local SEO, Google Search ads, reviews and clear practice-area pages bring the best enquiries." },
  { name: "Manufacturing", body: "Buyers are often businesses. SEO for product and industry terms, LinkedIn, catalog content and B2B directories help generate quality enquiries." },
  { name: "Tourism and Hospitality", body: "Visual and seasonal. Instagram, video, Google Business Profile, review management and booking-focused search ads perform well." },
  { name: "Event Management", body: "Portfolio and social proof matter most. Instagram, YouTube, Google Search and local SEO bring enquiries." },
];

export const AGENCY = {
  lookFor: [
    ["Clear communication", "They should explain strategy in plain language and answer questions directly."],
    ["Transparent reporting", "You should get regular reports showing real business metrics, not just impressions and clicks."],
    ["Relevant experience", "Ask whether they have worked with businesses like yours and what they learned."],
    ["Platform certifications", "Google and Meta certified professionals understand platform rules and best practices."],
    ["Ownership of your accounts", "Your ad accounts, analytics and website access should always remain yours."],
    ["A tailored plan", "A good agency studies your business first instead of offering the same package to everyone."],
  ],
  redFlags: [
    "Guaranteeing a number one ranking or a fixed result in a fixed time. Nobody controls Google.",
    "Refusing to share access to your own accounts.",
    "Unusually low prices with vague deliverables.",
    "No explanation of how work will be done or measured.",
    "Pressure to sign long contracts before showing any plan.",
  ],
  questions: [
    "How will you measure success for my business?",
    "What will you do in the first 30, 60 and 90 days?",
    "Who will work on my account, and how often will we talk?",
    "How do you report results?",
    "What do you need from us to make this work?",
  ],
};

export const MISTAKES = [
  ["Starting without clear goals", "Without a target, you cannot tell if you are succeeding."],
  ["Driving traffic to a weak website", "Slow, confusing or non-mobile-friendly pages waste ad spend."],
  ["Ignoring tracking", "If conversions are not tracked, optimization becomes guesswork."],
  ["Trying every channel at once", "Spreading a small budget thin usually produces weak results everywhere."],
  ["Expecting instant SEO results", "SEO takes time. Pair it with ads if you need leads sooner."],
  ["Not following up on leads", "Many businesses lose leads because they reply too slowly. Fast follow-up often decides who wins the customer."],
  ["Copying competitors blindly", "What works for them may not fit your audience or offer."],
  ["Stopping too early", "Campaigns need testing and adjustment. Quitting after two weeks hides what could have worked."],
  ["Chasing vanity metrics", "Likes and followers matter less than leads, sales and revenue."],
  ["Neglecting existing customers", "Repeat buyers cost less to win than new ones."],
];

export const TRENDS = [
  ["AI search and answer engines", "People increasingly get answers directly from AI tools and search summaries. Content that is clear, well structured and trustworthy is more likely to be cited. This is why AEO and GEO are becoming part of modern SEO."],
  ["Short-form video", "Reels, Shorts and similar formats continue to dominate attention, especially for discovery."],
  ["First-party data", "With stricter privacy rules and fewer third-party cookies, businesses are building their own email, WhatsApp and customer lists."],
  ["Marketing automation", "Automated follow-ups, lead scoring and personalized messages save time and improve response speed."],
  ["Local and conversational search", "Voice queries and “near me” searches keep growing, which makes local SEO more important."],
  ["Experience and trust signals", "Reviews, real expertise, transparent policies and quality content matter more as audiences and search engines become pickier."],
  ["Performance-focused marketing", "Businesses want proof that spend leads to revenue, so tracking and attribution matter more than ever."],
];

export const FAQS = [
  { q: "What is digital marketing in simple words?", a: "Digital marketing means promoting your business online, through channels like Google search, social media, email, video and ads, to reach people who may want your product or service and turn them into customers." },
  { q: "What are the main types of digital marketing?", a: "The main types are SEO, pay-per-click advertising, social media marketing, content marketing, email marketing, WhatsApp marketing, video marketing, influencer and affiliate marketing, and local SEO." },
  { q: "What is the difference between SEO and PPC?", a: "SEO earns free, organic rankings over time by improving your website and content. PPC is paid advertising where you pay for each click and can get visibility immediately. SEO builds long-term value, while PPC gives faster results, and many businesses use both together." },
  { q: "How long does digital marketing take to show results?", a: "Paid ads can bring leads within days of launch. Social media and content usually take a few months to build momentum. SEO commonly takes three to six months or longer to show strong results, depending on competition and your website’s starting point." },
  { q: "Which digital marketing channel is best for a small business?", a: "For local businesses, Google Business Profile and local SEO plus Google search ads are usually the best start. For online stores, Google Shopping and Meta ads work well. The right choice depends on your audience and goals." },
  { q: "How much should I spend on digital marketing?", a: "There is no fixed number. Spend depends on your industry, competition, goals and profit margins. A practical approach is to start with a budget you can sustain for at least three months, measure your cost per lead or sale, and scale what is profitable." },
  { q: "Is digital marketing worth it for small businesses?", a: "Yes, because you can start small, target a specific area or audience, and measure every result. It lets small businesses compete for attention without the huge budgets that traditional advertising often needs." },
  { q: "Can I do digital marketing myself, or should I hire an agency?", a: "You can start on your own with basics like a Google Business Profile and social posts. As you grow, an agency brings specialist skills, tools and experience across channels, saving time and avoiding costly mistakes. Many businesses use an agency for strategy and paid campaigns while handling some content in-house." },
  { q: "What is AEO and GEO?", a: "Answer Engine Optimization (AEO) and Generative Engine Optimization (GEO) are ways of structuring your content so AI-powered search tools can understand it and include it in their answers. They work alongside traditional SEO." },
  { q: "How do I know if my digital marketing is working?", a: "Track outcomes such as leads, calls, form submissions, sales, cost per lead and return on ad spend. Tools like Google Analytics 4 and your ad platforms show where results come from, so you can improve what works." },
  { q: "Does digital marketing work for B2B companies?", a: "Yes. B2B buyers research online before talking to sales. SEO, LinkedIn, content marketing, search ads and email nurturing are all effective for reaching decision-makers." },
  { q: "Why choose Inquisitive Digital?", a: "Inquisitive Digital is a digital marketing agency with offices in Noida, Bengaluru and Dehradun. Our Google and Meta certified team has worked with 100+ brands and managed over $2M in ad spend, with strategies built around transparency and measurable outcomes." },
];

export const LOCATIONS = [
  { city: "Noida", note: "Delhi NCR" },
  { city: "Bengaluru", note: "Karnataka" },
  { city: "Dehradun", note: "Uttarakhand" },
];
