# Log

Append-only. Newest entries at the bottom. Format: `## [YYYY-MM-DD] action | subject`.

## [2026-10-01] init | wiki created
- Schema written (AGENTS.md), folders `raw/` and `pages/` set up.

## [2026-10-01] ingest | data/site.json (works, about, performances, site)
- 18 work pages in `pages/works/` (summary, facts, key ideas, related, sources).
- Lists generated from the CV: timeline, talks-and-writing, exhibitions-and-performances, teaching-education-awards.
- Written: overview, faq, 8 topic pages, 3 people pages, 6 institution pages.

## [2026-10-01] ingest | posts/*.md (titles and excerpts only)
- blog-archive page; blog links added to related works (Imaginary Landscape, Segmentary Moonlight, Light Segment, I kept repeating…, Take Off the Clothes, Message in a Bottle).
- Open: the full post texts (Mandarin) are not yet summarised page by page.

## [2026-10-01] add | site map and links
- pages/site-map.md: every page of the website (en/de/zh) and every external link, generated from data/site.json by scripts/wiki-sitemap.py (run on every site build and before every chat deploy). The chat recommends links only from the wiki.

## [2026-10-01] schema | chat voice
- AGENTS.md: "The chat's voice" — facts strictly from the wiki; interpretation, connections, general context and playful answers allowed when marked as readings. The Worker's rules were loosened to match.

## [2026-10-01] add | external links
- Added: Stifterverband fellow page (teaching-education-awards, timeline, overview, institutions/bauhaus-university-weimar); Museum Angewandte Kunst AI-Worlding page (exhibitions-and-performances, timeline, works/steering-through-the-inner-residue, people/leon-etienne-kuehr); Synthiola page (works/just-jailbreak); Leon-Etienne Kühr's website (people/leon-etienne-kuehr).
- The first three URLs are also in data/site.json (CV `url`, work `links`). leon-etienne.com is wiki-only and was not fetched (robots check timed out).

## [2026-10-01] ingest | external pages, thesis, Stereotype Encoding
- Read in full: the thesis site (prologue, introduction, loss function, optimized noise, materiality, outlook, bibliography), the Academia text *Stereotype Encoding*, ground zero essay *Poetic Materialization*, and the pages of organisers (media.ccc.de 37C3/38C3/39C3, Screen Walks, Filmwerkstatt Düsseldorf, AI-Worlding, Staatstheater Darmstadt, Expanded Conference, Ars Electronica, KHM soft rotation, Correlations, FH Dortmund, TEDA poster).
- New pages: external-links; texts/heat-as-generative-image-making, texts/stereotype-encoding, texts/on-the-materiality-of-artificial-intelligence, texts/poetic-materialization-regarding-midjourney; institutions/filmwerkstatt-duesseldorf, institutions/kitegg-unlearn-ai.
- Touched: talks-and-writing, exhibitions-and-performances, overview, faq; works latent-heat-generation, self-cannibalizing-ai, steering-through-the-inner-residue, interpolation-of-the-invisible-color; topics material-infrastructure-of-ai, recursion-and-feedback, critical-ai-and-image-models; institutions chaos-communication-congress, bauhaus-university-weimar, storage-museum-duesseldorf, khm-cologne, fiff; people leon-etienne-kuehr.
- Schema: new page type `text` (AGENTS.md, scripts/wiki-lint.py).
- Open (kept, not resolved): the CV dates *Generating for the Archive* and the *Stereotype Encoding* talk 2026 where the organiser says November 2025, and the Dortmund lecture 2024 where the page says 2025; the thesis site shows 2024-03-27 as date; the *un/learn ai* article text could not be read; leon-etienne.com could not be opened; FIfF's winners page showed no 2025 entry when checked.

## [2026-10-01] fix | Filmwerkstatt Düsseldorf dates
- CV (data/site.json) corrected to the organisers' dates: *Generating for the Archive* and the *Stereotype Encoding* symposium talk are 2025 (28 and 29 November 2025), not 2026.
- Touched: timeline, talks-and-writing, institutions/filmwerkstatt-duesseldorf, external-links, topics/archives-and-institutions. Still open: the Dortmund lecture (CV 2024, organiser 2025).

