# PawCraft blog: editorial plan

Researched on 2026-12-07 with DataForSEO (Google US, English). The live queue the daily task reads is [`editorial-plan.json`](editorial-plan.json); this page is the readable overview of the same list.

## How the topics were picked

- **Seeds**: 28 dog-training problems and question forms ("dog pulling on leash", "puppy biting", "why does my dog", "my dog won't", "week old puppy", "how to train a"…). About 7,400 suggestions came back, grouped into 1,500+ keyword clusters (Google treats the variants of one cluster as the same search).
- **Filters**: keyword difficulty 30 or less (most topics are under 10), at least 90 searches a month, informational intent, training and behavior only. Health and vet questions (vomiting, itching, seizures…) are left out: they are off-topic for a training brand and Google holds them to a higher bar.
- **Competition, honestly**: keyword difficulty is low, but the pages that rank for the general topics sit on strong sites (average domain rank 400 to 750 out of 1,000) and most of these searches show an AI Overview. A new site wins first where the search is narrow: breed rankings built from our own data, and breed-specific questions. That is why the queue opens with those (see below).
- **Volumes** are DataForSEO's cluster volumes: the post targets the whole cluster (primary + secondary keywords), not one exact phrase.

## The mix: rankings, long tail and authority posts

1. **Breed rankings first** (5 posts, `format: ranked-list`): "lazy dog breeds" (5,400/mo), "calm dog breeds" (3,600), "easy to train dogs" (2,900), "best dogs for first time owners" (2,400), "most stubborn dog breeds" (720). Each ranks our 100 breeds with `scripts/blog/breed-scores.ts`, so the list is our own data, and links every breed guide.
2. **Then one long-tail breed post, one general post, in turn** (24 breed posts, `format: breed-post`). Researched on 2026-12-07: 22 question and problem patterns (puppy training, potty training, barking, biting, separation anxiety, "are X aggressive", "are X easy to train", exercise…) crossed with 95 breed names and nicknames, 1,980 searches checked, 457 with 90+ searches a month. The pages that rank for them have almost no backlinks (a median of 2 referring domains; 77% have fewer than 10), so they are winnable.
3. **What the breed posts target, and what they do not**: each breed guide (`/dogs/<breed>`) is titled "<Breed> Training Guide" and owns the big "<breed> training" search (German Shepherd 27,100/mo, Border Collie 12,100, Golden Retriever 8,100). Blog posts go after the narrower searches around it: puppy training (German Shepherd puppy 3,600, Cane Corso puppy 2,900), "are X aggressive" (Chow Chow 2,400, Dalmatian 2,400, Rottweiler, Husky, Doberman, Cane Corso 1,900 each), breed barking and potty training. Each links up to its breed guide. The old "How to Train a Husky / Chihuahua / Yorkie…" topics were retargeted this way. Pit bulls have no breed guide, so "pit bull training" (14,800/mo) gets a full guide post.
4. **General posts** (puppy schedules, biting, crate, potty, barking, reactivity, commands) fill every other day; the two pillar pages (potty training and crate training, complete guides) stay last so they can link every post of their cluster.
5. **Not in the plan, worth doing on the breed guides**: "are <breed>s easy to train" (Golden Retriever 720/mo, German Shepherd 590, Beagle 390, Rottweiler, Dachshund, Doberman, Chihuahua, Shih Tzu 320 each) and "how much exercise does a <breed> need" are best answered by a FAQ on each breed guide, from its scores.

**97 topics** (19 published, 78 planned), about 221,540 searches a month on the primary keywords alone. At one post a day from December 8, the queue lasts until about March 8, 2027.

## Topics by category

- **Leash & walking**: 5 topics
- **Biting & mouthing**: 4 topics
- **Puppy training**: 4 topics
- **Crate training**: 9 topics
- **Potty training**: 9 topics
- **Training by breed**: 29 topics
- **Behavior problems**: 10 topics
- **Barking & whining**: 6 topics
- **Reactivity & aggression**: 8 topics
- **Commands & tricks**: 13 topics

## The queue

