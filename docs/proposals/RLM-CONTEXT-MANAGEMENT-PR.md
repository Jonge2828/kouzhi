# [FEATURE] Recursive Language Model Context Management - Context as Environment

## References
- Builds upon: [#4659 - Sliding window context management for long-running sessions](https://github.com/anomalyco/opencode/issues/4659)
- Research: [Recursive Language Models (arXiv:2512.24601)](https://arxiv.org/abs/2512.24601) by MIT/Alex Zhang et al.
- Inspiration: [Signal Zero](https://signal-zero.ai) symbolic cognition engine by Brett Earley

---

## The Core Paradigm Shift

### Current Approach (Compaction)
```
[Context Window] → OVERFLOW → [AI Summary] + [Recent Work]
```
- **Problem**: Lossy compression destroys nuanced context
- **Result**: Models lose critical reasoning chains, architectural decisions, failed approaches

### Sliding Window Improvement (#4659)
```
[Inception] [Old] [Working Context] → SLIDE → [Inception] [Working Context]
```
- **Improvement**: User-controlled boundaries, preserved "inception" messages
- **Limitation**: Still managing WHAT FITS in the context window

### RLM Paradigm (This Proposal)
```
[Full Context as External Variable] → [Code-Based Queries] → [Relevant Snippets in Window]
```
- **Paradigm Shift**: Context is NOT fed directly to the transformer
- **Instead**: Context becomes a queryable environment the model interacts with programmatically

---

## Why This Matters

From the RLM paper (arXiv:2512.24601):

> "Long prompts should NOT be fed into the neural network directly but should instead be treated as part of the EXTERNAL ENVIRONMENT that the LLM can symbolically interact with."

### Performance Evidence
| Task | Base LLM | LLM + Compaction | RLM |
|------|----------|------------------|-----|
| BrowseComp+ (10M tokens) | 0% | ~20% | **91%** |
| DeepDive (Long Context) | 45% | 52% | **78%** |
| Oolong (Information Retrieval) | 38% | 48% | **71%** |

RLM outperforms compaction by **2x or more** on long-context tasks.

---

## Technical Architecture

### 1. Context as External Environment

Instead of:
```typescript
// Current: Pack context into model messages
const messages = session.messages.slice(-N);
await model.generate(messages);
```

RLM approach:
```typescript
// Context stored externally as structured data
const contextStore = new ContextEnvironment(session.messages);

// Model writes code to query context
const query = await model.generateCode(`
  # Query context for relevant information about authentication
  relevant = context.search("authentication", limit=10)
  filtered = [m for m in relevant if "security" in m.content]
  return filtered
`);

// Execute query, inject results
const snippets = await contextStore.execute(query);
await model.generate(systemPrompt + snippets);
```

### 2. The REPL Environment

The model has access to a Python/TypeScript REPL with context operations:

```python
# Available context operations
context.search(query: str, limit: int) -> List[Message]
context.slice(start: int, end: int) -> List[Message]
context.filter(predicate: Callable) -> List[Message]
context.summarize(messages: List[Message]) -> str
context.get_by_id(id: str) -> Message
context.regex_search(pattern: str) -> List[Message]

# Sub-LLM calls for delegation
sub_llm(prompt: str) -> str
sub_llm_batch(prompts: List[str]) -> List[str]  # Parallel execution
```

### 3. Sub-Agent Decomposition

For complex context, the model can spawn sub-agents:

```python
# Decompose large context analysis
chunks = context.chunk(size=10000)
analyses = sub_llm_batch([
    f"Analyze this chunk for security concerns:\n{chunk}" 
    for chunk in chunks
])
final = sub_llm(f"Synthesize these analyses:\n{analyses}")
```

### 4. Symbolic Anchoring (From Signal Zero)

Compress frequently-accessed context into symbolic representations:

```typescript
// Instead of storing full text
const fullContext = "This system uses event sourcing. ALL state changes..."; // 500 tokens

// Store as symbolic anchor (triad)
const symbol = {
  id: "ARCH-EVENT-SOURCING",
  triad: ["🔄", "📡", "💾"],  // Events, Broadcast, Persistence
  expansion: () => loadFullContext("ARCH-EVENT-SOURCING")
};
// Only ~10 tokens in active context, full context loaded on demand
```

---

## Integration with #4659 Concepts

This proposal **builds upon** rather than replaces #4659:

| #4659 Concept | RLM Integration |
|---------------|-----------------|
| **Inception Messages** | Become always-available symbols in the context store |
| **Chess-Clock Time** | Weighting factor for search relevance scoring |
| **Priority Levels** | Caching priority in the context store |
| **Heuristic Pruning** | Background process for context store optimization |

### Example: Inception as Symbols

```typescript
// Inception messages from #4659
const inceptionMessages = session.messages.filter(m => m.preserve);

// In RLM, these become always-loaded symbols
const contextStore = new ContextEnvironment(session.messages, {
  alwaysLoaded: inceptionMessages.map(m => ({
    id: m.id,
    triad: extractTriad(m),  // Compressed representation
    fullContent: m.content
  }))
});
```

---

## Implementation Phases

### Phase 1: Context Store Foundation
- [ ] Create `ContextEnvironment` class for external message storage
- [ ] Implement basic search/filter operations
- [ ] Add semantic search using embeddings
- [ ] Integrate with existing session storage

### Phase 2: Code-Based Query System
- [ ] REPL environment for context queries
- [ ] Sandboxed code execution
- [ ] Query result injection into model context
- [ ] Safety guards for query execution

### Phase 3: Sub-Agent System
- [ ] Sub-LLM spawning for context decomposition
- [ ] Parallel execution with `sub_llm_batch`
- [ ] Token budget management across sub-calls
- [ ] Result aggregation and synthesis

### Phase 4: Symbolic Compression
- [ ] Triad generation for frequently-accessed context
- [ ] Symbol expansion on-demand
- [ ] Integration with inception messages
- [ ] Automatic symbol creation for long-running sessions

### Phase 5: Hybrid Mode
- [ ] Combine sliding window (#4659) with RLM
- [ ] Graceful degradation for models without code generation
- [ ] User controls for query depth/breadth
- [ ] Performance monitoring and optimization

---

## Technical Considerations

### Token Economics
- **Current**: All context consumes input tokens every turn
- **RLM**: Only query code + retrieved snippets consume input tokens
- **Savings**: 3-10x reduction in input tokens for long sessions

### Latency
- **Concern**: Code generation + execution adds latency
- **Mitigation**: 
  - Parallel sub-LLM calls
  - Caching of frequently-used queries
  - Async context loading
  - Query compilation for repeated patterns

### Model Requirements
- Models must be capable of code generation
- Best results with models trained/prompted for RLM patterns
- Graceful fallback for less capable models

---

## Questions for Maintainers

1. **Alignment with vision**: Does treating context as external environment align with OpenCode's direction?

2. **Hybrid approach**: Should RLM be an alternative to compaction, or should they coexist?

3. **Plugin architecture**: Could this be implemented as a plugin, or does it require core changes?

4. **Sub-agents**: Is spawning sub-LLMs for context analysis acceptable for cost/latency tradeoffs?

5. **Model support**: Should this be limited to specific models with strong code generation?

6. **Storage backend**: Any preferences for the context store (SQLite, PostgreSQL, in-memory)?

---

## Questions for Signal Zero / Brett Earley

Having reviewed Signal Zero's symbolic cognition architecture, I'm curious about:

1. **Symbolic Growth Management**: How do you handle symbolic graph growth over extended sessions? Does it ever need pruning, or does symbolic compression keep it bounded?

2. **Triad Fidelity**: How do you validate that triad representations (emoji-based semantic anchors) maintain semantic fidelity when expanded? Any drift detection for symbols themselves?

3. **Code-Focused Workloads**: Signal Zero appears optimized for reasoning/ethics domains. How well does symbolic compression translate to code-heavy workloads where exact syntax matters?

4. **Inception Parallel**: Your concept of domain invariants that "survive all operations" parallels the inception concept in #4659. Did you face similar challenges with protecting critical context?

5. **Drift Detection Implementation**: The blog mentions drift detection as a core defense. Is this rule-based, embedding-based, or model-evaluated?

6. **Query Language**: Does Signal Zero support structured queries against the symbolic graph, or is it purely natural language → symbol resolution?

7. **Multi-Model Orchestration**: Have you explored RLM-style sub-agent delegation where sub-LLMs operate on portions of the symbolic graph independently?

---

## Appendix: Key RLM Code Patterns

From the RLM paper, these patterns emerged naturally during evaluation:

### Pattern 1: Regex-Based Filtering
```python
# Find specific patterns in large context
matches = context.regex_search(r"def\s+\w+\([^)]*\)")
relevant = [m for m in matches if "auth" in m.lower()]
```

### Pattern 2: Chunked Recursive Processing
```python
# Process large context in chunks
chunks = context.chunk(size=5000)
summaries = sub_llm_batch([f"Summarize key points:\n{c}" for c in chunks])
final = sub_llm(f"Synthesize into coherent answer:\n{summaries}")
```

### Pattern 3: Verification via Sub-LLMs
```python
# Generate answer, then verify
answer = sub_llm(f"Based on context, answer: {question}")
verification = sub_llm(f"Verify this answer against:\n{context.search(question)}")
if "incorrect" in verification.lower():
    answer = sub_llm(f"Revise answer based on: {verification}")
```

### Pattern 4: Variable-Based Long Outputs
```python
# Store long outputs as variables, not inline
analysis = sub_llm(f"Detailed analysis of: {context}")
report['section1'] = analysis[:10000]
report['section2'] = sub_llm(f"Continue analysis from: {analysis[-1000:]}")
```

---

## Conclusion

The RLM paradigm represents a fundamental shift from "managing what fits in context" to "context as a queryable environment." Combined with the tactical improvements from #4659 (inception, chess-clock time, priorities) and symbolic compression from Signal Zero (triads, invariants), this creates a comprehensive solution for long-running sessions.

The key insight: **We don't need to compress context. We need to query it.**

---

*This proposal is offered as working concepts based on published research. Implementation details are subject to design discussion with maintainers.*
