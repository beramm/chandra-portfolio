# Milestone rewrite: Problem + Outcome

The page now draws two blocks per step instead of three. `approach` stays on the
row and stays editable in the admin, it is just not rendered, so anything worth
keeping from it has been folded into the Outcome below.

Nothing here invents a figure. Every number already existed in the row.

Titles are moved to sentence case, per the house copy rule. Say the word if you
want them left as they are.

**This is a proposal. Nothing has been written to the database yet.**

Current total: 17 milestones, ~5,900 characters of body copy.
Proposed: 17 milestones, ~2,600 characters.

---

## Sendy

### 1. Aligning two videos of the same climb

**Problem**
Two climbers, same route, filmed at different times. The tripod moves between
takes and the stronger climber finishes in half the time, so nothing lines up.

**Outcome**
Climbs filmed hours apart now align automatically: tripod shift corrected to
0.03% of wall width, uneven pacing matched to within 2 frames.

### 2. Holds vs wall

**Problem**
Hold detection misses the two cases that matter: bare wall used as a hold, and
volumes that are the wrong colour for the route but still legal to use.

**Outcome**
The climber became the sensor instead. Every hold they actually used is found
with no hold detector at all, bare wall included.

### 3. Move vs sequence

**Problem**
Two climbers do not spend the same number of moves on the same stretch of wall,
so move four was comparing unrelated pieces of the two climbs.

**Outcome**
Comparisons now cover the same stretch of wall by construction, so different
beta no longer throws every later move out of step.

### 4. RTMPose vs Apple Vision

**Problem**
Every measurement depends on where a wrist comes to rest, and Apple Vision lost
the left wrist in 83% of frames.

**Outcome**
Re-shooting with the phone closer to the wall took Vision from 17% to 81% on
that wrist, so RTMPose and its 218 MB model left the project entirely.

---

## KataMata

### 1. Language barriers shaped everyday life

**Problem**
Interviews with four long-term expats kept returning to the same obstacle: the
language they met every day was not the language their apps taught.

**Outcome**
Language became the foundation of the concept: turn real-world encounters into
the material people learn from.

### 2. Turning the insight into a learning concept

**Problem**
We knew language was the barrier but not what would actually help, and
predefined vocabulary was the exact thing expats said felt disconnected.

**Outcome**
Personas, user stories and a first prototype. Follow-up feedback said the
direction held.

### 3. Turning scanned text into individual words

**Problem**
Recognising the text was not enough. Each word needed its own position, and
Vision's bounding boxes did not match the image's orientation.

**Outcome**
A pipeline that extracts every word as a crop of the original photo, so a saved
word keeps the place it was found in.

### 4. Bringing language intelligence fully on-device

**Problem**
Cloud LLMs meant a network dependency and a running cost, and Apple's Natural
Language framework has no Indonesian lexical support.

**Outcome**
Apple Foundation Models run the whole analysis on the phone. No backend, no
connection needed, and no AI API bill.

### 5. Making examples relevant to the user

**Problem**
A correct example sentence can still have nothing to do with what the user
actually needs to say.

**Outcome**
Users describe their own situation and get an example built around it. Testing
picked this out as the feature that made it personal.

### 6. Turning vocabulary into a personal journey

**Problem**
Meeting a word once does not make it stick, and a plain word list loses the
moment the word came from.

**Outcome**
A SwiftData collection that stores each word as its original image, so revisiting
it brings back where it was found.

---

## AI Home Companion

### 1. LLM response latency

**Problem**
The model formatted its own JSON for the frontend, which pushed responses past
20 seconds.

**Outcome**
JSON moved to the backend and responses stream. Full response time fell by
almost 90%, with the first word inside 1 second.

### 2. Multimodal image input and history

**Problem**
Images had to stay viewable in chat history, but reloading them into the model on
every retrieval meant repeating the multimodal work for nothing.

**Outcome**
Images live in GCS with a generated description beside them. History feeds the
model the text, the user still sees the picture.

### 3. Modular multi-feature architecture

**Problem**
Every new feature needed its own instructions, tools and history, and one chat
route could not hold all of them.

**Outcome**
A route per feature behind a core classifier that dispatches the message, so
adding a capability is adding a route.

### 4. Real-time voice with the Gemini Live API

**Problem**
Audio to text to TTS added latency and left no way to interrupt the assistant
mid-sentence.

**Outcome**
Bidirectional audio over WebSockets with voice activity detection, transcription
and function calling. Lower latency, and interruption works.

---

## Rice Leaf Disease Classification

### 1. Dataset investigation

**Problem**
Validation accuracy sat below 70% on both backbones, whatever the training
configuration.

**Outcome**
Inspecting the set image by image showed the data was the limit, not the model.
The best run then reached 83%.

### 2. Limited training data

**Problem**
120 images, 40 per class. Both models memorised the set within a few epochs.

**Outcome**
Rotation, zoom, flip and shift augmentation widened the training distribution and
closed most of the train/validation gap.

### 3. Optimizer and batch-size experiments

**Problem**
Accuracy swung with the optimizer and the batch size, and there was no
principled reason to prefer either.

**Outcome**
Adam at batch size 32 on EfficientNet-B7 gave the best test accuracy at 83%.
Batch 32 beat 16, and Adam beat SGD on loss.
