
import { environment } from "@/env";



class AzureService {
  private getFileNameFromUri(uri: string, fallbackPrefix: string) {
    const cleaned = uri.split("?")[0] || "";
    const last = cleaned.split("/").pop();
    return last && last.length > 0 ? last : `${fallbackPrefix}-${Date.now()}`;
  }

  private getContentTypeFromName(name: string) {
    const ext = name.split(".").pop()?.toLowerCase();
    switch (ext) {
      case "jpg":
      case "jpeg":
        return "image/jpeg";
      case "png":
        return "image/png";
      case "webp":
        return "image/webp";
      case "heic":
      case "heif":
        return "image/heic";
      case "pdf":
        return "application/pdf";
      case "doc":
      case "docx":
        return "application/msword";
      default:
        return null;
    }
  }

  private async getSasToken(fileName: string) {
    const backendUrl = environment.BACKEND_URL;
    if (!backendUrl) {
      throw new Error("Backend URL is not configured");
    }

    // Clean double slashes if any, ensure one slash between host and path
    const baseUrl = backendUrl.replace(/\/$/, "");
    const url = `${baseUrl}/media/sas-token?fileName=${encodeURIComponent(
      fileName
    )}`;

    const response = await fetch(url);
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to get SAS token: ${errorText}`);
    }

    const json = await response.json();
    return json.data; // { sasToken, blobUrl, fullUrl, expiresOn }
  }

  async uploadFromUri(options: {
    uri: string;
    fileName?: string;
    contentType?: string;
    fallbackContentType?: string;
  }) {
    const { uri, fileName, contentType } = options;
    const resolvedFileName =
      fileName || this.getFileNameFromUri(uri, "upload");

    // 1. Get SAS Token from Backend
    const { fullUrl, blobUrl } = await this.getSasToken(resolvedFileName);

    // 2. Determine Content Type
    const inferredContentType = this.getContentTypeFromName(resolvedFileName);
    const finalContentType =
      contentType || inferredContentType || "application/octet-stream";

    // 3. Upload using standard Fetch (Blob)
    // This avoids issues with FileSystem.uploadAsync handling binary vs multipart
    try {
      // Create a blob from the local file URI
      const fileResponse = await fetch(uri);
      const blob = await fileResponse.blob();

      const response = await fetch(fullUrl, {
        method: "PUT",
        headers: {
          "x-ms-blob-type": "BlockBlob",
          "Content-Type": finalContentType,
        },
        body: blob,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Upload failed with status ${response.status}: ${errorText}`);
      }

      // Return fullUrl (authenticated) for immediate display, assuming long-lived SAS
      return fullUrl as string;

    } catch (error: any) {
      console.error("Upload Error:", error);
      throw new Error(`File upload failed: ${error.message}`);
    }
  }
}

export default new AzureService();
