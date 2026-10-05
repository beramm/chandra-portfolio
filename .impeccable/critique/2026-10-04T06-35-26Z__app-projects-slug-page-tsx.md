---
target: Rice Leaf Disease Classification project detail page
total_score: 18
max_score: 28
na_heuristics: 7,9,10
p0_count: 0
p1_count: 3
timestamp: 2026-10-04T06-35-26Z
slug: app-projects-slug-page-tsx
---
# Project Detail Iteration — Rice Leaf Disease Classification

Reviewed: 2026-10-04  
Target: `/projects/rice-leaf-disease-classification`  
Source: `app/projects/[slug]/page.tsx`  
Method: dual-agent review (independent design critique + deterministic/browser evidence)

## Executive summary

The page already feels authored for this portfolio. The paper-on-grid composition, serif/mono typography, section rails, restrained rules, outcome strip, and candid limitations form a coherent case-study system.

The main weakness is project-specific proof. The page says **83% accuracy** clearly, but it does not yet let a visitor inspect the evidence behind that result. The academic-paper hero is too small to read, there is no architecture diagram, and the page has little imagery specific to rice leaves, classification results, or model failure cases. As a result, the presentation is distinctive at the portfolio level but still interchangeable at the individual-project level.

There are also two immediate trust and usability defects:

1. **“GitHub repo” appears to link to the GitHub profile root** (`github.com/beramm`) rather than this project's repository.
2. **The next-project liquid-fill interaction makes text unreadable during partial progress** and may navigate when a reader merely continues scrolling.

## Design health score

| # | Heuristic | Score | Key finding |
|---|---|---:|---|
| 1 | Visibility of system status | 2/4 | Pull progress is visible, but the next-project text loses contrast as soon as the fill begins. |
| 2 | Match with the real world | 3/4 | The case-study sequence is natural, but model and training terminology assumes ML knowledge. |
| 3 | User control and freedom | 2/4 | Back, previous, and next links are clear; continued scrolling can still trigger navigation. |
| 4 | Consistency and standards | 3/4 | Visual consistency is strong, but “GitHub repo” and its apparent destination disagree. |
| 5 | Error prevention | 2/4 | The pull threshold reduces accidents but does not make navigation explicit. |
| 6 | Recognition rather than recall | 3/4 | Sections scan well; the reduced paper image forces visitors to infer evidence they cannot inspect. |
| 7 | Flexibility and efficiency | n/a | This is an experience/portfolio reading surface. |
| 8 | Aesthetic and minimalist design | 3/4 | Cohesive and restrained, but the evidence hierarchy is weak and the mobile introduction is long. |
| 9 | Error recovery | n/a | There is no form or user-created state; browser navigation is the recovery mechanism. |
| 10 | Help and documentation | n/a | The page is a self-contained portfolio narrative rather than an operated product. |
| **Total** |  | **18/28** | **Acceptable foundation, with high-impact trust and interaction issues.** |

## What is working

### 1. The outcome strip is fast and recruiter-friendly

“83%,” “+8 pts,” and “3 classes” communicate performance, comparative improvement, and scope in seconds. It is the page's strongest scanning moment.

### 2. The visual system is disciplined

The paper texture, editorial typography, label rail, hairline rules, generous whitespace, and monochrome palette give the portfolio a recognizable voice without competing with the project content.

### 3. The limitations section builds credibility

The page distinguishes curated test accuracy from field performance and acknowledges dataset size, class coverage, and model cost. This demonstrates stronger engineering judgment than a success-only narrative.

### 4. The responsive structure is fundamentally sound

The two-column desktop composition becomes a single readable mobile flow, and browser inspection found no horizontal overflow at 390 px.

## Priority findings

### P1 — The project evidence is not inspectable

**Observed**

- The academic-paper image is too reduced to read on desktop and becomes a thin strip on mobile.
- Its alt text repeats the project title rather than describing the document or the evidence it contains.
- No architecture image is currently populated.
- The page does not show representative leaf samples, class labels, model comparison evidence, a confusion matrix, or a failure case.

**Why it matters**

A visitor can see the claimed result but cannot quickly verify how the system worked or what the model actually learned. For an AI engineering portfolio, inspectable evidence is the difference between a polished summary and a convincing case study.

**Recommended iteration**

