# Daily Updates Display & Flow - UpscNews Lens

## How Daily Updates Are Shown to Users

### **1. REAL-TIME UPDATE FEATURES**

#### A. **Live Indicator (Header)**
```
🟢 Live dot pulsing in header
"Last updated: Today, 7:30 AM"
```
- Updates every minute automatically
- Shows user when digest was last refreshed
- Green dot indicates "live" and monitoring happening

#### B. **Auto-Update Banner**
```
┌─────────────────────────────────────────────────────────────┐
│ ✨ New Update: Today's digest ready with 12 stories        │
│ Last updated: 7:30 AM                              [×]      │
└─────────────────────────────────────────────────────────────┘
```
- Slides down when new digest published
- Can be closed by clicking X
- Color-coded: Green for standard, Blue for special announcements
- Animated entrance (slideDown effect)

#### C. **Status Banner**
```
🟢 Auto-updating enabled: New stories added throughout day
```
- Shows system is actively monitoring news
- Reassures user of continuous updates
- Can include "Scheduled" status if batch updates

---

### **2. DAILY SUMMARY DASHBOARD**

Shows at top of page:
```
╔════════════════════════════════════════════════════════════╗
║  📊 Today's Current Affairs Summary (June 15, 2026)       ║
╠════════════════════════════════════════════════════════════╣
║  12 High-Relevance  │  5 Subjects  │  8 GS Papers  │  18  ║
║  Stories            │  Covered     │  Linked       │ MCQs ║
╠════════════════════════════════════════════════════════════╣
║  🎯 Top Topics: Renewable Energy | RBI Rate Cut | Wetlands║
║                ISRO Rocket | Education Reforms            ║
└════════════════════════════════════════════════════════════┘
```

**Key Metrics Shown:**
- Total stories added today
- Number of subjects covered
- GS papers linked
- Auto-generated MCQs available
- Top trending topics

---

### **3. TIME-BASED FILTERING & VIEWS**

#### A. **Time Filters (User Control)**
```
[📅 TODAY] [Yesterday] [This Week] [This Month]
```

**What Each Filter Shows:**
- **TODAY** - Stories published in last 24 hours, organized by time
- **YESTERDAY** - Previous day's digest for those who missed it
- **THIS WEEK** - All stories from past 7 days, organized by day
- **THIS MONTH** - Archive of stories from past 30 days

#### B. **Three Display Options**

**VIEW 1: CARD VIEW** (Default - Best for browsing)
```
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ 🏛️ POLITY   │ │ ⚖️ JUDICIARY │ │ 📜 PARLIAMENT│
│ Renewable    │ │ Wetlands     │ │ Education    │
│ Energy...    │ │ Protection...│ │ Bill...      │
│              │ │              │ │              │
│ HIGH REL ✔️  │ │ HIGH REL ✔️  │ │ MED REL ⭐  │
│              │ │              │ │              │
│ GS-2, GS-3   │ │ GS-1, GS-2   │ │ GS-2        │
│ 📖 📌        │ │ 📖 📌        │ │ 📖 📌        │
└──────────────┘ └──────────────┘ └──────────────┘
```

**VIEW 2: LIST VIEW** (Best for detailed reading)
```
1️⃣  🏛️ Polity | HIGH RELEVANCE
    🔴 New Renewable Energy Policy 2026 Launched
    500 GW by 2030 target with tax incentives...
    📅 Today, 6:30 AM  📌 GS-2, GS-3  ⏱️ 4 min
    💾 🔗 ⋯

2️⃣  ⚖️ Judiciary | HIGH RELEVANCE
    🔴 Supreme Court Orders Wetlands Task Force
    Multi-agency conservation with monitoring...
    📅 Today, 5:45 AM  📌 GS-1, GS-2  ⏱️ 3 min
    💾 🔗 ⋯
```

**VIEW 3: TIMELINE VIEW** (Best for seeing story order)
```
TIMELINE (Left to Right, Chronological)

   7:30 AM ◆ Today's Digest Published (12 stories)
   
   6:30 AM ◆ Renewable Energy Policy Announced
          (500 GW target, GS-2, GS-3)
   
   6:15 AM ◆ RBI Rate Cut Announced
          (50 basis points, GS-3)
   
   5:45 AM ◆ SC Wetlands Protection Order
          (Multi-agency task force, GS-1, GS-2)
   
   5:15 AM ◆ News Sources Aggregated
          (500+ articles processed)
```

---

### **4. SECTION-WISE ORGANIZATION**

Each section shows stories by subject with timestamp:

```
🏛️ POLITY & GOVERNANCE                    ⏰ 7:15 AM
├─ New Renewable Energy Policy
├─ Supreme Court Orders Task Force
└─ Education Bill Passed

💰 ECONOMY & FINANCE                       ⏰ 7:00 AM
├─ RBI Cuts Repo Rate
└─ India-UK Trade Agreement

🔬 SCIENCE & TECHNOLOGY                   ⏰ 6:45 AM
└─ India's Reusable Rocket Achieves Milestone
```

Each section shows:
- **Subject icon & name**
- **Last update time** (when that section was last updated)
- **Stories in that section** (in reverse chronological order)

---

### **5. INDIVIDUAL STORY DISPLAY**

#### CARD FORMAT:
```
┌─────────────────────────────────────┐
│ 🏛️ POLITY                          │
│ New Renewable Energy Policy 2026    │
├─────────────────────────────────────┤
│ Today, 6:30 AM | Press Info Bureau  │
│                                     │
│ 🔥 HIGH RELEVANCE                  │
│ [GS-2] [GS-3] [Environment]        │
│                                     │
│ Government announced aggressive     │
│ renewable energy targets, targeting │
│ 500 GW by 2030...                  │
│                                     │
│ 📌 Exam Angle: Constitutional      │
│ provisions on energy policy         │
│ (Article 52), environmental law...  │
├─────────────────────────────────────┤
│ [📖 Read More] [💾 Bookmark]       │
└─────────────────────────────────────┘
```

