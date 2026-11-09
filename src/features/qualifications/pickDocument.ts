import * as DocumentPicker from 'expo-document-picker';
import type { LocalFile, UploadRules } from '@/types';
import { formatFileSize } from '@/utils/format';

export type PickResult = { file: LocalFile } | { error: string } | null;

const EXT_MIME: Record<string, string> = {
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

/**
 * Opens the system file picker (Files / Google Drive / Downloads...) and checks the file
 * against the backend's upload rules before we try to upload it.
 * Returns null when the user cancels. No permission is needed: the system picker only
 * hands us the file the user chose.
 */
export async function pickDocument(rules: UploadRules): Promise<PickResult> {
  const result = await DocumentPicker.getDocumentAsync({ type: rules.allowedMimeTypes, copyToCacheDirectory: true });
  if (result.canceled) return null;

  const asset = result.assets[0];
  const mimeType = asset.mimeType ?? EXT_MIME[asset.name.split('.').pop()?.toLowerCase() ?? ''];
  if (!mimeType || !rules.allowedMimeTypes.includes(mimeType)) {
    return { error: `Please choose a ${rules.allowedLabels.join(', ')} file.` };
  }
  if (asset.size != null && asset.size > rules.maxSizeBytes) {
    return { error: `This file is ${formatFileSize(asset.size)}. The limit is ${formatFileSize(rules.maxSizeBytes)}.` };
  }
  return { file: { uri: asset.uri, name: asset.name, mimeType, sizeBytes: asset.size ?? 0 } };
}

/** "PDF, JPG, PNG · max 5.0 MB" */
export const uploadRulesHint = (rules: UploadRules) => `${rules.allowedLabels.join(', ')} · max ${formatFileSize(rules.maxSizeBytes)}`;
