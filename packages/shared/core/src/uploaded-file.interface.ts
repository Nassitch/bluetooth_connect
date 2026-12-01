export interface UploadedFile {
  id: string;
  originalName: string;
  filename: string;
  size: number;
  mimetype: string;
  createdAt?: string | Date;
}
