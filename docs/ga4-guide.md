# GA4 on ppen.in.th: where to look

Setup: put the Measurement ID (G-XXXXXXXXXX) in `GA_ID` at the top of `analytics.js`. In GA4 Admin > Data settings > Data retention, choose 14 months.
Until the ID is set, the cookie bar works but Google is never contacted.

## Events
| Event | Parameter | When |
|---|---|---|
| `add_line` | `place` = nav, hero, food_loop, final_cta, footer_contact, sticky_bar, qr_modal | someone taps a LINE add-friend link |
| `section_view` | `section` = hero-section, food-loop, proof-band, backstory, how-to-start, faq, final-cta | 40% of the section is on screen (once per visit) |

Only people who pressed ยอมรับ are counted, so numbers are a sample, not every visitor.

## One-time in GA4
1. Admin > Data display > Custom definitions > Create custom dimension: Event scope, `place`, and again `section`. (Reports show them after about 24 hours.)
2. Admin > Events: mark `add_line` as a key event.

## Where to look
- Visitors and where they came from: Reports > Acquisition > Traffic acquisition.
- Which button works: Explore > Free form, rows = `place`, values = Event count, filter event name = `add_line`.
- How far people scroll: same, rows = `section`, filter `section_view`.
- Live check: Admin > DebugView, or Reports > Realtime, while you tap a button on your phone after ยอมรับ.
- Friend adds themselves (not visible to the site): LINE OA Manager > friend statistics.

## UTM links (put these where you share the site)
Base: `https://ppen.in.th/`
- LINE post: `https://ppen.in.th/?utm_source=line&utm_medium=social&utm_campaign=pilot`
- Facebook: `https://ppen.in.th/?utm_source=facebook&utm_medium=social&utm_campaign=pilot`
- Friend sharing: `https://ppen.in.th/?utm_source=friend&utm_medium=referral&utm_campaign=pilot`
- QR on printed material: `https://ppen.in.th/?utm_source=qr&utm_medium=print&utm_campaign=pilot`
Keep source/medium/campaign lowercase and the same every time.
