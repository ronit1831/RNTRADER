import { createClient } from "npm:@supabase/supabase-js@2";
import { config, dbKeys } from "../config/constants.tsx";
import * as kv from "../kv_store.tsx";

interface FileMetadata {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  path: string;
  uploadedBy?: string;
  uploadedAt: string;
}

class StorageService {
  private supabase;
  private bucketInitialized = false;

  constructor() {
    this.supabase = createClient(
      config.supabaseUrl!,
      config.supabaseServiceKey!
    );
  }

  // Initialize storage bucket
  private async initBucket(): Promise<void> {
    if (this.bucketInitialized) return;

    try {
      const { data: buckets } = await this.supabase.storage.listBuckets();
      const bucketExists = buckets?.some(bucket => bucket.name === config.storageBucket);

      if (!bucketExists) {
        const { error } = await this.supabase.storage.createBucket(config.storageBucket, {
          public: false,
          fileSizeLimit: config.maxFileSize,
        });

        if (error) {
          throw error;
        }

        console.log("Storage bucket created", { bucket: config.storageBucket });
      }

      this.bucketInitialized = true;
    } catch (error) {
      throw error;
    }
  }

  // Validate file
  private validateFile(file: File): { valid: boolean; error?: string } {
    if (file.size > config.maxFileSize) {
      return {
        valid: false,
        error: `File size exceeds maximum allowed size of ${config.maxFileSize / 1024 / 1024}MB`,
      };
    }

    if (!config.allowedFileTypes.includes(file.type)) {
      return {
        valid: false,
        error: `File type ${file.type} is not allowed`,
      };
    }

    return { valid: true };
  }

  // Generate unique filename
  private generateFilename(originalName: string): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 10);
    const ext = originalName.split(".").pop();
    return `${timestamp}_${random}.${ext}`;
  }

  // Upload file
  async uploadFile(
    file: File,
    folder: string = "general",
    userId?: string
  ): Promise<{ file: FileMetadata; url: string } | { error: string }> {
    try {
      await this.initBucket();

      // Validate file
      const validation = this.validateFile(file);
      if (!validation.valid) {
        return { error: validation.error! };
      }

      // Generate filename and path
      const filename = this.generateFilename(file.name);
      const path = `${folder}/${filename}`;

      // Upload to Supabase Storage
      const { data, error } = await this.supabase.storage
        .from(config.storageBucket)
        .upload(path, file, {
          contentType: file.type,
          upsert: false,
        });

      if (error) {
        throw error;
      }

      // Generate signed URL (valid for 1 year)
      const { data: urlData } = await this.supabase.storage
        .from(config.storageBucket)
        .createSignedUrl(path, 365 * 24 * 60 * 60);

      if (!urlData) {
        throw new Error("Failed to generate signed URL");
      }

      // Store metadata
      const fileMetadata: FileMetadata = {
        id: filename.split(".")[0],
        filename,
        originalName: file.name,
        mimeType: file.type,
        size: file.size,
        path,
        uploadedBy: userId,
        uploadedAt: new Date().toISOString(),
      };

      await kv.set(`${dbKeys.files}${fileMetadata.id}`, fileMetadata);

      console.log("File uploaded successfully", {
        filename,
        size: file.size,
        userId,
      });

      return {
        file: fileMetadata,
        url: urlData.signedUrl,
      };
    } catch (error) {
      throw error;
    }
  }

  // Get file metadata
  async getFileMetadata(fileId: string): Promise<FileMetadata | null> {
    try {
      const metadata = await kv.get(`${dbKeys.files}${fileId}`);
      return metadata as FileMetadata | null;
    } catch (error) {
      throw error;
    }
  }

  // Get signed URL for existing file
  async getSignedUrl(path: string, expiresIn: number = 3600): Promise<string | null> {
    try {
      await this.initBucket();

      const { data } = await this.supabase.storage
        .from(config.storageBucket)
        .createSignedUrl(path, expiresIn);

      return data?.signedUrl || null;
    } catch (error) {
      throw error;
    }
  }

  // Delete file
  async deleteFile(path: string): Promise<boolean> {
    try {
      await this.initBucket();

      const { error } = await this.supabase.storage
        .from(config.storageBucket)
        .remove([path]);

      if (error) {
        throw error;
      }

      // Delete metadata
      const fileId = path.split("/").pop()?.split(".")[0];
      if (fileId) {
        await kv.del(`${dbKeys.files}${fileId}`);
      }

      console.log("File deleted successfully", { path });
      return true;
    } catch (error) {
      throw error;
    }
  }

  // List files in folder
  async listFiles(folder: string = ""): Promise<FileMetadata[]> {
    try {
      const files = await kv.getByPrefix(dbKeys.files);
      let items = files.map(item => item.value as FileMetadata);

      if (folder) {
        items = items.filter(file => file.path.startsWith(`${folder}/`));
      }

      return items.sort((a, b) =>
        new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
      );
    } catch (error) {
      throw error;
    }
  }
}

export const storageService = new StorageService();