| # | Post | Primary keyword | Category | Type | Status |
|---|------|-----------------|----------|------|--------|
| 1 | How to Stop a Dog From Pulling on the Leash | how to stop dog from pulling on leash (1,600/mo, KD 2) | Leash & walking | How-to | published 2026-12-01 |
| 2 | When Do Puppies Stop Biting? An Age-by-Age Timeline | when do puppies stop biting (2,900/mo, KD 2) | Biting & mouthing | How-to | published 2026-12-02 |
| 3 | 8-Week-Old Puppy Schedule: A Realistic Daily Routine | 8 week old puppy schedule (590/mo, KD 2) | Puppy training | How-to | published 2026-12-03 |
| 4 | Puppy Crying in the Crate at Night: What to Do | puppy crying at night in crate (1,600/mo, KD 0) | Crate training | How-to | published 2026-12-04 |
| 5 | How to Stop a Puppy From Biting: 7 Steps That Work | how to stop puppy from biting (14,800/mo, KD 10) | Biting & mouthing | How-to | published 2026-12-05 |
| 6 | Puppy Potty Training Schedule by Age (8 Weeks to 6 Months) | puppy potty training schedule (4,400/mo, KD 1) | Potty training | How-to | published 2026-12-06 |
| 7 | The Laziest Dog Breeds: 10 Low-Energy Dogs, Ranked | lazy dog breeds (5,400/mo, KD 0) | Training by breed | Ranked list | published 2026-12-07 |
| 8 | The Calmest Dog Breeds: Small and Large Dogs, Ranked | calm dog breeds (3,600/mo, KD 8) | Training by breed | Ranked list | published 2026-12-08 |
| 9 | Best Dogs for First-Time Owners: 10 Forgiving Breeds | best dogs for first time owners (2,400/mo, KD 6) | Training by breed | Ranked list | published 2026-12-09 |
| 10 | Easiest Dog Breeds to Train: 10 Fast Learners, Ranked | easy to train dogs (2,900/mo, KD 0) | Training by breed | Ranked list | published 2026-12-10 |
| 11 | The Most Stubborn Dog Breeds (and How to Train Them) | most stubborn dog breeds (720/mo, KD 0) | Training by breed | Ranked list | published 2026-12-11 |
| 12 | Leash Training a Puppy: Step by Step (Even if They Won't Walk) | leash training a puppy (2,900/mo, KD 15) | Leash & walking | How-to | published 2026-12-12 |
| 13 | Pit Bull Training: A Force-Free Plan From Puppy to Adult | pit bull training (14,800/mo, KD 0) | Training by breed | Breed post | published 2026-12-13 |
| 14 | How Long Does It Take to Potty Train a Puppy? | how long does it take to potty train a puppy (5,400/mo, KD 9) | Potty training | How-to | published 2026-12-14 |
| 15 | German Shepherd Puppy Training: The First 6 Months | german shepherd puppy training (3,600/mo, KD 0) | Training by breed | Breed post | published 2026-12-15 |
| 16 | How to Stop a Dog From Jumping on People | how to stop a dog from jumping on people (1,600/mo, KD 2) | Behavior problems | How-to | published 2026-12-16 |
| 17 | Leash Reactivity Training: How to Calm a Reactive Dog on Walks | dog leash reactivity training (1,900/mo, KD 0) | Reactivity & aggression | How-to | published 2026-12-17 |
| 18 | How to Stop Your Dog Barking at Other Dogs on Walks | how to stop your dog barking at other dogs (720/mo, KD 0) | Reactivity & aggression | How-to | published 2026-12-18 |
| 19 | How to Teach a Dog to Heel | how to teach a dog to heel (1,000/mo, KD 4) | Leash & walking | How-to | published 2026-12-19 |
| 20 | Are Chow Chows Aggressive? What Their Temperament Really Means | are chow chows aggressive (2,400/mo, KD 0) | Training by breed | Breed post | planned |
| 21 | Dog Barking at Night: Why It Happens and How to Stop It | dog barking at night (1,900/mo, KD 0) | Barking & whining | How-to | planned |
| 22 | Chihuahua Barking: Why They Bark So Much and How to Stop It | chihuahua barking (2,900/mo, KD 0) | Training by breed | Breed post | planned |
| 23 | Cane Corso Puppy Training: The First 6 Months | cane corso puppy training (2,900/mo, KD 4) | Training by breed | Breed post | planned |
| 24 | How to Teach a Dog to Come When Called (Reliable Recall) | how to teach a dog to come when called (1,300/mo, KD 6) | Commands & tricks | How-to | planned |
| 25 | Are Dalmatians Aggressive? What Their Temperament Really Means | are dalmatians aggressive (2,400/mo, KD 0) | Training by breed | Breed post | planned |
| 26 | Crate Training a Puppy: Schedule for Day and Night | crate training a puppy schedule (1,600/mo, KD 6) | Crate training | How-to | planned |
| 27 | English Bulldog Puppy Training: The First 6 Months | english bulldog puppy training (1,900/mo, KD 0) | Training by breed | Breed post | planned |
| 28 | Potty Training a Puppy With Pee Pads (and Moving Outside Later) | potty training a puppy with puppy pads (4,400/mo, KD 6) | Potty training | How-to | planned |
| 29 | Are Rottweilers Aggressive? What Their Temperament Really Means | are rottweilers aggressive (1,900/mo, KD 2) | Training by breed | Breed post | planned |
| 30 | How to Stop a Dog From Digging | how to stop a dog from digging (5,400/mo, KD 2) | Behavior problems | How-to | planned |
| 31 | Beagle Barking and Howling: Why It Happens and What Helps | beagle barking (1,300/mo, KD 0) | Training by breed | Breed post | planned |
| 32 | How to Stop Resource Guarding in Dogs | how to stop a dog from resource guarding (1,000/mo, KD 4) | Reactivity & aggression | How-to | planned |
| 33 | Doberman Puppy Training: The First 6 Months | doberman puppy training (1,600/mo, KD 0) | Training by breed | Breed post | planned |
| 34 | How to Stop a Dog From Chewing Everything | how to stop a dog from chewing everything (1,000/mo, KD 7) | Behavior problems | How-to | planned |
| 35 | Are Huskies Aggressive? What Their Temperament Really Means | are huskies aggressive (1,900/mo, KD 0) | Training by breed | Breed post | planned |
| 36 | Why Does My Dog Follow Me Everywhere? | why does my dog follow me everywhere (4,400/mo, KD 9) | Behavior problems | How-to | planned |
| 37 | How to Potty Train a Yorkie (Small Bladder, Big Plan) | yorkie potty training (320/mo, KD 0) | Training by breed | Breed post | planned |
| 38 | How to Get Your Dog to Stop Barking: A Trainer's Method | how to get my dog to stop barking (3,600/mo, KD 7) | Barking & whining | How-to | planned |
| 39 | Labrador Puppy Training: The First 6 Months | labrador puppy training (1,000/mo, KD 0) | Training by breed | Breed post | planned |
| 40 | Are German Shepherds Aggressive? What Their Temperament Really Means | are german shepherds aggressive (1,900/mo, KD 0) | Training by breed | Breed post | planned |
| 41 | 10-Week-Old Puppy Schedule: Sample Day and What Changes | 10 week old puppy schedule (320/mo, KD 0) | Puppy training | How-to | planned |
| 42 | French Bulldog Potty Training: A Schedule That Works | french bulldog potty training (390/mo, KD 0) | Training by breed | Breed post | planned |
| 43 | Puppy Separation Anxiety: How to Prevent It Early | puppy separation anxiety training (880/mo, KD 9) | Behavior problems | How-to | planned |
| 44 | Golden Retriever Puppy Training: The First 6 Months | golden retriever puppy training (880/mo, KD 0) | Training by breed | Breed post | planned |
| 45 | Crate Training a Dog With Separation Anxiety | crate training a dog with separation anxiety (390/mo, KD 1) | Crate training | How-to | planned |
| 46 | Are Dobermans Aggressive? What Their Temperament Really Means | are dobermans aggressive (1,900/mo, KD 0) | Training by breed | Breed post | planned |
| 47 | How to Potty Train a Dachshund (and Why It Takes Longer) | how to potty train a dachshund (390/mo, KD 0) | Training by breed | Breed post | planned |
| 48 | How to Train a Stubborn Dog (That Doesn't Listen) | how to train a stubborn dog (320/mo, KD 0) | Commands & tricks | How-to | planned |
| 49 | Border Collie Puppy Training: The First 6 Months | border collie puppy training (880/mo, KD 0) | Training by breed | Breed post | planned |
| 50 | Puppy Biting Aggressively: Normal Play or a Real Problem? | my puppy keeps biting me aggressively (320/mo, KD 3) | Biting & mouthing | How-to | planned |
| 51 | Are Cane Corsos Aggressive? What Their Temperament Really Means | are cane corsos aggressive (1,900/mo, KD 0) | Training by breed | Breed post | planned |
| 52 | How to Stop a Puppy From Biting the Leash | how to stop puppy from biting leash (260/mo, KD 4) | Leash & walking | How-to | planned |
| 53 | Rottweiler Puppy Training: The First 6 Months | rottweiler puppy training (880/mo, KD 0) | Training by breed | Breed post | planned |
| 54 | What Is a Reactive Dog? Signs, Causes and What Helps | what is a reactive dog (1,600/mo, KD 18) | Reactivity & aggression | How-to | planned |
| 55 | Are Poodles Aggressive? What Their Temperament Really Means | are poodles aggressive (1,600/mo, KD 0) | Training by breed | Breed post | planned |
| 56 | 12-Week-Old Puppy Schedule (3 Months Old) | 12 week puppy schedule (320/mo, KD 1) | Puppy training | How-to | planned |
| 57 | Belgian Malinois Puppy Training: The First 6 Months | belgian malinois puppy training (720/mo, KD 0) | Training by breed | Breed post | planned |
| 58 | How to Stop a Dog From Whining | how to stop my dog from whining (480/mo, KD 2) | Barking & whining | How-to | planned |
| 59 | Australian Shepherd Puppy Training: The First 6 Months | australian shepherd puppy training (720/mo, KD 0) | Training by breed | Breed post | planned |
| 60 | How to Stop Food Aggression in Dogs | how to stop food aggression in dogs (1,300/mo, KD 8) | Reactivity & aggression | How-to | planned |
| 61 | Why Does My Dog Pee on My Bed? (and How to Stop It) | why does my dog pee on my bed (3,600/mo, KD 0) | Potty training | How-to | planned |
| 62 | Dog Won't Pee Outside but Pees Inside? Here's Why | my dog won't pee outside but will inside (260/mo, KD 0) | Potty training | How-to | planned |
| 63 | How to Stop Your Dog Barking at Strangers and Visitors | how to get my dog to stop barking at people (720/mo, KD 7) | Barking & whining | How-to | planned |
| 64 | Dog Won't Stop Barking in the Crate: What to Do | dog won't stop barking in crate (590/mo, KD 0) | Crate training | How-to | planned |
| 65 | How to Teach Your Dog 'Leave It' and 'Drop It' | how to teach dog leave it (720/mo, KD 2) | Commands & tricks | How-to | planned |
| 66 | How to Teach a Dog to Stay | how to teach dog to stay (2,900/mo, KD 10) | Commands & tricks | How-to | planned |
| 67 | Crate Training an Adult Dog: A Gentle Step-by-Step Plan | crate training adult dog (880/mo, KD 0) | Crate training | How-to | planned |
| 68 | How to Stop a Dog From Running Away | how to train dog not to run away (390/mo, KD 0) | Behavior problems | How-to | planned |
| 69 | How to Stop a Dog From Jumping the Fence | how to stop a dog from jumping the fence (590/mo, KD 0) | Behavior problems | How-to | planned |
| 70 | How to Stop a Dog From Jumping on the Counter | how to stop dog from jumping on counter (320/mo, KD 0) | Behavior problems | How-to | planned |
| 71 | Why Does My Dog Nibble on Me? | why does my dog nibble on me (1,600/mo, KD 0) | Biting & mouthing | How-to | planned |
| 72 | How to Bell Train a Puppy to Ask to Go Outside | how to bell train a puppy (390/mo, KD 7) | Potty training | How-to | planned |
| 73 | How to Stop a Dog From Peeing When Excited | how to stop my dog from peeing when excited (210/mo, KD 1) | Potty training | How-to | planned |
| 74 | Off-Leash Training: How to Train Your Dog Off Leash Safely | how to train dog off leash (390/mo, KD 0) | Leash & walking | How-to | planned |
| 75 | 4-Month-Old Puppy Schedule: Daily Routine and Training Goals | 4 month old puppy schedule (320/mo, KD 0) | Puppy training | How-to | planned |
| 76 | Crate Training Games for Puppies and Dogs | crate training games for puppies (320/mo, KD 0) | Crate training | How-to | planned |
| 77 | Is Crate Training Cruel? What Trainers Actually Think | is crate training cruel (320/mo, KD 10) | Crate training | How-to | planned |
| 78 | Leaving Your Dog in a Crate While at Work: Is It OK? | dog in crate while at work (260/mo, KD 0) | Crate training | How-to | planned |
| 79 | How to Calm Your Dog Down: 9 Methods That Work | how to calm my dog down (590/mo, KD 9) | Behavior problems | How-to | planned |
| 80 | How to Teach a Dog 'Place' (Go to Your Bed) | how to teach a dog place (390/mo, KD 2) | Commands & tricks | How-to | planned |
| 81 | How to Teach a Dog to Lie Down | how to teach a dog to lay down (2,400/mo, KD 0) | Commands & tricks | How-to | planned |
| 82 | How to Clicker Train a Dog: A Beginner's Guide | how to clicker train a dog (1,000/mo, KD 15) | Commands & tricks | How-to | planned |
| 83 | Fear Aggression in Dogs: Signs and Training | fear based aggression in dogs (590/mo, KD 0) | Reactivity & aggression | How-to | planned |
| 84 | My Dog Is Aggressive to Other Dogs: What to Do | how to stop my dog attacking other dogs (140/mo, KD 0) | Reactivity & aggression | How-to | planned |
| 85 | Why Does My Dog Bark at Everything? | why does my dog bark at everything (880/mo, KD 21) | Barking & whining | How-to | planned |
| 86 | How to Stop a Dog Barking When You Leave | how to stop my dog from barking when i leave (140/mo, KD 8) | Barking & whining | How-to | planned |
| 87 | How to Stop a Dog From Humping | how to stop my dog from humping (260/mo, KD 4) | Behavior problems | How-to | planned |
| 88 | How to Teach Your Dog Their Name | how to teach your dog their name (1,000/mo, KD 5) | Commands & tricks | How-to | planned |
| 89 | How to Teach a Dog to Shake (Give Paw) | how to teach a dog to shake (1,300/mo, KD 5) | Commands & tricks | How-to | planned |
| 90 | How to Teach a Dog to Roll Over | how to teach dog to roll over (2,900/mo, KD 0) | Commands & tricks | How-to | planned |
| 91 | How to Teach a Dog to Fetch (Even if They Don't Bring It Back) | how to teach a dog to fetch (2,900/mo, KD 1) | Commands & tricks | How-to | planned |
| 92 | How to Teach a Dog to Speak (and Be Quiet) | how to teach dog to speak (1,900/mo, KD 4) | Commands & tricks | How-to | planned |
| 93 | How to Teach a Dog to Play Dead | how to teach a dog to play dead (880/mo, KD 0) | Commands & tricks | How-to | planned |
| 94 | Does Neutering a Dog Help With Aggression? | does neutering a dog help with aggression (390/mo, KD 4) | Reactivity & aggression | How-to | planned |
| 95 | Dog Peeing in the House All of a Sudden? Causes and Fixes | how to stop my dog from peeing in the house (1,600/mo, KD 19) | Potty training | How-to | planned |
| 96 | How to Potty Train a Puppy: The Complete Guide | how to potty train a dog (33,100/mo, KD 11) | Potty training | How-to | planned |
| 97 | How to Crate Train a Dog: The Complete Guide | how to crate train a dog (18,100/mo, KD 10) | Crate training | How-to | planned |

## Briefs

### 1. How to Stop a Dog From Pulling on the Leash

- Slug: `/blog/how-to-stop-dog-pulling-on-leash`
- Primary: how to stop dog from pulling on leash (1,600/mo, KD 2)
- Secondary: how to get dog to stop pulling on leash (720/mo, KD 7); train dog to not pull on leash (390/mo, KD 10); how to train dog to walk on leash without pulling (260/mo, KD 12); how to stop puppy from pulling on leash (260/mo, KD 7); loose leash walking training (320/mo, KD 14); dog pulls on leash when walking (210/mo, KD 0)
- Angle: Why pulling works for the dog, then a 2-week loose-leash method (stop-and-stand, direction changes, reward position). Equipment honestly (front-clip harness vs. collars). Link to the leash quiz.

### 2. When Do Puppies Stop Biting? An Age-by-Age Timeline

- Slug: `/blog/when-do-puppies-stop-biting`
- Primary: when do puppies stop biting (2,900/mo, KD 2)
- Secondary: what age do puppies stop biting (260/mo, KD 7); when will my puppy stop biting (390/mo, KD 7); puppy biting phase (260/mo, KD 6); how long does the puppy biting stage last (260/mo, KD 5); puppy won't stop biting (590/mo, KD 9)
- Angle: Timeline 8 weeks to 7 months (teething vs. play biting), what speeds it up, red flags that are not normal.

### 3. 8-Week-Old Puppy Schedule: A Realistic Daily Routine

- Slug: `/blog/8-week-old-puppy-schedule`
- Primary: 8 week old puppy schedule (590/mo, KD 2)
- Secondary: 8 week puppy schedule (590/mo, KD 1); puppy schedule (1,600/mo, KD 0); new puppy schedule (140/mo, KD 0); puppy daily schedule (210/mo, KD 0); 8 week old puppy training (210/mo, KD 0); how often do 8 week old puppies pee (320/mo, KD 8)
- Angle: Hour-by-hour sample day (table), night plan, potty intervals, nap needs (18-20 h), first training minutes. Working-owner variant.

### 4. Puppy Crying in the Crate at Night: What to Do

- Slug: `/blog/puppy-crying-in-crate-at-night`
- Primary: puppy crying at night in crate (1,600/mo, KD 0)
- Secondary: puppy whining in crate (2,400/mo, KD 0); how to stop puppy from crying in crate (880/mo, KD 0); puppy first night in crate crying (320/mo, KD 0); puppy won't stop crying in crate (590/mo, KD 0); how to keep puppies from crying at night (720/mo, KD 0)
- Angle: Tell potty-need crying from protest crying, crate placement beside the bed, night potty breaks by age, what not to do.

### 5. How to Stop a Puppy From Biting: 7 Steps That Work

- Slug: `/blog/how-to-stop-puppy-biting`
- Primary: how to stop puppy from biting (14,800/mo, KD 10)
- Secondary: how to stop puppy from biting hands (720/mo, KD 17); puppy biting hands (590/mo, KD 28); how to discipline puppy biting (320/mo, KD 10); puppy biting everything (390/mo, KD 11); how to stop puppy biting everything (260/mo, KD 17)
- Angle: Steps: redirect, end play, nap schedule (overtired = bitey), chew menu, teach a calm default. Link to the biting timeline post.

### 6. Puppy Potty Training Schedule by Age (8 Weeks to 6 Months)

- Slug: `/blog/puppy-potty-training-schedule`
- Primary: puppy potty training schedule (4,400/mo, KD 1)
- Secondary: puppy potty training schedule by age (390/mo, KD 1); potty training 8 week old puppy (210/mo, KD 0); how often does a 10 week old puppy pee (170/mo, KD 9); dog potty training tips (22,200/mo, KD 21)
- Angle: Table of potty intervals by age, the trigger moments (wake, play, eat), accident protocol.

### 7. The Laziest Dog Breeds: 10 Low-Energy Dogs, Ranked

- Slug: `/blog/laziest-dog-breeds`
- Format: `ranked-list` (STYLE-GUIDE.md, "Ranked list")
- Primary: lazy dog breeds (5,400/mo, KD 0)
- Secondary: laziest dog breed (5,400/mo, KD 1); laziest dog breeds (2,400/mo, KD 0); large lazy dog breeds (880/mo, KD 0); small lazy dog breeds (720/mo, KD 1); what is the laziest dog breed (720/mo, KD 0); lazy dog breeds medium (210/mo, KD 0); lazy dog breeds that can be left alone (140/mo, KD 0)
- Angle: Ranked list from our own breed scores. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts laziest --limit 10` for the top 10, then `--min-weight 50 --limit 5` and `--max-weight 25 --limit 5` for short 'laziest large dogs' and 'laziest small dogs' tables (the big searches after the main one). 'How we ranked them': the Energy level score on each breed guide, ties broken by daily exercise minutes. Angle: low energy is not no exercise (give each breed's minutes), several of these breeds are flat-faced and struggle in heat (cite a vet or AVMA source), lazy is not the same as easy to train (show Trainability). Link every breed on first mention, the calmest-breeds post, a schedule post and an exercise or alone-time tool.

### 8. The Calmest Dog Breeds: Small and Large Dogs, Ranked

- Slug: `/blog/calmest-dog-breeds`
- Format: `ranked-list` (STYLE-GUIDE.md, "Ranked list")
- Primary: calm dog breeds (3,600/mo, KD 8)
- Secondary: calm small dog breeds (2,400/mo, KD 0); calmest dog breeds (1,900/mo, KD 14); what is the calmest dog breed (880/mo, KD 14); calm medium dog breeds (720/mo, KD 15); calmest large dog breeds (590/mo, KD 0); calmest hypoallergenic dog breeds (260/mo, KD 14)
- Angle: Ranked list about temperament, not energy, so it does not repeat the laziest-breeds post. Two lists: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts calmest --max-weight 40 --limit 10` (calmest small dogs, its own H2 because 'calm small dog breeds' is searched 2,400 times a month) and `npx tsx --env-file .env.local scripts/blog/breed-scores.ts calmest --min-weight 50 --limit 8` (calmest large dogs). 'How we ranked them': average of (100 minus Energy level), Patience and (100 minus Prey drive), all from our breed guides. Say which breeds are also on the laziest list and link that post. Section on calm being partly taught (settle on a mat, 'place', enough sleep), with the calming and exercise tools. Link every breed on first mention.

### 9. Best Dogs for First-Time Owners: 10 Forgiving Breeds

- Slug: `/blog/best-dogs-for-first-time-owners`
- Format: `ranked-list` (STYLE-GUIDE.md, "Ranked list")
- Primary: best dogs for first time owners (2,400/mo, KD 6)
- Secondary: best dog breeds for first time owners (1,600/mo, KD 4); good dogs for first time owners (2,400/mo, KD 3); dogs for first-time owners (720/mo, KD 4); low-maintenance dogs for first time owners (590/mo, KD 3); best small dog for first-time owners (140/mo, KD 0); are beagles good for first time dog owners (140/mo, KD 13)
- Angle: Ranked list. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts first-time-owners --limit 10`; for the 'breeds to wait on for your first dog' section use `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --by score_beginner_friendly --asc --limit 6`. 'How we ranked them': the 'For beginners' score on each breed guide, ties broken by Trainability. Angle: what makes a breed forgiving (trainability, moderate energy, tolerance of mistakes), and that a beginner breed still needs a plan (link the puppy schedule, potty and biting posts). Show grooming and exercise honestly in the comparison table (doodles and poodles need regular grooming). Answer 'are beagles good for first-time owners' in the FAQ from the Beagle breed data. Link every breed on first mention and the puppy quiz once.

### 10. Easiest Dog Breeds to Train: 10 Fast Learners, Ranked

- Slug: `/blog/easiest-dog-breeds-to-train`
- Format: `ranked-list` (STYLE-GUIDE.md, "Ranked list")
- Primary: easy to train dogs (2,900/mo, KD 0)
- Secondary: easiest dog breeds to train (1,300/mo, KD 1); dog breeds that are easy to train (1,300/mo, KD 1); what dogs are easy to train (880/mo, KD 3); small dog breeds that are calm and easy to train (720/mo, KD 5); small dogs easy to train (480/mo, KD 0); dogs that are easy to potty train (720/mo, KD 0)
- Angle: Ranked list. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts easiest-to-train --limit 10`, plus `npx tsx --env-file .env.local scripts/blog/breed-scores.ts easiest-to-train --max-weight 25 --limit 5` for an 'easiest small dogs to train' table. 'How we ranked them': the Trainability score on each breed guide, ties broken by how much the breed works for praise. Key honesty point: easy to train is not easy to live with. Border Collie and Belgian Malinois top the list but score very low for beginners and need 2 to 3 hours of exercise; put Energy and 'For beginners' in the table and say who each breed suits. Short section on potty training (no breed score for it: say size, schedule and consistency matter more, link the potty posts). Link every breed on first mention and the first-time-owners post.

### 11. The Most Stubborn Dog Breeds (and How to Train Them)

- Slug: `/blog/most-stubborn-dog-breeds`
- Format: `ranked-list` (STYLE-GUIDE.md, "Ranked list")
- Primary: most stubborn dog breeds (720/mo, KD 0)
- Secondary: stubborn dog breeds (320/mo, KD 0); what are the most stubborn dog breeds (210/mo, KD 0); least stubborn dog breeds (50/mo, KD 0)
- Angle: Ranked list. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts most-stubborn --limit 10`. 'How we ranked them': average of the Independence score and (100 minus Trainability) from each breed guide. Angle: 'stubborn' usually means bred to work away from people (sled dogs, scent hounds, guardians, terriers), so each entry says what the breed was bred for and what actually motivates it (food, sniffing, distance) as its training tip. Comparison table with exercise and max hours alone. Link the how-to-train-a-stubborn-dog post and the breed training posts (husky, dachshund) once they are live, the easiest-to-train post for the 'least stubborn' FAQ, and a training tool. Link every breed on first mention.

### 12. Leash Training a Puppy: Step by Step (Even if They Won't Walk)

- Slug: `/blog/leash-training-a-puppy`
- Primary: leash training a puppy (2,900/mo, KD 15)
- Secondary: how to leash train a puppy (1,900/mo, KD 14); teaching a puppy to walk on a leash (590/mo, KD 19); when to start leash training puppy (260/mo, KD 4); puppy leash training tips (390/mo, KD 17); puppy won't walk on leash (140/mo, KD 0)
- Angle: Collar/harness intro indoors, first walks, puppies that plant and refuse, pulling prevention from day one.

### 13. Pit Bull Training: A Force-Free Plan From Puppy to Adult

- Slug: `/blog/pit-bull-training`
- Format: `breed-post` (STYLE-GUIDE.md, "Breed post")
- Primary: pit bull training (14,800/mo, KD 0)
- Secondary: pitbull training (14,800/mo, KD 0); are pitbulls aggressive (2,900/mo, KD 12); how to train a pitbull (480/mo, KD 0); pitbull puppy training (390/mo, KD 0); how much exercise does a pitbull need (170/mo, KD 0)
- Angle: Breed post (guide variant: there is no 'pit bull' breed guide, so this post may target the training search). 'Pit bull' is a type, not one breed: say so and link /dogs/american-staffordshire-terrier and /dogs/staffordshire-bull-terrier (data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed american-staffordshire-terrier` and `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed staffordshire-bull-terrier`). Plan: socialization, polite greetings with a strong, enthusiastic dog, leash manners, careful dog-to-dog introductions, enrichment and exercise. Answer 'are pit bulls aggressive' honestly in its own section with AVMA's review on breed and bite risk; one neutral line on breed-specific laws at most.

### 14. How Long Does It Take to Potty Train a Puppy?

- Slug: `/blog/how-long-does-it-take-to-potty-train-a-puppy`
- Primary: how long does it take to potty train a puppy (5,400/mo, KD 9)
- Secondary: how long does it take to house train a puppy (3,600/mo, KD 8); how long to potty train a puppy (1,900/mo, KD 10); how long to housebreak a puppy (320/mo, KD 13)
- Angle: Honest ranges by age/size/breed, what slows it down, milestones week by week.

### 15. German Shepherd Puppy Training: The First 6 Months

- Slug: `/blog/german-shepherd-puppy-training`
- Format: `breed-post` (STYLE-GUIDE.md, "Breed post")
- Primary: german shepherd puppy training (3,600/mo, KD 0)
- Secondary: how to train a german shepherd puppy (880/mo, KD 0); are german shepherds easy to train (590/mo, KD 2); german shepherd biting (590/mo, KD 0); how much exercise does a german shepherd need (320/mo, KD 0); german shepherd separation anxiety (140/mo, KD 1)
- Angle: Breed post, puppy variant. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed german-shepherd`; link /dogs/german-shepherd early as the full German Shepherd training guide (it owns the 'german shepherd training' search, so this post stays on the puppy months). Age table from 8 weeks to 6 months with the breed-specific focus at each stage. Breed focus: a mouthy herding puppy (biting is the first problem), vocal, attached to one person (alone-time training early), wary of strangers if under-socialized; adolescence from the breed data. Link the general puppy posts (schedule, biting, potty, crate) instead of repeating them.

### 16. How to Stop a Dog From Jumping on People

- Slug: `/blog/how-to-stop-dog-jumping-on-people`
- Primary: how to stop a dog from jumping on people (1,600/mo, KD 2)
- Secondary: how to train a dog not to jump on people (1,600/mo, KD 3); how to stop a dog from jumping (720/mo, KD 0); how to stop dog from jumping on you when excited (320/mo, KD 0); dog training for jumping up (260/mo, KD 2)
- Angle: Why dogs jump (greeting), four-on-the-floor, guest protocol with leash, consistency rules for the family.

### 17. Leash Reactivity Training: How to Calm a Reactive Dog on Walks

- Slug: `/blog/leash-reactivity-training`
- Primary: dog leash reactivity training (1,900/mo, KD 0)
- Secondary: leash reactive dog (720/mo, KD 0); how to calm a reactive dog on a walk (210/mo, KD 0); leash reactivity training (260/mo, KD 0); training a reactive dog (210/mo, KD 6); aggressive dog on leash (390/mo, KD 0)
- Angle: Threshold distance, look-at-that, U-turns, choosing walk routes; when to hire a behaviorist.

### 18. How to Stop Your Dog Barking at Other Dogs on Walks

- Slug: `/blog/how-to-stop-dog-barking-at-other-dogs`
- Primary: how to stop your dog barking at other dogs (720/mo, KD 0)
- Secondary: dog reactivity to other dogs (210/mo, KD 13); how to stop my dog being aggressive with other dogs (110/mo, KD 0)
- Angle: Frustrated greeter vs. fearful dog, distance work, engagement games. Link to leash reactivity post.

### 19. How to Teach a Dog to Heel

- Slug: `/blog/how-to-teach-a-dog-to-heel`
- Primary: how to teach a dog to heel (1,000/mo, KD 4)
- Secondary: how to teach heel to dog (260/mo, KD 3)
- Angle: Heel vs. loose leash walking, luring the position, adding steps, using it on walks.

### 20. Are Chow Chows Aggressive? What Their Temperament Really Means

- Slug: `/blog/are-chow-chows-aggressive`
- Format: `breed-post` (STYLE-GUIDE.md, "Breed post")
- Primary: are chow chows aggressive (2,400/mo, KD 0)
- Secondary: chow chow dog aggressive (880/mo, KD 0); chow chow biting (110/mo, KD 0); chow chow puppy training (260/mo, KD 0)
- Angle: Breed post, question variant. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed chow-chow` (guarding instinct, sociability, good with dogs and kids, adolescence warning); link /dogs/chow-chow early. Honest short answer first, then what the breed was bred for, what our scores say, what research says about breed and aggression (AVMA's review on breed and bite risk), the situations where a Chow Chow may react and the early warning signs, raising one well, and when to see a vet and a qualified behavior professional. Breed focus: aloof and guarding (guarding instinct 80), low tolerance of other dogs and of handling, why socialization before 16 weeks matters so much for this breed. No fear-mongering, no 'dangerous breeds' lists. Link the reactivity and aggression posts.

### 21. Dog Barking at Night: Why It Happens and How to Stop It

- Slug: `/blog/dog-barking-at-night`
- Primary: dog barking at night (1,900/mo, KD 0)
- Secondary: dog won't stop barking at night (320/mo, KD 11); how to stop my dog from barking at night (260/mo, KD 4); why does my dog keep barking at night (170/mo, KD 5)
- Angle: Causes (noise, potty, boredom, age), bedroom setup, evening exercise, when it's a vet question.

### 22. Chihuahua Barking: Why They Bark So Much and How to Stop It

- Slug: `/blog/chihuahua-barking`
- Format: `breed-post` (STYLE-GUIDE.md, "Breed post")
- Primary: chihuahua barking (2,900/mo, KD 0)
- Secondary: are chihuahuas aggressive (1,600/mo, KD 0); are chihuahuas easy to train (320/mo, KD 0); chihuahua separation anxiety (110/mo, KD 9)
- Angle: Breed post, problem variant. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed chihuahua`; link /dogs/chihuahua early. Why a small, alert dog barks (alarm, fear of being stepped on or picked up, demand, boredom), a step-by-step plan for each kind, how carrying and handling affect a tiny dog, and an FAQ answer to 'are chihuahuas aggressive'. Link the general barking posts.

### 23. Cane Corso Puppy Training: The First 6 Months

- Slug: `/blog/cane-corso-puppy-training`
- Format: `breed-post` (STYLE-GUIDE.md, "Breed post")
- Primary: cane corso puppy training (2,900/mo, KD 4)
- Secondary: how to train a cane corso puppy (140/mo, KD 5); cane corso biting (590/mo, KD 0); are cane corsos easy to train (260/mo, KD 0); 9 week old cane corso puppy (170/mo, KD 0)
- Angle: Breed post, puppy variant. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed cane-corso`; link /dogs/cane-corso early as the full Cane Corso training guide (it owns the 'cane corso training' search, so this post stays on the puppy months). Age table from 8 weeks to 6 months with the breed-specific focus at each stage. Breed focus: a guardian breed that will weigh 100 lb, so stranger socialization before 16 weeks, handling and vet visits while small, and leash manners before the dog is stronger than you. Link the general puppy posts (schedule, biting, potty, crate) instead of repeating them.

### 24. How to Teach a Dog to Come When Called (Reliable Recall)

- Slug: `/blog/how-to-teach-a-dog-to-come-when-called`
- Primary: how to teach a dog to come when called (1,300/mo, KD 6)
- Secondary: dog recall training (2,900/mo, KD 2); how to teach come to a dog (1,300/mo, KD 11); dog won't come when called (140/mo, KD 1); how to get my dog to come when called (110/mo, KD 2)
- Angle: Recall games, long line, never call for bad things, proofing with distractions.

### 25. Are Dalmatians Aggressive? What Their Temperament Really Means

- Slug: `/blog/are-dalmatians-aggressive`
- Format: `breed-post` (STYLE-GUIDE.md, "Breed post")
- Primary: are dalmatians aggressive (2,400/mo, KD 0)
- Secondary: dalmatian dog aggressive (590/mo, KD 0); are dalmatians easy to train (110/mo, KD 0); dalmatian barking (170/mo, KD 0)
- Angle: Breed post, question variant. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed dalmatian` (guarding instinct, sociability, good with dogs and kids, adolescence warning); link /dogs/dalmatian early. Honest short answer first, then what the breed was bred for, what our scores say, what research says about breed and aggression (AVMA's review on breed and bite risk), the situations where a Dalmatian may react and the early warning signs, raising one well, and when to see a vet and a qualified behavior professional. Breed focus: high energy, a coaching-dog past, and congenital deafness, which is common in the breed and can make a startled dog snap (cite a veterinary source on deafness and BAER testing). No fear-mongering, no 'dangerous breeds' lists. Link the reactivity and aggression posts.

### 26. Crate Training a Puppy: Schedule for Day and Night

- Slug: `/blog/crate-training-puppy-schedule`
- Primary: crate training a puppy schedule (1,600/mo, KD 6)
- Secondary: crate training schedule (260/mo, KD 6); how long to crate train a puppy (590/mo, KD 10); how long does it take to crate train a puppy (880/mo, KD 8); puppy crate training schedule pdf (170/mo, KD 0)
- Angle: Max crate times by age, day schedule, building duration, night routine.

### 27. English Bulldog Puppy Training: The First 6 Months

- Slug: `/blog/bulldog-puppy-training`
- Format: `breed-post` (STYLE-GUIDE.md, "Breed post")
- Primary: english bulldog puppy training (1,900/mo, KD 0)
- Secondary: bulldog puppy training (1,900/mo, KD 0); are bulldogs easy to train (140/mo, KD 0); are english bulldogs stubborn (110/mo, KD 0); bulldog biting (320/mo, KD 0)
- Angle: Breed post, puppy variant. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed english-bulldog`; link /dogs/english-bulldog early as the full English Bulldog training guide (it owns the 'english bulldog training' search, so this post stays on the puppy months). Age table from 8 weeks to 6 months with the breed-specific focus at each stage. Breed focus: short sessions, food motivation (and weight), 'stubborn' reframed, heat and breathing limits on exercise and training (flat-faced breed: cite a veterinary source), potty training. Link the general puppy posts (schedule, biting, potty, crate) instead of repeating them.

### 28. Potty Training a Puppy With Pee Pads (and Moving Outside Later)

- Slug: `/blog/potty-training-puppy-with-pee-pads`
- Primary: potty training a puppy with puppy pads (4,400/mo, KD 6)
- Secondary: how to train a puppy to use a pee pad (1,000/mo, KD 4); how to train dogs to use pee pads (720/mo, KD 0); how to train puppy to pee on pad (320/mo, KD 3)
- Angle: Setup, reward timing, shrinking the pad zone, transition from pads to outdoors.

### 29. Are Rottweilers Aggressive? What Their Temperament Really Means

- Slug: `/blog/are-rottweilers-aggressive`
- Format: `breed-post` (STYLE-GUIDE.md, "Breed post")
- Primary: are rottweilers aggressive (1,900/mo, KD 2)
- Secondary: are rottweilers stubborn (50/mo, KD 0); rottweiler biting (50/mo, KD 0)
- Angle: Breed post, question variant. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed rottweiler` (guarding instinct, sociability, good with dogs and kids, adolescence warning); link /dogs/rottweiler early. Honest short answer first, then what the breed was bred for, what our scores say, what research says about breed and aggression (AVMA's review on breed and bite risk), the situations where a Rottweiler may react and the early warning signs, raising one well, and when to see a vet and a qualified behavior professional. Breed focus: a herding and guarding past, loyalty and wariness of strangers, size and strength, adolescence. No fear-mongering, no 'dangerous breeds' lists. Link the reactivity and aggression posts.

### 30. How to Stop a Dog From Digging

- Slug: `/blog/how-to-stop-a-dog-from-digging`
- Primary: how to stop a dog from digging (5,400/mo, KD 2)
- Secondary: how to stop dog from digging under fence (1,000/mo, KD 0); why is my dog digging holes (210/mo, KD 7); dog digging deterrent (1,000/mo, KD 0); how to stop dog from digging in yard (880/mo, KD 0)
- Angle: Why dogs dig (breed, heat, boredom, escape), digging zone, supervision, fence-line fixes.

### 31. Beagle Barking and Howling: Why It Happens and What Helps

- Slug: `/blog/beagle-barking`
- Format: `breed-post` (STYLE-GUIDE.md, "Breed post")
- Primary: beagle barking (1,300/mo, KD 0)
- Secondary: are beagles easy to train (390/mo, KD 0); beagle biting (210/mo, KD 0)
- Angle: Breed post, problem variant. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed beagle`; link /dogs/beagle early. Why scent hounds bay and howl (they were bred to call the hunter), the triggers (scents, boredom, being alone), a plan for each, sniffing and nose work as the outlet, and an honest note for apartment neighbors. Link the general barking and alone-time posts.

### 32. How to Stop Resource Guarding in Dogs

- Slug: `/blog/how-to-stop-resource-guarding`
- Primary: how to stop a dog from resource guarding (1,000/mo, KD 4)
- Secondary: resource guarding dog training (2,400/mo, KD 0); how to fix resource guarding in dogs (320/mo, KD 8); puppy resource guarding (260/mo, KD 17); what is resource guarding in dogs (1,300/mo, KD 18)
- Angle: Signs ladder (stiffening to bite), trade-up games, approach-and-toss; safety first, never take by force.

### 33. Doberman Puppy Training: The First 6 Months

- Slug: `/blog/doberman-puppy-training`
- Format: `breed-post` (STYLE-GUIDE.md, "Breed post")
- Primary: doberman puppy training (1,600/mo, KD 0)
- Secondary: how to train a doberman puppy (140/mo, KD 0); are dobermans easy to train (320/mo, KD 0); doberman barking (1,000/mo, KD 0)
- Angle: Breed post, puppy variant. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed doberman-pinscher`; link /dogs/doberman-pinscher early as the full Doberman training guide (it owns the 'doberman training' search, so this post stays on the puppy months). Age table from 8 weeks to 6 months with the breed-specific focus at each stage. Breed focus: a sensitive, people-focused dog (velcro dog, alone-time training early), mouthiness, guarding instinct and stranger socialization, adolescence. Link the general puppy posts (schedule, biting, potty, crate) instead of repeating them.

### 34. How to Stop a Dog From Chewing Everything

- Slug: `/blog/how-to-stop-dog-chewing-everything`
- Primary: how to stop a dog from chewing everything (1,000/mo, KD 7)
- Secondary: how to stop a dog from chewing furniture (480/mo, KD 7); how to stop dog chewing wood (390/mo, KD 7); dog chewing shoes (210/mo, KD 10); how do i stop my dog from chewing on things (210/mo, KD 14)
- Angle: Teething vs. boredom vs. anxiety, chew rotation, management, taste deterrents honestly.

### 35. Are Huskies Aggressive? What Their Temperament Really Means

- Slug: `/blog/are-huskies-aggressive`
- Format: `breed-post` (STYLE-GUIDE.md, "Breed post")
- Primary: are huskies aggressive (1,900/mo, KD 0)
- Secondary: are siberian huskies aggressive (260/mo, KD 5); are huskies stubborn (140/mo, KD 0); husky separation anxiety (110/mo, KD 9)
- Angle: Breed post, question variant. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed siberian-husky` (guarding instinct, sociability, good with dogs and kids, adolescence warning); link /dogs/siberian-husky early. Honest short answer first, then what the breed was bred for, what our scores say, what research says about breed and aggression (AVMA's review on breed and bite risk), the situations where a Husky may react and the early warning signs, raising one well, and when to see a vet and a qualified behavior professional. Breed focus: friendly with people but a strong prey drive toward small animals and cats, rough play, escaping and independence (why that is not aggression). No fear-mongering, no 'dangerous breeds' lists. Link the reactivity and aggression posts.

### 36. Why Does My Dog Follow Me Everywhere?

- Slug: `/blog/why-does-my-dog-follow-me-everywhere`
- Primary: why does my dog follow me everywhere (4,400/mo, KD 9)
- Secondary: why does my dog follow me to the bathroom (1,300/mo, KD 3); my dog won't leave my side (140/mo, KD 14); dog won't leave me alone (140/mo, KD 3)
- Angle: Normal attachment vs. anxiety signs, breed velcro tendencies, building independence gently.

### 37. How to Potty Train a Yorkie (Small Bladder, Big Plan)

- Slug: `/blog/how-to-potty-train-a-yorkie`
- Format: `breed-post` (STYLE-GUIDE.md, "Breed post")
- Primary: yorkie potty training (320/mo, KD 0)
- Secondary: how to potty train a yorkie (260/mo, KD 0); how to potty train a yorkie dog (260/mo, KD 0); yorkie puppy training (260/mo, KD 2)
- Angle: Breed post, problem variant. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed yorkshire-terrier`; link /dogs/yorkshire-terrier early. Why toy breeds are slower to house train (tiny bladder, cold and rain, accidents that go unnoticed), schedule table by age, indoor options (pads, litter box) and the move outside, cleaning, and regression. Link the general potty posts.

### 38. How to Get Your Dog to Stop Barking: A Trainer's Method

- Slug: `/blog/how-to-get-my-dog-to-stop-barking`
- Primary: how to get my dog to stop barking (3,600/mo, KD 7)
- Secondary: how to make a dog stop barking (2,900/mo, KD 13); how to train a dog to stop barking (1,900/mo, KD 14); stop dog barking (5,400/mo, KD 16); how to stop my dog from barking (1,600/mo, KD 11)
- Angle: Pillar: identify the barking type (alert, demand, boredom, fear), a fix for each, the quiet cue.

### 39. Labrador Puppy Training: The First 6 Months

- Slug: `/blog/labrador-puppy-training`
- Format: `breed-post` (STYLE-GUIDE.md, "Breed post")
- Primary: labrador puppy training (1,000/mo, KD 0)
- Secondary: lab puppy training (1,000/mo, KD 0); how to train a lab puppy (320/mo, KD 2); labrador puppy feeding schedule (260/mo, KD 1); labrador retriever for first time owners (480/mo, KD 0)
- Angle: Breed post, puppy variant. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed labrador-retriever`; link /dogs/labrador-retriever early as the full Labrador training guide (it owns the 'labrador training' search, so this post stays on the puppy months). Age table from 8 weeks to 6 months with the breed-specific focus at each stage. Breed focus: food motivation (use it, mind the weight; cite a veterinary source for feeding), jumping, chewing and carrying everything, retrieving games as training. Link the general puppy posts (schedule, biting, potty, crate) instead of repeating them.

### 40. Are German Shepherds Aggressive? What Their Temperament Really Means

- Slug: `/blog/are-german-shepherds-aggressive`
- Format: `breed-post` (STYLE-GUIDE.md, "Breed post")
- Primary: are german shepherds aggressive (1,900/mo, KD 0)
- Secondary: german shepherd dog aggressive (720/mo, KD 0); german shepherd dog aggressive behaviour (720/mo, KD 0)
- Angle: Breed post, question variant. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed german-shepherd` (guarding instinct, sociability, good with dogs and kids, adolescence warning); link /dogs/german-shepherd early. Honest short answer first, then what the breed was bred for, what our scores say, what research says about breed and aggression (AVMA's review on breed and bite risk), the situations where a German Shepherd may react and the early warning signs, raising one well, and when to see a vet and a qualified behavior professional. Breed focus: a working and protection breed, attached to its people and wary of strangers, why poor socialization and frustration show up as reactivity on leash. Link the German Shepherd puppy post. No fear-mongering, no 'dangerous breeds' lists. Link the reactivity and aggression posts.

### 41. 10-Week-Old Puppy Schedule: Sample Day and What Changes

- Slug: `/blog/10-week-old-puppy-schedule`
- Primary: 10 week old puppy schedule (320/mo, KD 0)
- Secondary: 10 week old puppy (1,000/mo, KD 4); puppy schedule 10 weeks (260/mo, KD 0)
- Angle: What changes from 8 weeks, sample day table, socialization tasks for the week.

### 42. French Bulldog Potty Training: A Schedule That Works

- Slug: `/blog/french-bulldog-potty-training`
- Format: `breed-post` (STYLE-GUIDE.md, "Breed post")
- Primary: french bulldog potty training (390/mo, KD 0)
- Secondary: frenchie potty training (390/mo, KD 0); how to potty train a french bulldog (320/mo, KD 0); french bulldog crate training (90/mo, KD 0)
- Angle: Breed post, problem variant. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed french-bulldog`; link /dogs/french-bulldog early. Why Frenchies are known as slow to house train (small bladder, dislike of rain and cold), schedule table by age, crate and pen setup, accidents and cleaning. Flat-faced breed: avoid long waits outside in heat. Link the general potty and crate posts.

### 43. Puppy Separation Anxiety: How to Prevent It Early

- Slug: `/blog/puppy-separation-anxiety`
- Primary: puppy separation anxiety training (880/mo, KD 9)
- Secondary: how to prevent separation anxiety in dogs (590/mo, KD 7); dog separation anxiety howling (590/mo, KD 19)
- Angle: Alone-time ladder, departures that don't matter, normal crying vs. panic.

### 44. Golden Retriever Puppy Training: The First 6 Months

- Slug: `/blog/golden-retriever-puppy-training`
- Format: `breed-post` (STYLE-GUIDE.md, "Breed post")
- Primary: golden retriever puppy training (880/mo, KD 0)
- Secondary: how to train a golden retriever puppy (390/mo, KD 3); are golden retrievers easy to train (720/mo, KD 0); how much exercise does a golden retriever need (320/mo, KD 4)
- Angle: Breed post, puppy variant. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed golden-retriever`; link /dogs/golden-retriever early as the full Golden Retriever training guide (it owns the 'golden retriever training' search, so this post stays on the puppy months). Age table from 8 weeks to 6 months with the breed-specific focus at each stage. Breed focus: mouthy and carrying everything (give it a job), jumping and over-friendly greetings, alone time, and not over-exercising a growing puppy. Link the general puppy posts (schedule, biting, potty, crate) instead of repeating them.

### 45. Crate Training a Dog With Separation Anxiety

- Slug: `/blog/crate-training-dog-with-separation-anxiety`
- Primary: crate training a dog with separation anxiety (390/mo, KD 1)
- Secondary: separation anxiety dog crate (2,400/mo, KD 3); crate training separation anxiety (260/mo, KD 0); how to crate train a dog with separation anxiety (320/mo, KD 0)
- Angle: When the crate helps vs. hurts, injury risk signs, alternatives (pen, safe room).

### 46. Are Dobermans Aggressive? What Their Temperament Really Means

- Slug: `/blog/are-dobermans-aggressive`
- Format: `breed-post` (STYLE-GUIDE.md, "Breed post")
- Primary: are dobermans aggressive (1,900/mo, KD 0)
- Secondary: doberman aggressive dog (390/mo, KD 1); doberman dog aggressive (390/mo, KD 0)
- Angle: Breed post, question variant. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed doberman-pinscher` (guarding instinct, sociability, good with dogs and kids, adolescence warning); link /dogs/doberman-pinscher early. Honest short answer first, then what the breed was bred for, what our scores say, what research says about breed and aggression (AVMA's review on breed and bite risk), the situations where a Doberman may react and the early warning signs, raising one well, and when to see a vet and a qualified behavior professional. Breed focus: the guard-dog reputation against today's sensitive family dog, guarding instinct, stranger socialization. Link the Doberman puppy post. No fear-mongering, no 'dangerous breeds' lists. Link the reactivity and aggression posts.

### 47. How to Potty Train a Dachshund (and Why It Takes Longer)

- Slug: `/blog/how-to-potty-train-a-dachshund`
- Format: `breed-post` (STYLE-GUIDE.md, "Breed post")
- Primary: how to potty train a dachshund (390/mo, KD 0)
- Secondary: dachshund potty training (390/mo, KD 0); dachshund crate training (140/mo, KD 0); are dachshunds easy to train (320/mo, KD 0); dachshund separation anxiety (170/mo, KD 2)
- Angle: Breed post, problem variant. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed dachshund`; link /dogs/dachshund early. Why dachshunds are known as hard to house train (independent hound, weather aversion, small bladder), schedule table, crate setup, accidents and cleaning, adult dogs that relapse. Link the general potty and crate posts.

### 48. How to Train a Stubborn Dog (That Doesn't Listen)

- Slug: `/blog/how-to-train-a-stubborn-dog`
- Primary: how to train a stubborn dog (320/mo, KD 0)
- Secondary: how to get my dog to listen to me (210/mo, KD 0); why won't my dog listen to me (140/mo, KD 0)
- Angle: 'Stubborn' usually = unclear reward, distraction or breed drive; motivation audit, short sessions.

### 49. Border Collie Puppy Training: The First 6 Months

- Slug: `/blog/border-collie-puppy-training`
- Format: `breed-post` (STYLE-GUIDE.md, "Breed post")
- Primary: border collie puppy training (880/mo, KD 0)
- Secondary: how to train a border collie puppy (140/mo, KD 0); are border collies easy to train (210/mo, KD 0); how much exercise does a border collie need (170/mo, KD 0); border collie biting (110/mo, KD 0)
- Angle: Breed post, puppy variant. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed border-collie`; link /dogs/border-collie early as the full Border Collie training guide (it owns the 'border collie training' search, so this post stays on the puppy months). Age table from 8 weeks to 6 months with the breed-specific focus at each stage. Breed focus: herding nips at heels, fixation on moving things, teaching an off-switch (settle on a mat), mental work over long runs for a growing puppy. Link the general puppy posts (schedule, biting, potty, crate) instead of repeating them.

### 50. Puppy Biting Aggressively: Normal Play or a Real Problem?

- Slug: `/blog/puppy-biting-aggressively`
- Primary: my puppy keeps biting me aggressively (320/mo, KD 3)
- Secondary: puppy biting aggressively (320/mo, KD 3); my dog keeps biting me aggressively (1,000/mo, KD 20); why is my puppy biting me (210/mo, KD 16)
- Angle: Overtired zoomies vs. true aggression signs, what to do in the moment, when to call a pro.

### 51. Are Cane Corsos Aggressive? What Their Temperament Really Means

- Slug: `/blog/are-cane-corsos-aggressive`
- Format: `breed-post` (STYLE-GUIDE.md, "Breed post")
- Primary: are cane corsos aggressive (1,900/mo, KD 0)
- Secondary: are cane corso dog aggressive (1,900/mo, KD 0)
- Angle: Breed post, question variant. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed cane-corso` (guarding instinct, sociability, good with dogs and kids, adolescence warning); link /dogs/cane-corso early. Honest short answer first, then what the breed was bred for, what our scores say, what research says about breed and aggression (AVMA's review on breed and bite risk), the situations where a Cane Corso may react and the early warning signs, raising one well, and when to see a vet and a qualified behavior professional. Breed focus: a guardian bred to protect property, strength, low tolerance of strange dogs in some lines, why early socialization and management matter. Link the Cane Corso puppy post. No fear-mongering, no 'dangerous breeds' lists. Link the reactivity and aggression posts.

### 52. How to Stop a Puppy From Biting the Leash

- Slug: `/blog/how-to-stop-puppy-biting-the-leash`
- Primary: how to stop puppy from biting leash (260/mo, KD 4)
- Angle: Why the leash becomes a tug toy, carry a toy, freeze and swap, chew-proof leash options.

### 53. Rottweiler Puppy Training: The First 6 Months

- Slug: `/blog/rottweiler-puppy-training`
- Format: `breed-post` (STYLE-GUIDE.md, "Breed post")
- Primary: rottweiler puppy training (880/mo, KD 0)
- Secondary: how to train a rottweiler puppy (210/mo, KD 0); are rottweilers easy to train (320/mo, KD 2); how much exercise does a rottweiler need (90/mo, KD 1)
- Angle: Breed post, puppy variant. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed rottweiler`; link /dogs/rottweiler early as the full Rottweiler training guide (it owns the 'rottweiler training' search, so this post stays on the puppy months). Age table from 8 weeks to 6 months with the breed-specific focus at each stage. Breed focus: socialization with strangers and dogs, handling, polite greetings before the dog is heavy, body-blocking and leaning, adolescence. Link the 'are rottweilers aggressive' post. Link the general puppy posts (schedule, biting, potty, crate) instead of repeating them.

### 54. What Is a Reactive Dog? Signs, Causes and What Helps

- Slug: `/blog/what-is-a-reactive-dog`
- Primary: what is a reactive dog (1,600/mo, KD 18)
- Secondary: reactive dog meaning (590/mo, KD 17); reactive dog (3,600/mo, KD 3)
- Angle: Definition, reactivity vs. aggression, common triggers, first steps.

### 55. Are Poodles Aggressive? What Their Temperament Really Means

- Slug: `/blog/are-poodles-aggressive`
- Format: `breed-post` (STYLE-GUIDE.md, "Breed post")
- Primary: are poodles aggressive (1,600/mo, KD 0)
- Secondary: are poodles stubborn (140/mo, KD 0); poodle barking (390/mo, KD 0); poodle separation anxiety (90/mo, KD 11)
- Angle: Breed post, question variant. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed poodle-standard` (guarding instinct, sociability, good with dogs and kids, adolescence warning); link /dogs/poodle-standard early. Honest short answer first, then what the breed was bred for, what our scores say, what research says about breed and aggression (AVMA's review on breed and bite risk), the situations where a Poodle may react and the early warning signs, raising one well, and when to see a vet and a qualified behavior professional. Breed focus: three sizes (link /dogs/poodle-standard, /dogs/poodle-miniature and /dogs/poodle-toy), a sensitive and clever dog, why small poodles are more often defensive (handling, being picked up), barking and alone time. No fear-mongering, no 'dangerous breeds' lists. Link the reactivity and aggression posts.

### 56. 12-Week-Old Puppy Schedule (3 Months Old)

- Slug: `/blog/12-week-old-puppy-schedule`
- Primary: 12 week puppy schedule (320/mo, KD 1)
- Secondary: 12 week old puppy (880/mo, KD 5); puppy schedule 12 weeks (320/mo, KD 0); 3 month old puppy schedule (260/mo, KD 0)
- Angle: Longer awake windows, vaccination-stage outings, training goals at 3 months.

### 57. Belgian Malinois Puppy Training: The First 6 Months

- Slug: `/blog/belgian-malinois-puppy-training`
- Format: `breed-post` (STYLE-GUIDE.md, "Breed post")
- Primary: belgian malinois puppy training (720/mo, KD 0)
- Secondary: malinois puppy training (720/mo, KD 0); how to train a belgian malinois (590/mo, KD 0); belgian malinois biting (260/mo, KD 0)
- Angle: Breed post, puppy variant. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed belgian-malinois`; link /dogs/belgian-malinois early as the full Belgian Malinois training guide (it owns the 'belgian malinois training' search, so this post stays on the puppy months). Age table from 8 weeks to 6 months with the breed-specific focus at each stage. Breed focus: extreme working drive, bite inhibition and redirecting the mouth, outlets for drive (tug with rules, nose work), and why it is not a first dog (beginner score 5). Link the general puppy posts (schedule, biting, potty, crate) instead of repeating them.

### 58. How to Stop a Dog From Whining

- Slug: `/blog/how-to-stop-dog-whining`
- Primary: how to stop my dog from whining (480/mo, KD 2)
- Secondary: dog won't stop whining (720/mo, KD 0); why does my dog keep whining (1,000/mo, KD 1); my dog constantly whines (480/mo, KD 0)
- Angle: Types of whining (demand, anxiety, pain, excitement), what to reward instead.

### 59. Australian Shepherd Puppy Training: The First 6 Months

- Slug: `/blog/australian-shepherd-puppy-training`
- Format: `breed-post` (STYLE-GUIDE.md, "Breed post")
- Primary: australian shepherd puppy training (720/mo, KD 0)
- Secondary: australian shepherd puppy biting (140/mo, KD 0); are australian shepherds easy to train (170/mo, KD 0); australian shepherd barking (260/mo, KD 0)
- Angle: Breed post, puppy variant. Data: `npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed australian-shepherd`; link /dogs/australian-shepherd early as the full Australian Shepherd training guide (it owns the 'australian shepherd training' search, so this post stays on the puppy months). Age table from 8 weeks to 6 months with the breed-specific focus at each stage. Breed focus: herding nips, reserved with strangers, mental work, an off-switch, alone time. Link the general puppy posts (schedule, biting, potty, crate) instead of repeating them.

### 60. How to Stop Food Aggression in Dogs

- Slug: `/blog/how-to-stop-food-aggression-in-dogs`
- Primary: how to stop food aggression in dogs (1,300/mo, KD 8)
- Secondary: food aggression in dogs (2,900/mo, KD 11); my dog is food aggressive with other dogs (720/mo, KD 9)
- Angle: Feeding setup, hand-feeding myths, add-don't-take exercises, multi-dog households.

### 61. Why Does My Dog Pee on My Bed? (and How to Stop It)

- Slug: `/blog/why-does-my-dog-pee-on-my-bed`
- Primary: why does my dog pee on my bed (3,600/mo, KD 0)
- Secondary: dog keeps peeing on my bed (480/mo, KD 0); how to stop my dog from peeing on my bed (210/mo, KD 0)
- Angle: Marking vs. anxiety vs. incomplete house training vs. medical; cleanup with enzyme cleaner; access rules.

### 62. Dog Won't Pee Outside but Pees Inside? Here's Why

- Slug: `/blog/dog-wont-pee-outside`
- Primary: my dog won't pee outside but will inside (260/mo, KD 0)
- Secondary: dog won't pee outside (260/mo, KD 0); puppy won't pee outside (210/mo, KD 0); why won't my puppy pee outside (110/mo, KD 0)
- Angle: Substrate preference, fear outdoors, too-short trips, the 5-minute back-inside routine.

### 63. How to Stop Your Dog Barking at Strangers and Visitors

- Slug: `/blog/how-to-stop-dog-barking-at-strangers`
- Primary: how to get my dog to stop barking at people (720/mo, KD 7)
- Secondary: how to train dog to stop barking at people (260/mo, KD 8); how to stop my dog barking at strangers (170/mo, KD 3)
- Angle: Fear vs. alert barking, doorbell routine, place mat, guest treats.

### 64. Dog Won't Stop Barking in the Crate: What to Do

- Slug: `/blog/dog-barking-in-crate`
- Primary: dog won't stop barking in crate (590/mo, KD 0)
- Secondary: puppy won't stop barking in crate (320/mo, KD 0); dog won't stop whining in crate (170/mo, KD 0)
- Angle: Need vs. protest, crate comfort, building duration, never letting barking open the door.

### 65. How to Teach Your Dog 'Leave It' and 'Drop It'

- Slug: `/blog/how-to-teach-dog-leave-it`
- Primary: how to teach dog leave it (720/mo, KD 2)
- Secondary: how to teach a dog drop it (590/mo, KD 0)
- Angle: Two different cues, step-by-step for each, using them on walks.

### 66. How to Teach a Dog to Stay

- Slug: `/blog/how-to-teach-a-dog-to-stay`
- Primary: how to teach dog to stay (2,900/mo, KD 10)
- Secondary: how do you teach a dog to sit and stay (210/mo, KD 5)
- Angle: The 3 Ds (duration, distance, distraction), release word, common mistakes.

### 67. Crate Training an Adult Dog: A Gentle Step-by-Step Plan

- Slug: `/blog/crate-training-an-adult-dog`
- Primary: crate training adult dog (880/mo, KD 0)
- Secondary: crate training an older dog (320/mo, KD 0)
- Angle: Rescue dogs, starting with the door open, meals in the crate, pace for older dogs.

### 68. How to Stop a Dog From Running Away

- Slug: `/blog/how-to-stop-dog-running-away`
- Primary: how to train dog not to run away (390/mo, KD 0)
- Secondary: how to stop my dog from running off (260/mo, KD 3); how to stop my dog from running away (260/mo, KD 3); how to train dog to stay in yard (390/mo, KD 7)
- Angle: Why dogs bolt, door manners, recall, yard management, intact dogs.

### 69. How to Stop a Dog From Jumping the Fence

- Slug: `/blog/how-to-stop-dog-jumping-fence`
- Primary: how to stop a dog from jumping the fence (590/mo, KD 0)
- Secondary: how to keep dog from jumping fence (590/mo, KD 0); cheap way to keep dog from jumping fence (320/mo, KD 0)
- Angle: Motivation first, then fence fixes (coyote rollers, angled tops), supervision.

### 70. How to Stop a Dog From Jumping on the Counter

- Slug: `/blog/how-to-stop-dog-counter-surfing`
- Primary: how to stop dog from jumping on counter (320/mo, KD 0)
- Secondary: how to stop your dog from counter surfing (90/mo, KD 0); how to stop my dog from jumping on the counter (90/mo, KD 3)
- Angle: Remove the jackpot, teach place/go to mat during cooking, management.

### 71. Why Does My Dog Nibble on Me?

- Slug: `/blog/why-does-my-dog-nibble-on-me`
- Primary: why does my dog nibble on me (1,600/mo, KD 0)
- Secondary: why does my dog nibble on blankets (880/mo, KD 0)
- Angle: Affectionate nibbling vs. mouthing vs. overexcitement, when to redirect.

### 72. How to Bell Train a Puppy to Ask to Go Outside

- Slug: `/blog/how-to-bell-train-a-puppy`
- Primary: how to bell train a puppy (390/mo, KD 7)
- Angle: Bell introduction, pairing with potty trips, avoiding the bell-for-play trap.

### 73. How to Stop a Dog From Peeing When Excited

- Slug: `/blog/dog-peeing-when-excited`
- Primary: how to stop my dog from peeing when excited (210/mo, KD 1)
- Secondary: how to stop my dog peeing when excited (210/mo, KD 4)
- Angle: Excitement vs. submissive urination, calm greetings, age it usually fades.

### 74. Off-Leash Training: How to Train Your Dog Off Leash Safely

- Slug: `/blog/off-leash-training`
- Primary: how to train dog off leash (390/mo, KD 0)
- Secondary: training dog to be off leash (590/mo, KD 0); off leash dog training (720/mo, KD 25); dog training for off leash (210/mo, KD 0)
- Angle: Prerequisites, long line progression, where it's legal and safe, check-ins.

### 75. 4-Month-Old Puppy Schedule: Daily Routine and Training Goals

- Slug: `/blog/4-month-old-puppy-schedule`
- Primary: 4 month old puppy schedule (320/mo, KD 0)
- Secondary: puppy schedule 4 months (140/mo, KD 0); 5 month old puppy schedule (210/mo, KD 0)
- Angle: Teething peak, longer walks, adolescence warning signs.

### 76. Crate Training Games for Puppies and Dogs

- Slug: `/blog/crate-training-games`
- Primary: crate training games for puppies (320/mo, KD 0)
- Secondary: crate games dog training (480/mo, KD 3); puppy crate training games (320/mo, KD 2); crate training games for dogs (320/mo, KD 2)
- Angle: 5 games: in-and-out, door touch, toss, duration, crate as reward.

### 77. Is Crate Training Cruel? What Trainers Actually Think

- Slug: `/blog/is-crate-training-cruel`
- Primary: is crate training cruel (320/mo, KD 10)
- Secondary: why crate train a dog (210/mo, KD 20); benefits of crate training (210/mo, KD 20)
- Angle: Honest pros/cons, misuse signs, how long is too long, alternatives.

### 78. Leaving Your Dog in a Crate While at Work: Is It OK?

- Slug: `/blog/dog-in-crate-while-at-work`
- Primary: dog in crate while at work (260/mo, KD 0)
- Angle: Max hours by age, midday breaks, pens and dog walkers, schedule for full-time workers.

### 79. How to Calm Your Dog Down: 9 Methods That Work

- Slug: `/blog/how-to-calm-a-dog-down`
- Primary: how to calm my dog down (590/mo, KD 9)
- Secondary: how to get my dog to calm down (140/mo, KD 3)
- Angle: Overarousal, decompression walks, settle on a mat, sniffing, routine; not sedation.

### 80. How to Teach a Dog 'Place' (Go to Your Bed)

- Slug: `/blog/how-to-teach-a-dog-place`
- Primary: how to teach a dog place (390/mo, KD 2)
- Angle: Shaping onto a mat, adding duration, using place for doorbells and dinners.

### 81. How to Teach a Dog to Lie Down

- Slug: `/blog/how-to-teach-a-dog-to-lay-down`
- Primary: how to teach a dog to lay down (2,400/mo, KD 0)
- Secondary: how to teach a dog down (590/mo, KD 3)
- Angle: Luring, capturing, fixing butt-pops, adding the verbal cue.

### 82. How to Clicker Train a Dog: A Beginner's Guide

- Slug: `/blog/how-to-clicker-train-a-dog`
- Primary: how to clicker train a dog (1,000/mo, KD 15)
- Secondary: how to use clicker training for dogs (880/mo, KD 13)
- Angle: Charging the clicker, timing, first behaviors, when to phase it out.

### 83. Fear Aggression in Dogs: Signs and Training

- Slug: `/blog/fear-aggression-in-dogs`
- Primary: fear based aggression in dogs (590/mo, KD 0)
- Secondary: dog training for fear aggression (590/mo, KD 0)
- Angle: Body language ladder, desensitization and counterconditioning, safety; recommend a vet behaviorist.

### 84. My Dog Is Aggressive to Other Dogs: What to Do

- Slug: `/blog/dog-aggressive-to-other-dogs`
- Primary: how to stop my dog attacking other dogs (140/mo, KD 0)
- Secondary: my dog keeps attacking other dogs (110/mo, KD 12); how to stop my dog being aggressive to other dogs (110/mo, KD 0)
- Angle: Safety, muzzle training, management, professional help; not a DIY-only topic.

### 85. Why Does My Dog Bark at Everything?

- Slug: `/blog/why-does-my-dog-bark-at-everything`
- Primary: why does my dog bark at everything (880/mo, KD 21)
- Secondary: how to train my dog to stop barking at everything (260/mo, KD 20); my dog keeps barking at nothing (90/mo, KD 4)
- Angle: Alert barkers, breed tendencies, window management, enrichment.

### 86. How to Stop a Dog Barking When You Leave

- Slug: `/blog/dog-barking-when-left-alone`
- Primary: how to stop my dog from barking when i leave (140/mo, KD 8)
- Secondary: how to stop my dog barking when i leave (140/mo, KD 13)
- Angle: Boredom vs. separation distress, filming the dog, alone-time ladder.

### 87. How to Stop a Dog From Humping

- Slug: `/blog/how-to-stop-dog-humping`
- Primary: how to stop my dog from humping (260/mo, KD 4)
- Angle: Why dogs hump (play, arousal, stress), interrupt and redirect, neutering facts.

### 88. How to Teach Your Dog Their Name

- Slug: `/blog/how-to-teach-your-dog-their-name`
- Primary: how to teach your dog their name (1,000/mo, KD 5)
- Angle: Name game, rescue dogs with a new name, never poisoning the name.

### 89. How to Teach a Dog to Shake (Give Paw)

- Slug: `/blog/how-to-teach-a-dog-to-shake`
- Primary: how to teach a dog to shake (1,300/mo, KD 5)
- Secondary: how to teach a dog paw (880/mo, KD 0); how to train your dog to give you paw (320/mo, KD 0)
- Angle: Capturing, luring, switching paws, high five.

### 90. How to Teach a Dog to Roll Over

- Slug: `/blog/how-to-teach-dog-to-roll-over`
- Primary: how to teach dog to roll over (2,900/mo, KD 0)
- Angle: Down first, lure path, breaking it into steps, dogs that won't go belly up.

### 91. How to Teach a Dog to Fetch (Even if They Don't Bring It Back)

- Slug: `/blog/how-to-teach-a-dog-to-fetch`
- Primary: how to teach a dog to fetch (2,900/mo, KD 1)
- Secondary: how to teach your dog fetch (1,000/mo, KD 4)
- Angle: Chase, return, release in three parts; two-toy game.

### 92. How to Teach a Dog to Speak (and Be Quiet)

- Slug: `/blog/how-to-teach-dog-to-speak`
- Primary: how to teach dog to speak (1,900/mo, KD 4)
- Secondary: how to teach a dog to bark (210/mo, KD 8)
- Angle: Capture a bark, add cue, then teach quiet so it doesn't backfire.

### 93. How to Teach a Dog to Play Dead

- Slug: `/blog/how-to-teach-a-dog-to-play-dead`
- Primary: how to teach a dog to play dead (880/mo, KD 0)
- Angle: From down to side lie, adding the 'bang' cue.

### 94. Does Neutering a Dog Help With Aggression?

- Slug: `/blog/does-neutering-help-with-aggression`
- Primary: does neutering a dog help with aggression (390/mo, KD 4)
- Angle: What the research says, which behaviors change and which don't; talk to your vet.

### 95. Dog Peeing in the House All of a Sudden? Causes and Fixes

- Slug: `/blog/dog-peeing-in-the-house`
- Primary: how to stop my dog from peeing in the house (1,600/mo, KD 19)
- Secondary: my dog keeps peeing in the house (720/mo, KD 19); why does my dog keep peeing in the house (1,000/mo, KD 19)
- Angle: Medical rule-out first, marking, regression after a move, back-to-basics schedule.

### 96. How to Potty Train a Puppy: The Complete Guide

- Slug: `/blog/how-to-potty-train-a-puppy`
- Primary: how to potty train a dog (33,100/mo, KD 11)
- Secondary: how to potty training puppy (33,100/mo, KD 5); how to house train a dog (33,100/mo, KD 14); puppy potty training (27,100/mo, KD 14)
- Angle: Pillar page linking every potty post: schedule, crate, pads, accidents, timeline.

### 97. How to Crate Train a Dog: The Complete Guide

- Slug: `/blog/how-to-crate-train-a-dog`
- Primary: how to crate train a dog (18,100/mo, KD 10)
- Secondary: how to kennel train a dog (18,100/mo, KD 16); how to train a dog in a crate (18,100/mo, KD 16); crate training tips (14,800/mo, KD 16)
- Angle: Pillar page linking every crate post.
