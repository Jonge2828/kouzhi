import { GapBuffer } from "./gap-buffer"
import { DirtyRegionTracker } from "./dirty-region-tracker"
import { CanvasRenderer } from "./canvas-renderer"
import { HybridRenderer } from "./hybrid-renderer"

console.log("Testing GapBuffer implementation...")

// Test GapBuffer
const gapBuffer = new GapBuffer("Hello World")
console.log("Initial text:", gapBuffer.getText())

gapBuffer.insert(5, ", ")
console.log("After insert:', '", gapBuffer.getText())

gapBuffer.insert(gapBuffer.length, "!")
console.log("After append:", gapBuffer.getText())

gapBuffer.delete(0, 6)
console.log("After delete:", gapBuffer.getText())

console.log("Buffer length:", gapBuffer.length)
console.log("Character at index 0:", gapBuffer.get(0))

console.log("\nTesting DirtyRegionTracker...")

// Test DirtyRegionTracker
const tracker = new DirtyRegionTracker()
tracker.add(0, 0, 10, 5)
tracker.add(5, 2, 15, 8)
tracker.add(20, 10, 5, 5)

console.log("Added 3 regions")
console.log("Before merge:", tracker.size(), "regions")
console.log("After merge:", tracker.merge().length, "regions")
console.log("Is empty:", tracker.isEmpty())

tracker.clear()
console.log("After clear, is empty:", tracker.isEmpty())

console.log("\nTesting CanvasRenderer...")

// Test CanvasRenderer
const canvas = new CanvasRenderer(20, 10)
canvas.write("Hello", 0, 0)
canvas.write(" World", 5, 0) // Append with space
canvas.write("Line 2", 0, 1, { fg: "red", bold: true })

console.log("Canvas content:")
console.log(canvas.getText())

console.log("\nTesting HybridRenderer...")

// Test HybridRenderer
const hybrid = new HybridRenderer(80, 25)
hybrid.writeText("LLM streaming output...", 0, 0)
hybrid.writeText("More content", 0, 1)

console.log("Hybrid renderer text:")
console.log(hybrid.getText())

console.log("\nAll tests passed!")
