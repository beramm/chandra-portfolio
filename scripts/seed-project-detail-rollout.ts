/**
 * Applies the confirmed project-detail rollout to the existing projects table.
 *
 * This script is intentionally idempotent. It updates the retained records in
 * place and archives Send Society without deleting its record or Blob assets.
 * Run after `npm run migrate` with `npx tsx scripts/seed-project-detail-rollout.ts`.
 */
import { config } from "dotenv";
import type { Milestone, Outcome } from "../lib/db";
import type { ProjectBlock } from "../lib/project-blocks";

config({ path: ".env.local" });

type ProjectUpdate = {
  slug: string;
  name: string;
  description: string;
  tldr: string;
  overview: string;
  techStack: string[];
  coverAlt: string;
  galleryAlts: string[];
  milestones: Milestone[];
  role: string;
  outcomes: Outcome[];
  limitations: string[];
  architectureUrl: string;
  architectureAlt: string;
  reflection: string;
  githubUrl: string;
  liveUrl: string | null;
};

const architectureUrl =
  "https://o0em5tnxi1fc8yst.public.blob.vercel-storage.com/projects/ai-home-companion-architecture-black-5opurZGXAFbOGV4qaxFHRYESsXRovG.png";

function blocks(reflection: string): ProjectBlock[] {
  return [
    {
      id: "timeline",
      type: "timeline",
      title: "How I solved it.",
      eyebrow: "",
    },
    {
      id: "gallery",
      type: "gallery",
      title: "From the build.",
      eyebrow: "",
    },
    {
      id: "architecture",
      type: "architecture",
      title: "Architecture.",
      eyebrow: "Pipeline, one pass",
    },
    {
      id: "limitations",
      type: "limitations",
      title: "Limitations.",
      eyebrow: "What it does not do",
    },
    {
      id: "reflection",
      type: "text",
      title: "Reflection.",
      eyebrow: "What I learned",
      body: reflection,
    },
    {
      id: "stack",
      type: "stack",
      title: "Stack.",
      eyebrow: "Named exactly as it ships",
    },
  ];
}

