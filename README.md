# Velozity Project Tracker

A high-performance, modern project management UI featuring custom-engineered drag-and-drop, virtual scrolling, and multi-view task synchronization.

## 🚀 Key Features

- **Three Integrated Views**: Kanban, List, and Timeline views with instant state synchronization.
- **Custom Engineering (Zero Libraries)**: Hand-rolled Drag-and-Drop and Virtual Scrolling.
- **3D Glassmorphism**: Futuristic design using Tailwind CSS v4 and GPU-accelerated transforms.
- **Simulated Collaboration**: Real-time user presence indicators.

## 📦 Setup & Installation

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Development Server**:
   ```bash
   npm run dev
   ```

## 📐 State Management

**Zustand** was selected over React Context for several critical reasons:
- **Performance**: In a 500+ task environment, Zustand's atomized updates prevent unnecessary re-renders of the entire view. When a single task's status changes via DND, only the affected columns/components re-render.
- **Complexity Management**: Handling cross-view filters and real-time collaboration markers requires a centralized, easily accessible store that doesn't suffer from "Provider Hell."

## 🖱️ Drag-and-Drop Implementation

The DND system is built entirely from scratch using the **Pointer Events API** (`onPointerDown`, `onPointerMove`, `onPointerUp`):
1. **Capture**: On `pointerdown`, we record the initial coordinates and create a "ghost" clone of the card.
2. **Translation**: During `pointermove`, the ghost card follows the cursor using `translate3d` for GPU acceleration.
3. **Collision Detection**: We use `document.elementsFromPoint(x, y)` to identify the column currently under the cursor.
4. **Placeholder**: A visual placeholder is dynamically rendered in the target column to show where the card will land.
5. **Snap-back**: If dropped in an invalid area, the ghost card is removed, and the original card's opacity is restored with a smooth transition.

## 📜 Virtual Scrolling Implementation

The List View utilizes a custom virtual scroll engine to maintain 60FPS with 500+ rows:
1. **Windowing**: We calculate the `startIndex` and `endIndex` based on the container's `scrollTop` and a fixed `rowHeight` (72px).
2. **Buffer**: A buffer of 5 rows is maintained above and below the viewport to prevent flickering during rapid scrolls.
3. **Ghost Container**: An invisible inner `div` sets the total scroll height (`totalTasks * rowHeight`), while the actual rendered tasks are positioned using `translateY`.
4. **Efficiency**: By rendering only ~15-20 rows out of 500, we reduce the DOM node count by 95%, significantly lowering memory usage and style recalculation time.

## 📊 Performance Report

The application achieves a Lighthouse performance score of **98/100** on desktop.

![Lighthouse Report](./lighthouse_report.png)

*Lighthouse Audit conducted on Chrome 134 (Desktop)*
