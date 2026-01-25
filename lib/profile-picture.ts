import { supabaseBrowser } from './supabase-client';

/**
 * Uploads a profile picture to the 'profile' storage bucket
 * @param file The image file to upload
 * @param userId The user ID to associate with the image
 * @returns The public URL of the uploaded image or null if upload failed
 */
export async function uploadProfilePicture(file: File, userId: string): Promise<string | null> {
  try {
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      throw new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.');
    }

    // Validate file size (limit to 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (file.size > maxSize) {
      throw new Error('File size exceeds 5MB limit.');
    }

    // Sanitize the filename to remove special characters that might cause issues
    const sanitizedFileName = file.name
      .replace(/[^a-zA-Z0-9.-]/g, '_') // Replace special characters with underscores
      .replace(/_{2,}/g, '_') // Replace multiple consecutive underscores with a single one
      .replace(/^_|_$/g, ''); // Remove leading/trailing underscores

    // Generate a unique filename using the user ID and timestamp
    const fileName = `${userId}/${Date.now()}_${sanitizedFileName}`;

    // Upload the file to the 'profile' bucket
    const { data, error } = await supabaseBrowser.storage
      .from('profile')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: true, // Overwrite if file already exists
      });

    if (error) {
      console.error('Error uploading profile picture:', error);
      throw error;
    }

    // Get the public URL for the uploaded image
    const { data: urlData } = supabaseBrowser.storage
      .from('profile')
      .getPublicUrl(fileName);

    return urlData.publicUrl;
  } catch (error) {
    console.error('Error in uploadProfilePicture:', error);
    return null;
  }
}

/**
 * Deletes a profile picture from the 'profile' storage bucket
 * @param filePath The path of the file to delete
 * @returns True if deletion was successful, false otherwise
 */
export async function deleteProfilePicture(filePath: string): Promise<boolean> {
  try {
    const { error } = await supabaseBrowser.storage
      .from('profile')
      .remove([filePath]);

    if (error) {
      console.error('Error deleting profile picture:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error in deleteProfilePicture:', error);
    return false;
  }
}

/**
 * Extracts the file path from a public URL
 * @param publicUrl The public URL of the image
 * @returns The file path in the storage bucket
 */
export function getFilePathFromUrl(publicUrl: string): string | null {
  try {
    const url = new URL(publicUrl);
    const pathParts = url.pathname.split('/');
    // The path format is usually /storage/v1/object/public/profile/userId/timestamp_filename
    if (pathParts.length >= 5 && pathParts[pathParts.length - 3] === 'profile') {
      return pathParts.slice(pathParts.length - 2).join('/');
    }
    return null;
  } catch (error) {
    console.error('Error extracting file path from URL:', error);
    return null;
  }
}

/**
 * Sanitizes a filename by removing special characters that might cause issues in URLs or storage
 * @param filename The original filename
 * @returns A sanitized filename
 */
export function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[^a-zA-Z0-9.-]/g, '_') // Replace special characters with underscores
    .replace(/_{2,}/g, '_') // Replace multiple consecutive underscores with a single one
    .replace(/^_|_$/g, ''); // Remove leading/trailing underscores
}