const projects: ProjectUpdate[] = [
  {
    slug: "sendy",
    name: "Sendy",
    description:
      "An on-device iOS climbing coach that compares two attempts on the same boulder and explains the movement differences.",
    tldr: "Sendy compares your bouldering attempt with a stronger climber, aligns both videos on the same wall, and turns on-device pose measurements into practical feedback.",
    overview:
      "Sendy is an on-device iOS coach for indoor bouldering. It compares two attempts on the same route, aligns them in a shared wall coordinate system, and explains how the movement differs. Video and pose processing stay on the phone, so the app needs no account, backend, or video upload.",
    techStack: [
      "SwiftUI",
      "Swift",
      "Apple Vision",
      "Foundation Models",
      "AVFoundation",
      "MapKit",
      "Core ML",
    ],
    coverAlt:
      "Sendy app poster showing an indoor climber and on-device technique comparison screens",
    galleryAlts: [
      "Sendy comparison screens with aligned climbing video, body landmarks, and movement measurements",
      "Sendy onboarding screens explaining how to record two attempts from a steady tripod position",
      "Side-by-side Sendy analysis comparing movement across matching sections of a climbing wall",
    ],
    milestones: [
      {
        title: "Aligning two climbs",
        problem:
          "The two attempts were filmed at different times, with a shifted tripod and different pacing. Raw video coordinates and timestamps therefore described different positions on the wall.",
        approach:
          "I mapped both camera views into one wall coordinate system, then matched body position between shared holds instead of advancing both clips at a constant rate.",
        result:
          "The clips aligned automatically, with tripod shifts corrected to 0.03% of wall width and uneven pacing matched within two frames.",
      },
      {
        title: "Finding holds through contact",
        problem:
          "A visual hold detector would miss volumes and bare wall that a climber can legally use. It could also confuse nearby holds from another route.",
        approach:
          "I treated the climber as the sensor, tracking where each hand or foot slowed down and grouping those contact points into the route sequence.",
        result:
          "Sendy found the holds the climber actually used without a separate hold detector, including contact with volumes or the wall itself.",
      },
      {
        title: "Comparing shared sequences",
        problem:
          "Move numbers stopped matching when two climbers used different beta, added a foot adjustment, or skipped a hold. Later comparisons then described unrelated parts of the route.",
        approach:
          "I kept moves as the measurement unit but compared sequences bounded by handholds both climbers touched.",
        result:
          "Each comparison now covers the same stretch of wall, even when the climbers take a different number or order of moves.",
      },
      {
        title: "Choosing the lighter tracker",
        problem:
          "Apple Vision initially found one wrist in only 17% of frames. RTMPose reached 71%, but added a 218 MB model while Vision was still needed elsewhere in the pipeline.",
        approach:
          "I tested both trackers through to the resulting feedback, then reshot the climb closer to the wall so the climber filled more of the frame.",
        result:
          "Apple Vision wrist tracking rose from 17% to 81% on the same test, making the 218 MB RTMPose model unnecessary.",
      },
    ],
    role: "iOS Developer in a team · 2 months",
    outcomes: [
      {
        figure: "17% to 81%",
        caption:
          "Apple Vision wrist tracking after improving the filming setup",
      },
      {
        figure: "218 MB removed",
        caption: "RTMPose was no longer needed after the input improved",
      },
    ],
    limitations: [
      "A useful comparison depends on having another climber's attempt on the same route.",
      "Both attempts need a steady camera on a tripod so the wall can be aligned reliably.",
    ],
    architectureUrl: "",
    architectureAlt: "",
    reflection:
      "Sendy changed how I think about model selection. A larger model can look like the direct answer to weak tracking, but the real problem may be the input. Moving the camera closer improved Apple Vision enough to remove RTMPose and its 218 MB weight. Fixing the conditions around a model can be more effective than adding another model to the pipeline.",
    githubUrl: "https://github.com/beramm/Sendy",
    liveUrl: "https://testflight.apple.com/join/Sfnx9Rte",
  },
  {
    slug: "katamata",
    name: "KataMata",
    description:
      "An offline iOS language-learning app that turns words found in everyday surroundings into personal vocabulary cards.",
    tldr: "KataMata scans real-world text and turns each word into an on-device vocabulary card with its original visual context, meaning, and examples.",
    overview:
      "KataMata helps expats learn from the language they encounter around them. A user scans a sign or sentence, then saves individual words as visual vocabulary cards with translations, definitions, and examples. Text recognition and language analysis run on the iPhone, keeping the core experience available offline.",
    techStack: [
      "SwiftUI",
      "Swift",
      "Foundation Models",
      "SwiftData",
      "Apple Translation",
      "Apple Vision",
    ],
    coverAlt:
      "KataMata onboarding flow introducing real-world language scanning and personal vocabulary cards",
    galleryAlts: [
      "KataMata scan flow selecting individual words from photographed Indonesian text",
      "KataMata collection screens showing saved visual vocabulary cards and word details",
      "KataMata progress and badge screens summarizing a learner's saved vocabulary",
    ],
    milestones: [
      {
        title: "Finding the learning gap",
        problem:
          "Interviews with more than four long-term expats showed a gap between course vocabulary and the words they needed in everyday local conversations.",
        approach:
          "We turned that finding into user stories and a prototype built around the language people naturally encounter, rather than a predefined lesson list.",
        result:
          "The concept became a scanner that starts with a real sign or sentence and turns it into material the learner can revisit.",
      },
      {
        title: "Extracting words in context",
        problem:
          "Recognizing a sentence was not enough. The app needed each word and its position in the original image, despite differences between image and interface coordinate systems.",
        approach:
          "We used Apple Vision to recognize text and map word bounding regions back to the displayed image.",
        result:
          "Each saved word keeps the visual context in which the learner found it instead of becoming an isolated text entry.",
      },
      {
        title: "Keeping analysis on-device",
        problem:
          "Cloud language models would add connectivity and running-cost requirements, while the language analysis we needed was not available for Indonesian in Apple's Natural Language framework.",
        approach:
          "I integrated Foundation Models for definitions, translations, lexical categories, and examples, then refined its instructions and structured output on-device.",
        result:
          "The core learning flow works without a backend AI dependency or internet connection and keeps the learner's language data on the phone.",
      },
      {
        title: "Testing the complete flow",
        problem:
          "A correct model response did not guarantee that scanning, saving, and revisiting a word felt clear as one product flow.",
        approach:
          "We tested the app with about 20 people and used the sessions to review the flow, language limits, and failure cases.",
        result:
          "Testing led to UX flow changes, adjustments to supported language behavior, and bug fixes before the TestFlight build.",
      },
    ],
    role: "iOS Developer, Foundation Models integration · Team of 6 · 6 weeks",
    outcomes: [],
    limitations: [
      "Foundation Models can return inaccurate results. Later model updates improved the behavior, but the generated language still needs to be treated as model output rather than a guaranteed reference.",
    ],
    architectureUrl: "",
    architectureAlt: "",
    reflection:
      "KataMata showed me how much understanding a language matters when someone is trying to settle into a new place. It also taught me that prompting an on-device Foundation Model is different from prompting a general-purpose LLM, so the instructions and flow need to be tested on the model the product will actually use.",
    // The previously stored repository currently returns GitHub 404. Keep the
    // action hidden until there is a confirmed public destination.
    githubUrl: "",
    liveUrl: "https://testflight.apple.com/join/KRmmd8MM",
  },
  {
    slug: "ai-home-companion",
    name: "AI Home Companion",
    description:
      "A chat and voice assistant for everyday home tasks, built as a completed proof of concept with a low-latency AI backend.",
    tldr: "AI Home Companion routes chat and voice requests to feature-specific tools for tasks such as recipe generation, shopping help, and reminders.",
    overview:
      "AI Home Companion is a completed proof of concept for chat and voice assistance with recipes, shopping, reminders, and conversation. I owned the backend and AI work, with the main constraint being response time: the first recipe-generation flow took more than 20 seconds before the architecture was revised.",
    techStack: ["Python", "Gemini", "FastAPI", "WebSockets", "Google Cloud"],
    coverAlt:
      "AI Home Companion repository page showing the backend proof-of-concept project",
    galleryAlts: [
      "AI Home Companion request flow showing Gemini function calls and the structured response assembled by the backend",
      "AI Home Companion architecture loop showing a user request, tool calls, feature services, and Gemini",
      "Mobile AI Home Companion screens for conversation, recipe help, and shopping assistance",
    ],
    milestones: [
      {
        title: "Shortening the response path",
        problem:
          "For recipe generation using purchasable products, the model processed tool results and then reformatted them as frontend JSON. A complete response took more than 20 seconds.",
        approach:
          "I moved JSON assembly into backend code, stored tool results directly, and streamed the model's natural-language response as it arrived.",
        result:
          "The full response time fell by almost 90%, and the first response text reached the chat in under one second.",
      },
      {
        title: "Keeping images out of history",
        problem:
          "Uploaded images had to remain visible in chat history, but sending every original image back to the model would repeat expensive multimodal processing.",
        approach:
          "I stored the image in Google Cloud Storage and saved a model-generated description alongside its reference.",
        result:
          "Later turns use the stored description for context while the original image remains available to the user.",
      },
      {
        title: "Separating feature behavior",
        problem:
          "Recipes, shopping, and reminders needed different instructions, tools, and conversation history. One route made those responsibilities difficult to maintain.",
        approach:
          "I introduced a core classifier that directs each request to a feature route with its own instructions, tools, and session history.",
        result:
          "Each capability can evolve independently while sharing one entry point for user messages.",
      },
      {
        title: "Moving voice to Gemini Live",
        problem:
          "The earlier audio-to-text-to-speech chain added latency and could not support a natural interruption while the assistant was speaking.",
        approach:
          "I connected the client and Gemini Live through backend WebSockets with native audio, transcription, function calling, and voice activity detection.",
        result:
          "The proof of concept supports bidirectional voice streaming and lets a user interrupt the assistant during a response.",
      },
    ],
    role: "Sole Backend and AI Developer · 3 months",
    outcomes: [
      {
        figure: "Almost 90%",
        caption:
          "Lower full-response time after moving formatting into backend code",
      },
      {
        figure: "Under 1 second",
        caption: "Time to first response text after streaming was introduced",
      },
    ],
    limitations: [
      "The Gemini Live voice path has an ongoing model cost each time it is used.",
    ],
    architectureUrl,
    architectureAlt:
      "Black flow diagram between an application and Gemini, showing function definitions, calls, responses, and final answers",
    reflection:
      "This project made the cost of agent flow design tangible. Asking the model to turn tool results into JSON added another slow model step, even though ordinary backend code could do that work deterministically. Moving formatting into the backend shortened the response path and left the model to handle the part that actually needed language generation.",
    githubUrl: "https://github.com/beramm/AI-Home-Companion.git",
    liveUrl: null,
  },
  {
    slug: "australian-company-profile-website",
    name: "Australian Company Profile Website",
    description:
      "A professional company website designed and built end to end for an Australian vehicle-detailing business.",
    tldr: "A public company website for an Australian business, with an editable blog, image library, and client reviews in a focused admin workflow.",
    overview:
      "An Australian vehicle-detailing business needed a professional public website to explain its services and support publicity. I gathered requirements directly with the client in English, designed and built the site in 20 days, and added an admin area for the content they update most often.",
    techStack: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Node.js",
      "PostgreSQL",
      "Prisma",
    ],
    coverAlt:
      "Cutting Edge Correction website homepage with vehicle-detailing service photography and booking actions",
    galleryAlts: [
      "Cutting Edge Correction pricing page showing vehicle-detailing service packages",
      "Cutting Edge Correction article page with a guide to maintaining vehicle shine",
      "Cutting Edge Correction services page describing exterior and interior detailing",
    ],
    milestones: [
      {
        title: "Defining the public story",
        problem:
          "The business needed a credible public presence that explained its services clearly and represented the owner's work professionally.",
        approach:
          "I gathered requirements directly with the client in English, then shaped the site structure, visual direction, and content around the questions a customer would ask.",
        result:
          "The delivered site presents the business, services, pricing, and educational content in one consistent public experience.",
      },
      {
        title: "Making key content editable",
        problem:
          "The client needed to keep current the parts of the website that change most often without asking a developer for every update.",
        approach:
          "I built a custom admin workflow for blog posts, displayed images, and client reviews, backed by PostgreSQL and Prisma.",
        result:
          "The client can manage those recurring updates while the designed service-page structure remains controlled.",
      },
      {
        title: "Delivering in 20 days",
        problem:
          "Design, implementation, content handling, and client revisions had to fit into a short delivery window.",
        approach:
          "I handled the work end to end and kept requirements and revisions moving through direct communication with the client.",
        result:
          "The professional company website was designed, built, and delivered in 20 days.",
      },
    ],
    role: "Web Developer and Designer · 20 days",
    // Verified against the live site on 2026-10-05 with Lighthouse 13.5.0.
    // Three simulated mobile runs scored 100 for SEO; median LCP was 1,760 ms.
    outcomes: [
      {
        figure: "100",
        caption: "Google Lighthouse SEO score (October 2026)",
      },
      {
        figure: "1.8 s",
        caption: "Median mobile LCP across three Lighthouse runs",
      },
    ],
    limitations: [
      "The custom admin covers the content the client updates most often, including blogs, images, and reviews. Changes to service pages or the overall layout still need developer support. The site also sends booking enquiries through contact or external services rather than handling appointments end to end.",
    ],
    architectureUrl: "",
    architectureAlt: "",
    reflection:
      "Building this site reinforced that the best admin area is not necessarily the one that edits everything. The client needed control over recurring content, while the service structure benefited from staying deliberate and stable. Scoping the editor around real maintenance needs kept the project deliverable in 20 days without turning the website into a general-purpose page builder.",
    githubUrl: "https://github.com/beramm/cuttingedgecorrection",
    liveUrl: "https://www.cecdetailing.com.au/",
  },
  {
    slug: "ai-yoga-instructor",
    name: "AI Yoga Instructor",
    description:
      "A Bangkit Academy capstone app that recognizes five yoga poses through a phone camera, built across machine-learning, cloud, and Android teams.",
    tldr: "Yogain is a camera-based yoga practice prototype. I retrained the pose model and coordinated its integration with the cloud and Android work.",
    overview:
      "Yogain was a Bangkit Academy capstone built by a six-person cross-functional team. The app uses a phone camera to recognize Chair, Cobra, Downward-Facing Dog, Tree, and Warrior poses. I worked as a Machine Learning Developer, retraining the model and coordinating with the other ML member, cloud team, and Android team.",
    techStack: ["Python", "TensorFlow", "TensorFlow Lite"],
    coverAlt:
      "Yogain capstone presentation cover describing an AI-based yoga instructor application",
    galleryAlts: [
      "Yogain presentation slide summarizing the problem and research behind camera-guided yoga practice",
      "Four Yogain mobile screens showing onboarding, pose selection, camera guidance, and practice progress",
    ],
    milestones: [
      {
        title: "Retraining the pose model",
        problem:
          "The mobile experience needed a model that could recognize the five poses used by the app. The original training records no longer provide a reliable dataset or evaluation figure to publish.",
        approach:
          "I retrained the model with the other Machine Learning member and prepared the TensorFlow Lite model used by the application.",
        result:
          "The app can detect Chair, Cobra, Downward-Facing Dog, Tree, and Warrior poses through the device camera.",
      },
      {
        title: "Coordinating model integration",
        problem:
          "The pose model had to fit the work of separate Machine Learning, cloud-computing, and Android contributors within one capstone schedule.",
        approach:
          "I coordinated model changes and integration requirements across the other ML member, cloud team, and Android team.",
        result:
          "The teams delivered a working camera-based capstone prototype with the planned pose-detection flow.",
      },
    ],
    role: "Machine Learning Developer · Team of 6",
    outcomes: [],
    limitations: [
      "Given the available time, the prototype detects a pose but does not provide the suggestions or analysis planned at the start.",
    ],
    architectureUrl: "",
    architectureAlt: "",
    reflection:
      "Yogain taught me that model work cannot be separated from integration. A pose classifier only becomes useful when its labels, file format, and expected inputs line up with the mobile experience. Coordinating across Machine Learning, cloud, and Android work made those boundaries visible and showed me where a team needs shared contracts earlier in a build.",
    githubUrl: "https://github.com/Yogain-FinalProjectBangkit/ML",
    liveUrl: null,
  },
  {
    slug: "rice-leaf-disease-classification",
    name: "Rice Leaf Disease Classification",
    description:
      "A thesis project comparing VGG16 and EfficientNet-B7 for classifying three rice leaf diseases from a small labelled image dataset.",
    tldr: "A transfer-learning comparison for three rice leaf diseases, trained on 120 labelled images and evaluated with a held-out test split.",
    overview:
      "This thesis project compares pretrained VGG16 and EfficientNet-B7 models for Brown Spot, Bacterial Leaf Blight, and Leaf Smut. The dataset contains 120 labelled images, 40 per class, split into 80% training, 10% validation, and 10% testing. EfficientNet-B7 achieved the best held-out test accuracy at 83%.",
    techStack: ["Python", "TensorFlow", "VGG16", "EfficientNet-B7"],
    coverAlt:
      "Rice leaf disease thesis preview with abstract, model pipeline, and experiment results table",
    galleryAlts: [],
    milestones: [
      {
        title: "Inspecting the data first",
        problem:
          "With only 120 labelled images, repeated model changes could easily optimize around a narrow dataset without addressing the quality of the input.",
        approach:
          "I stopped tuning blindly and reviewed the dataset image by image so data quality became part of the investigation rather than an assumed constant.",
        result:
          "The review shifted the work from repeated parameter changes toward a clearer evaluation of what the available images could support.",
      },
      {
        title: "Training with limited data",
        problem:
          "The full dataset contained 120 labelled images, with 40 images in each of the three classes, so overfitting was a central risk.",
        approach:
          "I used an 80% training, 10% validation, and 10% testing split, then applied rotation, zoom, horizontal flips, and spatial shifts only to the training images.",
        result:
          "The held-out validation and test images remained separate from augmentation while the model saw more variation during training.",
      },
      {
        title: "Comparing training choices",
        problem:
          "Performance varied across the two pretrained architectures, Adam and SGD optimizers, and batch sizes of 16 and 32.",
        approach:
          "I ran the experiment combinations and compared their validation behavior before evaluating the selected models on the held-out test set.",
        result:
          "EfficientNet-B7 with Adam and a batch size of 32 produced the best held-out test accuracy at 83%.",
      },
    ],
    role: "Solo thesis project",
    outcomes: [
      { figure: "83%", caption: "EfficientNet-B7 held-out test accuracy" },
      { figure: "120", caption: "Labelled images, 40 per class" },
    ],
    limitations: [
      "The dataset contains indoor images on white backgrounds. The result does not establish performance on field photos with varied light, backgrounds, blur, or partially visible leaves.",
      "The classifier covers only Brown Spot, Bacterial Leaf Blight, and Leaf Smut. An image outside those classes is not represented by the training setup.",
      "The 83% result comes from a small held-out test split and has not been validated with people taking photographs in field conditions.",
      "EfficientNet-B7 was evaluated as a classifier, not profiled or optimized for on-device inference.",
    ],
    architectureUrl: "",
    architectureAlt: "",
    reflection:
      "This project made the data constraint impossible to ignore. Repeated parameter changes cannot rescue a weak or narrow dataset, and a better architecture does not make the input representative of field use. Before treating this as a practical diagnostic tool, I would need more varied, higher-quality images and a separate evaluation using photographs taken in the conditions where the classifier would actually be used.",
    githubUrl: "",
    liveUrl: null,
  },
  {
    slug: "ai-transaction-tracker",
    name: "AI Transaction Tracker",
    description:
      "An on-hold backend prototype that turns text-based bank transaction records into structured categories with Gemini function calling.",
    tldr: "A FastAPI backend that sends financial text to Gemini on Vertex AI, structures transactions through function calling, and stores transactions and chat history.",
    overview:
      "AI Transaction Tracker is an on-hold backend prototype for turning unstructured bank transaction text into structured records. Gemini function calling categorizes the input, while FastAPI handles the application flow and database storage. The substantive project is the backend; its small frontend folder contains only a static entry page and package setup.",
    techStack: ["Python", "FastAPI", "Gemini", "Vertex AI"],
    coverAlt: "",
    galleryAlts: [],
    milestones: [
      {
        title: "Structuring transaction text",
        problem:
          "Bank transaction input arrived as text rather than a dependable application record, so the backend needed a consistent shape before it could store and analyze it.",
        approach:
          "I used Gemini function calling on Vertex AI to turn the input into categorized transaction fields handled by FastAPI.",
        result:
          "The backend can convert the supplied text into structured transaction data for storage and later analysis.",
      },
      {
        title: "Preserving conversation context",
        problem:
          "The tracker needed to keep both the resulting transactions and the conversation context used to create them.",
        approach:
          "I stored transactions and chat history in the database and streamed model responses through the backend flow.",
        result:
          "The prototype keeps transaction records and their supporting conversation history together while the project remains on hold.",
      },
    ],
    role: "Solo AI Engineer · 1 week · On hold",
    outcomes: [],
    limitations: [],
    architectureUrl: "",
    architectureAlt: "",
    reflection:
      "This prototype clarified the difference between a model demonstration and a trustworthy financial workflow. Function calling can give text a useful structure, but the surrounding product still needs a way to review uncertain or ambiguous input before it becomes a record. The project is on hold, and I have kept that product decision open rather than describing it as a completed financial workflow.",
    githubUrl: "https://github.com/beramm/AI-Transaction-Tracker-BE",
    liveUrl: null,
  },
];

