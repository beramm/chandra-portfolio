# Project detail rollout

Status: planning only  
Created: 2026-10-04  
Reference page: `/projects/rice-leaf-disease-classification`  
Related review: `projectDetailIteration.md`

## Goal

Use the Rice Leaf Disease Classification page as the layout reference for every project detail page. The structure, spacing, navigation, typography, and section behavior should stay consistent. The content should be specific to each project and short enough to scan.

The shared layout is a frame, not a quota. A project does not need three outcomes, an architecture diagram, a gallery, or a fixed number of timeline steps. Empty sections should stay hidden.

## Current project inventory

The portfolio will keep seven projects:

1. Sendy
2. KataMata
3. AI Home Companion
4. Australian Company Profile Website
5. AI Yoga Instructor
6. Rice Leaf Disease Classification
7. AI Transaction Tracker

Send Society will be removed from the portfolio. It was a weekend experiment rather than client work, and the owner does not want to build a full case study around it.

The remaining seven use `app/projects/[slug]/page.tsx`. The shared page layout is already in place. Most of the remaining work is content preparation, block ordering, evidence selection, and filling fields that are empty in the database.

## Canonical page order

Every project should follow this order:

```text
Back link and previous/next navigation

Masthead
  Title
  Project type, year, and role
  Short problem statement
  Relevant actions
  One strong cover image

Headline outcomes, when useful

How I solved it, when milestones exist

Project evidence, when gallery images exist

Architecture, when a readable diagram exists

Limitations, when there are honest constraints to state

Reflection, when the project has a useful lesson to share

Stack

Next project
```

Limitations must come before Stack on every project. Stack is the final case study section. This matches the reading flow: explain the work, acknowledge what remains unresolved, reflect on it, then close with the implementation details.

Reflection can use the existing text block type. It does not need a new database field or component.

The owner confirmed this order. Reflection should appear on every project. Lorem ipsum may be used temporarily to test the layout, but it must be replaced before publication.

## Shared layout rules

### The masthead stays consistent

Each page opens with the same split layout used by Rice Leaf:

- The left side contains the title, metadata, problem statement, and actions.
- The right side contains one cover image.
- The metadata row uses project type, year when known, and role.
- The role should name the person's contribution, not a learning status.

The overview in the masthead should be one short paragraph. It should tell the reader what the project does, who it is for, and the main technical or product constraint. Keep implementation details for the timeline.

Target length: 35 to 70 words.

### Outcomes are optional and flexible

The outcome strip must support one, two, or three items without looking incomplete. Do not invent a third item to fill the row.

Use an outcome only when a reader can understand it without asking what the number means. Good outcomes include:

- a measured accuracy or evaluation result;
- a clear latency improvement;
- a meaningful dataset size;
- a tested alignment or tracking result;
- a real adoption, delivery, or usage figure.

Do not use a technology count, class count, model name, or vague improvement as a headline result unless it explains something important about the project.

Each outcome needs:

- one short figure;
- one plain-language caption;
- enough context to prevent ambiguity.

### The timeline explains decisions

Use two to four milestones when the project has a real problem-solving story. More steps are allowed only when each one adds a different decision.

Each milestone should answer:

1. What went wrong or remained uncertain?
2. What changed?
3. What result followed?

The current page displays the problem and outcome. It does not display the stored approach field. Final copy should not depend on hidden approach text to make sense.

Recommended length:

- title: 3 to 8 words;
- problem: 25 to 60 words;
- outcome: 20 to 50 words.

### Evidence should prove the story

Use screenshots, diagrams, charts, or photographs that support the text. Do not add images only to fill space.

Every image needs:

- descriptive alt text;
- a caption when the meaning is not obvious;
- enough resolution to inspect the claimed result;
- a full-size view when the image contains dense text or a chart.

### Limitations come before reflection and Stack

Use two to four limitations when possible. Each item should state one specific boundary, missing validation step, privacy concern, deployment constraint, or known failure mode.

Reflection should be brief. It can explain what changed in the author's thinking, what would be done differently, or what the project taught them about the problem. It should not repeat the timeline.

Target reflection length: 50 to 100 words.

### Stack closes the case study