- Replace or supplement the paper hero with a project-specific visual sequence:
  1. representative input leaves with class labels;
  2. EfficientNet-B7 versus VGG-16 comparison;
  3. confusion matrix or per-class performance;
  4. training/inference pipeline diagram;
  5. one misclassification or boundary case.
- Add short captions that explain what each visual proves.
- Allow dense evidence to open at full resolution.
- Upload the real architecture diagram already noted as missing in `TASKS.md`.
- Write descriptive alt text for the paper or replace it with evidence that can be meaningfully described.

### P1 — The primary CTA appears to break its promise

**Observed**

The only primary action is labeled **“GitHub repo,”** while browser accessibility evidence reports its destination as `github.com/beramm`, the profile root.

**Why it matters**

This is a direct credibility break. A recruiter who clicks the only CTA expects the exact source repository, not another page that requires searching.

**Recommended iteration**

- Point the action to the exact repository.
- If the repository is private or unavailable, rename the action to **“GitHub profile”** instead of implying project source is available.
- Add a report, notebook, or demo link only if a real destination exists.

### P1 — The next-project interaction loses contrast and can feel coercive

**Observed**

At the bottom of the page, normal continued scrolling arms the liquid-fill transition. Browser inspection captured `--pull: 0.1667`: only about 17% of the card had dark fill, while the entire title had already switched to light text. Most of **“AI Transaction Tracker”** was therefore white on white.

The same gesture used to finish reading can also commit navigation after the pull threshold.

**Why it matters**

The ending should reward completion and preserve user control. Here it temporarily destroys legibility and treats scrolling as consent to leave the page.

**Recommended iteration**

- Preferred: keep the card as an explicit click/tap target and remove automatic scroll-to-navigate behavior.
- If the pull interaction is retained, make it opt-in and non-committing until activation is explicit.
- Render separate clipped light and dark text layers so the text remains readable across the moving fill boundary.
- Keep the visible progress cue, but do not switch the entire text color at the first armed state.

Relevant implementation:

- `components/NextProjectScroll.tsx`
- `app/projects.css` around `.pd-onward[data-armed]`

### P2 — The narrative proves a score more than it proves judgment

**Observed**

The 83% result appears repeatedly, while key decisions remain vague. Phrases such as “adjusted the data” or “created a more varied training set” do not explain exactly what was changed, why it was chosen, or what the before/after evidence showed.

**Why it matters**

Hiring readers are evaluating decision quality, not only the final metric. Repetition of the headline number produces diminishing returns when the underlying reasoning remains abstract.

**Recommended iteration**

Rewrite each timeline step around four concrete questions:

1. What evidence revealed the problem?
2. What exact intervention was made?
3. Why was that intervention selected over alternatives?
4. What measurable change followed?

Name the augmentation operations, dataset correction, optimizer/batch-size comparison, evaluation split, and tradeoffs. Reduce repeated mentions of 83% when a section can add different evidence instead.

### P2 — Mobile sticky navigation obscures reading content

**Observed**

At 390 px, the approximately 74 px sticky header remains fully transparent with no backdrop filter. During normal scrolling, the **Stack** and **Limitations** sections, and later the onward card, remain visible beneath the Home / Projects / About / CV controls.

**Why it matters**

The collision weakens section hierarchy and makes the mobile page feel visually unfinished even though the underlying layout is responsive.

**Recommended iteration**

- Give the scrolled mobile header an opaque or translucent paper surface.
- Add a subtle bottom rule or shadow to separate navigation from content.
- Ensure section anchors and content spacing account for the sticky header height.
- Consider a more compact reading-state header after the hero passes.

Relevant implementation: `app/paper.css` top-bar and mobile navigation rules.

### P3 — Mobile navigation targets are slightly undersized

Measured link heights were approximately 41.5 px for Home / Projects / About and 43.75 px for CV. Bring all targets to at least 44×44 px without making the navigation visually heavier.

### P3 — Project orientation weakens on mobile

Both adjacent-project names truncate at once, producing labels such as “AI Yoga Instruc…” and “AI Transaction Tra…”. Preserve one useful orientation cue: either show only arrows plus “Previous/Next,” allow two lines, or move full project names into the bottom cards.

## Content and copy refinements