#### KEY ELEMENTS DISPLAYED:

```
1. CATEGORY BADGE
   🏛️ Polity | ⚖️ Judiciary | 💰 Economy | 🔬 Science

2. HEADLINE
   Bold, 16-18px, clear title

3. METADATA
   📅 Time: Today, 6:30 AM
   📰 Source: Press Info Bureau
   ⏱️ Read Time: 4 minutes

4. RELEVANCE INDICATOR
   🔥 HIGH (score 8-10)
   ⭐ MEDIUM (score 6-7)
   Shown with color coding

5. GS TAGS
   [GS-1] [GS-2] [GS-3] colored badges
   [Subject] [Topic] tags

6. DESCRIPTION
   100-150 word summary of the news

7. EXAM ANGLE
   📌 "Why this matters for UPSC"
   2-3 sentences on exam relevance

8. ACTION BUTTONS
   📖 Read Full Story (external link)
   💾 Bookmark (save for later)
   🔗 Share (social/email)
```

---

### **6. HOW THE WORKFLOW APPEARS VISUALLY**

#### **THE MORNING FLOW (What User Sees):**

```
5:00 AM - System wakes up (no user notification)
         [Backend: Start fetching news]

5:15 AM - News aggregated (no user notification)
         [Backend: NewsAPI + RSS feeds pulling]

5:30 AM - Claude AI analyzing (no user notification)
         [Backend: Processing stories]

6:00 AM - Expert review (no user notification)
         [Manual: Team reviewing + approving]

6:30 AM - Stories published, first section updated
         User sees: New stories appearing in POLITY section
         ⏰ Last Updated: 6:30 AM

6:45 AM - More stories added
         User sees: New stories in SCIENCE section
         ⏰ Last Updated: 6:45 AM

7:00 AM - Economy section updated
         User sees: New stories in ECONOMY section
         ⏰ Last Updated: 7:00 AM

7:15 AM - Final stories added
         User sees: Last updates in multiple sections
         ⏰ Last Updated: 7:15 AM

7:30 AM - FULL DIGEST READY ✅
         ┌─────────────────────────────────┐
         │ ✨ New Update Banner            │
         │ 12 stories ready | 7:30 AM      │
         └─────────────────────────────────┘
         
         User sees:
         - Summary dashboard (12 stories, 5 subjects)
         - All sections populated
         - Ready to read
```

---

### **7. CONTINUOUS UPDATES DURING THE DAY**

#### **Breaking News Example:**
```
9:30 AM - Breaking news happens in real world
11:00 AM - Story appears on NewsAPI
11:15 AM - Claude AI analyzes it
11:30 AM - Expert approves & adds exam angle
11:45 AM - Database updated

USER SEES:
┌───────────────────────────────────────┐
│ 🆕 New Story: Breaking news on [topic]│
│ Added at 11:45 AM                [×] │
└───────────────────────────────────────┘

[Card appears in relevant section]
```

#### **Continuous Update Indicator:**
```
Status: 🟢 Auto-updating enabled
        New stories will appear as they break
```

---

### **8. NOTIFICATION SYSTEM**

#### **Types of Updates Users See:**

**A. Auto Update (Green)**
```
✅ Standard news story added
Status banner: Green
Time: Whenever story is ready (throughout day)
```

**B. Breaking News Alert (Red)**
```
🚨 Important/urgent story
Status banner: Red/Urgent color
Priority: Highlighted, pins to top
```

**C. Weekly Summary (Blue)**
```
📊 Weekly recap added
Status banner: Blue
Time: Weekly schedule (Sunday evening)
```

---

### **9. USER PREFERENCE SETTINGS (Future)**

Users can customize how they see updates:
```
□ Real-time notifications (show banners)
□ Sound alert for breaking news
□ Email digest timing (7 AM, 12 PM, 7 PM)
□ Subjects to follow (Polity, Economy, Science)
□ Relevance threshold (only high-relevance stories)
□ View preference (Card, List, or Timeline)
```

---

### **10. ARCHIVE & PAST STORIES**

When user clicks "Yesterday" or "This Week":

```
YESTERDAY'S DIGEST
├─ 8 stories total
├─ Added dates visible for each
├─ Same card/list/timeline views available
└─ Can bookmark or share past stories

PAST STORIES CAN BE:
✓ Searched by keyword
✓ Filtered by subject
✓ Sorted by relevance
✓ Grouped by date/week/month
✓ Exported as PDF digest
```

---

### **11. MOBILE RESPONSIVENESS**

On Mobile, user sees:
```
[Same features, optimized]

- Compact card view (single column)
- Stack filters vertically
- Timestamp visible for every story
- One-tap bookmark/share
- Full-screen timeline view available
- Swipe between views (Card ↔ List ↔ Timeline)
```

---

### **SUMMARY: Daily Update User Experience**

**When user opens UpscNews Lens in morning:**

1. ✅ See live indicator + last update time
2. ✅ Green update banner (12 stories ready)
3. ✅ Dashboard summary (subjects, GS papers, MCQs)
4. ✅ Stories organized by section with timestamps
5. ✅ Choose view (Card/List/Timeline)
6. ✅ See exam angles, relevance scores, bookmarks
7. ✅ Throughout day, new stories appear automatically
8. ✅ Can filter by time, search, bookmark
9. ✅ Share stories or create personal digest

**Total time investment:** 15-20 minutes for full digest (vs. 2-3 hours reading random news)