Keep technology names short and correctly cased. Examples include TensorFlow, SwiftUI, Next.js, and PostgreSQL. Stack items remain links to the project filter where appropriate.

## Writing standard

All rewritten content should pass through the Humanizer review before it is saved.

The final copy should:

- use plain, direct sentences;
- keep every factual claim from the source;
- avoid invented metrics, dates, roles, and outcomes;
- use first person when describing a personal decision or responsibility;
- state the actor instead of relying on passive voice;
- avoid sales language and inflated claims;
- avoid repeating the same result in the masthead, outcomes, timeline, and reflection;
- avoid forcing information into groups of three;
- avoid formulaic phrases such as "showcasing," "this highlights," or "a testament to";
- avoid em dashes and en dashes;
- keep technical terms when they are accurate, then explain their consequence in ordinary language.

The copy should sound like an engineer explaining work to another person. It should not sound like product marketing or an academic abstract.

## Shared interaction and content fixes

These changes apply across all project pages:

1. Make the outcome layout respond to the actual number of items.
2. Change the default content-block order so Limitations comes before Stack.
3. Place a Reflection text block between Limitations and Stack on every retained project.
4. Normalize existing project records that already store a different block order.
5. Hide GitHub, live-site, TestFlight, paper, or demo actions when a valid destination does not exist.
6. Label every action by its real destination. Do not label a profile, organization page, or live website as "GitHub repo."
7. Use "TestFlight" for an active TestFlight link. Use "App Store" only after the app is published there.
8. Link a research paper when it is public.
9. Do not link private repositories, NDA work, or source that should not be shared.
10. Keep the pull-to-next interaction, but repair it so the text stays readable throughout the fill and the gesture cannot navigate unexpectedly.
11. Fix the transparent mobile header so it does not cover project content.
12. Keep the current optional-section behavior. No empty headings, rules, or placeholder blocks should render.
13. Add a full-size image viewer for dense project evidence.
14. Architecture diagrams may be created from the confirmed technical explanations.

## Project content plans

### Sendy

#### Keep

- The clear on-device privacy position.
- The comparison between two climbers on the same route.
- The technical evidence already present in the milestones.
- The three existing gallery images.
- The public repository and TestFlight links.

#### Revise

The overview contains useful detail but is too dense for the masthead. Reduce it to the user problem and the core comparison. Move pose extraction, homography, contact detection, normalization, and Foundation Models into the timeline or architecture explanation.

The four milestones contain strong engineering decisions, but each problem and result is long. Keep all four only if they remain distinct after editing:

1. aligning two climbs;
2. detecting holds through contact rather than appearance;
3. comparing shared wall sequences instead of move numbers;
4. choosing Apple Vision after testing RTMPose and changing the filming setup.

Possible outcomes already supported by the existing content include:

- 0.03% wall-width alignment error and pacing matched within two frames;
- Apple Vision wrist tracking improved from 17% to 81%;
- a 218 MB model was removed after the filming change.

Use these two outcomes:

- Apple Vision wrist tracking improved from 17% to 81%.
- The improved filming setup made the 218 MB RTMPose model unnecessary.

The second outcome caption must make it clear that the model was removed, not that a smaller download alone was the goal.

#### Confirmed content

- Role: iOS Developer in a team, involved from ideation through implementation.
- Approximate duration: two months.
- The current TestFlight link should remain public.
- Limitation: improvement depends on having another climber to compare against.
- Limitation: recording requires a steady camera on a tripod.
- Reflection: a bigger model does not always produce a better result. Improving the input conditions can solve the problem indirectly and remove unnecessary model weight.
- The architecture diagram may be created from the existing technical explanation.

### KataMata

#### Keep

- The focus on learning from language found in daily life.
- The offline, on-device design.
- The visual vocabulary cards and original image context.
- The three existing gallery images.
- The public repository and TestFlight links.

#### Revise

The six milestones repeat parts of the discovery story. Combine them into a shorter sequence:

1. finding the gap between course vocabulary and daily language;
2. extracting individual words and their image coordinates;
3. running translation and language analysis on-device;
4. saving words and generating examples tied to the user's context.

The first two current milestones can become one discovery step. The final two can become one personalization and retention step if no important fact is lost.

The outcome strip can stay hidden until there is a result that deserves headline treatment. "4+ interviews" may belong in the research story rather than the outcome strip.