## [2026-10-01] ingest | Chaya Shen, Weimar staff page, chat style
- New page: people/chaya-shen (from chayashen.info about page, her CJD essay, KHM and ground zero pages; projects pages could not be read).
- Touched: external-links, teaching-education-awards (Weimar staff page link, now also the CV link in data/site.json).
- AGENTS.md: the chat uses no dashes as punctuation.

## [2026-10-01] fix | chat links, Chaya Shen page trimmed
- people/chaya-shen cut to a short note: her topics (body, medicine) leaked into answers about Liu. Her site is listed with the friends (data/site.json, so in Site map and links).
- worker RULES: links from Site map and External links, URLs copied exactly, wiki paths are not web pages, people pages are not about Liu. chat.js drops URLs written in answer text.

## [2026-10-04] links | CV entries
- 29 CV entries in data/site.json got links to organisers', institutions' or publishers' pages (each opened and checked for Liu's name or the exact event); the Screen Walk entry now points to the event page.
- scripts/wiki-sitemap.py: site-map now lists every CV entry that has a link, so the chat can recommend them.
- Open: soundings Xtra (CV 2022, KHM page 19 October 2023).

## [2026-10-04] fix | CV from the artist
- soundings Xtra is 2023 (KHM page, 19 October 2023); linked. KISDtalk and NTHU talk linked (links from the artist). Vienna entry reworded: Erasmus+ Staff Mobility for Teaching (not a Lehrauftrag).
- Touched: exhibitions-and-performances, timeline, teaching-education-awards, faq.

