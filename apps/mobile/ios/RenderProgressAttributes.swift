// RenderProgressAttributes.swift
// MemoryCinema — ActivityKit Live Activity attributes
//
// IMPLEMENTATION NOTE:
// This stub defines the ActivityAttributes conformance needed by ActivityKit.
// To activate:
//   1. Add `NSSupportsLiveActivities = YES` to ios/MemoryCinema/Info.plist.
//   2. Create a Widget Extension target in Xcode for the Live Activity UI.
//   3. Implement RenderProgressActivityModule (the RN bridge) in
//      ios/RenderProgressModule.swift using expo-modules-core.
//   4. The Dynamic Island compact/expanded/minimal views belong in the
//      Widget Extension's SwiftUI entry point.

import Foundation
import ActivityKit

// MARK: - Attributes (static data that never changes during the activity)

/// Static data attached to a single render job's Live Activity.
struct RenderProgressAttributes: ActivityAttributes {

    // MARK: ContentState (dynamic — updated throughout the activity)

    /// Dynamic state pushed to the Live Activity via `Activity.update(using:)`.
    struct ContentState: Codable, Hashable {
        /// Render progress 0–100.
        var progress: Int

        /// Short human-readable stage description shown in Dynamic Island.
        /// Examples: "Generating narration…", "Compositing scenes…", "Finalising…"
        var stageLabel: String

        /// Optional ISO 8601 timestamp shown as a countdown timer.
        var estimatedCompletionAt: Date?
    }

    // MARK: Static attributes

    /// Unique render job identifier.
    let jobId: String

    /// Memory title shown in expanded Dynamic Island view.
    let memoryTitle: String

    /// URL string to a small thumbnail (loaded asynchronously in the widget).
    let thumbnailURL: String?
}

// MARK: - Convenience factory

extension RenderProgressAttributes {

    /// Returns an `ActivityContent` for the initial state when starting an activity.
    static func initialContent(progress: Int = 0, stageLabel: String = "Starting…") -> ActivityContent<ContentState> {
        ActivityContent(
            state: ContentState(progress: progress, stageLabel: stageLabel, estimatedCompletionAt: nil),
            staleDate: Calendar.current.date(byAdding: .minute, value: 30, to: Date())
        )
    }
}
