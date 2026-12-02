# Phase 6 — On-Device AI: How LLMs Run on a Phone

- Site folder: `sites/phase-6-on-device-ai` · accent `#ff5fa2`
- Prerequisites: Phase 1. Phases 3–4 help with M07 (llama.cpp internals).
  This phase can be studied in parallel with Phases 3–5.
- Learner ends able to: explain how an LLM produces text, what happens in
  prefill and decode, what the KV cache is, how sampling, quantization,
  chat templates, grammars and RAG work, and why device limits matter, then
  map every concept to code in `bitnet_flutter_ai`.
- Math level: arithmetic and intuition. Formulas are shown and explained, but
  never required.
- Total time: ~11 hours + capstone (~3 h).

---

### M00 — What a language model actually does · `00-what-is-an-llm` · Beginner · 30
- **Objectives:** explain "next-token prediction"; describe a probability
  distribution over a vocabulary; explain why the same prompt can produce
  different answers.
- **Concepts:** training vs inference (we only do inference), parameters
  ("2B" = 2 billion numbers), logits → softmax → probabilities, the
  autoregressive loop.
- **Package anchors:** `lib/src/model/bitnet_model_info.dart` (what the
  package knows about a model).
- **>_ Try it:** next-word guesser over a tiny built-in bigram model (real
  probabilities from a small corpus, labelled as a toy).
- **Quiz focus:** what "2B parameters" means; where randomness comes from.

### M01 — Tokens and tokenizers · `01-tokenizers` · Beginner · 50
- **Objectives:** explain tokens vs words vs characters; show how BPE builds
  a vocabulary; explain special tokens (BOS/EOS, role markers) and byte
  fallback (ties to Phase 1 M05).
- **Concepts:** vocabulary size, merges, why non-English text costs more
  tokens, token counting for context limits.
- **Package anchors:** `bn_token_count` (header) and the Dart counting path
  (`_CmdCount` in `engine_native.dart`, `BitNetPromptTooLongException`).
- **▶ Walkthrough:** BPE merges step by step on a short string.
- **>_ Try it:** toy BPE tokenizer: type text, see tokens and IDs; compare
  English vs Arabic token counts (toy vocabulary, labelled).

### M02 — Transformers in one picture · `02-transformers` · Intermediate · 50
- **Objectives:** describe embeddings, attention, layers and the output
  head at intuition level; explain why attention needs every previous token.