## [2026-10-07] add | works 51 Ways to Spell the Image Giraffe, Sixteen Tokens for a Cave
- New work pages (both "In development", 2025, with Leon-Etienne Kühr), written from the artist's portfolio deck and the 39C3 recording page; site.json gained the works plus a `status` field.
- Touched: institutions/chaos-communication-congress, topics/critical-ai-and-image-models, people/leon-etienne-kuehr, external-links (pointer to the website's new Press & Media page, /press/).

## [2026-10-08] add | external mentions of Self-cannibalizing AI
- Cacini (APRJA 2024) and Unthinking Photography (Image Exhaust, 2025) added to external-links and works/self-cannibalizing-ai. Both found by web search; the pages themselves could not be opened from this environment.

## [2026-10-08] add | Expanded Conference 2026 paper
- DOI 10.1145/3840416.3840463 (given by the artist) added to the CV Publications on the website, to the work links of Steering Through the Inner Residue, and to external-links and works/steering-through-the-inner-residue. The ACM page could not be opened; the paper title is assumed to match the Art Track presentation.

## [2026-10-19] update | Expanded 2026 paper, WIP Festival
- Steering Through the Inner Residue paper: title, authors and venue checked against the artist's camera-ready PDF; it is forthcoming (DOI does not resolve yet), so the DOI link was removed from the website and no URL is given in the wiki. Only bibliographic facts are recorded; the paper's content is not summarised before publication.
- CV: WIP Arts & Technology Festival 2026 (Flows, CYENS, Nicosia, 16-25 October 2026) added under Exhibitions with Kühr, from the artist's word; role and shown work still unknown.

## [2026-10-20] update | positioning, workshops, Expanded talk, WIP, Artist Magazine
- overview: first sentence now "research-based media artist working with critical AI" (the website's new wording); workshops bullet (local AI usage, embedding practice, understanding biases in AI models).
- faq and teaching-education-awards: workshops and how to invite Liu (email; the chat keeps giving the public gmail address).
- talks-and-writing, timeline: Expanded 2026 (Art Track, Linz) added as a talk, with the speaker page; the paper is forthcoming and has no link yet.
- exhibitions-and-performances: WIP Festival 2026 is an exhibition (work shown still unknown).
- works/steering-through-the-inner-residue: materials, where it was developed, funding (hessian.AI, KITeGG/BMBF), taken from the artist's camera-ready paper PDF (credits only; the paper is not summarised).
- external-links: Artist Magazine article (page not opened, title and date unknown).

## [2026-10-21] update | Artist Magazine article
- external-links: title, author, issue and the mention of Liu (LTG, Noise Flow Practice vol.1, C-LAB) filled in from the PDF the artist supplied.

## [2026-10-21] remove | Artist Magazine article
- external-links: the 2019 Artist Magazine article (only a photo of Liu performing) taken out again at the artist's request; it is no longer on the website's Press & Media page either.

## [2026-10-24] ingest | Workshops page, Bonn talk
- topics/workshops: new page (Condition for Emotions, Paranoia De-Prompting, The Given Image); Walter-Lübcke-Schule and Dawid Liftinger checked against the programme's website.
- talks-and-writing: added the 16 July 2026 talk at the University of Bonn (Junge GI Hochschulgruppe Bonn), checked on the organiser's pages.

## [2026-10-25] update | Site restructure
- Performance page merged into Works ("Performance archive"); Press & Media split: talk recordings on "Workshops & Talks", texts by others in the About CV. faq and topics/audio-visual-performance point to the new URLs; site-map regenerated.

## [2026-10-25] update | Workshop texts
- Workshop pages rewritten to describe the exercises concretely (from the workshop screenshots): local models such as Gemma 3 / EmbeddingGemma, the distance/axis/token/next-token/name-swap/image exercises, Magritte pipe, face search scores. Chinese texts rewritten for clarity.

## [2026-10-25] ingest | Instagram posts (screenshots from the artist)
- topics/workshops: Conditions for Emotions (plural, the correct title) described from Liu's own post: Ollama, 2D embedding map, Searle's Chinese Room, invited by Jenni Bohn, moderated by Mattis Kuhn, Center for Literature.
- works/interpolation-of-the-invisible-color: Storage Museum's announcement (6th exhibition, opening 15 Nov 2025, with Filmwerkstatt Düsseldorf, 17 artists from the collection).


## [2026-10-25] update | Talks & Workshops
- Page renamed "Talks & Workshops" / 講座與工作坊; stereotype-encoding open question resolved (CV already lists the symposium under 2025).

## [2026-10-25] update | German hidden
- The German site is hidden (pages forward to English); German links removed from wiki pages and the site map. Questionnaire for the artist added: raw/questionnaire-2026-10.md.

## [2026-10-24] ingest | raw/questionnaire-2026-10-answers.md and three of the artist's texts
- New: topics/medium-specificity-and-practice (the practice in the artist's own words), texts/positioning-a-prerequisite-for-immersion, texts/hello-human; texts/on-the-materiality-of-artificial-intelligence rewritten from the full text.
- Updated: overview, faq, topics/workshops (dates, audience, AI literacy, Paranoia origin), works/bring-us-somewhere, works/imaginary-landscape (ended 2024), works/just-jailbreak (Fabian Mosele, Kaohsiung), works/steering-through-the-inner-residue (NCAF), people/lll (one-time), people/leon-etienne-kuehr (met at KHM), teaching-education-awards (courses, NCAF grant), texts/heat-as-generative-image-making (June 2025, supervisors), topics/audio-visual-performance, talks-and-writing and external-links (Dortmund 2024 confirmed).
- Website: Fall and Let the drone fly hidden; chat calls the artist "Ting-Chun" and gives the Weimar email.


## [2026-10-24] update | Just Jailbreak and Bring Us Somewhere sources
- works/just-jailbreak: TTXC Taiwan Technology and Culture Expo (Pier-2 Art Center, Kaohsiung, 12–27 Oct 2024), residency by Pier-2 and Hello World; CV exhibition added.
- works/bring-us-somewhere: 城市轉藝器 dates, organiser, curator (ARTouch).
- external-links, texts/on-the-materiality: KITeGG publications page. Chat rules: link own texts and workshop pages for questions about ideas.

## [2026-10-24] update | Types, exhibitions, texts
- Work types aligned with the card keywords (wiki Type lines refreshed); 音像演出 for audio-visual; Steering: AI-Worlding Frankfurt and Darmstadt, WIP Nicosia (NCAF only for Nicosia).

## [2026-10-24] lint | German back on the site
- site-map.md (generated) lists German pages again, plus the blog index and HTML site map in every language
- overview.md, index.md: website languages include German

## [2026-10-25] ingest | About text refocused
- topics/medium-specificity-and-practice.md: complex-systems aesthetics and operational images as the lead of the practice (artist's instruction)

## [2026-10-25] ingest | »_ell_ Worl_!« paper (PDF from the artist)
- texts/ell-worl-the-rule-becomes-the-author.md (new): co-authors Heck, Liu, Kuhn, Rubini, Nakotte; Beatnik esolang; authorship

## [2026-10-25] ingest | token slides, GA notebook (artist)
- works/51-ways-to-spell-the-image-giraffe.md: the pipeline hijack, CLIP / Vision Transformer
- works/sixteen-tokens-for-a-cave.md: genetic algorithm method, prompt reconstruction, adversarial poetry

## [2026-10-25] ingest | workshops renamed and added (artist, token notebooks)
- topics/workshops.md: Paranoia De-Prompting renamed Stereotype Encoding (+ Generating for the Archive session); new workshop 51 Ways to Spell the Image Giraffe

## [2026-10-25] edit | soft rotation wording (artist)
- institutions/khm-cologne.md, external-links.md: soft rotation described as a local experimental music event in Cologne, not as a student group

## [2026-10-25] ingest | share description chosen by the artist
- overview.md: the short description (based in Germany, working and teaching; cybernetics, operational images, technopolitics), feedback not always the method, perception rather than cognition
- works/51-ways-to-spell-the-image-giraffe.md, works/sixteen-tokens-for-a-cave.md: link to the token workshop

## [2026-10-25] ingest | home text, bio and workshop summaries edited by the artist
- overview.md: current bio wording (cybernetics, operational images), share title, the home page text
- topics/workshops.md: each workshop's one-line summary in the artist's wording

## [2026-10-25] edit | share title (artist)
- overview.md: share title now "Media Art, Critical AI, Artistic Research"

## [2026-10-25] ingest | raw/questionnaire-2026-10b-answers.md (artist)
- faq.md: lighter questions (sea salt ice cream, Cologne, Flusser, Hearthstone, LeWitt quote), how he got into AI, methods, tools, collaboration, AI and artists, geopolitics, local models, workshop format, requests
- worker RULES: light personal questions answered playfully or with his own words; titles never translated; 操作性影像, 技術政治, 講座、工作坊與書寫
- overview.md, faq.md: 2019 language school IIK in Düsseldorf, KHM application and start in 2020 (artist)

## [2026-10-25] ingest | raw/seminar-2026-27.md (artist)
- topics/seminar-reading-list.md (new): the seminar and teaching readings, for reading recommendations
- teaching-education-awards.md: winter 2026/27 seminar Seeing Like a Machine
- faq.md: reading Flusser and Farocki; this semester's seminar
- worker: look_up tool for live questions only (SEARCH_MODEL); reading recommendations one or two at a time
- topics/seminar-reading-list.md: authors and sources for Wallenborn and Zachlod (un/learn ai vol. 2), Hunger (Training the Archive WP 6), Steyerl (NLR 140/141), Ciston (ladymouth) (artist, screenshots)
- topics/seminar-reading-list.md: Steyerl, The Hardest Part removed (artist)

## [2026-10-27] edit | Conditions for Emotions tool online
- topics/workshops.md: the web tool at /tools/conditions-for-emotions/, needs Ollama

## [2026-11-09] edit | upcoming workshops (artist)
- topics/workshops.md: 13 Nov 2026 Conditions for Emotions; 17 Dec 2026 »Speaking the Token Language« with Leon-Etienne Kühr (the earlier note that 17 Dec was Conditions for Emotions was wrong)

## [2026-11-13] edit | Conditions for Emotions tool, new version (artist)
- topics/workshops.md: download link, embeddinggemma-2:440m, the tool's tabs
- topics/workshops.md: Conditions for Emotions exercises follow the new tool (chat, image distance, camera; no tokens tab)

## [2026-11-18] edit | CV talks and workshops (artist)
- talks-and-writing.md: KISDtalk date is 16 January 2026 (organiser page; the CV had 6 January); added Latent Space Studies (KISD), Algorithmisches Entwerfen (Erasmus+, Angewandte Wien), Conditions for Emotions 13 Nov (held at KHM Köln); Latenz and Generating for the Archive with Storage Museum links and dates

## [2026-11-22] fix | Latent Heat Generation (artist)
- works/latent-heat-generation.md and site text: the thermal images are the base images for image-to-image, not prompts

## [2026-11-22] edit | About bio (artist)
- overview.md: bio adds the media specificity of generative content

## [2026-11-23] edit | Steering Through the Inner Residue paper link (artist)
- works page and talks-and-writing.md: paper on Academia.edu

## [2026-11-24] fix | Positioning – A Prerequisite for Immersion is 2022 (artist)
- Digiarts issue 2022.06, not 2024: texts page, talks-and-writing.md, timeline.md. On the Materiality of AI stays 2025 (un/learn ai vol. 3, Mainz 2025)

## [2026-11-25] edit | Steering Through the Inner Residue published (artist)
- paper now in the ACM Digital Library (10.1145/3840416.3840463): works page, talks-and-writing.md, external-links.md; no longer "forthcoming"

## [2026-11-25] fix | Latent Heat Generation signal path (artist diagram)
- thermal camera image of the GPU → phone → NDI → StreamDiffusion (TouchDesigner) as image-to-image base; temperature only self-regulated via nvidia-smi, not input; Processing → LED panel, Parler → speaker

## [2026-11-26] edit | Chinese originals in the CV (artist)
- Undefined Senses is 登出台北; Liu was 總召 (General Coordinator), not Director / Technical Coordinator. NCAF grant in Chinese: 國際文化交流補助

## [2026-11-27] edit | Chinese originals found online
- 黑盒子圖像的殘響 (NTHU Auditory Aesthetics, 2025-09-24), 王連晟《無光風景》 (NTT-TIFA 2020, the CV had 微光風景), 《EAT達文西》 (Kuandu Light Art Festival 2021)

## [2026-11-27] edit | Chinese originals (artist)
- Ship of Fools is 《瘋人船》 (no artist name on the site); Sleep 79 is Shu Lea Cheang and Matthew Fuller's SLEEP 79 at C-LAB (Re-Base); id_city keeps its English title in Chinese too

## [2026-11-27] fix | Wang Lien-cheng projects (artist)
- The Scenery of Little Light: Liu worked on the Taipei Digital Art Center part (March 2020), not the NTT-TIFA run; English title is the official one. SLEEP 79: assistant to Wang Lien-cheng (brainwave programming); "First Set" removed

## [2026-11-30] edit | bio (artist)
- overview.md: bio now says he investigates the media specificity of AI; the feedback-driven interventions phrase is dropped

## [2026-12-15] edit | Imaginary Landscape versions, FILE 2023, performances (artist)
- works/imaginary-landscape.md: main AI version and the earlier Island version (2022); FILE São Paulo 2023 | Hipersônica with the FILE page
- timeline.md, exhibitions-and-performances.md: FILE line (São Paulo only), 2022 Motoki, 2023 KHM Hofkonzerte
- people/chaya-shen.md: "partner" removed
- topics/audio-visual-performance.md, timeline.md: Island version, Motoki 2022, KHM Hofkonzerte 2023; worker RULES: "partner" removed

## [2026-12-15] ingest | data/site.json changes 1–15 December 2026
- talks-and-writing.md: new "Upcoming" list (17 Dec 2026 Speaking the Token Language; 20 Feb 2027 KI-Winterakademie Dortmund w/ Kjell Wistoff; 5 Jun 2027 Hamburg Media School)
- timeline.md: 2027 (planned)
- topics/workshops.md: next Conditions for Emotions date; Readable Images and Visible Archive
- works/self-cannibalizing-ai.md: work page now redirects to the talk recordings
- checked, no change needed: new work leads (Interpolation, Steering, Latent Heat, 51 Ways, Just Jailbreak) and Latent Heat setup were already covered; About text only moved to first person

## [2026-12-15] edit | Latent Heat Generation documentation video (artist)
- works/latent-heat-generation.md: video https://vimeo.com/1255518485

## [2026-12-16] update | workshop renamed Speaking the Token Language
- topics/workshops.md: 51 Ways to Spell the Image Giraffe workshop renamed Speaking the Token Language; new description (tokenization in LLMs and image models, vocabularies of open language models, strange tokens). URL unchanged.

## [2026-12-19] update | workshop URL now /workshops/speaking-the-token-language/
- topics/workshops.md, works/51-ways-to-spell-the-image-giraffe.md, works/sixteen-tokens-for-a-cave.md: the Speaking the Token Language workshop page moved from /workshops/51-ways-to-spell-the-image-giraffe/ (old URL redirects).

## [2026-12-29] update | teaching role names the chair
- overview.md, timeline.md, teaching-education-awards.md, institutions/bauhaus-university-weimar.md, index.md: the Weimar role is at the Chair of Crossmedia – Moving Image (Professur Crossmediales Bewegtbild), as on the staff page and per the artist.

## [2026-12-29] update | the chair is written in English only

- overview.md, timeline.md, teaching-education-awards.md, institutions/bauhaus-university-weimar.md, index.md: the chair is now written "Crossmedia Moving Image", without the German name, per the artist.

## [2026-12-30] ingest | data/site.json (CV writing summaries, upcoming talks, performance archive)
- talks-and-writing.md: the website's one-sentence description added to each Publications & Writing entry; the 2025 thesis entry added; Hello, Human! curators and dates, »_ell_ Worl_!« venue (UNESP) and new ground-zero link, un/learn ai article link; 17 December 2026 workshop moved to past; new upcoming talk LLM & Operational Image (University of Potsdam / FH Potsdam, 13 January 2027); dates and links for DFG network, mtrail, Animism Revisited, Reverberation of the Blackbox Image; open questions on a Steering paper text page and on Poetic Materialization missing from the CV list
- timeline.md: Potsdam talk (2027); 2026 NCAF grant, Bonn talk, KHM and Burg Hülshoff workshops, Latent Space Studies, Steering paper; 2025 thesis; Erasmus course name; 2021 »_ell_ Worl_!« title
- topics/workshops.md: 13 November and 17 December 2026 sessions now in the past tense; the 17 December session is in the CV but not in the workshop page's session list
- exhibitions-and-performances.md: WIP Nicosia showed Steering Through the Inner Residue (CV award entry, artist's answers), replacing "unknown"; new list of the recorded performances from the Works page archive
- topics/audio-visual-performance.md: dates and notes for Browse, Lift-Off Vol. 3, Anesthesia Calculations, Untitled (2016)
- works/steering-through-the-inner-residue.md: the website's opening text and the paper's one-sentence description; texts/ page not created (wiki sources do not cover the paper's argument)
- works/latent-heat-generation.md: materials "UV Print on Wafer", as on the site
- teaching-education-awards.md, overview.md: Erasmus course Algorithmisches Entwerfen; NCAF grant in the overview
- texts/hello-human.md: curators and exhibition dates from the CV
- external-links.md: Steering paper; »_ell_ Worl_!« new link; Positioning dated 2022.06 (was 2024)
- people/leon-etienne-kuehr.md, texts/heat-as-generative-image-making.md, texts/stereotype-encoding.md: backlinks and 2026 joint events

## [2026-12-30] update | artist's answers; the Steering paper
- texts/steering-through-the-inner-residue.md: new page from the paper's abstract (OpenAlex) and Crossref metadata (pp. 159–164, affiliations).
- talks-and-writing.md: the paper entry links the new page, with the website's revised one-sentence description; the Erasmus+ teaching stay removed from the talks list (it is teaching, per the artist); Poetic Materialization (2022) is left out of the website's CV on purpose, per the artist; open questions resolved.
- topics/workshops.md: the 17 December 2026 session is now in the workshop page's session list.
- works/steering-through-the-inner-residue.md: Related link to the paper page.