- Change **“Tensorflow”** to the official **“TensorFlow”** casing wherever it appears.
- Explain ML terms for a mixed audience or pair them with plain-language consequences. Examples include EfficientNet-B7, VGG-16, SGD, augmentation, and held-out test data.
- Clarify what **“Solo build”** covered: research, dataset preparation, model training, evaluation, interface, or deployment.
- Diversify the three outcome metrics. Accuracy, relative improvement, and class count are useful, but one slot could communicate dataset size, evaluation scope, inference cost, or tested scenarios.
- Announce external-tab behavior where appropriate, or avoid opening a new tab if it adds no value.

## Cognitive-load notes

The page has a clear linear reading path and no overloaded decision point. Its main cognitive burden is not too many controls; it is asking visitors to interpret technical language and a tiny evidence image without enough scaffolding.

On mobile, the technical overview and complete process arrive as one uninterrupted long read. Stronger captions, concise summaries, and progressive evidence would create better pacing without hiding substantive work.

## Emotional journey

1. **Opening:** confident and credible through the strong title, metadata, and immediate outcomes.
2. **Peak:** the outcome strip delivers the fastest proof.
3. **Middle:** the experience flattens because text repeats the main accuracy result without new visual evidence.
4. **Trust recovery:** the limitations section restores credibility through candor.
5. **Ending:** the next-project gesture interrupts the reflective close and can feel like the page is pushing the reader away.

The next iteration should create a second peak in the middle: a visual proof moment that demonstrates exactly what changed and why the final model performed better.

## Persona checks

### First-time recruiter

- Understands that the result is 83%, but not who benefits from the classifier or what success looks like in use.
- Cannot inspect the primary evidence image.
- May click “GitHub repo” and land on a profile instead of project source.

### Distracted mobile visitor

- Sees a long introduction before project-specific visual proof.
- Encounters sticky navigation over section content.
- Can accidentally begin the next-project interaction while trying to finish the page.

### Accessibility-dependent visitor

- Gets title-repeating alt text instead of a description of the academic-paper image.
- Encounters a severe temporary contrast failure in the armed next-project state.
- Benefits from an otherwise solid semantic structure: headings, landmarks, navigation labels, and links are present.

## Automated and browser evidence

- The Impeccable source detector returned **0 findings** for `app/projects/[slug]/page.tsx`.
- This is not a clean bill of health: the highest-impact issues are state-dependent and data-dependent, so they only appeared in the live browser.
- Desktop was inspected at 1440×900 and approximately 1280×720.
- Mobile was inspected at 390×844.
- Mobile horizontal overflow check passed: `scrollWidth === clientWidth === 390`.
- Timeline items initially absent from a full-page capture were confirmed to be a `whileInView` screenshot artifact; they appeared correctly after normal scrolling.
- A live detector overlay could not be injected because the available browser evaluation surface was read-only. No user-visible overlay is claimed.

## Recommended iteration order

1. Fix the GitHub destination or label.
2. Fix next-project contrast and require explicit navigation.
3. Fix the mobile sticky-header collision and touch target sizes.
4. Add project-specific visual evidence and the real architecture diagram.
5. Rewrite timeline copy around decisions, evidence, and tradeoffs.
6. Re-test desktop and mobile, including partial next-project progress and reduced-motion behavior.

## Decisions needed before implementation

1. **Hero direction:** should the academic paper remain the hero, or should the hero become a visual model story using leaf samples and predictions?
2. **Next-project behavior:** keep the experimental pull interaction after fixing it, or replace it with explicit click/tap navigation?
3. **Evidence availability:** which real assets exist now—leaf samples, training charts, confusion matrix, architecture diagram, notebook screenshots, or failure examples?
4. **Repository access:** is there a public repository for this project, or should the CTA intentionally point to the GitHub profile?

## Success criteria for the next pass

- The primary CTA lands exactly where its label promises.
- All text in the next-project card remains readable at every progress value from 0 to 1.
- Scrolling alone never unexpectedly leaves the current project.
- Mobile navigation does not overlay section headings or body content.
- Navigation targets meet a 44×44 px minimum.
- A visitor can inspect at least three pieces of project-specific visual evidence.
- The case study explains one pivotal technical decision with before/after evidence.
- The page retains the current paper/editorial identity and candid limitations section.
