import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { dbGetRaw, dbRunRaw, initSchemaOnly } from "./db";

const DEFAULT_OPENING_HOURS = [
  { day: "Monday", open: "09:00", close: "20:00", closed: false },
  { day: "Tuesday", open: "09:00", close: "20:00", closed: false },
  { day: "Wednesday", open: "09:00", close: "20:00", closed: false },
  { day: "Thursday", open: "09:00", close: "20:00", closed: false },
  { day: "Friday", open: "09:00", close: "20:00", closed: false },
  { day: "Saturday", open: "09:00", close: "20:00", closed: false },
  { day: "Sunday", open: "09:00", close: "20:00", closed: false },
];

const SEED_SERVICES = [
  {
    slug: "window-tinting-derby",
    title: "Auto Window Tinting",
    shortTitle: "Window Tinting",
    categoryLabel: "Glass & Privacy",
    seoTitle: "Car Window Tinting in Derby | MODZ STOP LTD",
    seoDescription:
      "Professional car window tinting in Derby DE23. Precision-cut UV & heat-rejecting films in 5% Limo, 20% Dark, 35% Medium, and 50% Light shades. Open 7 days, 9am–8pm.",
    summary:
      "Precision-cut automotive tint films engineered for UV protection, cabin heat reduction, glare control, and sleek factory-grade privacy.",
    description:
      "At MODZ STOP LTD on Normanton Road, Derby, we install premium multi-layer automotive window films with dust-controlled preparation and micro-edge finishing. Whether you want factory privacy glass, limo-black rear tints, or clear heat-rejecting comfort, every pane is cut and shrunk to your vehicle's exact glass contours.",
    startingPrice: "From £120",
    turnaround: "2 – 3 Hours",
    highlights: [
      "99% UV ray rejection to protect passengers & leather interiors",
      "Available in 5% Limo, 20% Dark Smoke, 35% Medium, 50% Light & Clear",
      "Bubble-free, fade-resistant film with crisp micro-edge fitment",
      "Full UK road-legal compliance guidance for front & rear glass",
    ],
    faqs: [
      {
        question: "What window tint percentages are road-legal in the UK?",
        answer:
          "Under UK regulations, front windscreens must let at least 75% of light through and front side windows at least 70%. Rear side windows and the rear windscreen can be tinted to any shade, including 20% Dark Smoke or 5% Limo Black.",
      },
      {
        question: "How long does car window tinting take in Derby?",
        answer:
          "Most rear-half or full vehicle tint installations take between 2 and 3 hours at our Derby studio, depending on your car model.",
      },
      {
        question: "How long should I wait before rolling down my windows?",
        answer:
          "We recommend keeping tinted windows closed for 48 to 72 hours after installation so the adhesive cures evenly.",
      },
    ],
    sortOrder: 1,
  },
  {
    slug: "car-wrapping-derby",
    title: "Full & Roof Car Wrapping",
    shortTitle: "Car Wrapping",
    categoryLabel: "Colour Change",
    seoTitle: "Car Wrapping & Roof Wraps in Derby | MODZ STOP LTD",
    seoDescription:
      "Bespoke full car wraps and gloss black roof wrapping in Derby. Satin Black, Candy Red, Midnight Purple, Nardo Grey, and metallic finishes by MODZ STOP LTD.",
    summary:
      "Transform your vehicle's colour and finish with reversible, paint-safe vinyl wraps — from full body colour changes to gloss black roof wraps.",
    description:
      "Stand out on the road without permanent resprays. Our Derby studio installs premium cast vinyl wraps in satin, matte, high-gloss, metallic, and colour-shift finishes. Every panel is prepped, decontaminated, and tucked cleanly around edges for a paint-like finish that protects your original paintwork underneath.",
    startingPrice: "Roof from £180 · Full from £1,600",
    turnaround: "Half Day (Roof) · 3–5 Days (Full)",
    highlights: [
      "Gloss, Satin, Matte, Metallic & Colour-Shift premium vinyl films",
      "Gloss black panoramic-effect roof wraps & wing mirror caps",
      "Reversible finish that shields OEM paintwork from minor wear",
      "Seamless panel wrapping with tucked edges and post-heat curing",
    ],
    faqs: [
      {
        question: "Does a car wrap damage my original factory paint?",
        answer:
          "No. On healthy factory paintwork, a professionally installed vinyl wrap protects the paint from UV fade and light road debris and can be cleanly removed later.",
      },
      {
        question: "Do I need to notify the DVLA after a full colour-change wrap?",
        answer:
          "Yes — if you change the primary colour of your vehicle with a full wrap, you should update the colour on your V5C logbook with the DVLA. Roof-only wraps do not require a V5C change.",
      },
    ],
    sortOrder: 2,
  },
  {
    slug: "paint-protection-film-derby",
    title: "Paint Protection Film (PPF)",
    shortTitle: "PPF Protection",
    categoryLabel: "Paint Armour",
    seoTitle: "Paint Protection Film (PPF) in Derby | MODZ STOP LTD",
    seoDescription:
      "Self-healing Paint Protection Film (PPF) installation in Derby. Protect your car from stone chips, road rash, and scratches with gloss or stealth matte PPF.",
    summary:
      "Invisible, self-healing urethane armour that shields high-impact panels or your entire car against stone chips, scratches, and road debris.",
    description:
      "Preserve showroom gloss and resale value with high-clarity Paint Protection Film. Choose front-end impact packs (bumper, bonnet, wings, mirrors) or full-vehicle gloss and stealth satin PPF engineered to absorb motorway stone chips and self-heal light swirl marks with heat.",
    startingPrice: "Contact for Custom Quote",
    turnaround: "1 – 4 Days",
    highlights: [
      "Self-healing top coat recovers light swirl marks with warmth",
      "High-impact stone chip & road rash protection for front ends or full cars",
      "Available in optically clear High Gloss or Stealth Satin finishes",
      "Hydrophobic surface makes routine washing faster and easier",
    ],
    faqs: [
      {
        question: "What is the difference between PPF and vinyl wrap?",
        answer:
          "PPF is a much thicker, impact-absorbing clear or satin urethane film designed specifically to stop stone chips and scratches, whereas vinyl wrap is primarily designed for styling and colour changes.",
      },
      {
        question: "Can I protect just the front bumper and bonnet?",
        answer:
          "Yes — front-end PPF packages covering the bumper, bonnet, front wings, headlights, and mirror caps are our most popular protection option.",
      },
    ],
    sortOrder: 3,
  },
  {
    slug: "custom-body-kits-derby",
    title: "Custom Body Kits",
    shortTitle: "Body Kits",
    categoryLabel: "Aero & Exterior",
    seoTitle: "Custom Car Body Kits Fitting in Derby | MODZ STOP LTD",
    seoDescription:
      "Custom body kits, front splitters, rear diffusers, side skirts, and spoilers supplied and fitted in Derby by MODZ STOP LTD.",
    summary:
      "Aggressive OEM+ and bespoke aerodynamic upgrades — front splitters, rear diffusers, side skirts, spoilers, and full body kit fitment.",
    description:
      "Give your vehicle an unmistakable road presence with precision-aligned exterior styling upgrades. From subtle gloss black OEM+ lip kits to complete wide-stance aero conversions, we handle careful test-fitting, alignment, and secure installation right here in Derby.",
    startingPrice: "Contact for Vehicle Quote",
    turnaround: "Same Day – 2 Days",
    highlights: [
      "Front splitters, side skirts, rear diffusers, boot & roof spoilers",
      "Precision gap alignment and secure OEM-grade mounting",
      "Gloss black, carbon-look, or colour-matched finishes",
      "Pairs seamlessly with de-chroming and vehicle wrapping",
    ],
    faqs: [
      {
        question: "Can you fit a body kit I have already purchased?",
        answer:
          "Yes! Send us photos of your vehicle and the kit via WhatsApp and we will confirm fitment compatibility and provide a fitting quote.",
      },
    ],
    sortOrder: 4,
  },
  {
    slug: "de-chroming-derby",
    title: "De-Chroming (Chrome Delete)",
    shortTitle: "De-Chroming",
    categoryLabel: "Stealth Trim",
    seoTitle: "Car De-Chroming & Chrome Delete in Derby | MODZ STOP LTD",
    seoDescription:
      "Professional car de-chroming (chrome delete) in Derby. Gloss black or satin black window surrounds, grilles, roof rails, and trims by MODZ STOP LTD.",
    summary:
      "Replace dated factory chrome window trims, front grilles, roof rails, and accents with sleek gloss black or satin stealth finishes.",
    description:
      "Chrome delete is one of the cleanest transformations you can make to a modern vehicle. We wrap window surrounds, front grille frames, bumper trims, roof rails, and boot strips in durable automotive-grade gloss or satin black vinyl for an instant factory Black Pack look.",
    startingPrice: "From £150",
    turnaround: "Half Day",
    highlights: [
      "Achieve the coveted factory Black Pack / Shadowline look",
      "Window trims, front grille surrounds, roof rails & bumper accents",
      "Available in Deep Gloss Black, Satin Black, or Carbon textures",
      "Completely reversible with zero permanent alteration to trims",
    ],
    faqs: [
      {
        question: "How durable is vinyl de-chroming through UK weather?",
        answer:
          "We use automotive-grade exterior cast films designed to withstand UK rain, frost, UV exposure, and safe hand washes for years.",
      },
    ],
    sortOrder: 5,
  },
  {
    slug: "de-badging-derby",
    title: "De-Badging & Black Badges",
    shortTitle: "De-Badging",
    categoryLabel: "Clean Finish",
    seoTitle: "Car De-Badging & Gloss Black Badges in Derby | MODZ STOP LTD",
    seoDescription:
      "Paint-safe car de-badging and gloss black emblem upgrades in Derby DE23. Clean adhesive removal and machine-polished finish by MODZ STOP LTD.",
    summary:
      "Paint-safe emblem removal or gloss black badge conversions with residue removal and polish refinement for a clean, minimal aesthetic.",
    description:
      "Achieve a streamlined, uncluttered rear and side profile without risking scratched clearcoat. We safely release factory badges using controlled heat, remove adhesive residue gently, and refine the paintwork underneath — or swap in matching gloss black emblems.",
    startingPrice: "From £40",
    turnaround: "1 Hour",
    highlights: [
      "Scratch-free heat-controlled emblem removal",
      "Complete adhesive removal and local paintwork refinement",
      "Optional gloss black or custom replacement badge alignment",
      "Ideal add-on alongside window tinting or de-chroming",
    ],
    faqs: [
      {
        question: "Will removing badges leave a mark on my paint?",
        answer:
          "We safely dissolve all adhesive and polish the area afterward. On older paintwork with heavy sun fade, faint ghosting can sometimes exist, which we always inspect and advise on before starting.",
      },
    ],
    sortOrder: 6,
  },
  {
    slug: "steering-wheel-stitching-derby",
    title: "Bespoke Steering Wheel Stitching",
    shortTitle: "Steering Wheels",
    categoryLabel: "Interior Craft",
    seoTitle: "Bespoke Steering Wheel Stitching & Re-Trim in Derby | MODZ STOP LTD",
    seoDescription:
      "Custom steering wheel stitching, Alcantara & perforated leather re-trims, and 12 o'clock markers in Derby by MODZ STOP LTD.",
    summary:
      "Hand-stitched Alcantara, Nappa leather, perforated grip panels, contrast thread, and 12 o'clock racing markers tailored to your cabin.",
    description:
      "Upgrade the part of your car you touch on every single drive. Our bespoke steering wheel stitching service transforms worn or standard wheels with premium Alcantara, smooth or perforated leather, custom colour stitching, and motorsport 12 o'clock centre stripes.",
    startingPrice: "From £140",
    turnaround: "2 – 4 Hours",
    highlights: [
      "Genuine-feel Alcantara, smooth Nappa & perforated sport leather options",
      "Custom contrast stitching colours & 12 o'clock centre markers",
      "Tight, ergonomic hand-stitched finish tailored to your exact wheel",
      "Refreshes worn steering wheels to better-than-factory feel",
    ],
    faqs: [
      {
        question: "Can I choose custom stitch and 12 o'clock stripe colours?",
        answer:
          "Yes — message us on WhatsApp with a photo of your steering wheel and your preferred material and colour combo (e.g., red, cyan, M-tricolour, yellow, or stealth black).",
      },
    ],
    sortOrder: 7,
  },
];

