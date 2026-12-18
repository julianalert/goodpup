# Short-form playbook

The research behind `agents/shorts/SKILL.md`: what travelled in the dog niche in the month before this agent started (17 November to 17 December 2026), what each platform rewards and punishes, and what the owner has approved and refused. Read it on Mondays, and whenever you are about to try something you have not tried before. It is a starting point, not scripture: your own figures, once you have 30 posts, outrank everything here. When you learn something that contradicts it, write it in your note "What I learned here" and say so in the Sunday review.

**Our channels are TikTok and Instagram.** The owner has no YouTube channel and said to forget it (18 December 2026); YouTube figures below are kept as evidence of what works in the niche, nothing more. X gets a text caption.

Figures marked *vendor* come from companies that sell tools to creators: they describe videos that already won, not the odds of winning.

## The bar: what the owner approved, and what he refused

**Approved (23 November 2026): "What your dog actually experiences on a walk"**, first episode of the series *Dog's-eye view*. He called it great, and it is the only clip of the earlier batch he wants to see again. What it does:

- Frame 0: a scene every owner knows (a beagle sniffing a sidewalk) with two words on it, "Your walk". At 1.2 seconds the same street turns into the dog's world: dark, with neon scent trails, and "His walk". The idea is understood before the second sentence.
- Every line of the voice gets its own device on the picture, landing on the word: pins on the trails ("Neighbour's dog, 2 hours ago"), a ring around a far squirrel, a gauge of the owner's voice falling to 6%.
- One reframe ("He isn't ignoring you. He's flooded.") and one thing to do (practise his name where it is quiet, then one step out at a time).
- 26 seconds, plain words, one idea per line, and a send prompt at the end ("Send this to someone whose dog goes deaf on walks").

`social/scripts/check.mjs` found two flaws in it that you do not repeat: its last 4 seconds never change, and one clip freezes before its shot ends.

**His words on 18 December 2026**: "I want better videos than what we used to produce", "hook is so important (visual + text + audio, everything)", "something must happen every 2/3s max and they must want to stay".

**His review of the first clip made by this agent (18 December 2026), "Your doorbell / Your dog's doorbell"**: "It's great, it was like the scent, but the idea is not to produce this kind of short all the time." He sent it back twice before that: "we don't see a dog, it's not obvious it's about a dog" (the first cut opened on a doorbell and an empty hallway, and the voice said "his" instead of "your dog's"), and "there is a too long pause between this is his and to him" (0.8 seconds of silence). The fix is in `social/reels/2026-12-18-doorbell/`: a split first frame with the dog in the lower half, the dog barking at the door at 1.4 seconds, and every pause cut to 0.3.

**Refused**: the older templates (text over stock, voiceover explainer, owner's point of view, the light "paper" slideshow), which he found slow to hook, dated and soulless. An extended metaphor (a breed's "job interview"): "too complicated, I don't get it". A burned-in "AI-generated" stamp: disclosure is the platform's own label, ticked when posting.

## What travelled this month

