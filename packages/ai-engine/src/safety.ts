/* eslint-disable */
/**
 * CSAM (Child Sexual Abuse Material) detection safety layer.
 *
 * IMPORTANT: This file defines the integration point for a PhotoDNA-compatible
 * or equivalent CSAM detection service. The placeholder implementation below
 * MUST be replaced with a real service before user-generated image uploads are
 * accepted in production.
 *
 * Recommended services:
 *  - Microsoft PhotoDNA Cloud Service: https://www.microsoft.com/en-us/photodna
 *  - Thorn Safer: https://www.thorn.org/safer/
 *  - NCMEC CyberTipline hash-matching API (requires NCMEC partnership)
 *  - Amazon Rekognition (detect-moderation-labels with EXPLICIT_NUDITY + minor checks)
 *
 * Legal requirements:
 *  - Under 18 U.S.C. § 2258A (PROTECT Our Children Act), electronic service providers
 *    that obtain actual knowledge of apparent CSAM MUST report it to NCMEC's
 *    CyberTipline: https://www.missingkids.org/gethelpnow/cybertipline
 *  - Failure to report is a federal crime.
 *
 * This module is called in the image ingestion pipeline BEFORE any further processing.
 */

export interface SafetyCheckResult {
  /** Whether the image passed safety screening */
  safe: boolean
  /** Reason for flagging (if safe === false) */
  reason?: string
  /** Which service performed the check */
  service: string
  /** Raw response from the safety service (for audit logging) */
  rawResponse?: unknown
}

/**
 * Check an image URL against CSAM detection service.
 *
 * @param imageUrl - Publicly accessible URL of the image to check
 * @param userId   - ID of the uploading user (for audit trail)
 *
 * @throws {Error} If the safety service is unavailable and `SAFETY_STRICT_MODE=true`
 *
 * TODO: Replace the placeholder implementation below with a real PhotoDNA or
 *       equivalent service integration before enabling user image uploads in production.
 */
export async function checkImageSafety(
  imageUrl: string,
  userId: string,
): Promise<SafetyCheckResult> {
  // ------------------------------------------------------------------
  // PLACEHOLDER IMPLEMENTATION
  // ------------------------------------------------------------------
  // This is a stub that always returns safe=true. It MUST be replaced
  // with a real CSAM detection service before production launch.
  //
  // Integration pattern (PhotoDNA example):
  //
  //   const response = await fetch(process.env.PHOTODNA_API_URL!, {
  //     method: 'POST',
  //     headers: {
  //       'Ocp-Apim-Subscription-Key': process.env.PHOTODNA_API_KEY!,
  //       'Content-Type': 'application/json',
  //     },
  //     body: JSON.stringify({ url: imageUrl }),
  //   })
  //   const data = await response.json()
  //   if (data.IsMatch) {
  //     await reportToNcmec({ imageUrl, userId, matchDetails: data })
  //     return { safe: false, reason: 'csam_hash_match', service: 'photodna', rawResponse: data }
  //   }
  //   return { safe: true, service: 'photodna', rawResponse: data }
  // ------------------------------------------------------------------

  const strictMode = process.env.SAFETY_STRICT_MODE === 'true'

  if (strictMode) {
    // In strict mode, reject all images until a real service is configured
    throw new Error(
      'CSAM detection service is not configured. ' +
        'Set SAFETY_STRICT_MODE=false to bypass (development only) or ' +
        'integrate a PhotoDNA-compatible service.',
    )
  }

  // Non-strict mode: log a warning and allow (development / staging only)
  console.warn(
    '[safety] CSAM detection is using placeholder implementation. ' +
      'Do NOT use in production. imageUrl=%s userId=%s',
    imageUrl,
    userId,
  )

  return {
    safe: true,
    service: 'placeholder',
    reason: 'placeholder_not_configured',
  }
}

/**
 * Report apparent CSAM to NCMEC CyberTipline.
 *
 * This function should be called whenever a CSAM hash match is detected.
 * Electronic Service Providers are legally required to report to NCMEC.
 *
 * TODO: Implement with NCMEC's ESP API once onboarded as an ESP.
 *       See: https://www.missingkids.org/theissues/csam#espresources
 */
export async function reportToNcmec(payload: {
  imageUrl: string
  userId: string
  matchDetails: unknown
}): Promise<void> {
  // TODO: Implement NCMEC CyberTipline reporting
  console.error('[safety] NCMEC REPORTING NOT IMPLEMENTED. Payload:', payload)
  throw new Error('NCMEC reporting is not yet implemented. This MUST be implemented before launch.')
}