const SEED_REVIEWS = [
  {
    authorName: "Tariq M.",
    vehicle: "Mercedes-Benz C-Class",
    serviceTag: "Window Tinting & De-Chroming",
    rating: 5,
    comment:
      "Booked on WhatsApp and got my rear windows tinted 20% plus full gloss black de-chrome in Derby. Finish looks completely factory — zero bubbles and razor-sharp edges.",
    featured: 1,
  },
  {
    authorName: "Jordan H.",
    vehicle: "BMW 3 Series (G20)",
    serviceTag: "Gloss Black Roof Wrap & Splitter",
    rating: 5,
    comment:
      "Took my G20 in for a gloss black roof wrap, front splitter, and de-badge. Attention to detail on the tucked edges is next level. Easily the best styling spot in Derby.",
    featured: 1,
  },
  {
    authorName: "Sana K.",
    vehicle: "Audi A3 S-Line",
    serviceTag: "Steering Wheel Stitching",
    rating: 5,
    comment:
      "Had my steering wheel re-trimmed with perforated leather, Alcantara sides, and a red 12 o'clock marker. Feels like a brand new sports car inside. Open late too which made drop-off easy.",
    featured: 1,
  },
];

const SEED_GALLERY = [
  {
    title: "G-Class 20% Dark Smoke Privacy Tint",
    vehicleModel: "Mercedes-Benz G-Class",
    serviceSlug: "window-tinting-derby",
    specBadge: "20% Dark Smoke",
    caption:
      "Precision-cut rear privacy glass with 99% UV block and high heat rejection in our Derby studio.",
    imageUrl: "/images/studio/service-tinting.jpg",
    altText:
      "Mercedes G-Class 20% dark smoke car window tinting by MODZ STOP LTD Derby",
    featured: 1,
    sortOrder: 1,
  },
  {
    title: "Candy Red Full Wrap & Gloss Black Roof",
    vehicleModel: "Performance Coupe",
    serviceSlug: "car-wrapping-derby",
    specBadge: "Candy Red + Gloss Roof",
    caption:
      "Mirror-gloss metallic vinyl colour change paired with a panoramic-effect gloss black roof wrap.",
    imageUrl: "/images/studio/service-wrapping.jpg",
    altText:
      "Candy Red full car wrap and gloss black roof wrap by MODZ STOP LTD Derby",
    featured: 1,
    sortOrder: 2,
  },
  {
    title: "Satin Black Stealth Wrap & Full De-Chrome",
    vehicleModel: "Audi A4 / S4 Saloon",
    serviceSlug: "de-chroming-derby",
    specBadge: "Satin Black + De-Chrome",
    caption:
      "Complete stealth Satin Black wrap with gloss black de-chrome window surrounds and 20% rear privacy glass.",
    imageUrl: "/images/studio/wrap-after.jpg",
    altText:
      "Satin Black wrap and car de-chroming stealth black pack by MODZ STOP LTD Derby",
    featured: 1,
    sortOrder: 3,
  },
  {
    title: "Bespoke Alcantara & Cyan 12 O'Clock Wheel",
    vehicleModel: "Sport Flat-Bottom Wheel",
    serviceSlug: "steering-wheel-stitching-derby",
    specBadge: "Alcantara + Cyan Stitch",
    caption:
      "Hand-stitched Alcantara & perforated Nappa leather with electric cyan thread and 12 o'clock marker.",
    imageUrl: "/images/studio/service-steering.jpg",
    altText:
      "Bespoke steering wheel stitching Alcantara re-trim by MODZ STOP LTD Derby",
    featured: 1,
    sortOrder: 4,
  },
  {
    title: "Nardo Grey Aero Splitter & Black Pack Grille",
    vehicleModel: "German Performance Saloon",
    serviceSlug: "custom-body-kits-derby",
    specBadge: "Aero Body Kit + De-Chrome",
    caption:
      "Gloss black front splitter, side skirts, blacked-out grille, and smoked glass fitted at our Derby studio.",
    imageUrl: "/images/studio/service-bodykit.jpg",
    altText:
      "Nardo Grey performance saloon custom body kit and front splitter by MODZ STOP LTD Derby",
    featured: 1,
    sortOrder: 5,
  },
  {
    title: "Midnight Purple Ultra-Gloss PPF Armour",
    vehicleModel: "Performance Coupe",
    serviceSlug: "paint-protection-film-derby",
    specBadge: "Self-Healing Gloss PPF",
    caption:
      "Optically clear self-healing Paint Protection Film delivering deep wet gloss and stone-chip resistance.",
    imageUrl: "/images/studio/service-ppf.jpg",
    altText:
      "Midnight Purple coupe Paint Protection Film PPF installation by MODZ STOP LTD Derby",
    featured: 1,
    sortOrder: 6,
  },
];

