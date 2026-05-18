// TodayWidget.swift
// MemoryCinema — iOS Home Screen / Today Widget
//
// IMPLEMENTATION NOTE:
// Full WidgetKit integration requires a native Xcode target (Widget Extension).
// This stub outlines the structure; connect it via expo-modules-core or
// a custom Expo config plugin to include the extension in the Xcode project.
//
// To wire up:
//   1. Open `ios/MemoryCinema.xcworkspace` in Xcode.
//   2. File > New > Target > Widget Extension, name it "TodayWidget".
//   3. Replace the generated placeholder with this file.
//   4. Set App Group entitlement to `group.com.memoryCinema.app` on both
//      the main target and the widget extension.
//   5. The JS side writes widget data via expo-file-system to the shared
//      App Group container (see src/utils/widgetData.ts).

import WidgetKit
import SwiftUI

// MARK: - Data Model

struct MemoryEntry: TimelineEntry {
    let date: Date
    let title: String
    let emotion: String
    let thumbnailURL: URL?
}

// MARK: - Provider

struct TodayWidgetProvider: TimelineProvider {
    // App Group identifier shared with the React Native app
    private let appGroupID = "group.com.memoryCinema.app"
    private let widgetDataFile = "widget_memories.json"

    func placeholder(in context: Context) -> MemoryEntry {
        MemoryEntry(date: Date(), title: "A Beautiful Memory", emotion: "joy", thumbnailURL: nil)
    }

    func getSnapshot(in context: Context, completion: @escaping (MemoryEntry) -> Void) {
        completion(placeholder(in: context))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<MemoryEntry>) -> Void) {
        guard
            let containerURL = FileManager.default.containerURL(
                forSecurityApplicationGroupIdentifier: appGroupID
            ),
            let data = try? Data(contentsOf: containerURL.appendingPathComponent(widgetDataFile)),
            let memories = try? JSONDecoder().decode([WidgetMemory].self, from: data),
            let first = memories.first
        else {
            // Fallback placeholder when no data is available
            let entry = MemoryEntry(date: Date(), title: "Open MemoryCinema", emotion: "wonder", thumbnailURL: nil)
            let timeline = Timeline(entries: [entry], policy: .atEnd)
            completion(timeline)
            return
        }

        let entry = MemoryEntry(
            date: Date(),
            title: first.title,
            emotion: first.emotion,
            thumbnailURL: first.thumbnailPath.flatMap { URL(string: $0) }
        )
        // Refresh every hour
        let nextRefresh = Calendar.current.date(byAdding: .hour, value: 1, to: Date()) ?? Date()
        let timeline = Timeline(entries: [entry], policy: .after(nextRefresh))
        completion(timeline)
    }
}

// MARK: - Codable models (matches widgetData.ts output)

struct WidgetMemory: Codable {
    let id: String
    let title: String
    let emotion: String
    let date: String
    let thumbnailPath: String?
}

// MARK: - Widget View

struct TodayWidgetEntryView: View {
    var entry: MemoryEntry
    @Environment(\.widgetFamily) var widgetFamily

    var body: some View {
        ZStack {
            Color.black.edgesIgnoringSafeArea(.all)

            VStack(alignment: .leading, spacing: 6) {
                Text("MemoryCinema")
                    .font(.caption2)
                    .foregroundColor(Color(red: 0.788, green: 0.659, blue: 0.298)) // #c9a84c

                Spacer()

                Text(entry.title)
                    .font(.headline)
                    .foregroundColor(.white)
                    .lineLimit(2)

                Text(entry.emotion.capitalized)
                    .font(.caption)
                    .foregroundColor(.gray)
            }
            .padding(12)
        }
    }
}

// MARK: - Widget Configuration

@main
struct TodayWidget: Widget {
    let kind: String = "TodayWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: TodayWidgetProvider()) { entry in
            TodayWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("Memory Cinema")
        .description("Revisit a recent memory on your Home Screen.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}