- **Concepts:** embedding vectors, self-attention (query/key/value as "who
  should I look at"), feed-forward, residual stack, logits.
- **>_ Try it:** attention toy: click a word to see which earlier words it
  "attends" to (illustrative weights, labelled).
- **Quiz focus:** why longer context costs more compute and memory.

### M03 — The inference loop: prefill and decode · `03-inference-loop` · Intermediate · 50
- **Objectives:** explain prefill (process the whole prompt) vs decode (one
  token at a time); define time-to-first-token and tokens/second; explain the
  context window limit.
- **Concepts:** batches, compute-bound prefill vs memory-bound decode, stop
  conditions (EOS, max tokens, stop strings), streaming tokens to the UI.
- **Package anchors:** `bn_prompt` / `bn_next_token` / `bn_next_token_ex` /
  `bn_context_size` in `native/bitnet_bridge.h`;
  `lib/src/engine/inference_backend.dart` (`PromptStatus`, `NextToken`);
  the generate flow in `engine_native.dart`.
- **▶ Walkthrough:** timeline, prompt tokens in a block (prefill) and then
  tokens one by one (decode), with TTFT and tok/s measured.
- **Quiz focus:** which phase a long prompt slows down.

### M04 — The KV cache and prefix reuse · `04-kv-cache` · Intermediate · 50
- **Objectives:** explain what the KV cache stores and why it makes decode
  fast; estimate its memory size; explain prefix reuse across chat turns.
- **Concepts:** keys/values per layer per token, memory ≈ 2 × layers ×
  tokens × kv_dim × bytes (show the derivation, and state the BitNet 2B-4T
  numbers only from its config), cache invalidation, longest common prefix.
- **Package anchors:** header ABI v2 notes ("bn_prompt now reuses the
  longest common KV-cache prefix"); `bn_last_prompt_reused`;
  `lib/src/session/bitnet_session.dart` (multi-turn).
- **>_ Try it:** KV-cache calculator + a chat-turn diagram that highlights
  the reused prefix.

### M05 — Sampling: choosing the next token · `05-sampling` · Intermediate · 60
- **Objectives:** explain greedy, temperature, top-k, top-p, repetition
  penalty and seeds; choose settings for chat vs extraction; read
  log-probabilities.
- **Concepts:** softmax with temperature, truncation, sampler chain order,
  determinism, logprobs as confidence (and its limits).
- **Package anchors:** `BnSamplingParams` + `bn_set_sampling` in the header
  (the comments explain each field); `lib/src/engine/generation_options.dart`.
- **▶ Walkthrough:** one distribution passing through temperature → top-k →
  top-p → draw.
- **>_ Try it:** sampling playground with sliders on a real toy
  distribution; sample 100 times and see the histogram.
- **Quiz focus:** temperature 0; top_p 1.0; why greedy for extraction.

### M06 — Weights and quantization · `06-quantization` · Intermediate · 60
- **Objectives:** compute a model's memory from parameters × bits; compare
  FP16, INT8, 4-bit and ternary; explain BitNet b1.58 (weights in {-1, 0,
  +1}, ~1.58 bits) and why ternary maths is cheap; name the I2_S format.
- **Concepts:** precision vs size vs quality, post-training quantization vs
  quantization-aware training (BitNet is trained ternary), activation
  quantization, packing 2-bit values.
- **Package anchors:** `BitNetQuantization` enum in
  `lib/src/model/bitnet_model_info.dart`; `native/patches/*i2s*`;
  `native/test/i2s_kernel_test.c`.
- **>_ Try it:** model size calculator (params × bits → MB) for common sizes;
  ternary multiply demo (multiply becomes add/subtract/skip).
- **Sources:** BitNet b1.58 paper(s) on arXiv; microsoft/BitNet README.

### M07 — GGUF and llama.cpp architecture · `07-gguf-llamacpp` · Advanced · 60
- **Objectives:** describe a GGUF file (header, metadata key/values, tensor
  infos, data); name llama.cpp's core objects (model, context, batch,
  sampler, vocab); map the C bridge onto them.
- **Concepts:** ggml tensors and backends, mmap loading, threads setting,
  why a thin C bridge sits over the llama.cpp API, two backends sharing one
  ABI (bitnet.cpp and PrismML).
- **Package anchors:** `native/bitnet_bridge.cc`, `native/bn_core.inc`,
  `native/prism_bridge.cc`; `EngineBackend` enum in
  `lib/src/model/bitnet_model_info.dart`;
  `lib/src/ffi/native_library.dart`.
- **▶ Walkthrough:** `bn_init` → load model → create context → `bn_prompt` →
  decode → sample → `bn_next_token` returns text.
- **Sources:** llama.cpp `include/llama.h`; GGUF spec in the ggml repo.
  Verify function names against the version the package uses.

### M08 — Chat templates, roles and stop sequences · `08-chat-templates` · Intermediate · 50
- **Objectives:** turn a message list into a prompt string with a template;
  explain system/user/assistant roles; detect the end of a turn, including
  when the model starts writing the user's next turn by itself.
- **Concepts:** template families, special tokens vs text markers, stop
  strings split across tokens (buffering), multi-turn history trimming.
- **Package anchors:** `lib/src/session/chat_templates.dart`;
  `ChatTemplateFamily` enum; `TurnStopDetector` and
  `kBitNetTurnStopMarkers` in `lib/src/engine/bitnet_engine.dart`;
  `test/chat_templates_test.dart`, `test/hallucinated_turn_stop_test.dart`,
  `test/turn_stop_detector_test.dart`.
- **>_ Try it:** template renderer: edit messages, see the exact prompt
  string; stream fake tokens and watch the stop detector catch a marker
  split across tokens.

### M09 — Structured output: JSON and grammars · `09-structured-output` · Advanced · 50
- **Objectives:** explain constrained decoding (masking tokens the grammar
  forbids); read a small GBNF grammar; generate a grammar from a JSON shape;
  combine it with greedy sampling for extraction.
- **Concepts:** GBNF syntax, grammar-guided sampling cost, validation and
  retries, failure modes.
- **Package anchors:** `lib/src/session/json_shape.dart`; the `grammar`
  argument of `bn_set_sampling`; `BitNetExtractionException`;
  `test/extract_test.dart`.
- **▶ Walkthrough:** at each step, the tokens the grammar forbids are greyed
  out before sampling.
- **Sources:** llama.cpp `grammars/README.md`.

### M10 — RAG: answering from your own documents · `10-rag` · Intermediate · 60
- **Objectives:** explain retrieval-augmented generation; chunk text with
  overlap; rank chunks with BM25; build a grounded prompt; know the limits
  (context size, lexical-only retrieval) and the embeddings alternative.
- **Concepts:** tokenising for search, term frequency, IDF, length
  normalisation (k1, b), top-k chunks, citations, vector search
  comparison.
- **Package anchors:** `lib/src/rag/bm25.dart` (the formula in its doc
  comment), `text_chunker.dart`, `knowledge_source.dart`,
  `asset_knowledge_source.dart`, `bitnet_rag.dart`; `test/rag_test.dart`.
- **>_ Try it:** real BM25 in JS over a small built-in document set; change
  k1/b and the query, see scores and the assembled prompt.
- **Compare:** BM25 vs embedding search.

### M11 — Living within device limits · `11-device-limits` · Intermediate · 45
- **Objectives:** estimate whether a model fits a device (RAM, storage);
  explain thermal throttling and battery cost; choose threads and context
  size per device; refuse gracefully on weak devices.
- **Concepts:** total vs available RAM, OS memory killers (Android LMK, iOS
  jetsam), thermal states, big.LITTLE cores, measuring tok/s on device.
- **Package anchors:** `lib/src/device/device_profile.dart` (`_Arch`
  enum, profile decisions), `device_health.dart` (`ThermalState`),
  `device_inspector.dart`; `BitNetUnsupportedDeviceException`;
  `test/device_profile_test.dart`.
- **>_ Try it:** "Will it run?" checker: pick a device spec and model, see
  the verdict with the arithmetic.

### M12 — Quality, safety and responsibility on device · `12-responsible-ai` · Beginner · 35
- **Objectives:** explain hallucinations and how RAG/grammars reduce them;
  name the privacy benefits and remaining risks of on-device AI; check model
  licenses; build a small evaluation set.
- **Concepts:** small-model limits, prompt injection via documents,
  user-facing disclaimers, model cards and licenses.
- **Package anchors:** `test/real_model_test.dart` (testing against the real
  model); README model notes.

### Capstone — "Ask my notes"
Using `bitnet_flutter_ai` itself (the example app as a base): a Flutter app
that loads the model, answers questions over a folder of notes with RAG,
streams tokens, extracts a JSON summary with a grammar, and adapts to device
limits. Write a one-page explanation tracing a question through every layer
(Phases 1–6).

### Playground widgets
bigram-guesser, bpe-tokenizer, attention-toy, prefill-decode-timeline,
kv-calculator, sampling-playground, model-size-calculator, ternary-demo,
template-renderer, stop-detector, grammar-mask, bm25-search, will-it-run.