export async function seedDatabase() {
  await initSchemaOnly();

  const existingSettings = await dbGetRaw<{ id: string }>(
    "SELECT id FROM business_settings WHERE id = 'default'"
  );

  if (!existingSettings) {
    await dbRunRaw(
      `INSERT INTO business_settings (
        id, business_name, tagline, description, street_address, city, region,
        postcode, country, phone_display, phone_e164, whatsapp_number,
        opening_hours_json, open_days_summary, latitude, longitude,
        google_maps_url, announcement_text, announcement_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        "default",
        "MODZ STOP LTD",
        "Precision Vehicle Transformations in Derby",
        "Based in Derby, MODZ STOP LTD is your premier destination for vehicle transformations. We specialize in expert window tinting, full and roof car wrapping, custom body kits, de-chroming, de-badging, bespoke steering wheel stitching, and paint protection film. Open seven days a week, from 9 am to 8 pm, we deliver high-quality finishes to elevate your car's style and protection.",
        "Normanton Road",
        "Derby",
        "Derbyshire",
        "DE23 6RH",
        "GB",
        "07784 513997",
        "+447784513997",
        "447784513997",
        JSON.stringify(DEFAULT_OPENING_HOURS),
        "Open 7 Days · 9:00 AM – 8:00 PM",
        52.9102,
        -1.4836,
        "https://www.google.com/maps/search/?api=1&query=MODZ+STOP+LTD+Normanton+Road+Derby+DE23+6RH",
        "Open 7 Days a Week (9 AM – 8 PM) · Instant Quotes via WhatsApp",
        1,
      ]
    );
  }

  for (const s of SEED_SERVICES) {
    await dbRunRaw(
      `INSERT INTO services (
        id, slug, title, short_title, category_label, seo_title, seo_description,
        summary, description, starting_price, turnaround, highlights_json, faq_json,
        sort_order, active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
      ON CONFLICT (slug) DO NOTHING`,
      [
        crypto.randomUUID(),
        s.slug,
        s.title,
        s.shortTitle,
        s.categoryLabel,
        s.seoTitle,
        s.seoDescription,
        s.summary,
        s.description,
        s.startingPrice,
        s.turnaround,
        JSON.stringify(s.highlights),
        JSON.stringify(s.faqs),
        s.sortOrder,
      ]
    );
  }

  const reviewCountRow = await dbGetRaw<{ count: number | string }>(
    "SELECT COUNT(*) as count FROM reviews"
  );

  if (Number(reviewCountRow?.count ?? 0) === 0) {
    for (const r of SEED_REVIEWS) {
      await dbRunRaw(
        `INSERT INTO reviews (id, author_name, vehicle, service_tag, rating, comment, featured)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          crypto.randomUUID(),
          r.authorName,
          r.vehicle,
          r.serviceTag,
          r.rating,
          r.comment,
          r.featured,
        ]
      );
    }
  }

  const galleryCountRow = await dbGetRaw<{ count: number | string }>(
    "SELECT COUNT(*) as count FROM gallery_items"
  );

  if (Number(galleryCountRow?.count ?? 0) === 0) {
    for (const g of SEED_GALLERY) {
      await dbRunRaw(
        `INSERT INTO gallery_items (
          id, title, vehicle_model, service_slug, spec_badge, caption,
          image_url, alt_text, featured, sort_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          crypto.randomUUID(),
          g.title,
          g.vehicleModel,
          g.serviceSlug,
          g.specBadge,
          g.caption,
          g.imageUrl,
          g.altText,
          g.featured,
          g.sortOrder,
        ]
      );
    }
  }

  const adminEmail = process.env.ADMIN_SEED_EMAIL || "admin@modzstop.co.uk";
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || "ModzStop2026!ChangeMe";
  const existingAdmin = await dbGetRaw<{ id: string }>(
    "SELECT id FROM admin_users WHERE lower(email) = ?",
    [adminEmail.toLowerCase()]
  );

  if (!existingAdmin) {
    const hash = await bcrypt.hash(adminPassword, 12);
    await dbRunRaw(
      `INSERT INTO admin_users (id, email, name, password_hash, role)
       VALUES (?, ?, ?, ?, 'OWNER')
       ON CONFLICT (email) DO NOTHING`,
      [crypto.randomUUID(), adminEmail, "MODZ STOP Owner", hash]
    );
  }

  const servicesCount = Number(
    (await dbGetRaw<{ count: number | string }>("SELECT COUNT(*) as count FROM services"))
      ?.count ?? 0
  );
  const reviewsCount = Number(
    (await dbGetRaw<{ count: number | string }>("SELECT COUNT(*) as count FROM reviews"))
      ?.count ?? 0
  );
  const adminCount = Number(
    (await dbGetRaw<{ count: number | string }>("SELECT COUNT(*) as count FROM admin_users"))
      ?.count ?? 0
  );

  return { servicesCount, reviewsCount, adminCount };
}

if (require.main === module) {
  seedDatabase()
    .then(({ servicesCount, reviewsCount, adminCount }) => {
      console.log(
        `MODZ STOP LTD seed complete: 1 business profile, ${servicesCount} services, ${reviewsCount} reviews, ${adminCount} admin user(s).`
      );
    })
    .catch((err) => {
      console.error("Seed failed:", err);
      process.exit(1);
    });
}
