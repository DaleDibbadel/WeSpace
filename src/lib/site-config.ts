export const siteConfig = {
  name: "HUOC",
  subtitle: "Welcome to homeguardofbill-huoc",
  tagline: "Your gateway to everything HomeGuard of Bill",
  description:
    "At HUOC, we are people like you, but better. We specialise in what you would rather not do: from Microsoft Office environments and electronic systems to server maintenance and management.",
  services: ["IT Consultation", "Focused", "About that Tech Life"],
  contactEmail: "helpdesk@homeguardofbill-huoc.com",
  chat: {
    provider: "Chatwoot",
    baseUrl: "https://app.chatwoot.com",
    // Public widget identifier (it is visible to every visitor of any Chatwoot site; not a secret).
    websiteToken: "tuZMd1tkMWCkm2edE8Vod2Di",
  },
  links: {
    takeControl: "https://startcontrol.com/alex",
    downloadRemote: "https://startcontrol.com/alex/start",
    bookWithAlex: "https://outlook.office.com/bookwithme/user/ab9a9459c97748c789decaef675c6ec4@brotha.xyz?anonymous&ismsaljsauthenabled&ep=plink",
    helpdesk: "https://help.homeguardofbill-huoc.com/",
    dashboard: "https://dashy.homeguardofbill-huoc.com/boards/Huoc",
    nextcloudDocs:
      "https://next.homeguardofbill-huoc.com/index.php/s/eaLKozLDQoYiQHX",
    stripePayment: "https://billing.homeguardofbill-huoc.com/b/eVq28r6Lx78HdRJ1lP6g801",
    stripeMonitoring: "https://billing.homeguardofbill-huoc.com/b/bJe4gz4Dp1On5ld1lP6g803",
    stripeRemoteAccess: "https://billing.homeguardofbill-huoc.com/b/6oUfZhc5R50zeVN9Sl6g804",
    stripeBilling: "https://billing.homeguardofbill-huoc.com/p/login/28E7sL5Ht64DaFx8Oh6g800",
  },
} as const
