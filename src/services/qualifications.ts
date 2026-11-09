/**
 * Volunteer qualifications: CV, certifications, ... (BRD, not in Figma). Planned endpoints:
 *   GET    /api/lookups/qualification-types
 *   GET    /api/lookups/upload-rules                 { allowedMimeTypes, allowedLabels, maxSizeBytes }
 *   GET    /api/me/qualifications
 *   POST   /api/me/qualifications                    multipart/form-data: typeId, title?, file
 *          400 file_too_large · 415 unsupported_file_type · 400 title_required
 *   DELETE /api/me/qualifications/{id}
 */
import { mockQualificationTypes, mockUploadRules } from '@/mocks/data';
import { ApiError, type ID, type Qualification, type QualificationType, type UploadQualificationRequest, type UploadRules } from '@/types';
import { mockRequest } from './client';
import { db, newId } from './mockDb';

export const getQualificationTypes = (): Promise<QualificationType[]> => mockRequest(() => mockQualificationTypes);

export const getUploadRules = (): Promise<UploadRules> => mockRequest(() => mockUploadRules);

/** Newest first. */
export const getMyQualifications = (): Promise<Qualification[]> =>
  mockRequest(() => [...db.qualifications].sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt)));

export function uploadQualification({ typeId, title, file }: UploadQualificationRequest): Promise<Qualification> {
  return mockRequest(() => {
    const type = mockQualificationTypes.find((t) => t.id === typeId);
    if (!type) throw new ApiError('Unknown qualification type', 400, 'invalid_type');
    if (type.requiresTitle && !title?.trim()) throw new ApiError('Please give this qualification a name.', 400, 'title_required');
    // The server re-checks the rules; never trust the client alone.
    if (file.sizeBytes > mockUploadRules.maxSizeBytes) throw new ApiError('This file is too large.', 400, 'file_too_large');
    if (!mockUploadRules.allowedMimeTypes.includes(file.mimeType)) throw new ApiError('This file type is not supported.', 415, 'unsupported_file_type');

    const q: Qualification = {
      id: newId('qual'),
      type: { id: type.id, name: type.name },
      title: title?.trim() || undefined,
      file: { name: file.name, url: file.uri, mimeType: file.mimeType, sizeBytes: file.sizeBytes },
      uploadedAt: new Date().toISOString(),
    };
    db.qualifications.push(q);
    return q;
  });
}

export function deleteQualification(id: ID): Promise<void> {
  return mockRequest(() => {
    db.qualifications = db.qualifications.filter((q) => q.id !== id);
  });
}