const asPgArray = (value: string[]) => value as unknown as string;

async function main() {
  if (!process.env.POSTGRES_URL) {
    throw new Error(
      "POSTGRES_URL is not set. Run `vercel env pull .env.local` first."
    );
  }

  const { sql } = await import("@vercel/postgres");
  const archived = await sql`
    UPDATE projects
    SET is_public = false,
        featured_rank = null,
        updated_at = now()
    WHERE slug = 'send-society'
    RETURNING slug
  `;

  if (archived.rowCount !== 1) {
    throw new Error('Could not archive the "send-society" project record.');
  }

  for (const project of projects) {
    const contentBlocks = blocks(project.reflection);
    const result = await sql`
      UPDATE projects
      SET name = ${project.name},
          description = ${project.description},
          tldr = ${project.tldr},
          overview = ${project.overview},
          tech_stack = ${asPgArray(project.techStack)},
          cover_image_alt = ${project.coverAlt},
          gallery_image_alts = ${asPgArray(project.galleryAlts)},
          milestones = ${JSON.stringify(project.milestones)}::jsonb,
          role = ${project.role},
          outcomes = ${JSON.stringify(project.outcomes)}::jsonb,
          limitations = ${asPgArray(project.limitations)},
          architecture_image_url = ${project.architectureUrl},
          architecture_image_alt = ${project.architectureAlt},
          content_blocks = ${JSON.stringify(contentBlocks)}::jsonb,
          github_url = ${project.githubUrl},
          live_url = ${project.liveUrl},
          is_public = true,
          updated_at = now()
      WHERE slug = ${project.slug}
      RETURNING slug
    `;

    if (result.rowCount !== 1) {
      throw new Error(`Could not update project "${project.slug}".`);
    }
  }

  console.log(
    `Updated ${projects.length} retained projects and archived Send Society.`
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