#### Confirmed content

- Role: iOS Developer with responsibility for the Foundation Models integration.
- Team size: six.
- Approximate duration: six weeks.
- Contributions: framing the problem, choosing the required technologies, giving design feedback, integrating Foundation Models, and implementing screens from the design.
- User testing involved about 20 people.
- Testing led to UX flow changes, language-limit adjustments, and bug fixes.
- Limitation: Foundation Models can return inaccurate results. Later model updates improved the behavior, but the limitation still belongs in the case study.
- Reflection: KataMata showed me how much understanding a language matters when someone is trying to settle into a new place. It also taught me that prompting an on-device Foundation Model is different from prompting a general-purpose LLM, so the instructions and flow need to be tested on the model the product will actually use.
- The current TestFlight link should remain public.

### Send Society

Remove this project from the public portfolio and from project navigation. It was a personal weekend experiment prompted by a community owner's interest in having a website. It was not a client engagement, and the owner does not want to present it as one.

Removal should be recoverable. Archive or unfeature the project record instead of deleting its source code or assets unless the owner later requests permanent deletion.

### AI Home Companion

#### Keep

- The latency story.
- The multimodal history decision.
- The modular feature architecture.
- The move from a text-to-speech chain to Gemini Live API.
- The three existing gallery images.
- The exact public repository link.

#### Revise

Move "sole backend and AI developer" into the role field. Shorten the masthead to the product problem and the response-time constraint.

The four milestones are useful but wordy. Each should state the bottleneck, the architecture change, and the result without reproducing implementation notes.

Use one or two latency outcomes. Do not fill several cells with different descriptions of the same improvement. The current content supports:

- first response text in under one second with streaming;
- full response reduced from more than 20 seconds to about four seconds.

An architecture diagram would add more value here than another paragraph. It should show the client, backend, feature router, tools, storage, and Gemini connections.

#### Confirmed content

- Role: sole Backend and AI Developer. No frontend ownership.
- Approximate duration: three months.
- Status: completed proof of concept.
- The measured scenario was recipe generation using products that could be purchased.
- Limitation: the Gemini Live approach carries ongoing model cost.
- Reflection: agent flow design affects latency. Asking the agent to produce JSON adds delay, while moving formatting into backend code shortens the response path.

Use `Under 1 second` to first response text as the clearest headline result. Keep the reduction from more than 20 seconds to about four seconds in the timeline, where the full context fits.

### Australian Company Profile Website

#### Keep

- The live website.
- The fact that requirements were gathered directly with an English-speaking client.
- The end-to-end design and development role.
- The three existing gallery images.
- The repository only if the client permits it to remain public.

#### Revise

The description and overview currently repeat each other. The masthead should name the client's business need and the delivered website in one short paragraph.

This project does not need invented metrics. A concise client case study can use:

- the client's original need;
- the design and build decisions;
- the content or admin workflow;
- the delivered result;
- one honest limitation or maintenance note.

#### Confirmed content

- The client and project may be named publicly.
- Role: Web Developer and Designer.
- Duration: 20 days.
- The business needed publicity through a professional public website.
- Editable features include the blog, displayed images, and client reviews.
- The repository and screenshots may be shown.
- Recommended limitation: the custom admin covers the content the client updates most often, including blogs, images, and reviews. Changes to service pages or the overall layout still need developer support. The current site also sends booking enquiries through contact or external services rather than handling appointments end to end.
- Client testimonial, kept verbatim as source material:

> chandra designed a professional website for my business and made the entire process easy from start to finish. Communication was always clear and reliable, and whenever I needed changes or updates, he handled them quickly. He took the time to understand what I wanted and delivered a website that represents my business really well. I’m very happy with the final result and would confidently recommend him to anyone needing a quality website.

The final display may correct capitalization and punctuation but must not change the client's meaning.

### AI Yoga Instructor

#### Keep

- The Bangkit Academy capstone context.
- Real-time pose assessment through the camera.
- Cross-team coordination across AI, cloud, and mobile work.
- The two existing gallery images.

#### Revise

Correct "Tensorflow" to "TensorFlow."

Replace the duplicate description and overview with a short statement about the user problem and the role of camera-based pose assessment. The case study should explain the author's contribution rather than describing the whole team's product in general terms.

