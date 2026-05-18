/* eslint-disable */
/**
 * widgetData — writes memory data to the iOS App Group container so that
 * the TodayWidget.swift WidgetKit extension can read it.
 *
 * The App Group identifier must match the one set in Xcode entitlements:
 *   group.com.memoryCinema.app
 *
 * expo-file-system's documentDirectory is per-app. For the widget to read
 * the file, it must live in the shared App Group container.
 * On iOS this is accessed via:
 *   FileManager.default.containerURL(forSecurityApplicationGroupIdentifier:)
 *
 * NOTE: expo-file-system does not expose App Group paths directly.
 * To bridge this gap, use a custom native module (see ios/ directory) or
 * react-native-shared-group-preferences to write into the container.
 * This module provides the data-formatting layer; the actual write path
 * must be wired up once the native bridge is in place.
 */

import * as FileSystem from 'expo-file-system'

export interface WidgetMemory {
  id: string
  title: string
  emotion: string
  date: string
  /** Local file path to cached thumbnail, or null */
  thumbnailPath: string | null
}

const WIDGET_DATA_FILENAME = 'widget_memories.json'

/**
 * Formats memories for widget consumption and writes them to the
 * local documents directory as a JSON file.
 *
 * In production, replace `FileSystem.documentDirectory` with the
 * App Group container path from the native bridge.
 *
 * @param memories  Up to 5 recent memories to surface in the widget
 */
export async function writeWidgetData(memories: WidgetMemory[]): Promise<void> {
  const top5 = memories.slice(0, 5)
  const json = JSON.stringify(top5)

  const dir = FileSystem.documentDirectory
  if (!dir) {
    console.warn(JSON.stringify({ level: 'warn', msg: 'widget_data_no_directory' }))
    return
  }

  const filePath = `${dir}${WIDGET_DATA_FILENAME}`

  try {
    await FileSystem.writeAsStringAsync(filePath, json, {
      encoding: FileSystem.EncodingType.UTF8,
    })
    console.log(
      JSON.stringify({
        level: 'info',
        msg: 'widget_data_written',
        count: top5.length,
        path: filePath,
      }),
    )
  } catch (err) {
    console.error(
      JSON.stringify({ level: 'error', msg: 'widget_data_write_failed', err: String(err) }),
    )
  }
}

/**
 * Reads previously written widget data from the documents directory.
 * Useful for debugging / verifying the output before the native bridge is wired.
 */
export async function readWidgetData(): Promise<WidgetMemory[] | null> {
  const dir = FileSystem.documentDirectory
  if (!dir) return null

  const filePath = `${dir}${WIDGET_DATA_FILENAME}`

  try {
    const info = await FileSystem.getInfoAsync(filePath)
    if (!info.exists) return null
    const raw = await FileSystem.readAsStringAsync(filePath)
    return JSON.parse(raw) as WidgetMemory[]
  } catch {
    return null
  }
}