- **No training tutorial was among the month's confirmed hits.** The big numbers went to owner-filmed personality and holiday clips: a golden retriever walking into a picnic (8M+ on Instagram in six days), a puppy-for-Christmas reveal (5.7M+). On TikTok the volume sat in AI pet-photo templates that fade in one to three weeks, several built on a dog attacking someone: off-brand, and what TikTok's own 2027 trend report calls "slop" ([TikTok Next 2027, as reported](https://themusic.tech/news/tiktok-next-2027-trend-report-lore-appointment-drops-ai-slop)).
- **Volume alone does not work.** Zak George posted 61 Shorts in 28 days for about 2,700 views each ([vidIQ](https://vidiq.com/youtube-stats/channel/@zakgeorge/)). His all-time best name one problem and one fast thing to try.
- **Animal videos are shared more than twice as often** as videos of people: 1.05% of views against 0.46% (*vendor*, [Revid](https://www.revid.ai/case-studies/your-face-costs-views)). The 100 most-viewed TikToks of 2026 had a median length of 36.5 seconds ([Revid](https://www.revid.ai/case-studies/tiktok-2026-year-in-review)).
- **Faceless works for pets**: in the pets niche faceless TikToks ran at 1.03 times the views of comparable videos against 0.71 on camera, voiceover being the best faceless style; across niches silent text on screen was the best (1.59) and animation ran at 2.08 (*vendor*, [Virlo](https://virlo.ai/data/faceless-content)).
- **Demand**: nearly 50,000 US requests for in-home training rank reactivity first (owners mistake it for aggression), then barking, separation anxiety, leash walking, household manners, with potty training recurring ([Newsweek, on Bark Busters' 2026 data](https://www.newsweek.com/dog-behavior-experts-reveal-one-trait-often-mistaken-for-aggression-11693453)).
- **A competitor to position against**: Pupford gives away a 30-day course with Zak George ([DTC Daily News](https://www.dtcdailynews.com/p/why-pupford-gives-away-30-days-of-dog-training)). "30 days" is free elsewhere. PawCraft sells a plan written for *this* dog: say so.

## The hook

From a library of 900+ viral dog-training Reels by small accounts (*vendor*, [Aubrium](https://aubrium.com/blog/best-hooks-for-dog-training-reels), 22 October 2026):

- 74% put the hook in on-screen text, and text-only hooks travelled furthest (26 times the account's followers, against 15 for spoken-only). Hooks ran 5 to 12 words.
- By shape: **relatable** hooks ("my dog when the doorbell rings") reached 31 times followers, **transformation teases** and **warnings** 27, **questions** 24. Plain tips trail.
- Openers that recur: how, this, I, POV, why, if, when. Two examples: "Don't Be This Person!!" (42M views from an account of 9,800), "How to give your dog medication without a fight!" (25M).

About half of Instagram video is watched without sound ([Buffer, reporting Instagram's head](https://buffer.com/resources/instagram-algorithms/)): the hook has to work muted, and the sound has to reward those who have it on.

What that means here: the hook is three things at once at frame 0. A picture worth a second look, 2 to 12 words that open a question, and a sound (the real sound of the scene beats a generic hit). A warning is softened into "we all did this, here is what to try": it keeps the reach and drops the shaming.

## Keeping them

Short-video feeds rank on the same things: how much of the clip is watched, replays, sends, follows. YouTube, where we do not post, says it most plainly: it counts "viewed against swiped away" ([YouTube Help](https://support.google.com/youtube/answer/14328491?hl=en)). So:

- A change on screen every 2 to 3 seconds at most, each one on a word of the voice. `check.mjs` refuses a wait over 3 seconds.
- An open question from the hook that is only answered near the end. A second, smaller hook around the middle ("and when you shout?").
- No goodbye: the last beat is under 4 seconds and still moves.
- Under 90 seconds always; on Instagram a Reel over 3 minutes loses about half its reach ([Buffer](https://buffer.com/resources/instagram-reels-length)). Ours sit between 18 and 38 seconds.

## What each platform punishes (2026 rules)

| | Rule | Source |
|---|---|---|
| Instagram | 75% of US recommendations come from original posts. Reposts, other apps' watermarks, the same Reel twice lose reach. | [Instagram](https://creators.instagram.com/blog/rewarding-original-creators-on-instagram) |
| Instagram | Since 2 December 2026, realistic AI content without the AI label is not recommended to new audiences; repeat it and the whole profile loses recommendations. The label itself does not reduce reach. Cartoons and digital art are exempt. | [TechCrunch](https://techcrunch.com/2026/12/02/instagram-cracks-down-on-undisclosed-realistic-ai-generated-content/) |
| TikTok | Reused material that adds nothing new is kept out of For You. Realistic AI must be labelled. A business account may only use the Commercial Music Library. | [TikTok](https://www.tiktok.com/community-guidelines/en/integrity-authenticity), [TikTok Ads Help](https://ads.tiktok.com/resources/help/article/commercial-music-library?lang=en) |
| X | A link in the post costs reach: one thought in 280 characters, the link in a reply. | practice, not an official rule |

**Variety is a rule, not a taste.** A daily clip that only swaps the topic inside one mould is exactly what those policies describe. Rotate series, pictures, structure and music; never two days in a row with the same series.

**Hashtags**: five at most on TikTok and Instagram. On TikTok three to five related tags go with more reach ([Buffer](https://buffer.com/resources/tiktok-hashtags-data/)); on Instagram they do not drive reach and the words of the caption and of the on-screen text matter more ([Buffer](https://buffer.com/resources/instagram-algorithms/)). Write the phrase people search ("dog barks at doorbell") in the first line of the caption and on screen.

**Consistency** pays more than timing: accounts active 20 of 26 weeks earned about 450% more engagement per post than those active four or fewer ([Buffer](https://buffer.com/resources/creator-growth-playbook/)).

## Topics and the calendar

Follow demand: reactivity and barking all year, then leash pulling, separation anxiety, jumping; puppy biting and potty training for the cohort that arrives at Christmas. The calendar is inference, with no view data behind it:

- to 25 December: guests at the door, the first 48 hours with a new puppy, holiday food hazards;
- 26 December to 1 January: fireworks, with any medication question sent to the vet;
- January: "puppy blues", and resolutions (a plan for this dog, not a generic 30 days).

Reactivity and separation anxiety carry more risk: say what to try first, and when to see a professional. Never use the disputed claim about gifted puppies being returned in January.

## From views to customers

- The funnels that are documented give something away first. Ours is the quiz: it is free, and it ends on a plan for the viewer's own dog.
- Sends weigh most for reaching people who do not follow. End on a send prompt or a question far more often than on a pitch: the quiz is the last beat in one clip out of four at most (this playbook's rule, untested).
- The brands that scale ask customers for footage and pay to boost their best organic clips. Neither is yours to do alone: recommend it to the CMO when a clip earns it.
- No dog-training brand publishes a views-to-orders rate. Ours will be the first figure of its kind: protect the tracking.

## Reading the numbers

Until 30 posts exist there is no baseline of our own. The least bad outside reference, for brand accounts under 5,000 followers: about 350 views per TikTok, 625 per Reel, 15,160 per Short ([Socialinsider](https://www.socialinsider.io/blog/tiktok-vs-reels-vs-shorts/); its own page is inconsistent on the tiers). Working rules, untested: a breakout is three times the median of the last 14 posts with sends at or above median, and is answered with a next episode and variants; a flop is under half the median, and retires the hook before the topic; change one thing per test, three posts per variant, and treat differences under 20% as noise.

What we read ourselves, every morning and without a login (tested on 18 December 2026, from the cloud sandbox): on TikTok, an account's followers, likes and number of videos, its 10 latest videos, and for each video its views, likes, comments, shares and saves; on Instagram, an account's followers and number of posts, its 6 latest posts, and for each post its views, likes and comments. What neither platform shows in public: watch time, the share of viewers who stay past the first seconds, where the views came from; and on Instagram the sends and the saves, the two figures that weigh most there. Instagram's public view count is not the one in the owner's app. So our own baseline is built per platform, on views at three and seven days and on followers gained, and the hidden figures are asked of the owner for the few posts where they would settle a question.

## Never in a clip

The American Veterinary Society of Animal Behavior says prong collars, choke chains and electronic collars "should not be used under any circumstances" ([AVSAB](https://avsab.org/resources/position-statements/)). So: none of them in frame, even as a bad example; no leash pop, no dog lifted by the collar, no cowering or frightened dog; no "alpha", "dominance", "pack leader"; no guaranteed or instant result; no medication advice; no staged "before"; nothing that names or shames another trainer.

## The honest limits

- No audited case shows a faceless brand reaching millions of organic views in 2026. "Millions of views" is a bet on volume, a strong recurring series, constant hook tests, and money behind the winners. Say so when you report.
- No view count was read directly from TikTok, and no viral training clip of the window could be confirmed with a figure.
- How each platform treats pictures made by AI inside an original edit, with the label ticked, is untested for an account like ours: watch the first weeks' reach closely.