The public organization contains four repositories. Link the ML repository for the author's model contribution and optionally provide a second, clearly labeled link to the full organization:

- `https://github.com/Yogain-FinalProjectBangkit/ML`
- `https://github.com/orgs/Yogain-FinalProjectBangkit/repositories`

Do not create an outcome strip until the project has a verified evaluation result. Useful evidence could include pose-classification accuracy, test-set size, supported poses, latency, or user testing, but only if the numbers can be sourced.

#### Confirmed content and repository findings

- Role: Machine Learning Developer in a team of six.
- Responsibilities: retraining the model and coordinating with the other ML member, the cloud-computing team, and the Android team.
- Limitation: because of the available time, the product detects a pose but does not provide the suggestions or analysis planned at the start.
- The public app files list five supported poses: Chair, Cobra, Downward-Facing Dog, Tree, and Warrior.
- The public ML repository contains `pose_classifier.tflite` and an otherwise empty README. It does not document the dataset, split, training process, or evaluation result.
- The attached thesis cannot fill this gap. It documents the Rice Leaf Disease Classification project and contains no Yoga dataset information.

Dataset size and model evaluation must remain blank until the owner finds the original training records. The project should not present repository-derived guesses as measurements.

### Rice Leaf Disease Classification

#### Keep

- The existing page as the visual reference.
- The 83% held-out test result.
- The dataset investigation, augmentation, and optimizer experiments.
- The direct limitations about field images, class coverage, validation, and model size.

#### Revise

Use two headline outcomes:

1. `83%` with the caption `EfficientNet-B7 test accuracy`.
2. `120` with the caption `Labelled images, 40 per class`.

Remove `+8 pts` and `3 disease classes` from the outcome strip. The comparison with VGG-16 and the number of classes can remain in the narrative.

Move Limitations before Stack. Add a short Reflection block between them. The reflection should explain what the dataset investigation changed about the training process and what would be required before field use.

Make the timeline more specific about what was found during the image-by-image review. Avoid phrases such as "adjusted the data" unless the exact adjustment is stated.

Remove the GitHub action because there is no project repository. There is no public research paper link.

Add inspectable evidence. Useful assets include class examples, a confusion matrix, the model comparison, a training curve, one failure case, and a simple pipeline diagram.

#### Confirmed content

- Dataset review found that images in the old dataset showed leaves from too far away.
- The training data was replaced with a closer, higher-resolution dataset.
- The thesis documents 120 labelled images across three classes, with 40 images per class.
- The thesis documents an 80% training, 10% validation, and 10% testing split. This replaces the earlier 70/20/10 recollection in this plan.
- The thesis reports a best held-out test accuracy of 83% for EfficientNet-B7.
- Reflection: with a CNN, repeated parameter changes cannot rescue poor data. More useful, higher-quality data matters more. Poor input still produces poor output.
- Per-class evaluation results are still unknown.
- Evidence assets will be supplied later.
- An architecture diagram may be created after the remaining evidence arrives.

### AI Transaction Tracker

#### Keep

- The focus on turning unstructured bank transaction data into structured insights.
- Gemini streaming and function calling.
- The exact public backend repository link.

#### Revise

The description and overview repeat each other, and the page has no gallery, milestones, outcomes, limitations, architecture diagram, or cover image. This project needs a content pass before the shared layout can feel complete.

A concise story could cover:

1. the inconsistent transaction input;
2. turning model output into a dependable structured format;
3. streaming and function-call handling;
4. privacy, validation, or categorization limits.

Use this sequence only after confirming that it matches the implementation. Do not add metrics without test results.

An architecture diagram and one product screenshot would be more useful than a long overview.

#### Confirmed content and repository findings

- Role: solo AI Engineer.
- Duration: one week.
- Status: on hold.
- Input: text.
- Gemini function calling categorizes transactions.
- There are no measured accuracy or latency results.
- Transactions and chat history are stored in a database.
- The public repository describes itself as the backend. It contains a small `frontend` folder with a static entry page and package setup, but the substantive application code is the FastAPI backend.
- The public code sends prompts and tool results through Gemini on Vertex AI. The case study should state that financial text is processed through a cloud model and stored in a database.
- Likely limitations to confirm before publication: model-based categorization can be wrong, the cloud model adds cost and privacy considerations, and ambiguous text needs user confirmation before a transaction is saved.
- No additional screenshots or diagrams will be supplied for now.

