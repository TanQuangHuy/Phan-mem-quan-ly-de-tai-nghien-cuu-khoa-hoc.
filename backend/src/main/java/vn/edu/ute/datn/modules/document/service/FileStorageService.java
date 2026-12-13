package vn.edu.ute.datn.modules.document.service;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class FileStorageService {
    private final Path storageRoot;

    public FileStorageService(@Value("${app.storage.location:./uploads}") String location) {
        this.storageRoot = Paths.get(location).toAbsolutePath().normalize();
    }

    public StoredFile store(MultipartFile file, String subDirectory) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tệp tải lên không được để trống");
        }
        String original = sanitizeFileName(file.getOriginalFilename());
        String storedName = UUID.randomUUID() + "_" + original;
        Path targetDir = storageRoot.resolve(subDirectory).normalize();
        if (!targetDir.startsWith(storageRoot)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đường dẫn lưu trữ không hợp lệ");
        }
        try {
            Files.createDirectories(targetDir);
            Path destination = targetDir.resolve(storedName).normalize();
            if (!destination.startsWith(storageRoot)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tên tệp không hợp lệ");
            }
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, destination, StandardCopyOption.REPLACE_EXISTING);
            }
            String relativePath = storageRoot.relativize(destination).toString().replace('\\', '/');
            String contentType = normalizeContentType(file.getContentType(), original);
            return new StoredFile(original, relativePath, file.getSize(), contentType);
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể lưu tệp đính kèm");
        }
    }

    public Resource loadAsResource(String relativePath) {
        if (relativePath == null || relativePath.isBlank()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Tài liệu không có tệp đính kèm vật lý");
        }
        try {
            Path resolved = storageRoot.resolve(relativePath).normalize();
            if (!resolved.startsWith(storageRoot) || !Files.exists(resolved)) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tệp trên máy chủ");
            }
            return new UrlResource(resolved.toUri());
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không thể đọc tệp đính kèm");
        }
    }

    private String sanitizeFileName(String raw) {
        String base = (raw == null || raw.isBlank()) ? "document.bin" : Paths.get(raw).getFileName().toString();
        String cleaned = base.replaceAll("[^\\p{L}\\p{N}._-]", "_");
        if (cleaned.isBlank()) cleaned = "document.bin";
        return cleaned.length() > 200 ? cleaned.substring(cleaned.length() - 200) : cleaned;
    }

    private String normalizeContentType(String rawType, String fileName) {
        String lower = fileName.toLowerCase();
        if (lower.endsWith(".pdf")) return "application/pdf";
        if (lower.endsWith(".docx")) return "application/vnd.openxmlformats-docx";
        if (lower.endsWith(".doc")) return "application/msword";
        if (lower.endsWith(".xlsx")) return "application/vnd.openxmlformats-xlsx";
        if (lower.endsWith(".zip")) return "application/zip";
        if (rawType == null || rawType.isBlank()) return "application/octet-stream";
        return rawType.length() > 50 ? rawType.substring(0, 50) : rawType;
    }

    public record StoredFile(String originalName, String relativePath, long size, String contentType) { }
}