## Homepage notes from the same review

These are outside the project-detail rollout but belong in the same iteration backlog:

1. Replace the Download CV button with Contact me.
2. Link Contact me to the existing Contacts section. A direct email action can remain inside that section.
3. Use the same title font treatment for Experience and Contact.
4. Remove the computed duration column, including labels such as `1 year`. Keep the calendar date range.
5. Add an organization or program logo to every Experience entry.
6. Remove only the Informatics degree from the homepage Experience section. Keep Bangkit Academy.
7. Use `iOS Developer` as the title and `Apple Developer Academy @ BINUS, Bali` as the organization.
8. Give unfamiliar programs enough context for recruiters outside Indonesia, with a link when useful.
9. Keep the personality already present in the portfolio. The review considered it an advantage.

The Contact heading should adopt the current Experience heading font treatment.

Logo research found these sources:

- Apple Developer Academy @ BINUS: use the combined Academy and BINUS mark from the [official Bali Academy site](https://developeracademy.apps.binus.ac.id/bali/). Do not use the standalone Apple logo.
- PT. Sinergi Merah Putih: the [official company site](https://www.sinergimp.co.id/) exposes `https://www.sinergimp.co.id/asset/img/LOGO-SIMP-1.png` as its header logo.
- Bangkit Academy: use the mark shown on the [official Bangkit site](https://bangkit.academy/). A downloadable [Bangkit logo file](https://commons.wikimedia.org/wiki/File:Bangkit-logo.png) cites the former official program page as its source, but the mark should still be treated as a trademark.

Download local copies during implementation instead of depending on remote logo URLs.

Logo use should identify the organization without implying sponsorship. Use official program assets only when their usage terms permit it. If an approved logo is unavailable, use a consistent text monogram rather than copying a protected mark.

## Information still needed from the owner

Most questions are answered. These items can remain blank during implementation, but they are still needed before the affected pages are considered final:

1. Confirmation that the recommended Australian Company Profile Website limitation accurately reflects the delivered scope.
2. AI Yoga's dataset source, dataset size, split, model evaluation, and project duration. The attached thesis is unrelated to this project.
3. Rice Leaf's per-class evaluation results and evidence assets.
4. A safe example of AI Transaction Tracker input, if one can be shown without financial data.
5. Confirmation that the inferred AI Transaction Tracker limitations are accurate.

Missing facts should remain blank. They must not be replaced with plausible copy.

## Implementation sequence for a later task

1. Confirm the shared page order and action-label rules.
2. Change the default block order to Timeline, Gallery, Architecture, Limitations, Reflection, then Stack.
3. Make the outcome strip look complete with one, two, or three items.
4. Fix shared mobile navigation and next-project behavior.
5. Remove Send Society from the public project list and project navigation without deleting its source or assets.
6. Update Rice Leaf with the two approved outcomes, action removal, evidence, and reflection.
7. Prepare and humanize content for the six other retained projects.
8. Save each project's role, outcomes, limitations, evidence, and block order through the existing admin data model.
9. Review every page at desktop and mobile sizes.

## Acceptance checks

- All seven retained projects use the same masthead, section rail, section spacing, and onward navigation.
- Limitations appears before Stack wherever both exist.
- Stack is the final case-study section.
- Outcome strips with one, two, and three items all look intentional.
- A missing outcome, gallery, architecture diagram, or limitation leaves no empty heading or divider.
- Every retained project has a Reflection section before Stack. No lorem ipsum remains at publication.
- Every action label matches its destination.
- TestFlight, App Store, repository, live-site, and paper links use distinct labels.
- No private or NDA source is exposed.
- Every visible image has useful alt text.
- Dense evidence can be inspected at a readable size.
- Timeline entries are concise and understandable without the hidden approach field.
- Final copy contains no invented facts or repeated marketing language.
- TensorFlow and other technology names use their official casing.
- Mobile navigation does not cover project content.
- Scrolling alone does not unexpectedly open the next project.
- The page remains complete when optional sections are absent.
